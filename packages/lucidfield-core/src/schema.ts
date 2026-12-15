import { z } from "zod";
import { parseMathExpression } from "./astParser";

// Enforce strict zero-eval / CSP-safe execution in Zod v4 (prevents Firefox CSP eval probe warnings)
z.config({ jitless: true });

export const OKABE_ITO_INK = {
  cobalt: "#0B57D0",
  teal: "#0F766E",
  amber: "#D97706",
  crimson: "#E11D48",
  violet: "#7C3AED",
} as const;

export type OkabeItoHex = (typeof OKABE_ITO_INK)[keyof typeof OKABE_ITO_INK];

const SAFE_SYMBOL_ID_RE = /^sym-[a-z0-9-]+$/;
const SAFE_LATEX_DISALLOWED_RE = /<script|javascript:|onerror=|onload=|\\write|\\input|\\include/i;
const HTML_CLASS_RE = /\\htmlClass\{([^}]*)\}/g;

export const SafeMathExpressionSchema = z
  .string()
  .trim()
  .min(1, "Math expression cannot be empty")
  .max(512, "Math expression exceeds 512 characters")
  .superRefine((expr, ctx) => {
    try {
      parseMathExpression(expr);
    } catch (err) {
      ctx.addIssue({
        code: "custom",
        message: err instanceof Error ? err.message : "Invalid math expression",
      });
    }
  });

export const SafeLatexSchema = z
  .string()
  .trim()
  .min(1)
  .max(1024)
  .superRefine((latex, ctx) => {
    if (SAFE_LATEX_DISALLOWED_RE.test(latex)) {
      ctx.addIssue({
        code: "custom",
        message: "Disallowed directive or HTML in LaTeX expression",
      });
      return;
    }
    let match: RegExpExecArray | null;
    HTML_CLASS_RE.lastIndex = 0;
    while ((match = HTML_CLASS_RE.exec(latex)) !== null) {
      const cls = match[1] ?? "";
      if (!SAFE_SYMBOL_ID_RE.test(cls)) {
        ctx.addIssue({
          code: "custom",
          message: `Invalid \\htmlClass target "${cls}" — must match ^sym-[a-z0-9-]+$`,
        });
      }
    }
  });

export const CourseTagSchema = z.enum([
  "Calculus III",
  "Linear Algebra",
  "Electromagnetism",
  "Waves & Signals",
  "Organic Chemistry",
  "Differential Equations",
]);

export const SymbolBindingSchema = z.object({
  id: z.string().regex(SAFE_SYMBOL_ID_RE, "Symbol binding id must match ^sym-[a-z0-9-]+$"),
  latexSymbol: z.string().min(1).max(64),
  label: z.string().min(1).max(80),
  colorHex: z.enum([
    OKABE_ITO_INK.cobalt,
    OKABE_ITO_INK.teal,
    OKABE_ITO_INK.amber,
    OKABE_ITO_INK.crimson,
    OKABE_ITO_INK.violet,
  ]),
  meshTargetId: z.string().min(1).max(64),
  parameterId: z.string().min(1).max(64).optional(),
});

export const SceneParameterSchema = z
  .object({
    id: z.string().regex(/^[a-zA-Z][a-zA-Z0-9_]*$/, "Parameter id must be a valid math identifier"),
    label: z.string().min(1).max(60),
    symbol: z.string().min(1).max(24),
    value: z.number().finite(),
    min: z.number().finite(),
    max: z.number().finite(),
    step: z.number().positive().finite(),
    unit: z.string().max(16).optional(),
    isPrimary: z.boolean(),
  })
  .refine((p) => p.min < p.max, { message: "Parameter min must be less than max" })
  .refine((p) => p.value >= p.min && p.value <= p.max, {
    message: "Parameter value must lie within [min, max]",
  });

export const SocraticSnagStepSchema = z.object({
  oneNextActionPrompt: z
    .string()
    .trim()
    .min(8)
    .refine((text) => text.split(/\s+/).filter(Boolean).length <= 55, {
      message: "Socratic next-step prompt must be <= 55 words (Ryze no-fluff constraint)",
    }),
  targetHint: z.string().trim().min(4).max(160),
  successCondition: z.string().trim().max(120).optional(),
});

const BaseSceneFields = {
  id: z.string().regex(/^[a-z0-9-]+$/, "Scene id must be kebab-case"),
  title: z.string().trim().min(2).max(120),
  courseTag: CourseTagSchema,
  summary: z.string().trim().min(8).max(280),
  latexEquation: SafeLatexSchema,
  symbolBindings: z.array(SymbolBindingSchema).min(1).max(8),
  parameters: z.array(SceneParameterSchema).min(1).max(6),
  socraticSnagStep: SocraticSnagStepSchema,
  llmRawConfidence: z.number().min(0).max(1),
  assumptionsDisclosed: z.array(z.string().trim().min(3).max(200)).max(8),
  sourceUrl: z.string().url().startsWith("https://").optional(),
};

const Vec3TupleSchema = z.tuple([z.number().finite(), z.number().finite(), z.number().finite()]);

