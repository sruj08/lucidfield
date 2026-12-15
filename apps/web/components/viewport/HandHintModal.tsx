"use client";

import { XMarkIcon } from "@heroicons/react/24/outline";
import type { ConceptSceneIR } from "@lucidfield/core";

interface HandHintModalProps {
  open: boolean;
  kind: ConceptSceneIR["kind"];
  onClose: () => void;
}

interface RealWorldPlateSpec {
  readonly title: string;
  readonly domainBadge: string;
  readonly realWorldSystem: string;
  readonly spatialCue: string;
  readonly engineeringNote: string;
}

const PLATE_SPECS: Record<ConceptSceneIR["kind"], RealWorldPlateSpec> = {
  STEREO_MOLECULE: {
    title: "Chiral Mirror-Hand Test & Receptor Binding",
    domainBadge: "PHARMACEUTICAL STEREOCHEMISTRY",
    realWorldSystem: "Enantioselective Enzyme Binding Pocket (L-DOPA / Ibuprofen)",
    spatialCue:
      "Align two substituents across the mirror plane: the remaining two tetrahedral bonds invert parity, proving why no proper 3D rotation in SO(3) can superimpose (R) onto (S).",
    engineeringNote:
      "Biological receptors are chiral protein pockets: (S)-ibuprofen binds COX-2 100× more potently than its mirror (R) enantiomer because three-point docking rejects inverted geometry.",
  },
  VECTOR_FIELD: {
    title: "Right-Hand Rule & Solenoid Magnetic Curl",
    domainBadge: "ELECTRODYNAMICS & MRI HARDWARE",
    realWorldSystem: "3-Tesla MRI Superconducting Bore & Induction Stator",
    spatialCue:
      "Align curved right-hand fingers along the cobalt RK4 streamlines; the extended axial vector points directly along local curl (∇×F) and turbine spin.",
    engineeringNote:
      "In an MRI RF coil and AC induction motor, closed circulating magnetic flux links axial current density J via Ampère–Maxwell's curl law (∇×B = μ₀J).",
  },
  LINEAR_TRANSFORM: {
    title: "Right-Hand Rule Principal Eigen-Frame",
    domainBadge: "AEROSPACE & STRUCTURAL MECHANICS",
    realWorldSystem: "Spacecraft Moment-of-Inertia Tensor & Principal Stress Axes",
    spatialCue:
      "As matrix A deforms the unit sphere into an ellipsoid, its three orthogonal meridian axes trace the invariant eigenvectors where Av stays strictly parallel to v.",
    engineeringNote:
      "Satellites spin stably without nutation wobble only around their principal eigen-axes of inertia; structural engineers align rebar along principal stress eigenvectors.",
  },
  SCALAR_SURFACE: {
    title: "Hyperbolic Shell & Steepest-Ascent Normal",
    domainBadge: "ARCHITECTURAL SHELLS & OPTIMIZATION",
    realWorldSystem: "Félix Candela Thin-Shell Concrete Roofs & SGD Loss Landscapes",
    spatialCue:
      "The etched polar disc rides tangent to the surface while the crimson gradient vector ∇f points orthogonally across topographic isolines toward steepest ascent.",
    engineeringNote:
      "Hyperbolic paraboloid roofs carry loads in pure membrane compression/tension along opposite curvature axes—built entirely from straight timber formwork lines.",
  },
  WAVE_FOURIER: {
    title: "Harmonic Overtone Synthesis & Phase Comb",
    domainBadge: "ACOUSTICS & 5G OFDM SIGNALS",
    realWorldSystem: "Concert Violin Spectral Timbre & Optical Fiber Multiplexing",
    spatialCue:
      "Each translucent rear ribbon oscillates at an integer spatial harmonic n·k₀; the front comb pins sum their instantaneous phasors into a sharp composite waveform.",
    engineeringNote:
      "Parseval's theorem guarantees total signal power equals the sum of individual orthogonal mode energies—enabling Wi-Fi 7 & 5G OFDM to pack thousands of subcarriers without crosstalk.",
  },
};

