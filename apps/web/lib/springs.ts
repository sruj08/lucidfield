/**
 * Apple WWDC 2018 Fluid Interface Spring & Momentum Physics.
 * Parameterized by (dampingRatio, response) rather than raw mass/stiffness/damping:
 * - dampingRatio = 1.0 => critically damped (zero overshoot, graceful settle)
 * - dampingRatio = 0.8 => momentum-driven subtle bounce
 * - response (seconds) => responsiveness (0.3–0.4s default)
 */

export interface SpringState {
  value: number;
  velocity: number;
  target: number;
  dampingRatio: number;
  response: number;
}

export function createSpring(
  initial: number,
  options?: { dampingRatio?: number; response?: number }
): SpringState {
  return {
    value: initial,
    velocity: 0,
    target: initial,
    dampingRatio: options?.dampingRatio ?? 1.0,
    response: options?.response ?? 0.35,
  };
}

/**
 * Advances a spring by dt seconds using sub-stepped semi-implicit integration
 * so interruptible mid-flight retargeting preserves live velocity with zero discontinuities.
 */
export function stepSpring(state: SpringState, dtSec: number): boolean {
  const clampedDt = Math.min(Math.max(dtSec, 0), 0.05);
  if (clampedDt === 0) return false;

  const response = Math.max(0.05, state.response);
  const omega = (2 * Math.PI) / response;
  const stiffness = omega * omega;
  const damping = 2 * state.dampingRatio * omega;

  const substeps = 2;
  const h = clampedDt / substeps;
  for (let i = 0; i < substeps; i++) {
    const disp = state.value - state.target;
    const accel = -stiffness * disp - damping * state.velocity;
    state.velocity += accel * h;
    state.value += state.velocity * h;
  }

  const settled =
    Math.abs(state.value - state.target) < 1e-4 && Math.abs(state.velocity) < 1e-4;
  if (settled) {
    state.value = state.target;
    state.velocity = 0;
  }
  return !settled;
}

/**
 * Apple's exact exponential-decay momentum projection (WWDC 2018 Designing Fluid Interfaces).
 */
export function projectMomentum(
  initialVelocityPerSec: number,
  decelerationRate = 0.998
): number {
  return ((initialVelocityPerSec / 1000) * decelerationRate) / (1 - decelerationRate);
}

/**
 * Apple progressive rubber-band boundary resistance.
 */
export function rubberband(
  overshoot: number,
  dimension: number,
  constant = 0.55
): number {
  return (overshoot * dimension * constant) / (dimension + constant * Math.abs(overshoot));
}
