import * as THREE from "three";
import {
  OKABE_ITO_INK,
  type StereoMoleculeSceneIR,
  computeMirroredAtomPosition,
  evaluateStereoReadout,
  getElementVisual,
} from "@lucidfield/core";
import { createSpring, stepSpring } from "../../lib/springs";
import type { KernelStageController, LiveReadout } from "./engineTypes";
import {
  createDraftedPlinth,
  createGimbalProbe,
  createMicroNormalMap,
  createPolarReticleTexture,
} from "./studioMaterials";

const FLOOR_Y = -1.95;

function createElementLabelSprite(
  label: string,
  disposables: { dispose(): void }[]
): THREE.Sprite {
  let tex: THREE.CanvasTexture | null = null;
  if (typeof document !== "undefined") {
    const canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 64;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "rgba(255, 255, 255, 0.88)";
      ctx.strokeStyle = "rgba(100, 116, 139, 0.45)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(18, 10, 92, 44, 22);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#0f172a";
      ctx.font = "600 26px 'Google Sans Flex', system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, 64, 33);
      tex = new THREE.CanvasTexture(canvas);
      tex.needsUpdate = true;
      disposables.push(tex);
    }
  }
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  disposables.push(mat);
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(0.46, 0.23, 1);
  return sprite;
}

/**
 * Builds true crystallographic single, double, or triple parallel machined bond rods
 * with brushed steel junction ferrules.
 */