function TechnicalPlateGraphic({ kind }: { kind: ConceptSceneIR["kind"] }) {
  return (
    <svg
      viewBox="0 0 420 196"
      className="w-full h-auto block select-none"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <pattern id="cad-grid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#cbd5e1" strokeWidth="0.6" />
        </pattern>
        <radialGradient id="plate-glow" cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#f8fafc" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="420" height="196" rx="18" fill="#f8fafc" />
      <rect width="420" height="196" rx="18" fill="url(#cad-grid)" opacity="0.7" />
      <rect width="420" height="196" rx="18" fill="url(#plate-glow)" />

      {/* Precision CAD corner registration marks */}
      <path d="M14 26 V14 H26 M394 14 H406 V26 M14 170 V182 H26 M394 182 H406 V170" stroke="#94a3b8" strokeWidth="1.2" />

      {kind === "STEREO_MOLECULE" ? (
        <g>
          {/* Mirror plane axis */}
          <line x1="210" y1="18" x2="210" y2="178" stroke="#0b57d0" strokeWidth="1.6" strokeDasharray="5 4" />
          <rect x="182" y="14" width="56" height="18" rx="9" fill="#ffffff" stroke="#cbd5e1" />
          <text x="210" y="26" textAnchor="middle" fill="#0b57d0" fontSize="9.5" fontWeight="600">σ MIRROR</text>

          {/* Left tetrahedral stereocenter (R) */}
          <line x1="114" y1="92" x2="114" y2="42" stroke="#334155" strokeWidth="3" />
          <line x1="114" y1="92" x2="64" y2="128" stroke="#334155" strokeWidth="3" />
          <line x1="114" y1="92" x2="162" y2="124" stroke="#0b57d0" strokeWidth="3.5" />
          <line x1="114" y1="92" x2="92" y2="144" stroke="#64748b" strokeWidth="2" strokeDasharray="3 3" />
          <circle cx="114" cy="92" r="13" fill="#334155" />
          <circle cx="114" cy="38" r="11" fill="#d97706" />
          <circle cx="60" cy="130" r="10" fill="#15803d" />
          <circle cx="166" cy="126" r="10" fill="#0f766e" />
          <circle cx="90" cy="146" r="7.5" fill="#94a3b8" />
          <text x="114" y="96" textAnchor="middle" fill="#ffffff" fontSize="9.5" fontWeight="600">C*</text>
          <text x="114" y="172" textAnchor="middle" fill="#0f172a" fontSize="11" fontWeight="600">(R)-Enantiomer · Fits Receptor</text>

          {/* Right inverted tetrahedral stereocenter (S) */}
          <line x1="306" y1="92" x2="306" y2="42" stroke="#334155" strokeWidth="3" />
          <line x1="306" y1="92" x2="356" y2="128" stroke="#334155" strokeWidth="3" />
          <line x1="306" y1="92" x2="258" y2="124" stroke="#0b57d0" strokeWidth="3.5" />
          <line x1="306" y1="92" x2="328" y2="144" stroke="#64748b" strokeWidth="2" strokeDasharray="3 3" />
          <circle cx="306" cy="92" r="13" fill="#334155" />
          <circle cx="306" cy="38" r="11" fill="#d97706" />
          <circle cx="360" cy="130" r="10" fill="#15803d" />
          <circle cx="254" cy="126" r="10" fill="#0f766e" />
          <circle cx="330" cy="146" r="7.5" fill="#94a3b8" />
          <text x="306" y="96" textAnchor="middle" fill="#ffffff" fontSize="9.5" fontWeight="600">C*</text>
          <text x="306" y="172" textAnchor="middle" fill="#e11d48" fontSize="11" fontWeight="600">(S)-Mirror · Steric Clash</text>
        </g>
      ) : kind === "SCALAR_SURFACE" ? (
        <g>
          {/* Isometric hyperbolic paraboloid architectural shell */}
          <path
            d="M72 132 Q 142 54, 210 96 T 348 64 Q 280 122, 210 96 T 72 132 Z"
            fill="#dbeafe"
            fillOpacity="0.65"
            stroke="#0b57d0"
            strokeWidth="2"
          />
          {/* Ruled structural generator lines (Candela timber lines) */}
          <line x1="106" y1="110" x2="296" y2="78" stroke="#0b57d0" strokeOpacity="0.45" strokeWidth="1.2" />
          <line x1="138" y1="92" x2="322" y2="92" stroke="#0b57d0" strokeOpacity="0.45" strokeWidth="1.2" />
          <line x1="176" y1="76" x2="250" y2="124" stroke="#0f766e" strokeOpacity="0.45" strokeWidth="1.2" />
          {/* Saddle critical probe & tangent vectors */}
          <ellipse cx="210" cy="96" rx="44" ry="18" fill="#0f766e" fillOpacity="0.14" stroke="#0f766e" strokeWidth="1.5" />
          <line x1="210" y1="96" x2="210" y2="34" stroke="#0f766e" strokeWidth="2.6" />
          <polygon points="210,24 204,36 216,36" fill="#0f766e" />
          <line x1="210" y1="96" x2="278" y2="74" stroke="#e11d48" strokeWidth="2.8" />
          <polygon points="288,71 274,69 278,80" fill="#e11d48" />
          <circle cx="210" cy="96" r="5.5" fill="#0f766e" />
          <text x="220" y="34" fill="#0f766e" fontSize="11" fontWeight="600">Surface Normal n̂</text>
          <text x="274" y="63" fill="#e11d48" fontSize="11" fontWeight="600">Steepest Ascent ∇f</text>
          <text x="210" y="174" textAnchor="middle" fill="#334155" fontSize="11" fontWeight="500">
            Thin-Shell Hyperbolic Paraboloid · Principal Curvatures κ₁ &gt; 0, κ₂ &lt; 0
          </text>
        </g>
      ) : kind === "WAVE_FOURIER" ? (
        <g>
          {/* Harmonics + Composite Square Synthesis */}
          <line x1="36" y1="98" x2="384" y2="98" stroke="#94a3b8" strokeWidth="1.2" />
          <path
            d="M44 98 C 86 24, 128 24, 170 98 C 212 172, 254 172, 296 98 C 338 24, 360 44, 380 98"
            stroke="#0f766e"
            strokeWidth="1.6"
            strokeDasharray="4 3"
          />
          <path
            d="M44 98 C 58 64, 72 132, 86 98 C 100 64, 114 132, 128 98 C 142 64, 156 132, 170 98 C 184 64, 198 132, 212 98 C 226 64, 240 132, 254 98 C 268 64, 282 132, 296 98"
            stroke="#d97706"
            strokeWidth="1.4"
            opacity="0.75"
          />
          <path
            d="M44 98 L 54 46 L 160 46 L 170 98 L 180 150 L 286 150 L 296 98 L 306 46 L 376 46"
            stroke="#0b57d0"
            strokeWidth="2.8"
          />
          <text x="58" y="34" fill="#0b57d0" fontSize="11" fontWeight="600">Composite Σ Aₙ sin(nωt)</text>
          <text x="266" y="34" fill="#0f766e" fontSize="11" fontWeight="600">n = 1, 3, 5… Orthogonal Modes</text>
          <text x="210" y="176" textAnchor="middle" fill="#334155" fontSize="11" fontWeight="500">
            Parseval Spectral Decomposition · Acoustic &amp; OFDM Subcarrier Orthogonality
          </text>
        </g>
      ) : (
        <g>
          {/* Isometric Solenoid / Eigen Gyroscope Right-Hand Rule */}
          <ellipse cx="210" cy="116" rx="104" ry="34" fill="#dbeafe" fillOpacity="0.35" stroke="#0b57d0" strokeWidth="2.2" />
          <ellipse cx="210" cy="116" rx="64" ry="20" stroke="#0b57d0" strokeWidth="1.5" strokeDasharray="6 4" />
          <polygon points="310,110 320,118 306,123" fill="#0b57d0" />
          <polygon points="110,122 100,114 114,109" fill="#0b57d0" />

          {/* Invariant Axial Vector / Curl Vector */}
          <line x1="210" y1="152" x2="210" y2="30" stroke="#0f766e" strokeWidth="3.6" strokeLinecap="round" />
          <polygon points="210,18 201,34 219,34" fill="#0f766e" />
          <circle cx="210" cy="116" r="6" fill="#d97706" />

          <text x="224" y="32" fill="#0f766e" fontSize="11.5" fontWeight="600">
            {kind === "LINEAR_TRANSFORM" ? "Principal Eigen-Axis (Av = λv)" : "Axial Curl Vector (∇×B = μ₀J)"}
          </text>
          <text x="210" y="174" textAnchor="middle" fill="#0b57d0" fontSize="11" fontWeight="600">
            {kind === "LINEAR_TRANSFORM"
              ? "Orthogonal Rotational Plane · Gyroscopic Principal Frame"
              : "Right-Hand Circulation Loop · Superconducting MRI Solenoid"}
          </text>
        </g>
      )}
    </svg>
  );
}

