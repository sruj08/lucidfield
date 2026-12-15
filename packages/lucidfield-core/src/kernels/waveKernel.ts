import type { WaveFourierSceneIR } from "../schema";

export interface WaveReadout {
  readonly time: number;
  readonly probeX: number;
  readonly probeAmplitude: number;
  readonly parsevalEnergy: number;
  readonly harmonicCount: number;
}

export function resolveWaveHarmonics(
  scene: WaveFourierSceneIR,
  paramOverrides?: Record<string, number>
): readonly { n: number; amplitude: number; phase: number; frequencyScale: number }[] {
  const ampScale =
    paramOverrides?.amp ?? scene.parameters.find((p) => p.id === "amp")?.value ?? 1;
  const maxModes =
    paramOverrides?.modes ?? scene.parameters.find((p) => p.id === "modes")?.value;
  const detune =
    paramOverrides?.detune ?? scene.parameters.find((p) => p.id === "detune")?.value;

  const limit = maxModes !== undefined ? Math.max(1, Math.round(maxModes)) : scene.harmonics.length;

  return scene.harmonics.slice(0, limit).map((h, index) => ({
    n: h.n,
    amplitude: index === 0 ? h.amplitude * ampScale : h.amplitude,
    phase: h.phase,
    frequencyScale:
      detune !== undefined && index === 1 ? h.frequencyScale * (1 + detune) : h.frequencyScale,
  }));
}

/**
 * Evaluates u(x, t) for the composite Fourier wave.
 */
export function evaluateWaveAt(
  scene: WaveFourierSceneIR,
  x: number,
  t: number,
  paramOverrides?: Record<string, number>
): number {
  const harmonics = resolveWaveHarmonics(scene, paramOverrides);
  const L = scene.domainLength;
  const speed = paramOverrides?.speed ?? scene.waveSpeed;
  const decay = scene.damping > 0 ? Math.exp(-scene.damping * (t % 8)) : 1;

  let sum = 0;
  for (const h of harmonics) {
    const k = (2 * Math.PI * h.n * h.frequencyScale) / L;
    const omega = k * speed;
    sum += h.amplitude * Math.sin(k * x - omega * t + h.phase);
  }
  return sum * decay;
}

/**
 * Fills pre-allocated Float32Array (sampleCount * 3) in Three.js coordinates for the summed wave.
 */
export function fillCompositeWavePositions(
  scene: WaveFourierSceneIR,
  t: number,
  sampleCount: number,
  outPositions: Float32Array,
  paramOverrides?: Record<string, number>
): void {
  const L = scene.domainLength;
  const halfSpan = 3.0;
  for (let i = 0; i < sampleCount; i++) {
    const frac = i / Math.max(1, sampleCount - 1);
    const xMath = frac * L;
    const yVal = evaluateWaveAt(scene, xMath, t, paramOverrides);
    const offset = i * 3;
    outPositions[offset] = -halfSpan + frac * (halfSpan * 2);
    outPositions[offset + 1] = yVal;
    outPositions[offset + 2] = 0;
  }
}

/**
 * Fills pre-allocated Float32Array for a single harmonic component ribbon offset along Z.
 */
export function fillComponentWavePositions(
  scene: WaveFourierSceneIR,
  harmonicIndex: number,
  t: number,
  sampleCount: number,
  zOffset: number,
  outPositions: Float32Array,
  paramOverrides?: Record<string, number>
): boolean {
  const harmonics = resolveWaveHarmonics(scene, paramOverrides);
  const h = harmonics[harmonicIndex];
  if (!h) return false;

  const L = scene.domainLength;
  const speed = paramOverrides?.speed ?? scene.waveSpeed;
  const k = (2 * Math.PI * h.n * h.frequencyScale) / L;
  const omega = k * speed;
  const decay = scene.damping > 0 ? Math.exp(-scene.damping * (t % 8)) : 1;
  const halfSpan = 3.0;

  for (let i = 0; i < sampleCount; i++) {
    const frac = i / Math.max(1, sampleCount - 1);
    const xMath = frac * L;
    const yVal = h.amplitude * Math.sin(k * xMath - omega * t + h.phase) * decay;
    const offset = i * 3;
    outPositions[offset] = -halfSpan + frac * (halfSpan * 2);
    outPositions[offset + 1] = yVal;
    outPositions[offset + 2] = zOffset;
  }
  return true;
}

export function evaluateWaveReadout(
  scene: WaveFourierSceneIR,
  probeX: number,
  t: number,
  paramOverrides?: Record<string, number>
): WaveReadout {
  const harmonics = resolveWaveHarmonics(scene, paramOverrides);
  const probeAmplitude = evaluateWaveAt(scene, probeX, t, paramOverrides);
  const parsevalEnergy =
    0.5 * harmonics.reduce((acc, h) => acc + h.amplitude * h.amplitude, 0);

  return {
    time: t,
    probeX,
    probeAmplitude,
    parsevalEnergy,
    harmonicCount: harmonics.length,
  };
}