export const ScalarSurfaceSceneSchema = z.object({
  ...BaseSceneFields,
  kind: z.literal("SCALAR_SURFACE"),
  fxy: SafeMathExpressionSchema,
  domain: z
    .object({
      xMin: z.number().finite().min(-20).max(20),
      xMax: z.number().finite().min(-20).max(20),
      yMin: z.number().finite().min(-20).max(20),
      yMax: z.number().finite().min(-20).max(20),
    })
    .refine((d) => d.xMin < d.xMax && d.yMin < d.yMax, {
      message: "Domain mins must be less than domain maxes",
    }),
  resolution: z.number().int().min(16).max(96).default(44),
  probe: z.object({
    x: z.number().finite(),
    y: z.number().finite(),
  }),
  showGradientArrow: z.boolean().default(true),
  showTangentPlane: z.boolean().default(true),
  showLevelContours: z.boolean().default(true),
});

export const VectorFieldSceneSchema = z.object({
  ...BaseSceneFields,
  kind: z.literal("VECTOR_FIELD"),
  fx: SafeMathExpressionSchema,
  fy: SafeMathExpressionSchema,
  fz: SafeMathExpressionSchema,
  domain: z
    .object({
      min: z.number().finite().min(-12).max(0),
      max: z.number().finite().min(0).max(12),
    })
    .refine((d) => d.min < d.max, { message: "Vector field domain min must be < max" }),
  density: z.number().int().min(3).max(8).default(5),
  streamlineSeeds: z.array(Vec3TupleSchema).min(1).max(24),
  probe: z.object({
    x: z.number().finite(),
    y: z.number().finite(),
    z: z.number().finite(),
  }),
  showCurlRings: z.boolean().default(true),
  showStreamlines: z.boolean().default(true),
});

export const Matrix3x3Schema = z.tuple([Vec3TupleSchema, Vec3TupleSchema, Vec3TupleSchema]);

export const LinearTransformSceneSchema = z.object({
  ...BaseSceneFields,
  kind: z.literal("LINEAR_TRANSFORM"),
  matrix3x3: Matrix3x3Schema,
  morphT: z.number().min(0).max(1).default(1),
  probeVector: Vec3TupleSchema,
  showUnitSphere: z.boolean().default(true),
  showEigenvectors: z.boolean().default(true),
  gridRange: z.number().int().min(1).max(4).default(2),
});

export const WaveHarmonicSchema = z.object({
  n: z.number().int().min(1).max(24),
  amplitude: z.number().finite().min(-5).max(5),
  phase: z.number().finite().min(-Math.PI * 2).max(Math.PI * 2),
  frequencyScale: z.number().positive().finite().max(10).default(1),
});

export const WaveFourierSceneSchema = z.object({
  ...BaseSceneFields,
  kind: z.literal("WAVE_FOURIER"),
  harmonics: z.array(WaveHarmonicSchema).min(1).max(12),
  waveSpeed: z.number().finite().min(0).max(10).default(1.4),
  damping: z.number().finite().min(0).max(2).default(0),
  domainLength: z.number().positive().finite().min(2).max(20).default(8),
  showComponents: z.boolean().default(true),
  is2DMembrane: z.boolean().default(false),
});

export const AtomElementSchema = z.enum(["C", "H", "O", "N", "F", "Cl", "Br", "I", "S", "P"]);

export const MoleculeAtomSchema = z.object({
  id: z.string().min(1).max(16),
  element: AtomElementSchema,
  position: Vec3TupleSchema,
  priority: z.number().int().min(1).max(4).optional(),
  chiralCenter: z.boolean().optional(),
});

export const MoleculeBondSchema = z.object({
  from: z.string().min(1).max(16),
  to: z.string().min(1).max(16),
  order: z.union([z.literal(1), z.literal(2), z.literal(3)]).default(1),
});

export const StereoMoleculeSceneSchema = z.object({
  ...BaseSceneFields,
  kind: z.literal("STEREO_MOLECULE"),
  atoms: z.array(MoleculeAtomSchema).min(2).max(64),
  bonds: z.array(MoleculeBondSchema).min(1).max(128),
  showMirrorPlane: z.boolean().default(true),
  mirrorOffset: z.number().finite().min(0).max(6).default(2.6),
  enantiomerRotationDeg: z.number().finite().min(-180).max(180).default(0),
  chiralConfiguration: z.enum(["R", "S", "ACHIRAL"]),
});

export const ConceptSceneIRSchema = z.discriminatedUnion("kind", [
  ScalarSurfaceSceneSchema,
  VectorFieldSceneSchema,
  LinearTransformSceneSchema,
  WaveFourierSceneSchema,
  StereoMoleculeSceneSchema,
]);

export type CourseTag = z.infer<typeof CourseTagSchema>;
export type SymbolBinding = z.infer<typeof SymbolBindingSchema>;
export type SceneParameter = z.infer<typeof SceneParameterSchema>;
export type SocraticSnagStep = z.infer<typeof SocraticSnagStepSchema>;
export type ScalarSurfaceSceneIR = z.infer<typeof ScalarSurfaceSceneSchema>;
export type VectorFieldSceneIR = z.infer<typeof VectorFieldSceneSchema>;
export type LinearTransformSceneIR = z.infer<typeof LinearTransformSceneSchema>;
export type WaveFourierSceneIR = z.infer<typeof WaveFourierSceneSchema>;
export type StereoMoleculeSceneIR = z.infer<typeof StereoMoleculeSceneSchema>;
export type ConceptSceneIR = z.infer<typeof ConceptSceneIRSchema>;
export type SceneKind = ConceptSceneIR["kind"];
