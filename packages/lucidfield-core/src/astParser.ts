export type MathBinaryOp = "+" | "-" | "*" | "/" | "^";
export type MathUnaryOp = "+" | "-";

export type MathNode =
  | { readonly type: "number"; readonly value: number }
  | { readonly type: "var"; readonly name: string }
  | { readonly type: "unary"; readonly op: MathUnaryOp; readonly arg: MathNode }
  | {
      readonly type: "binary";
      readonly op: MathBinaryOp;
      readonly left: MathNode;
      readonly right: MathNode;
    }
  | { readonly type: "call"; readonly fn: AllowedMathFn; readonly args: readonly MathNode[] };

export type AllowedMathFn =
  | "sin"
  | "cos"
  | "tan"
  | "asin"
  | "acos"
  | "atan"
  | "atan2"
  | "sinh"
  | "cosh"
  | "tanh"
  | "exp"
  | "ln"
  | "log"
  | "sqrt"
  | "abs"
  | "sign"
  | "floor"
  | "ceil"
  | "min"
  | "max"
  | "clamp";

export type MathEnv = Readonly<Record<string, number>>;

export interface CompiledMathExpression {
  readonly source: string;
  readonly ast: MathNode;
  readonly variables: readonly string[];
  evaluate: (env?: MathEnv) => number;
  evaluateSafe: (env?: MathEnv, fallback?: number) => number;
}

const MAX_EXPRESSION_LENGTH = 512;
const MAX_AST_DEPTH = 32;
const MAX_AST_NODES = 256;

const CONSTANTS: Readonly<Record<string, number>> = Object.freeze({
  pi: Math.PI,
  e: Math.E,
  tau: Math.PI * 2,
});

const FORBIDDEN_IDENTIFIERS = new Set([
  "__proto__",
  "prototype",
  "constructor",
  "window",
  "document",
  "globalthis",
  "global",
  "process",
  "require",
  "import",
  "eval",
  "function",
  "fetch",
  "alert",
]);

const FUNCTION_ARITY: Readonly<Record<AllowedMathFn, { min: number; max: number }>> = Object.freeze({
  sin: { min: 1, max: 1 },
  cos: { min: 1, max: 1 },
  tan: { min: 1, max: 1 },
  asin: { min: 1, max: 1 },
  acos: { min: 1, max: 1 },
  atan: { min: 1, max: 1 },
  atan2: { min: 2, max: 2 },
  sinh: { min: 1, max: 1 },
  cosh: { min: 1, max: 1 },
  tanh: { min: 1, max: 1 },
  exp: { min: 1, max: 1 },
  ln: { min: 1, max: 1 },
  log: { min: 1, max: 1 },
  sqrt: { min: 1, max: 1 },
  abs: { min: 1, max: 1 },
  sign: { min: 1, max: 1 },
  floor: { min: 1, max: 1 },
  ceil: { min: 1, max: 1 },
  min: { min: 2, max: 2 },
  max: { min: 2, max: 2 },
  clamp: { min: 3, max: 3 },
});

function isAllowedFn(name: string): name is AllowedMathFn {
  return Object.prototype.hasOwnProperty.call(FUNCTION_ARITY, name);
}

type Token =
  | { type: "number"; value: number; pos: number }
  | { type: "ident"; value: string; pos: number }
  | { type: "op"; value: MathBinaryOp; pos: number }
  | { type: "lparen"; pos: number }
  | { type: "rparen"; pos: number }
  | { type: "comma"; pos: number }
  | { type: "eof"; pos: number };

export class MathParseError extends Error {
  readonly position: number;
  constructor(message: string, position: number) {
    super(`${message} (at index ${position})`);
    this.name = "MathParseError";
    this.position = position;
  }
}

