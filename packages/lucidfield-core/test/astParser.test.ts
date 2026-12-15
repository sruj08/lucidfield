import { describe, expect, it } from "vitest";
import {
  MathParseError,
  collectVariables,
  compileMathExpression,
  differentiateAst,
  evaluateAst,
  parseMathExpression,
} from "../src/astParser";

describe("astParser — zero-eval Pratt math compiler", () => {
  describe("arithmetic precedence and associativity", () => {
    it.each([
      ["1 + 2 * 3", 7],
      ["(1 + 2) * 3", 9],
      ["10 - 3 - 2", 5],
      ["24 / 6 / 2", 2],
      ["2 ^ 3 ^ 2", 512], // right-associative exponentiation
      ["-3^2", -9], // unary minus binds looser than ^
      ["(-3)^2", 9],
      ["+4.5 - 1.5", 3],
      ["1.5e2 + 5e-1", 150.5],
      ["2(3 + 4)", 14], // implicit multiplication
      ["(2 + 1)(3 + 2)", 15],
    ])("evaluates %s to %d", (expr, expected) => {
      // Arrange
      const compiled = compileMathExpression(expr);

      // Act
      const actual = compiled.evaluate();

      // Assert
      expect(actual).toBeCloseTo(expected, 10);
    });
  });

  describe("variables, constants, and implicit multiplication", () => {
    it("evaluates multivariable expressions with implicit multiplication", () => {
      // Arrange
      const compiled = compileMathExpression("2x^2 - 3 x y + y^2");

      // Act
      const result = compiled.evaluate({ x: 3, y: 2 });

      // Assert
      expect(compiled.variables).toEqual(["x", "y"]);
      expect(result).toBeCloseTo(2 * 9 - 3 * 6 + 4, 10);
    });

    it("preserves multi-character parameter identifiers like omega and k1", () => {
      // Arrange
      const compiled = compileMathExpression("amp * sin(omega * x + k1)");

      // Act
      const result = compiled.evaluate({ amp: 2, omega: Math.PI, x: 0.5, k1: 0 });

      // Assert
      expect(compiled.variables).toEqual(["amp", "k1", "omega", "x"]);
      expect(result).toBeCloseTo(2, 10);
    });

    it("resolves built-in constants pi, e, and tau without treating them as variables", () => {
      // Arrange
      const compiled = compileMathExpression("sin(pi / 2) + ln(e) + cos(tau)");

      // Act
      const result = compiled.evaluate();

      // Assert
      expect(compiled.variables).toEqual([]);
      expect(result).toBeCloseTo(3, 10);
    });

    it("handles implicit multiplication before whitelisted functions", () => {
      // Arrange
      const compiled = compileMathExpression("x sin(y) + 2 cos(x)");

      // Act
      const result = compiled.evaluate({ x: Math.PI, y: Math.PI / 2 });

      // Assert
      expect(result).toBeCloseTo(Math.PI * 1 + 2 * -1, 10);
    });
  });

  describe("whitelisted math functions", () => {
    it.each([
      ["sin(0)", 0],
      ["cos(0)", 1],
      ["tan(pi / 4)", 1],
      ["asin(1)", Math.PI / 2],
      ["acos(0)", Math.PI / 2],
      ["atan(1)", Math.PI / 4],
      ["atan2(1, 1)", Math.PI / 4],
      ["sinh(0)", 0],
      ["cosh(0)", 1],
      ["tanh(0)", 0],
      ["exp(2)", Math.exp(2)],
      ["ln(e^3)", 3],
      ["log(1000)", 3],
      ["sqrt(16)", 4],
      ["abs(-7.25)", 7.25],
      ["sign(-42)", -1],
      ["floor(3.9)", 3],
      ["ceil(3.1)", 4],
      ["min(5, -2)", -2],
      ["max(5, -2)", 5],
      ["clamp(10, 0, 4)", 4],
    ])("computes %s accurately", (expr, expected) => {
      // Arrange & Act
      const actual = compileMathExpression(expr).evaluate();

      // Assert
      expect(actual).toBeCloseTo(expected, 10);
    });
  });

  describe("domain poles and safe evaluation", () => {
    it.each([
      ["1 / x", { x: 0 }],
      ["sqrt(x)", { x: -4 }],
      ["ln(x)", { x: 0 }],
      ["ln(x)", { x: -1 }],
      ["x + y", { x: 2 }], // missing y
    ])("returns NaN on evaluate and fallback on evaluateSafe for %s", (expr, env) => {
      // Arrange
      const compiled = compileMathExpression(expr);

      // Act
      const raw = compiled.evaluate(env);
      const safe = compiled.evaluateSafe(env, 0);

      // Assert
      expect(Number.isNaN(raw)).toBe(true);
      expect(safe).toBe(0);
    });
  });

  describe("symbolic differentiation", () => {
    it.each([
      ["x^3 - 3*x*y^2", "x", { x: 1.3, y: -0.7 }],
      ["x^3 - 3*x*y^2", "y", { x: 1.3, y: -0.7 }],
      ["sin(x * y) * exp(-0.2 * x^2)", "x", { x: 0.9, y: 1.4 }],
      ["sin(x * y) * exp(-0.2 * x^2)", "y", { x: 0.9, y: 1.4 }],
      ["ln(x^2 + y^2 + 1) / sqrt(x^2 + 2)", "x", { x: 1.1, y: -0.8 }],
      ["atan(x / (y^2 + 1))", "x", { x: 0.5, y: 1.2 }],
      ["cosh(x) - sinh(y) + tanh(x + y)", "x", { x: 0.4, y: -0.3 }],
    ])("matches central-difference derivative for d/d%s (%s) within 1e-7", (expr, variable, env) => {
      // Arrange
      const ast = parseMathExpression(expr);
      const dAst = differentiateAst(ast, variable);
      const h = 1e-6;
      const envPlus = { ...env, [variable]: env[variable]! + h };
      const envMinus = { ...env, [variable]: env[variable]! - h };

      // Act
      const analytic = evaluateAst(dAst, env);
      const numeric = (evaluateAst(ast, envPlus) - evaluateAst(ast, envMinus)) / (2 * h);

      // Assert
      expect(Math.abs(analytic - numeric)).toBeLessThan(1e-7);
    });

    it("simplifies constant derivatives to zero", () => {
      // Arrange
      const ast = parseMathExpression("y^2 + sin(z)");

      // Act
      const dx = differentiateAst(ast, "x");

      // Assert
      expect(dx).toEqual({ type: "number", value: 0 });
      expect(collectVariables(dx)).toEqual([]);
    });
  });

  describe("security and parser hardening", () => {
    it.each([
      "",
      "   ",
      "__proto__",
      "constructor(1)",
      "window.alert(1)",
      "eval('1+1')",
      "Function('return 1')()",
      "process.exit(1)",
      "sin(1, 2)", // wrong arity
      "clamp(1, 2)", // wrong arity
      "unknownFn(x)",
      "x + * y",
      "(x + 1",
      "x + 1)",
      "x; alert(1)",
      "1 + [2]",
      "x".repeat(600), // exceeds max length
      "(".repeat(40) + "x" + ")".repeat(40), // exceeds max depth
    ])("rejects unsafe or malformed input: %j", (badInput) => {
      // Act & Assert
      expect(() => parseMathExpression(badInput)).toThrow(MathParseError);
    });

    it("survives a deterministic 1,000-expression XSS, syntax, and NaN fuzz suite without throwing uncaught errors", () => {
      // Arrange: deterministic PRNG (Mulberry32)
      let seed = 0x5eed1234;
      const rand = () => {
        seed |= 0;
        seed = (seed + 0x6d2b79f5) | 0;
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };

      const atoms = [
        "x",
        "y",
        "z",
        "0",
        "-1",
        "3.14",
        "pi",
        "e",
        "__proto__",
        "constructor",
        "<script>alert(1)</script>",
        "javascript:void(0)",
        "eval(x)",
        "Function(x)",
        "sin(x)",
        "cos(y)",
        "sqrt(x - y)",
        "ln(x)",
        "1/(x-x)",
        "(",
        ")",
        ";",
        "{}",
      ];
      const ops = ["+", "-", "*", "/", "^", " ", ""];

      let parsedCount = 0;
      let rejectedCount = 0;

      // Act
      for (let i = 0; i < 1000; i++) {
        const len = 1 + Math.floor(rand() * 7);
        let expr = "";
        for (let k = 0; k < len; k++) {
          expr += atoms[Math.floor(rand() * atoms.length)]!;
          if (k < len - 1) {
            expr += ops[Math.floor(rand() * ops.length)]!;
          }
        }

        try {
          const compiled = compileMathExpression(expr);
          parsedCount++;
          const safe = compiled.evaluateSafe({ x: 0.5, y: -0.5, z: 0 }, 0);
          expect(Number.isFinite(safe)).toBe(true);
        } catch (err) {
          expect(err).toBeInstanceOf(MathParseError);
          rejectedCount++;
        }
      }

      // Assert
      expect(parsedCount + rejectedCount).toBe(1000);
      expect(parsedCount).toBeGreaterThan(50);
      expect(rejectedCount).toBeGreaterThan(50);
    });
  });
});