export function HandHintModal({ open, kind, onClose }: HandHintModalProps) {
  if (!open) return null;

  const spec = PLATE_SPECS[kind];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={spec.title}
      data-testid="hand-hint-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/28 backdrop-blur-sm p-4 animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[520px] rounded-[28px] bg-[#ffffff] shadow-gemini-l2 p-6 space-y-4 text-[#1f1f1f]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <span className="inline-block text-[11px] leading-[15px] font-[600] tracking-[0.04em] text-[#0b57d0]">
              {spec.domainBadge}
            </span>
            <h2 className="text-[20px] leading-[26px] font-[450] tracking-[-0.01em] text-[#1f1f1f]">
              {spec.title}
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close hand hint"
            onClick={onClose}
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#595959] hover:bg-[#f2f0f0] transition-colors duration-150 shrink-0"
          >
            <XMarkIcon className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <TechnicalPlateGraphic kind={kind} />

        <div className="space-y-2.5 pt-0.5">
          <p className="text-[14px] leading-[22px] text-[#1f1f1f]">
            {spec.spatialCue}
          </p>
          <div className="rounded-[18px] bg-[#faf9f9] px-4 py-3 space-y-1">
            <div className="text-[12px] leading-[16px] font-[540] text-[#0f766e]">
              Real-World System · {spec.realWorldSystem}
            </div>
            <p className="text-[13px] leading-[20px] text-[#444746]">
              {spec.engineeringNote}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