function tokenize(input: string): Token[] {
  if (typeof input !== "string") {
    throw new MathParseError("Expression must be a string", 0);
  }
  const trimmed = input.trim();
  if (trimmed.length === 0) {
    throw new MathParseError("Expression cannot be empty", 0);
  }
  if (trimmed.length > MAX_EXPRESSION_LENGTH) {
    throw new MathParseError(`Expression exceeds max length of ${MAX_EXPRESSION_LENGTH}`, MAX_EXPRESSION_LENGTH);
  }

  const tokens: Token[] = [];
  let i = 0;

  while (i < trimmed.length) {
    const ch = trimmed[i]!;

    if (ch === " " || ch === "\t" || ch === "\n" || ch === "\r") {
      i++;
      continue;
    }

    // Number literal (integer, decimal, scientific notation)
    if ((ch >= "0" && ch <= "9") || (ch === "." && i + 1 < trimmed.length && trimmed[i + 1]! >= "0" && trimmed[i + 1]! <= "9")) {
      const start = i;
      let sawDot = false;
      while (i < trimmed.length) {
        const c = trimmed[i]!;
        if (c >= "0" && c <= "9") {
          i++;
        } else if (c === "." && !sawDot) {
          sawDot = true;
          i++;
        } else {
          break;
        }
      }
      // Scientific notation e.g. 1e-5, 2.5E+3
      if (i < trimmed.length && (trimmed[i] === "e" || trimmed[i] === "E")) {
        const expPos = i;
        let j = i + 1;
        if (j < trimmed.length && (trimmed[j] === "+" || trimmed[j] === "-")) {
          j++;
        }
        const digitStart = j;
        while (j < trimmed.length && trimmed[j]! >= "0" && trimmed[j]! <= "9") {
          j++;
        }
        if (j > digitStart) {
          i = j;
        } else {
          i = expPos;
        }
      }
      const raw = trimmed.slice(start, i);
      const val = Number(raw);
      if (!Number.isFinite(val)) {
        throw new MathParseError(`Invalid number literal "${raw}"`, start);
      }
      tokens.push({ type: "number", value: val, pos: start });
      continue;
    }

    // Identifier (variables, constants, whitelisted functions)
    if ((ch >= "a" && ch <= "z") || (ch >= "A" && ch <= "Z") || ch === "_") {
      const start = i;
      i++;
      while (i < trimmed.length) {
        const c = trimmed[i]!;
        if (
          (c >= "a" && c <= "z") ||
          (c >= "A" && c <= "Z") ||
          (c >= "0" && c <= "9") ||
          c === "_"
        ) {
          i++;
        } else {
          break;
        }
      }
      const ident = trimmed.slice(start, i);
      if (FORBIDDEN_IDENTIFIERS.has(ident.toLowerCase())) {
        throw new MathParseError(`Forbidden identifier "${ident}"`, start);
      }
      tokens.push({ type: "ident", value: ident, pos: start });
      continue;
    }

    if (ch === "+" || ch === "-" || ch === "*" || ch === "/" || ch === "^") {
      tokens.push({ type: "op", value: ch, pos: i });
      i++;
      continue;
    }

    if (ch === "(") {
      tokens.push({ type: "lparen", pos: i });
      i++;
      continue;
    }

    if (ch === ")") {
      tokens.push({ type: "rparen", pos: i });
      i++;
      continue;
    }

    if (ch === ",") {
      tokens.push({ type: "comma", pos: i });
      i++;
      continue;
    }

    throw new MathParseError(`Unexpected character "${ch}"`, i);
  }

  tokens.push({ type: "eof", pos: trimmed.length });
  return tokens;
}

class PrattParser {
  private readonly tokens: Token[];
  private cursor = 0;
  private nodeCount = 0;

  constructor(tokens: Token[]) {
    this.tokens = tokens;
  }

  private peek(): Token {
    return this.tokens[this.cursor] ?? { type: "eof", pos: 0 };
  }

  private consume(): Token {
    const tok = this.peek();
    if (this.cursor < this.tokens.length - 1) {
      this.cursor++;
    }
    return tok;
  }

  private allocateNode<T extends MathNode>(node: T): T {
    this.nodeCount++;
    if (this.nodeCount > MAX_AST_NODES) {
      throw new MathParseError(`Expression exceeds max complexity (${MAX_AST_NODES} nodes)`, this.peek().pos);
    }
    return node;
  }

  parse(): MathNode {
    const expr = this.parseExpression(0, 0);
    const tail = this.peek();
    if (tail.type !== "eof") {
      throw new MathParseError(`Unexpected token "${tail.type}"`, tail.pos);
    }
    return expr;
  }

  private getInfixPrecedence(tok: Token): { bp: number; rightAssoc: boolean; implicitMul: boolean } | null {
    if (tok.type === "op") {
      switch (tok.value) {
        case "+":
        case "-":
          return { bp: 10, rightAssoc: false, implicitMul: false };
        case "*":
        case "/":
          return { bp: 20, rightAssoc: false, implicitMul: false };
        case "^":
          return { bp: 40, rightAssoc: true, implicitMul: false };
      }
    }
    // Implicit multiplication: e.g. `2x`, `2(x+1)`, `(x+1)(x-1)`, `x sin(y)`
    if (tok.type === "ident" || tok.type === "lparen") {
      return { bp: 20, rightAssoc: false, implicitMul: true };
    }
    return null;
  }