function buildMultiOrderBondAssembly(
  a: THREE.Vector3,
  b: THREE.Vector3,
  order: 1 | 2 | 3,
  rodMat: THREE.Material,
  ferruleMat: THREE.Material,
  disposables: { dispose(): void }[]
): THREE.Group {
  const group = new THREE.Group();
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = Math.max(0.05, dir.length());
  const normDir = dir.clone().normalize();

  // Compute perpendicular offset vector for parallel double/triple rods
  const ref = Math.abs(normDir.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
  const perp = new THREE.Vector3().crossVectors(normDir, ref).normalize();

  const offsets =
    order === 1 ? [0] : order === 2 ? [-0.046, 0.046] : [-0.068, 0, 0.068];
  const radius = order === 1 ? 0.038 : 0.025;

  const rodGeo = new THREE.CylinderGeometry(radius, radius, len, 18);
  const ferruleGeo = new THREE.CylinderGeometry(radius * 1.42, radius * 1.42, 0.07, 18);
  disposables.push(rodGeo, ferruleGeo);

  const up = new THREE.Vector3(0, 1, 0);
  const quat = new THREE.Quaternion().setFromUnitVectors(up, normDir);
  const mid = a.clone().addScaledVector(dir, 0.5);

  for (const off of offsets) {
    const rod = new THREE.Mesh(rodGeo, rodMat);
    rod.position.copy(mid).addScaledVector(perp, off);
    rod.quaternion.copy(quat);
    rod.castShadow = true;
    group.add(rod);

    for (const frac of [0.24, 0.76]) {
      const fer = new THREE.Mesh(ferruleGeo, ferruleMat);
      fer.position.copy(a).addScaledVector(dir, frac).addScaledVector(perp, off);
      fer.quaternion.copy(quat);
      group.add(fer);
    }
  }

  return group;
}

export function createStereoMoleculeStage(
  sceneIR: StereoMoleculeSceneIR,
  root: THREE.Group,
  initialParams: Record<string, number>
): KernelStageController {
  let params: Record<string, number> = { ...initialParams };
  const initialOffset = params.mirrorOffset ?? sceneIR.mirrorOffset;
  const initialRot = params.rotationDeg ?? sceneIR.enantiomerRotationDeg;

  const offsetSpring = createSpring(initialOffset, { dampingRatio: 1.0, response: 0.35 });
  const rotSpring = createSpring(initialRot, { dampingRatio: 0.9, response: 0.32 });

  const plinth = createDraftedPlinth(FLOOR_Y, 4.1);
  root.add(plinth.group);

  const originalGroup = new THREE.Group();
  originalGroup.name = "original-molecule";
  root.add(originalGroup);

  const mirrorGroup = new THREE.Group();
  mirrorGroup.name = "mirror-molecule";
  root.add(mirrorGroup);

  const disposables: { dispose(): void }[] = [plinth];

  const ceramicNormal = createMicroNormalMap(false);
  const brushedNormal = createMicroNormalMap(true);

  const bondMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    metalness: 0.72,
    roughness: 0.25,
    normalMap: brushedNormal,
  });
  const ferruleMat = new THREE.MeshStandardMaterial({
    color: 0x475569,
    metalness: 0.88,
    roughness: 0.18,
  });
  const mirrorBondMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(OKABE_ITO_INK.cobalt),
    transparent: true,
    opacity: 0.65,
    metalness: 0.45,
    roughness: 0.24,
    clearcoat: 0.6,
  });
  disposables.push(bondMat, ferruleMat, mirrorBondMat);

  // Build original crystallographic molecule
  const atomPosMap = new Map<string, THREE.Vector3>();
  for (const atom of sceneIR.atoms) {
    const spec = getElementVisual(atom.element);
    const geo = new THREE.SphereGeometry(spec.radius * 1.08, 36, 36);
    const mat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(spec.colorHex),
      roughness: 0.16,
      metalness: 0.08,
      clearcoat: 0.92,
      clearcoatRoughness: 0.08,
      normalMap: ceramicNormal,
      normalScale: new THREE.Vector2(0.08, 0.08),
      emissive: atom.chiralCenter ? new THREE.Color(OKABE_ITO_INK.violet) : new THREE.Color(0x000000),
      emissiveIntensity: atom.chiralCenter ? 0.16 : 0,
    });
    disposables.push(geo, mat);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.name = `atom-${atom.id}`;
    mesh.position.set(atom.position[0], atom.position[1], atom.position[2]);
    mesh.castShadow = true;
    originalGroup.add(mesh);
    atomPosMap.set(atom.id, mesh.position.clone());

    if (atom.chiralCenter) {
      const haloGeo = new THREE.TorusGeometry(spec.radius * 1.48, 0.014, 14, 44);
      const haloMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(OKABE_ITO_INK.violet),
        metalness: 0.75,
        roughness: 0.22,
      });
      disposables.push(haloGeo, haloMat);
      const halo = new THREE.Mesh(haloGeo, haloMat);
      halo.position.copy(mesh.position);
      halo.rotation.x = Math.PI / 3;
      originalGroup.add(halo);
    }

    const badgeText = atom.chiralCenter ? `${atom.element}*` : atom.element;
    const sprite = createElementLabelSprite(badgeText, disposables);
    sprite.position.set(
      atom.position[0],
      atom.position[1] + spec.radius * 1.45 + 0.12,
      atom.position[2]
    );
    originalGroup.add(sprite);
  }

  for (const bond of sceneIR.bonds) {
    const a = atomPosMap.get(bond.from);
    const b = atomPosMap.get(bond.to);
    if (!a || !b) continue;
    originalGroup.add(buildMultiOrderBondAssembly(a, b, bond.order, bondMat, ferruleMat, disposables));
  }

  // Build reflected mirror enantiomer
  const mirrorPosMap = new Map<string, THREE.Vector3>();
  for (const atom of sceneIR.atoms) {
    const spec = getElementVisual(atom.element);
    const geo = new THREE.SphereGeometry(spec.radius * 1.08, 32, 32);
    const mat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(spec.colorHex),
      transparent: true,
      opacity: 0.76,
      roughness: 0.18,
      metalness: 0.06,
      clearcoat: 0.88,
      normalMap: ceramicNormal,
      normalScale: new THREE.Vector2(0.08, 0.08),
    });
    disposables.push(geo, mat);
    const mesh = new THREE.Mesh(geo, mat);
    const p = computeMirroredAtomPosition(atom.position, 0, 0);
    mesh.position.set(p[0], p[1], p[2]);
    mesh.castShadow = true;
    mirrorGroup.add(mesh);
    mirrorPosMap.set(atom.id, mesh.position.clone());
  }

  for (const bond of sceneIR.bonds) {
    const a = mirrorPosMap.get(bond.from);
    const b = mirrorPosMap.get(bond.to);
    if (!a || !b) continue;
    mirrorGroup.add(buildMultiOrderBondAssembly(a, b, bond.order, mirrorBondMat, ferruleMat, disposables));
  }

  // Beveled Optical Glass Mirror Slab with Laser Reticle & Brushed Metal Frame
  const mirrorSlabGroup = new THREE.Group();
  mirrorSlabGroup.visible = sceneIR.showMirrorPlane;
  root.add(mirrorSlabGroup);

  const reticleTex = createPolarReticleTexture(OKABE_ITO_INK.cobalt);

  const planeGeo = new THREE.PlaneGeometry(3.2, 3.2);
  const planeMat = new THREE.MeshPhysicalMaterial({
    map: reticleTex,
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.34,
    roughness: 0.08,
    clearcoat: 1.0,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  disposables.push(planeGeo, planeMat);
  const mirrorPlane = new THREE.Mesh(planeGeo, planeMat);
  mirrorPlane.rotation.y = Math.PI / 2;
  mirrorSlabGroup.add(mirrorPlane);

  // Brushed aluminum mirror frame rails
  const frameBarV = new THREE.BoxGeometry(0.03, 3.24, 0.035);
  const frameBarH = new THREE.BoxGeometry(0.03, 0.035, 3.24);
  disposables.push(frameBarV, frameBarH);
  const fTop = new THREE.Mesh(frameBarH, ferruleMat);
  fTop.position.set(0, 1.61, 0);
  const fBot = new THREE.Mesh(frameBarH, ferruleMat);
  fBot.position.set(0, -1.61, 0);
  const fFront = new THREE.Mesh(frameBarV, ferruleMat);
  fFront.position.set(0, 0, 1.61);
  const fBack = new THREE.Mesh(frameBarV, ferruleMat);
  fBack.position.set(0, 0, -1.61);
  mirrorSlabGroup.add(fTop, fBot, fFront, fBack);

  // Machined optical bench track connecting the enantiomers along X
  const trackGeo = new THREE.CylinderGeometry(0.018, 0.018, 5.2, 16);
  trackGeo.rotateZ(Math.PI / 2);
  disposables.push(trackGeo);
  const trackMesh = new THREE.Mesh(trackGeo, bondMat);
  trackMesh.position.set(0, -1.65, 0);
  root.add(trackMesh);

  // Precision Leica gimbal slider handle mounted on the mirror enantiomer carriage
  const probe = createGimbalProbe(OKABE_ITO_INK.teal, false);
  probe.handle.position.set(0, -1.65, 0);
  disposables.push(probe);
  mirrorGroup.add(probe.handle);

  const dragPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);

  function syncTransforms(): LiveReadout {
    const d = offsetSpring.value;
    const rotRad = (rotSpring.value * Math.PI) / 180;
    originalGroup.position.x = -d * 0.5;
    mirrorGroup.position.x = d * 0.5;
    mirrorGroup.rotation.y = rotRad;
    mirrorSlabGroup.visible = sceneIR.showMirrorPlane && d > 0.25;

    const r = evaluateStereoReadout(sceneIR, {
      ...params,
      mirrorOffset: d,
      rotationDeg: rotSpring.value,
    });

    const isSuperimposedLock = d < 0.15 && r.isSuperimposable;
    probe.setLocked(isSuperimposedLock);

    return {
      kind: "STEREO_MOLECULE",
      headline: r.isSuperimposable
        ? `Achiral · Mirror RMSD = ${r.kabschMirrorRmsd.toFixed(2)} Å`
        : `${r.chiralConfiguration}-Chiral · Non-Superimposable (RMSD ${r.kabschMirrorRmsd.toFixed(2)} Å)`,
      values: {
        config: r.chiralConfiguration,
        rmsd: `${r.kabschMirrorRmsd.toFixed(3)} Å`,
        distance: `${d.toFixed(1)} Å`,
        twist: `${Math.round(rotSpring.value)}°`,
      },
      isLocked: isSuperimposedLock,
      ariaAnnouncement: `${r.chiralConfiguration} stereochemistry stage, mirror separation ${d.toFixed(1)} angstroms, Kabsch mirror RMSD ${r.kabschMirrorRmsd.toFixed(2)} angstroms`,
    };
  }

  let latestReadout = syncTransforms();

  return {
    kind: "STEREO_MOLECULE",
    updateParams(nextParams) {
      params = { ...nextParams };
      if (nextParams.mirrorOffset !== undefined) {
        offsetSpring.target = nextParams.mirrorOffset;
      }
      if (nextParams.rotationDeg !== undefined) {
        rotSpring.target = nextParams.rotationDeg;
      }
      latestReadout = syncTransforms();
    },
    setHighlightTarget(targetId) {
      probe.setLocked(Boolean(latestReadout.isLocked), targetId === "atom-C1");
    },
    getDragHandle() {
      return probe.handle;
    },
    getDragPlane() {
      return dragPlane;
    },
    onDragMove(worldPoint) {
      const nextDist = Math.min(Math.max(worldPoint.x * 2, 0), 4.8);
      offsetSpring.value = nextDist;
      offsetSpring.target = nextDist;
      latestReadout = syncTransforms();
      return latestReadout;
    },
    step(dtSec, elapsedSec) {
      probe.step(elapsedSec);
      const m1 = stepSpring(offsetSpring, dtSec);
      const m2 = stepSpring(rotSpring, dtSec);
      if (m1 || m2) {
        latestReadout = syncTransforms();
      }
      return m1 || m2;
    },
    getReadout() {
      return latestReadout;
    },
    dispose() {
      disposables.forEach((d) => d.dispose());
    },
  };
}
