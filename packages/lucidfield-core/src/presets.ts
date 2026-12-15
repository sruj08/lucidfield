import { type ConceptSceneIR, OKABE_ITO_INK } from "./schema";

export const CANONICAL_STEM_PRESETS: readonly ConceptSceneIR[] = [
  // 1. LINEAR_TRANSFORM — Featured Hero Lab #1
  {
    id: "eigen-morph-3d",
    kind: "LINEAR_TRANSFORM",
    title: "Eigen-Morph 3D Lattice",
    courseTag: "Linear Algebra",
    summary: "Stretch 3D space through a symmetric matrix and discover the axes that never rotate off their own span.",
    latexEquation: "A \\htmlClass{sym-v}{\\vec{v}} = \\htmlClass{sym-lambda}{\\lambda_1} \\htmlClass{sym-v}{\\vec{v}}, \\quad \\det(A) = \\lambda_1 \\lambda_2 \\lambda_3",
    symbolBindings: [
      { id: "sym-lambda", latexSymbol: "\\lambda_1", label: "Primary stretch", colorHex: OKABE_ITO_INK.cobalt, meshTargetId: "eigen-axis-0", parameterId: "lambda1" },
      { id: "sym-v", latexSymbol: "\\vec{v}", label: "Draggable probe vector", colorHex: OKABE_ITO_INK.teal, meshTargetId: "probe-vector" },
    ],
    parameters: [
      { id: "lambda1", label: "λ₁ Stretch", symbol: "λ₁", value: 1.9, min: -2.0, max: 3.0, step: 0.1, isPrimary: true },
      { id: "morphT", label: "Morph Progress", symbol: "t", value: 1.0, min: 0, max: 1, step: 0.02, isPrimary: false },
    ],
    matrix3x3: [
      [1.9, 0.35, 0],
      [0.35, 1.1, 0],
      [0, 0, 0.75],
    ],
    morphT: 1,
    probeVector: [1.1, 0.55, 0],
    showUnitSphere: true,
    showEigenvectors: true,
    gridRange: 2,
    socraticSnagStep: {
      oneNextActionPrompt: "Drag the teal vector tip until it aligns cleanly with the cobalt transformed image. Notice the amber invariant axis glow.",
      targetHint: "When Av points parallel to v, v is an eigenvector and its length ratio is λ.",
      successCondition: "Alignment >= 99.8%",
    },
    llmRawConfidence: 0.99,
    assumptionsDisclosed: ["Real symmetric 3x3 linear map guaranteeing three orthogonal real eigen-axes."],
  },

  // 2. SCALAR_SURFACE — Featured Hero Lab #2
  {
    id: "calc3-saddle",
    kind: "SCALAR_SURFACE",
    title: "Calc III Hyperbolic Saddle",
    courseTag: "Calculus III",
    summary: "Why a critical point with zero gradient can rise along one ridge and fall along the perpendicular valley.",
    latexEquation: "f(x, y) = \\htmlClass{sym-a}{a} x^2 - y^2, \\quad \\htmlClass{sym-grad}{\\nabla f} = (2ax, -2y)",
    symbolBindings: [
      { id: "sym-a", latexSymbol: "a", label: "x-curvature", colorHex: OKABE_ITO_INK.cobalt, meshTargetId: "surface-mesh", parameterId: "a" },
      { id: "sym-grad", latexSymbol: "\\nabla f", label: "Gradient vector", colorHex: OKABE_ITO_INK.crimson, meshTargetId: "gradient-arrow" },
    ],
    parameters: [
      { id: "a", label: "x-Curvature", symbol: "a", value: 0.65, min: -1.5, max: 1.5, step: 0.05, isPrimary: true },
    ],
    fxy: "a * x^2 - 0.55 * y^2",
    domain: { xMin: -2, xMax: 2, yMin: -2, yMax: 2 },
    resolution: 44,
    probe: { x: 0.9, y: 0.6 },
    showGradientArrow: true,
    showTangentPlane: true,
    showLevelContours: true,
    socraticSnagStep: {
      oneNextActionPrompt: "Drag the teal probe straight toward the origin (0, 0). Watch the crimson gradient shrink to zero while the surface curves both up and down.",
      targetHint: "Flip a from positive to negative to turn the saddle into an elliptic paraboloid bowl.",
    },
    llmRawConfidence: 0.99,
    assumptionsDisclosed: ["Smooth C∞ quadratic form evaluated on [-2, 2]^2."],
  },

  // 3. VECTOR_FIELD — Featured Hero Lab #3
  {
    id: "maxwell-curl",
    kind: "VECTOR_FIELD",
    title: "Maxwell Magnetic Curl Vortex",
    courseTag: "Electromagnetism",
    summary: "Visualize steady rotational circulation around a current-carrying axis and probe constant axial curl.",
    latexEquation: "\\vec{B}(x,y,z) = (-\\htmlClass{sym-omega}{\\omega} y, \\htmlClass{sym-omega}{\\omega} x, 0), \\quad \\htmlClass{sym-curl}{\\nabla \\times \\vec{B}} = (0, 0, 2\\omega)",
    symbolBindings: [
      { id: "sym-omega", latexSymbol: "\\omega", label: "Circulation strength", colorHex: OKABE_ITO_INK.cobalt, meshTargetId: "streamlines", parameterId: "omega" },
      { id: "sym-curl", latexSymbol: "\\nabla \\times \\vec{B}", label: "Curl paddle probe", colorHex: OKABE_ITO_INK.teal, meshTargetId: "curl-probe" },
    ],
    parameters: [
      { id: "omega", label: "Circulation ω", symbol: "ω", value: 1.1, min: -2.5, max: 2.5, step: 0.1, isPrimary: true },
    ],
    fx: "-omega * y",
    fy: "omega * x",
    fz: "0",
    domain: { min: -2, max: 2 },
    density: 5,
    streamlineSeeds: [
      [0.75, 0, 0],
      [1.35, 0, 0],
      [1.1, 0, 0.8],
      [1.1, 0, -0.8],
    ],
    probe: { x: 1.1, y: 0.3, z: 0 },
    showCurlRings: true,
    showStreamlines: true,
    socraticSnagStep: {
      oneNextActionPrompt: "Drag the teal curl probe outward from the center. Does its spin rate change in a uniform-current interior field?",
      targetHint: "Uniform rotational flow has constant ∇×B = 2ω everywhere, independent of radius.",
    },
    llmRawConfidence: 0.99,
    assumptionsDisclosed: ["Idealized uniform current density interior magnetic field; divergence-free everywhere."],
  },

  // 4. WAVE_FOURIER — Featured Hero Lab #4
  {
    id: "fourier-square",
    kind: "WAVE_FOURIER",
    title: "Fourier Harmonic Synthesis",
    courseTag: "Waves & Signals",
    summary: "Watch smooth odd sine harmonics stack in 3D space to carve sharp square-wave edges.",
    latexEquation: "u(x,t) = \\sum_{k=1}^{N} \\frac{\\htmlClass{sym-amp}{A_1}}{2k-1} \\sin\\!\\left((2k-1)kx - \\omega_k t\\right)",
    symbolBindings: [
      { id: "sym-amp", latexSymbol: "A_1", label: "Fundamental amplitude", colorHex: OKABE_ITO_INK.cobalt, meshTargetId: "wave-ribbon", parameterId: "amp" },
    ],
    parameters: [
      { id: "modes", label: "Harmonic Terms", symbol: "N", value: 4, min: 1, max: 6, step: 1, isPrimary: true },
      { id: "amp", label: "Fundamental A₁", symbol: "A₁", value: 1.0, min: 0.2, max: 1.8, step: 0.1, isPrimary: false },
    ],
    harmonics: [
      { n: 1, amplitude: 1.0, phase: 0, frequencyScale: 1 },
      { n: 3, amplitude: 0.3333, phase: 0, frequencyScale: 1 },
      { n: 5, amplitude: 0.2, phase: 0, frequencyScale: 1 },
      { n: 7, amplitude: 0.1429, phase: 0, frequencyScale: 1 },
      { n: 9, amplitude: 0.1111, phase: 0, frequencyScale: 1 },
      { n: 11, amplitude: 0.0909, phase: 0, frequencyScale: 1 },
    ],
    waveSpeed: 1.2,
    damping: 0,
    domainLength: 8,
    showComponents: true,
    is2DMembrane: false,
    socraticSnagStep: {
      oneNextActionPrompt: "Slide Harmonic Terms from 1 up to 6 and notice the steepening edge plus the persistent Gibbs overshoot corner.",
      targetHint: "Higher odd frequencies sharpen transitions without eliminating the ~9% Gibbs ripple.",
    },
    llmRawConfidence: 0.98,
    assumptionsDisclosed: ["Finite-term odd Fourier truncation on periodic domain L = 8."],
  },

  // 5. STEREO_MOLECULE — Featured Hero Lab #5
  {
    id: "orgo-chiral-rs",
    kind: "STEREO_MOLECULE",
    title: "R/S Enantiomer Chirality",
    courseTag: "Organic Chemistry",
    summary: "Bring a tetrahedral stereocenter into its mirror reflection and prove why no 3D rotation can superimpose them.",
    latexEquation: "\\text{CHBrClF} \\; (\\htmlClass{sym-center}{R}) \\;\\not\\cong\\; \\text{Mirror } (S)",
    symbolBindings: [
      { id: "sym-center", latexSymbol: "R", label: "Chiral sp³ carbon", colorHex: OKABE_ITO_INK.violet, meshTargetId: "atom-C1" },
    ],
    parameters: [
      { id: "mirrorOffset", label: "Mirror Distance", symbol: "d", value: 2.8, min: 0, max: 4.5, step: 0.1, unit: "Å", isPrimary: true },
      { id: "rotationDeg", label: "Enantiomer Twist", symbol: "θ", value: 0, min: -180, max: 180, step: 5, unit: "°", isPrimary: false },
    ],
    atoms: [
      { id: "C1", element: "C", position: [0, 0, 0], chiralCenter: true },
      { id: "Br", element: "Br", position: [1.12, 1.12, 1.12], priority: 1 },
      { id: "Cl", element: "Cl", position: [-1.02, -1.02, 1.02], priority: 2 },
      { id: "F", element: "F", position: [-0.78, 0.78, -0.78], priority: 3 },
      { id: "H", element: "H", position: [0.63, -0.63, -0.63], priority: 4 },
    ],
    bonds: [
      { from: "C1", to: "Br", order: 1 },
      { from: "C1", to: "Cl", order: 1 },
      { from: "C1", to: "F", order: 1 },
      { from: "C1", to: "H", order: 1 },
    ],
    showMirrorPlane: true,
    mirrorOffset: 2.8,
    enantiomerRotationDeg: 0,
    chiralConfiguration: "R",
    socraticSnagStep: {
      oneNextActionPrompt: "Slide Mirror Distance to 0 Å and twist the reflected enantiomer. Notice two substituents match while the other two stay swapped.",
      targetHint: "Four distinct tetrahedral groups make Kabsch SO(3) mirror RMSD strictly positive.",
    },
    llmRawConfidence: 0.99,
    assumptionsDisclosed: ["Idealized 109.5° sp³ tetrahedral geometry with realistic C–X covalent bond lengths."],
  },

  // 6. SCALAR_SURFACE — Gaussian Peak
  {
    id: "calc3-gaussian-peak",
    kind: "SCALAR_SURFACE",
    title: "Gaussian Bell & Steepest Ascent",
    courseTag: "Calculus III",
    summary: "Explore how gradient arrows always point orthogonally across circular level curves toward a global maximum.",
    latexEquation: "f(x,y) = \\htmlClass{sym-a}{a}\\, e^{-(x^2 + y^2)}",
    symbolBindings: [
      { id: "sym-a", latexSymbol: "a", label: "Peak height", colorHex: OKABE_ITO_INK.cobalt, meshTargetId: "surface-mesh", parameterId: "a" },
    ],
    parameters: [
      { id: "a", label: "Peak Height", symbol: "a", value: 1.8, min: -2, max: 2.5, step: 0.1, isPrimary: true },
    ],
    fxy: "a * exp(-(x^2 + y^2))",
    domain: { xMin: -2.2, xMax: 2.2, yMin: -2.2, yMax: 2.2 },
    resolution: 44,
    probe: { x: 0.7, y: 0.5 },
    showGradientArrow: true,
    showTangentPlane: true,
    showLevelContours: true,
    socraticSnagStep: {
      oneNextActionPrompt: "Move the probe around a circle of constant radius and watch the crimson gradient stay pointed straight at the summit.",
      targetHint: "At r = 1/sqrt(2), the radial slope reaches its steepest inflection ring.",
    },
    llmRawConfidence: 0.99,
    assumptionsDisclosed: ["Radially symmetric smooth Gaussian surface over [-2.2, 2.2]^2."],
  },

  // 7. SCALAR_SURFACE — Radial Ripple Interference
  {
    id: "calc3-ripple-interference",
    kind: "SCALAR_SURFACE",
    title: "Radial Standing Ripple Surface",
    courseTag: "Calculus III",
    summary: "Inspect concentric ridges, troughs, and zero-gradient rings on a radially oscillatory scalar field.",
    latexEquation: "f(x,y) = \\htmlClass{sym-a}{a}\\, \\sin\\!\\left(2\\sqrt{x^2 + y^2 + 0.1}\\right)",
    symbolBindings: [
      { id: "sym-a", latexSymbol: "a", label: "Ripple amplitude", colorHex: OKABE_ITO_INK.cobalt, meshTargetId: "surface-mesh", parameterId: "a" },
    ],
    parameters: [
      { id: "a", label: "Amplitude", symbol: "a", value: 0.9, min: 0.1, max: 1.8, step: 0.1, isPrimary: true },
    ],
    fxy: "a * sin(2 * sqrt(x^2 + y^2 + 0.1))",
    domain: { xMin: -2.4, xMax: 2.4, yMin: -2.4, yMax: 2.4 },
    resolution: 48,
    probe: { x: 1.0, y: 0.4 },
    showGradientArrow: true,
    showTangentPlane: true,
    showLevelContours: true,
    socraticSnagStep: {
      oneNextActionPrompt: "Slide the probe radially outward from crest to trough and observe the tangent disc rock flat at each ring.",
      targetHint: "Smooth +0.1 epsilon keeps the radial derivative continuous at the origin.",
    },
    llmRawConfidence: 0.98,
    assumptionsDisclosed: ["Regularized radial argument sqrt(x^2+y^2+0.1) avoids cusp discontinuity at (0,0)."],
  },

  // 8. LINEAR_TRANSFORM — 3D Shear (det = 1)
  {
    id: "linalg-shear-3d",
    kind: "LINEAR_TRANSFORM",
    title: "Volume-Preserving 3D Shear",
    courseTag: "Linear Algebra",
    summary: "See how a shear matrix tilts vertical columns while keeping determinant = 1 and leaving an entire plane fixed.",
    latexEquation: "A = \\begin{pmatrix} 1 & \\htmlClass{sym-s}{s} & 0 \\\\ 0 & 1 & 0 \\\\ 0 & 0 & 1 \\end{pmatrix}, \\quad \\det(A) = 1",
    symbolBindings: [
      { id: "sym-s", latexSymbol: "s", label: "Shear factor", colorHex: OKABE_ITO_INK.amber, meshTargetId: "lattice-grid", parameterId: "shear" },
    ],
    parameters: [
      { id: "shear", label: "Shear Factor", symbol: "s", value: 0.85, min: -2, max: 2, step: 0.05, isPrimary: true },
      { id: "morphT", label: "Morph Progress", symbol: "t", value: 1, min: 0, max: 1, step: 0.02, isPrimary: false },
    ],
    matrix3x3: [
      [1, 0.85, 0],
      [0, 1, 0],
      [0, 0, 1],
    ],
    morphT: 1,
    probeVector: [0.5, 1.2, 0],
    showUnitSphere: true,
    showEigenvectors: true,
    gridRange: 2,
    socraticSnagStep: {
      oneNextActionPrompt: "Increase shear factor s and check det(A). Why does the stretched ellipsoid keep the exact same 3D volume?",
      targetHint: "Every horizontal slice slides parallel to x without changing base area or height.",
    },
    llmRawConfidence: 0.99,
    assumptionsDisclosed: ["Defective Jordan-block shear with repeated eigenvalue λ = 1 and geometric multiplicity 2."],
  },

  // 9. LINEAR_TRANSFORM — 3D Rotation Axis
  {
    id: "linalg-rotation-axis",
    kind: "LINEAR_TRANSFORM",
    title: "3D Rotation & Complex Eigenvalues",
    courseTag: "Linear Algebra",
    summary: "Every 3D rotation leaves one real axis invariant while rotating the perpendicular plane via complex eigenvalues.",
    latexEquation: "R_z(\\htmlClass{sym-theta}{\\theta}) \\vec{e}_3 = 1 \\cdot \\vec{e}_3, \\quad \\lambda_{1,2} = e^{\\pm i\\theta}",
    symbolBindings: [
      { id: "sym-theta", latexSymbol: "\\theta", label: "Rotation angle", colorHex: OKABE_ITO_INK.cobalt, meshTargetId: "unit-sphere", parameterId: "theta" },
    ],
    parameters: [
      { id: "theta", label: "Angle θ (rad)", symbol: "θ", value: 1.05, min: -3.14, max: 3.14, step: 0.05, isPrimary: true },
    ],
    matrix3x3: [
      [0.4976, -0.8674, 0],
      [0.8674, 0.4976, 0],
      [0, 0, 1],
    ],
    morphT: 1,
    probeVector: [1.0, 0.2, 0.3],
    showUnitSphere: true,
    showEigenvectors: true,
    gridRange: 2,
    socraticSnagStep: {
      oneNextActionPrompt: "Sweep θ and watch the XY lattice spin while the vertical axis never budges. Only vectors on that axis stay collinear.",
      targetHint: "Non-trivial 2D rotation has no real eigenvectors, leaving z as the sole real eigenspace.",
    },
    llmRawConfidence: 0.99,
    assumptionsDisclosed: ["Special orthogonal SO(3) rotation about the z-axis with det(R) = +1."],
  },

  // 10. VECTOR_FIELD — Radial Source / Sink Divergence
  {
    id: "em-dipole-sink",
    kind: "VECTOR_FIELD",
    title: "Gauss Law Radial Source & Sink",
    courseTag: "Electromagnetism",
    summary: "Flip constant positive divergence into a converging sink while observing identically zero curl everywhere.",
    latexEquation: "\\vec{E}(x,y,z) = \\htmlClass{sym-k}{k}(x, y, z), \\quad \\nabla \\cdot \\vec{E} = 3k, \\; \\nabla \\times \\vec{E} = \\vec{0}",
    symbolBindings: [
      { id: "sym-k", latexSymbol: "k", label: "Charge density scale", colorHex: OKABE_ITO_INK.crimson, meshTargetId: "streamlines", parameterId: "k" },
    ],
    parameters: [
      { id: "k", label: "Source Strength", symbol: "k", value: 0.9, min: -2, max: 2, step: 0.1, isPrimary: true },
    ],
    fx: "k * x",
    fy: "k * y",
    fz: "k * z",
    domain: { min: -2, max: 2 },
    density: 5,
    streamlineSeeds: [
      [0.35, 0.2, 0.1],
      [-0.35, 0.2, -0.1],
      [0.1, -0.35, 0.25],
      [-0.2, -0.25, -0.3],
    ],
    probe: { x: 0.9, y: 0.5, z: 0.2 },
    showCurlRings: true,
    showStreamlines: true,
    socraticSnagStep: {
      oneNextActionPrompt: "Slide k past zero from positive to negative and watch outward flux reverse into a sink while curl stays zero.",
      targetHint: "Pure radial fields are conservative (irrotational), so ∇×E = 0 everywhere.",
    },
    llmRawConfidence: 0.99,
    assumptionsDisclosed: ["Uniformly charged sphere interior field E = k*r; finite everywhere with ∇·E = 3k."],
  },

  // 11. VECTOR_FIELD — Helical Cyclotron Flow
  {
    id: "em-helical-lorentz",
    kind: "VECTOR_FIELD",
    title: "Helical Lorentz Cyclotron Flow",
    courseTag: "Electromagnetism",
    summary: "Combine circular magnetic gyration with axial drift to trace 3D helical streamlines in space.",
    latexEquation: "\\vec{v}(x,y,z) = (-\\htmlClass{sym-omega}{\\omega} y, \\htmlClass{sym-omega}{\\omega} x, 0.45)",
    symbolBindings: [
      { id: "sym-omega", latexSymbol: "\\omega", label: "Cyclotron frequency", colorHex: OKABE_ITO_INK.teal, meshTargetId: "streamlines", parameterId: "omega" },
    ],
    parameters: [
      { id: "omega", label: "Cyclotron ω", symbol: "ω", value: 1.4, min: -2.5, max: 2.5, step: 0.1, isPrimary: true },
    ],
    fx: "-omega * y",
    fy: "omega * x",
    fz: "0.45",
    domain: { min: -2, max: 2 },
    density: 5,
    streamlineSeeds: [
      [1.0, 0, -1.6],
      [-1.0, 0, -1.6],
      [0, 1.3, -1.6],
    ],
    probe: { x: 1.0, y: 0, z: 0 },
    showCurlRings: true,
    showStreamlines: true,
    socraticSnagStep: {
      oneNextActionPrompt: "Increase ω and watch the helix pitch tighten as transverse circulation outpaces axial drift.",
      targetHint: "Helix pitch scales inversely with cyclotron frequency ω.",
    },
    llmRawConfidence: 0.98,
    assumptionsDisclosed: ["Incompressible helical velocity field with constant axial drift v_z = 0.45."],
  },

  // 12. WAVE_FOURIER — Beat Packet & Group Velocity
  {
    id: "waves-beat-packet",
    kind: "WAVE_FOURIER",
    title: "Wave Packet & Acoustic Beats",
    courseTag: "Waves & Signals",
    summary: "Superpose two closely spaced frequencies to see slow amplitude envelopes emerge from fast carrier waves.",
    latexEquation: "u(x,t) = \\htmlClass{sym-amp}{A}\\sin(k_1 x - \\omega_1 t) + A\\sin(k_2 x - \\omega_2 t)",
    symbolBindings: [
      { id: "sym-amp", latexSymbol: "A", label: "Carrier amplitude", colorHex: OKABE_ITO_INK.cobalt, meshTargetId: "wave-ribbon", parameterId: "amp" },
    ],
    parameters: [
      { id: "amp", label: "Carrier A", symbol: "A", value: 0.85, min: 0.2, max: 1.6, step: 0.05, isPrimary: true },
    ],
    harmonics: [
      { n: 4, amplitude: 0.85, phase: 0, frequencyScale: 1 },
      { n: 5, amplitude: 0.85, phase: 0, frequencyScale: 1 },
    ],
    waveSpeed: 1.3,
    damping: 0,
    domainLength: 8,
    showComponents: true,
    is2DMembrane: false,
    socraticSnagStep: {
      oneNextActionPrompt: "Watch where the two component waves align in phase versus cancel out to create quiet beat nodes.",
      targetHint: "Beat frequency equals the difference |f₂ - f₁| between adjacent modes.",
    },
    llmRawConfidence: 0.98,
    assumptionsDisclosed: ["Two-mode linear superposition of orthogonal integer harmonics n = 4 and n = 5."],
  },

  // 13. WAVE_FOURIER — Standing String Harmonics
  {
    id: "waves-standing-harmonics",
    kind: "WAVE_FOURIER",
    title: "Harmonic String Overtones",
    courseTag: "Waves & Signals",
    summary: "Inspect the 1st, 2nd, and 3rd overtones of a plucked string and track Parseval spectral energy.",
    latexEquation: "u(x,t) = \\sum_{n=1}^{3} \\htmlClass{sym-amp}{A_n}\\sin\\!\\left(\\frac{2\\pi n x}{L} - \\omega_n t\\right)",
    symbolBindings: [
      { id: "sym-amp", latexSymbol: "A_n", label: "Fundamental mode", colorHex: OKABE_ITO_INK.teal, meshTargetId: "wave-ribbon", parameterId: "amp" },
    ],
    parameters: [
      { id: "amp", label: "Mode 1 Gain", symbol: "A₁", value: 1.0, min: 0.1, max: 1.8, step: 0.1, isPrimary: true },
      { id: "modes", label: "Active Overtones", symbol: "N", value: 3, min: 1, max: 4, step: 1, isPrimary: false },
    ],
    harmonics: [
      { n: 1, amplitude: 1.0, phase: 0, frequencyScale: 1 },
      { n: 2, amplitude: 0.5, phase: 0.4, frequencyScale: 1 },
      { n: 3, amplitude: 0.3, phase: -0.3, frequencyScale: 1 },
      { n: 4, amplitude: 0.18, phase: 0.1, frequencyScale: 1 },
    ],
    waveSpeed: 1.1,
    damping: 0,
    domainLength: 8,
    showComponents: true,
    is2DMembrane: false,
    socraticSnagStep: {
      oneNextActionPrompt: "Toggle Active Overtones from 1 to 4 and compare how each higher mode adds finer spatial detail.",
      targetHint: "Total signal energy equals half the sum of squared harmonic amplitudes (Parseval).",
    },
    llmRawConfidence: 0.99,
    assumptionsDisclosed: ["Ideal nondispersive linear wave equation with periodic boundaries."],
  },

  // 14. STEREO_MOLECULE — (S)-L-Alanine Alpha Carbon
  {
    id: "orgo-l-alanine",
    kind: "STEREO_MOLECULE",
    title: "L-Alanine (S)-Stereocenter",
    courseTag: "Organic Chemistry",
    summary: "Inspect the chiral alpha-carbon of L-Alanine and why biological enzymes distinguish L- from D-amino acids.",
    latexEquation: "\\text{L-Alanine} \\; (\\htmlClass{sym-center}{S}) \\;\\text{vs. D-Alanine } (R)",
    symbolBindings: [
      { id: "sym-center", latexSymbol: "S", label: "Alpha carbon center", colorHex: OKABE_ITO_INK.violet, meshTargetId: "atom-C1" },
    ],
    parameters: [
      { id: "mirrorOffset", label: "Mirror Distance", symbol: "d", value: 3.0, min: 0, max: 4.8, step: 0.1, unit: "Å", isPrimary: true },
      { id: "rotationDeg", label: "Enantiomer Twist", symbol: "θ", value: 0, min: -180, max: 180, step: 5, unit: "°", isPrimary: false },
    ],
    atoms: [
      { id: "C1", element: "C", position: [0, 0, 0], chiralCenter: true },
      { id: "N1", element: "N", position: [-0.95, 0.92, 0.65], priority: 1 },
      { id: "C2", element: "C", position: [1.15, 0.72, -0.58], priority: 2 },
      { id: "O1", element: "O", position: [1.95, 1.48, -0.15] },
      { id: "C3", element: "C", position: [-0.25, -1.18, -0.82], priority: 3 },
      { id: "H1", element: "H", position: [0.05, -0.35, 1.02], priority: 4 },
    ],
    bonds: [
      { from: "C1", to: "N1", order: 1 },
      { from: "C1", to: "C2", order: 1 },
      { from: "C2", to: "O1", order: 2 },
      { from: "C1", to: "C3", order: 1 },
      { from: "C1", to: "H1", order: 1 },
    ],
    showMirrorPlane: true,
    mirrorOffset: 3.0,
    enantiomerRotationDeg: 0,
    chiralConfiguration: "S",
    socraticSnagStep: {
      oneNextActionPrompt: "Align the amine (cobalt N) and carbonyl (crimson O) between L- and D-Alanine. Notice the methyl and hydrogen remain swapped.",
      targetHint: "Priority order at the alpha-carbon: -NH2 (1) > -COOH (2) > -CH3 (3) > -H (4).",
    },
    llmRawConfidence: 0.98,
    assumptionsDisclosed: ["Simplified heavy-atom backbone around the sp³ alpha-carbon of L-Alanine."],
  },

  // 15. STEREO_MOLECULE — Achiral CH2Cl2 Symmetry Plane
  {
    id: "orgo-achiral-dcm",
    kind: "STEREO_MOLECULE",
    title: "Achiral CH₂Cl₂ Symmetry Plane",
    courseTag: "Organic Chemistry",
    summary: "Contrast chirality with dichloromethane: two identical chlorines let a simple rotation superimpose its mirror image.",
    latexEquation: "\\text{CH}_2\\text{Cl}_2 \\; (\\htmlClass{sym-center}{\\text{Achiral}}) \\;\\cong\\; \\text{Mirror Image}",
    symbolBindings: [
      { id: "sym-center", latexSymbol: "\\text{Achiral}", label: "Central carbon", colorHex: OKABE_ITO_INK.teal, meshTargetId: "atom-C1" },
    ],
    parameters: [
      { id: "mirrorOffset", label: "Mirror Distance", symbol: "d", value: 2.6, min: 0, max: 4.5, step: 0.1, unit: "Å", isPrimary: true },
      { id: "rotationDeg", label: "Enantiomer Twist", symbol: "θ", value: 0, min: -180, max: 180, step: 5, unit: "°", isPrimary: false },
    ],
    atoms: [
      { id: "C1", element: "C", position: [0, 0, 0] },
      { id: "Cl1", element: "Cl", position: [1.02, 1.02, 1.02] },
      { id: "Cl2", element: "Cl", position: [-1.02, -1.02, 1.02] },
      { id: "H1", element: "H", position: [-0.63, 0.63, -0.63] },
      { id: "H2", element: "H", position: [0.63, -0.63, -0.63] },
    ],
    bonds: [
      { from: "C1", to: "Cl1", order: 1 },
      { from: "C1", to: "Cl2", order: 1 },
      { from: "C1", to: "H1", order: 1 },
      { from: "C1", to: "H2", order: 1 },
    ],
    showMirrorPlane: true,
    mirrorOffset: 2.6,
    enantiomerRotationDeg: 0,
    chiralConfiguration: "ACHIRAL",
    socraticSnagStep: {
      oneNextActionPrompt: "Slide Mirror Distance to 0 Å and twist 180° to overlap the reflected molecule atom-for-atom onto the original.",
      targetHint: "Having two identical Cl atoms creates an internal plane of symmetry (RMSD = 0.00 Å).",
    },
    llmRawConfidence: 0.99,
    assumptionsDisclosed: ["Idealized tetrahedral CH2Cl2 with C2v symmetry; mirror RMSD = 0 Å."],
  },
];