  private parseExpression(minBp: number, depth: number): MathNode {
    if (depth > MAX_AST_DEPTH) {
      throw new MathParseError(`Expression nesting exceeds max depth (${MAX_AST_DEPTH})`, this.peek().pos);
    }

    let left = this.parsePrefix(depth);

    while (true) {
      const next = this.peek();
      const info = this.getInfixPrecedence(next);
      if (!info || info.bp < minBp) {
        break;
      }

      let op: MathBinaryOp;
      if (info.implicitMul) {
        op = "*";
      } else {
        const consumed = this.consume();
        op = (consumed as Extract<Token, { type: "op" }>).value;
      }

      const nextMinBp = info.rightAssoc ? info.bp : info.bp + 1;
      const right = this.parseExpression(nextMinBp, depth + 1);
      left = this.allocateNode({ type: "binary", op, left, right });
    }

    return left;
  }

  private parsePrefix(depth: number): MathNode {
    const tok = this.consume();

    if (tok.type === "number") {
      return this.allocateNode({ type: "number", value: tok.value });
    }

    if (tok.type === "op" && (tok.value === "+" || tok.value === "-")) {
      // Precedence 30 sits above * / (20) and below ^ (40), so -x^2 === -(x^2)
      const arg = this.parseExpression(30, depth + 1);
      if (tok.value === "+") {
        return arg;
      }
      return this.allocateNode({ type: "unary", op: "-", arg });
    }

    if (tok.type === "lparen") {
      const inner = this.parseExpression(0, depth + 1);
      const close = this.peek();
      if (close.type !== "rparen") {
        throw new MathParseError('Expected closing ")"', close.pos);
      }
      this.consume();
      return inner;
    }

    if (tok.type === "ident") {
      const lower = tok.value.toLowerCase();
      if (this.peek().type === "lparen") {
        if (!isAllowedFn(lower)) {
          throw new MathParseError(`Unknown function "${tok.value}"`, tok.pos);
        }
        this.consume(); // consume '('
        const args: MathNode[] = [];
        if (this.peek().type !== "rparen") {
          while (true) {
            args.push(this.parseExpression(0, depth + 1));
            if (this.peek().type === "comma") {
              this.consume();
              continue;
            }
            break;
          }
        }
        const close = this.peek();
        if (close.type !== "rparen") {
          throw new MathParseError(`Expected ")" after arguments to ${tok.value}`, close.pos);
        }
        this.consume();
        const arity = FUNCTION_ARITY[lower];
        if (args.length < arity.min || args.length > arity.max) {
          throw new MathParseError(
            `Function "${lower}" expects ${arity.min === arity.max ? arity.min : `${arity.min}..${arity.max}`} argument(s), got ${args.length}`,
            tok.pos
          );
        }
        return this.allocateNode({ type: "call", fn: lower, args });
      }

      if (Object.prototype.hasOwnProperty.call(CONSTANTS, lower)) {
        return this.allocateNode({ type: "number", value: CONSTANTS[lower]! });
      }
      if (isAllowedFn(lower)) {
        throw new MathParseError(`Function "${tok.value}" must be called with parentheses`, tok.pos);
      }
      return this.allocateNode({ type: "var", name: tok.value });
    }

    throw new MathParseError(`Unexpected token "${tok.type}"`, tok.pos);
  }
}

export function parseMathExpression(source: string): MathNode {
  const tokens = tokenize(source);
  return new PrattParser(tokens).parse();
}

export function collectVariables(node: MathNode, out = new Set<string>()): string[] {
  switch (node.type) {
    case "number":
      break;
    case "var":
      out.add(node.name);
      break;
    case "unary":
      collectVariables(node.arg, out);
      break;
    case "binary":
      collectVariables(node.left, out);
      collectVariables(node.right, out);
      break;
    case "call":
      for (const arg of node.args) {
        collectVariables(arg, out);
      }
      break;
  }
  return Array.from(out).sort();
}

