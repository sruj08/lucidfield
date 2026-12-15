import { computeKabschMirrorRmsd } from "../mathUtils";
import type { StereoMoleculeSceneIR } from "../schema";

export interface ElementVisualSpec {
  readonly colorHex: string;
  readonly radius: number;
  readonly mass: number;
}

export const ELEMENT_VISUALS: Readonly<Record<string, ElementVisualSpec>> = Object.freeze({
  C: { colorHex: "#334155", radius: 0.24, mass: 12.011 },
  H: { colorHex: "#cbd5e1", radius: 0.15, mass: 1.008 },
  O: { colorHex: "#E11D48", radius: 0.22, mass: 15.999 },
  N: { colorHex: "#0B57D0", radius: 0.22, mass: 14.007 },
  F: { colorHex: "#0F766E", radius: 0.19, mass: 18.998 },
  Cl: { colorHex: "#15803D", radius: 0.26, mass: 35.45 },
  Br: { colorHex: "#D97706", radius: 0.29, mass: 79.904 },
  I: { colorHex: "#7C3AED", radius: 0.32, mass: 126.904 },
  S: { colorHex: "#CA8A04", radius: 0.27, mass: 32.06 },
  P: { colorHex: "#EA580C", radius: 0.26, mass: 30.974 },
});

export interface StereoMoleculeReadout {
  readonly chiralConfiguration: StereoMoleculeSceneIR["chiralConfiguration"];
  readonly mirrorOffset: number;
  readonly rotationDeg: number;
  readonly kabschMirrorRmsd: number;
  readonly isSuperimposable: boolean;
  readonly atomCount: number;
}

export function getElementVisual(element: string): ElementVisualSpec {
  return ELEMENT_VISUALS[element] ?? { colorHex: "#475569", radius: 0.22, mass: 12 };
}

/**
 * Computes reflected enantiomer atom position given mirrorOffset and Y-axis rotation.
 */
export function computeMirroredAtomPosition(
  pos: readonly [number, number, number],
  mirrorOffset: number,
  rotationDeg: number
): [number, number, number] {
  // Reflect across x -> -x, rotate around Y by rotationDeg, then translate along +X by mirrorOffset
  const rx = -pos[0];
  const ry = pos[1];
  const rz = pos[2];
  const rad = (rotationDeg * Math.PI) / 180;
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return [rx * c + rz * s + mirrorOffset, ry, -rx * s + rz * c];
}

export function evaluateStereoReadout(
  scene: StereoMoleculeSceneIR,
  paramOverrides?: Record<string, number>
): StereoMoleculeReadout {
  const mirrorOffset =
    paramOverrides?.mirrorOffset ??
    scene.parameters.find((p) => p.id === "mirrorOffset")?.value ??
    scene.mirrorOffset;
  const rotationDeg =
    paramOverrides?.rotationDeg ??
    scene.parameters.find((p) => p.id === "rotationDeg")?.value ??
    scene.enantiomerRotationDeg;

  const kabschMirrorRmsd = computeKabschMirrorRmsd(
    scene.atoms.map((a) => ({
      position: a.position,
      weight: getElementVisual(a.element).mass,
      label: a.element,
    }))
  );

  return {
    chiralConfiguration: scene.chiralConfiguration,
    mirrorOffset,
    rotationDeg,
    kabschMirrorRmsd,
    isSuperimposable: kabschMirrorRmsd <= 0.05,
    atomCount: scene.atoms.length,
  };
}