export function getPresetById(id: string): ConceptSceneIR | undefined {
  return CANONICAL_STEM_PRESETS.find((p) => p.id === id);
}

/**
 * Deterministic <2ms offline concept matcher & safe direct-equation compiler.
 * Enables zero-latency local execution even with zero API keys or dropped Wi-Fi.
 */
export function matchPromptToPreset(query: string): ConceptSceneIR {
  const q = query.trim().toLowerCase();

  // Direct explicit surface equation e.g. "z = sin(x) * cos(y)" or "f(x,y) = x^2 + y^2"
  const eqMatch = query.trim().match(/^(?:z|f\s*\(\s*x\s*,\s*y\s*\))\s*=\s*([^\n]+)$/i);
  if (eqMatch && eqMatch[1]) {
    const expr = eqMatch[1].trim();
    const base = CANONICAL_STEM_PRESETS[1]!;
    if (base.kind === "SCALAR_SURFACE") {
      return {
        ...base,
        id: "custom-scalar-surface",
        title: `Custom Surface: z = ${expr}`,
        summary: `Live compiled 3D scalar surface z = ${expr} with exact symbolic gradient and tangent plane.`,
        latexEquation: `f(x, y) = \\htmlClass{sym-a}{${expr.replace(/\*/g, " \\cdot ")}}`,
        fxy: expr,
        parameters: [
          { id: "a", label: "Scale", symbol: "a", value: 1, min: -2, max: 2, step: 0.1, isPrimary: true },
        ],
        probe: { x: 0.5, y: 0.5 },
        llmRawConfidence: 0.95,
      };
    }
  }

  if (q.includes("eigen") || q.includes("matrix") || q.includes("det") || q.includes("linear")) {
    if (q.includes("shear")) return getPresetById("linalg-shear-3d")!;
    if (q.includes("rotat") || q.includes("complex")) return getPresetById("linalg-rotation-axis")!;
    return getPresetById("eigen-morph-3d")!;
  }
  if (q.includes("curl") || q.includes("maxwell") || q.includes("vortex") || q.includes("magnetic")) {
    return getPresetById("maxwell-curl")!;
  }
  if (q.includes("divergence") || q.includes("gauss law") || q.includes("radial sink") || q.includes("radial source") || q.includes("electric field")) {
    return getPresetById("em-dipole-sink")!;
  }
  if (q.includes("helix") || q.includes("lorentz") || q.includes("cyclotron")) {
    return getPresetById("em-helical-lorentz")!;
  }
  if (q.includes("fourier") || q.includes("square") || q.includes("harmonic")) {
    return getPresetById("fourier-square")!;
  }
  if (q.includes("beat") || q.includes("packet") || q.includes("group velocity")) {
    return getPresetById("waves-beat-packet")!;
  }
  if (q.includes("wave") || q.includes("string") || q.includes("overtone") || q.includes("signal")) {
    return getPresetById("waves-standing-harmonics")!;
  }
  if (q.includes("alanine") || q.includes("amino")) {
    return getPresetById("orgo-l-alanine")!;
  }
  if (q.includes("achiral") || q.includes("ch2cl2") || q.includes("dichloromethane")) {
    return getPresetById("orgo-achiral-dcm")!;
  }
  if (q.includes("chiral") || q.includes("enantiomer") || q.includes("stereo") || q.includes("orgo") || q.includes("r/s")) {
    return getPresetById("orgo-chiral-rs")!;
  }
  if (q.includes("gauss") || q.includes("bell") || q.includes("peak") || q.includes("ascent")) {
    return getPresetById("calc3-gaussian-peak")!;
  }
  if (q.includes("ripple") || q.includes("interfer")) {
    return getPresetById("calc3-ripple-interference")!;
  }
  if (q.includes("saddle") || q.includes("gradient") || q.includes("calc") || q.includes("surface") || q.includes("partial")) {
    return getPresetById("calc3-saddle")!;
  }

  return CANONICAL_STEM_PRESETS[0]!;
}