export function evaluateAst(node: MathNode, env: MathEnv = {}): number {
  switch (node.type) {
    case "number":
      return node.value;
    case "var": {
      if (!Object.prototype.hasOwnProperty.call(env, node.name)) {
        return Number.NaN;
      }
      const val = env[node.name];
      return typeof val === "number" && Number.isFinite(val) ? val : Number.NaN;
    }
    case "unary": {
      const v = evaluateAst(node.arg, env);
      return node.op === "-" ? -v : v;
    }
    case "binary": {
      const l = evaluateAst(node.left, env);
      const r = evaluateAst(node.right, env);
      switch (node.op) {
        case "+":
          return l + r;
        case "-":
          return l - r;
        case "*":
          return l * r;
        case "/":
          return r === 0 ? Number.NaN : l / r;
        case "^":
          return Math.pow(l, r);
      }
    }
    case "call": {
      const a0 = evaluateAst(node.args[0]!, env);
      switch (node.fn) {
        case "sin":
          return Math.sin(a0);
        case "cos":
          return Math.cos(a0);
        case "tan":
          return Math.tan(a0);
        case "asin":
          return Math.asin(a0);
        case "acos":
          return Math.acos(a0);
        case "atan":
          return Math.atan(a0);
        case "atan2":
          return Math.atan2(a0, evaluateAst(node.args[1]!, env));
        case "sinh":
          return Math.sinh(a0);
        case "cosh":
          return Math.cosh(a0);
        case "tanh":
          return Math.tanh(a0);
        case "exp":
          return Math.exp(a0);
        case "ln":
          return a0 <= 0 ? Number.NaN : Math.log(a0);
        case "log":
          return a0 <= 0 ? Number.NaN : Math.log10(a0);
        case "sqrt":
          return a0 < 0 ? Number.NaN : Math.sqrt(a0);
        case "abs":
          return Math.abs(a0);
        case "sign":
          return Math.sign(a0);
        case "floor":
          return Math.floor(a0);
        case "ceil":
          return Math.ceil(a0);
        case "min":
          return Math.min(a0, evaluateAst(node.args[1]!, env));
        case "max":
          return Math.max(a0, evaluateAst(node.args[1]!, env));
        case "clamp": {
          const lo = evaluateAst(node.args[1]!, env);
          const hi = evaluateAst(node.args[2]!, env);
          return Math.min(Math.max(a0, lo), hi);
        }
      }
    }
  }
}

const ZERO: MathNode = Object.freeze({ type: "number", value: 0 });
const ONE: MathNode = Object.freeze({ type: "number", value: 1 });

function num(value: number): MathNode {
  return { type: "number", value };
}

function bin(op: MathBinaryOp, left: MathNode, right: MathNode): MathNode {
  return { type: "binary", op, left, right };
}

function call(fn: AllowedMathFn, ...args: MathNode[]): MathNode {
  return { type: "call", fn, args };
}

function neg(arg: MathNode): MathNode {
  return { type: "unary", op: "-", arg };
}

export function simplifyAst(node: MathNode): MathNode {
  switch (node.type) {
    case "number":
    case "var":
      return node;
    case "unary": {
      const a = simplifyAst(node.arg);
      if (node.op === "+") return a;
      if (a.type === "number") return num(-a.value);
      if (a.type === "unary" && a.op === "-") return a.arg;
      return neg(a);
    }
    case "binary": {
      const l = simplifyAst(node.left);
      const r = simplifyAst(node.right);
      if (l.type === "number" && r.type === "number") {
        const res = evaluateAst(bin(node.op, l, r));
        if (Number.isFinite(res)) return num(res);
      }
      switch (node.op) {
        case "+":
          if (l.type === "number" && l.value === 0) return r;
          if (r.type === "number" && r.value === 0) return l;
          return bin("+", l, r);
        case "-":
          if (r.type === "number" && r.value === 0) return l;
          if (l.type === "number" && l.value === 0) return simplifyAst(neg(r));
          return bin("-", l, r);
        case "*":
          if ((l.type === "number" && l.value === 0) || (r.type === "number" && r.value === 0)) {
            return ZERO;
          }
          if (l.type === "number" && l.value === 1) return r;
          if (r.type === "number" && r.value === 1) return l;
          if (l.type === "number" && l.value === -1) return simplifyAst(neg(r));
          if (r.type === "number" && r.value === -1) return simplifyAst(neg(l));
          return bin("*", l, r);
        case "/":
          if (l.type === "number" && l.value === 0) return ZERO;
          if (r.type === "number" && r.value === 1) return l;
          return bin("/", l, r);
        case "^":
          if (r.type === "number" && r.value === 0) return ONE;
          if (r.type === "number" && r.value === 1) return l;
          if (l.type === "number" && l.value === 0) return ZERO;
          if (l.type === "number" && l.value === 1) return ONE;
          return bin("^", l, r);
      }
    }
    case "call": {
      const args = node.args.map(simplifyAst);
      if (args.every((a) => a.type === "number")) {
        const res = evaluateAst({ type: "call", fn: node.fn, args });
        if (Number.isFinite(res)) return num(res);
      }
      return { type: "call", fn: node.fn, args };
    }
  }
}

export function differentiateAst(node: MathNode, variable: string): MathNode {
  return simplifyAst(diffRaw(node, variable));
}

function diffRaw(node: MathNode, v: string): MathNode {
  switch (node.type) {
    case "number":
      return ZERO;
    case "var":
      return node.name === v ? ONE : ZERO;
    case "unary":
      return node.op === "-" ? neg(diffRaw(node.arg, v)) : diffRaw(node.arg, v);
    case "binary": {
      const u = node.left;
      const w = node.right;
      const du = diffRaw(u, v);
      const dw = diffRaw(w, v);
      switch (node.op) {
        case "+":
          return bin("+", du, dw);
        case "-":
          return bin("-", du, dw);
        case "*":
          return bin("+", bin("*", du, w), bin("*", u, dw));
        case "/":
          return bin("/", bin("-", bin("*", du, w), bin("*", u, dw)), bin("^", w, num(2)));
        case "^": {
          // Constant exponent fast path: d/dv (u^c) = c * u^(c-1) * du
          if (w.type === "number") {
            return bin("*", bin("*", w, bin("^", u, num(w.value - 1))), du);
          }
          // Constant base fast path: d/dv (c^w) = c^w * ln(c) * dw
          if (u.type === "number") {
            return bin("*", bin("*", node, call("ln", u)), dw);
          }
          // General power rule: u^w * (dw * ln(u) + w * du / u)
          return bin(
            "*",
            node,
            bin("+", bin("*", dw, call("ln", u)), bin("/", bin("*", w, du), u))
          );
        }
      }
    }
    case "call": {
      const u = node.args[0]!;
      const du = diffRaw(u, v);
      switch (node.fn) {
        case "sin":
          return bin("*", call("cos", u), du);
        case "cos":
          return bin("*", neg(call("sin", u)), du);
        case "tan":
          return bin("/", du, bin("^", call("cos", u), num(2)));
        case "asin":
          return bin("/", du, call("sqrt", bin("-", ONE, bin("^", u, num(2)))));
        case "acos":
          return bin("/", neg(du), call("sqrt", bin("-", ONE, bin("^", u, num(2)))));
        case "atan":
          return bin("/", du, bin("+", ONE, bin("^", u, num(2))));
        case "sinh":
          return bin("*", call("cosh", u), du);
        case "cosh":
          return bin("*", call("sinh", u), du);
        case "tanh":
          return bin("*", bin("-", ONE, bin("^", call("tanh", u), num(2))), du);
        case "exp":
          return bin("*", call("exp", u), du);
        case "ln":
          return bin("/", du, u);
        case "log":
          return bin("/", du, bin("*", u, num(Math.LN10)));
        case "sqrt":
          return bin("/", du, bin("*", num(2), call("sqrt", u)));
        case "abs":
          return bin("*", call("sign", u), du);
        case "atan2": {
          const y = node.args[0]!;
          const x = node.args[1]!;
          const dy = diffRaw(y, v);
          const dx = diffRaw(x, v);
          return bin(
            "/",
            bin("-", bin("*", x, dy), bin("*", y, dx)),
            bin("+", bin("^", x, num(2)), bin("^", y, num(2)))
          );
        }
        default:
          return ZERO;
      }
    }
  }
}

export function compileMathExpression(source: string): CompiledMathExpression {
  const ast = parseMathExpression(source);
  const variables = collectVariables(ast);
  return {
    source,
    ast,
    variables,
    evaluate: (env: MathEnv = {}) => evaluateAst(ast, env),
    evaluateSafe: (env: MathEnv = {}, fallback = 0) => {
      const val = evaluateAst(ast, env);
      return Number.isFinite(val) ? val : fallback;
    },
  };
}
