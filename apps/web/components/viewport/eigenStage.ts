import * as THREE from "three";
import {
  type LinearTransformSceneIR,
  OKABE_ITO_INK,
  evaluateLinearTransform,
  fillTransformedLatticeSegments,
  getLatticeSegmentCount,
  mathVecToThree,
  threeVecToMath,
} from "@lucidfield/core";
import { createSpring, stepSpring } from "../../lib/springs";
import type { KernelStageController, LiveReadout } from "./engineTypes";
import {
  createCalibratedAxesRig,
  createDraftedPlinth,
  createGimbalProbe,
  createMachinedArrow,
  createMicroNormalMap,
  createPolarReticleTexture,
} from "./studioMaterials";

const FLOOR_Y = -2.42;

export function createLinearTransformStage(
  sceneIR: LinearTransformSceneIR,
  root: THREE.Group,
  initialParams: Record<string, number>
): KernelStageController {
  let params: Record<string, number> = { ...initialParams };
  let probeVec: [number, number, number] = [...sceneIR.probeVector];
  const morphSpring = createSpring(sceneIR.morphT, { dampingRatio: 1.0, response: 0.38 });

  const plinth = createDraftedPlinth(FLOOR_Y, 4.0);
  root.add(plinth.group);

  const axes = createCalibratedAxesRig({
    span: 2.45,
    originY: 0,
    labels: ["x", "y", "z"],
  });
  root.add(axes.group);

  // Pre-allocated transformed 3D steel lattice buffer (zero per-frame heap allocation)
  const segCount = getLatticeSegmentCount(sceneIR.gridRange);
  const latticePositions = new Float32Array(segCount * 6);
  const latticeGeo = new THREE.BufferGeometry();
  const latticePosAttr = new THREE.BufferAttribute(latticePositions, 3);
  latticePosAttr.setUsage(THREE.DynamicDrawUsage);
  latticeGeo.setAttribute("position", latticePosAttr);

  const latticeMat = new THREE.LineBasicMaterial({
    color: 0x94a3b8,
    transparent: true,
    opacity: 0.38,
  });
  const latticeLines = new THREE.LineSegments(latticeGeo, latticeMat);
  latticeLines.name = "lattice-grid";
  root.add(latticeLines);

  // Optical blown-glass unit sphere -> ellipsoid + 3 orthogonal machined meridian rings
  const microNormal = createMicroNormalMap(false);
  const ellipsoidGroup = new THREE.Group();
  ellipsoidGroup.name = "unit-sphere";
  ellipsoidGroup.matrixAutoUpdate = false;
  ellipsoidGroup.visible = sceneIR.showUnitSphere;
  root.add(ellipsoidGroup);

  const sphereGeo = new THREE.SphereGeometry(1, 36, 28);
  const sphereMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(OKABE_ITO_INK.cobalt),
    normalMap: microNormal,
    normalScale: new THREE.Vector2(0.06, 0.06),
    transparent: true,
    opacity: 0.16,
    roughness: 0.12,
    metalness: 0.05,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    depthWrite: false,
  });
  const sphereMesh = new THREE.Mesh(sphereGeo, sphereMat);
  ellipsoidGroup.add(sphereMesh);

  const meridianGeo = new THREE.TorusGeometry(1, 0.011, 12, 64);
  const meridianMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(OKABE_ITO_INK.cobalt),
    metalness: 0.72,
    roughness: 0.25,
    transparent: true,
    opacity: 0.62,
  });
  const mXY = new THREE.Mesh(meridianGeo, meridianMat);
  const mXZ = new THREE.Mesh(meridianGeo, meridianMat);
  mXZ.rotation.x = Math.PI / 2;
  const mYZ = new THREE.Mesh(meridianGeo, meridianMat);
  mYZ.rotation.y = Math.PI / 2;
  ellipsoidGroup.add(mXY, mXZ, mYZ);

  // 3 Morphed Basis Column Vectors (Ae1, Ae2, Ae3)
  const origin = new THREE.Vector3(0, 0, 0);
  const basisArrows = [
    createMachinedArrow("#64748b", 0.016),
    createMachinedArrow("#64748b", 0.016),
    createMachinedArrow("#64748b", 0.016),
  ];
  basisArrows.forEach((a) => root.add(a.group));

  // Volumetric machined brass invariant eigen-rails
  const eigenGroup = new THREE.Group();
  eigenGroup.name = "eigen-axes";
  eigenGroup.visible = sceneIR.showEigenvectors;
  root.add(eigenGroup);

  const eigenRodGeo = new THREE.CylinderGeometry(0.014, 0.014, 5.2, 14);
  const eigenBeaconGeo = new THREE.SphereGeometry(0.048, 16, 16);
  const eigenRodMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(OKABE_ITO_INK.amber),
    emissive: new THREE.Color(OKABE_ITO_INK.amber),
    emissiveIntensity: 0.18,
    metalness: 0.78,
    roughness: 0.22,
  });

  const eigenRails: THREE.Group[] = [];
  for (let i = 0; i < 3; i++) {
    const rail = new THREE.Group();
    rail.name = `eigen-axis-${i}`;
    const rod = new THREE.Mesh(eigenRodGeo, eigenRodMat);
    rod.castShadow = true;
    const capPos = new THREE.Mesh(eigenBeaconGeo, eigenRodMat);
    capPos.position.y = 2.6;
    const capNeg = new THREE.Mesh(eigenBeaconGeo, eigenRodMat);
    capNeg.position.y = -2.6;
    rail.add(rod, capPos, capNeg);
    rail.visible = false;
    eigenGroup.add(rail);
    eigenRails.push(rail);
  }

  // Volumetric 3D machined probe vector v (teal) and transformed vector Av (cobalt)
  const probeArrow = createMachinedArrow(OKABE_ITO_INK.teal, 0.028);
  probeArrow.group.name = "probe-vector";
  root.add(probeArrow.group);

  const imageArrow = createMachinedArrow(OKABE_ITO_INK.cobalt, 0.032);
  imageArrow.group.name = "transformed-vector";
  root.add(imageArrow.group);

  // Precision Leica gimbal probe handle + vernier alignment reticle
  const probe = createGimbalProbe(OKABE_ITO_INK.teal, true);
  root.add(probe.handle);
  root.add(probe.plumbGroup);

  const reticleTex = createPolarReticleTexture(OKABE_ITO_INK.teal);
  const ringGeo = new THREE.CircleGeometry(0.42, 40);
  const ringMat = new THREE.MeshBasicMaterial({
    map: reticleTex,
    color: new THREE.Color(OKABE_ITO_INK.teal),
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const lockRing = new THREE.Mesh(ringGeo, ringMat);
  lockRing.rotation.x = -Math.PI / 2;
  root.add(lockRing);

  const dragPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const tempMat4 = new THREE.Matrix4();
  const tempDir = new THREE.Vector3();
  const upY = new THREE.Vector3(0, 1, 0);
  const probePos = new THREE.Vector3();

  function syncGeometry(): LiveReadout {
    const r = evaluateLinearTransform(sceneIR, morphSpring.value, probeVec, params);

    // 1. Update steel lattice segments in-place
    fillTransformedLatticeSegments(r.morphedMatrix, sceneIR.gridRange, latticePositions);
    latticePosAttr.needsUpdate = true;

    // 2. Deform optical glass ellipsoid + morphed basis column vectors
    const M = r.morphedMatrix;
    const cX = mathVecToThree([M[0][0], M[1][0], M[2][0]]);
    const cY = mathVecToThree([M[0][2], M[1][2], M[2][2]]);
    const cZ = mathVecToThree([-M[0][1], -M[1][1], -M[2][1]]);
    tempMat4.set(
      cX[0], cY[0], cZ[0], 0,
      cX[1], cY[1], cZ[1], 0,
      cX[2], cY[2], cZ[2], 0,
      0, 0, 0, 1
    );
    ellipsoidGroup.matrix.copy(tempMat4);

    const cols = [
      mathVecToThree([M[0][0], M[1][0], M[2][0]]),
      mathVecToThree([M[0][1], M[1][1], M[2][1]]),
      mathVecToThree([M[0][2], M[1][2], M[2][2]]),
    ];
    for (let i = 0; i < 3; i++) {
      const col = cols[i]!;
      const len = Math.hypot(col[0], col[1], col[2]);
      tempDir.set(col[0], col[1], col[2]);
      basisArrows[i]!.setVector(origin, tempDir, len);
    }

    // 3. Orient volumetric brass invariant eigen-rails
    for (let i = 0; i < eigenRails.length; i++) {
      const rail = eigenRails[i]!;
      const pair = r.eigenpairs[i];
      if (pair) {
        const dir = mathVecToThree(pair.eigenvector);
        tempDir.set(dir[0], dir[1], dir[2]).normalize();
        rail.quaternion.setFromUnitVectors(upY, tempDir);
        rail.visible = true;
      } else {
        rail.visible = false;
      }
    }

    // 4. Update volumetric probe v and transformed Av arrows
    const vThree = mathVecToThree(r.probeVector);
    const avThree = mathVecToThree(r.transformedProbe);
    const vLen = Math.hypot(vThree[0], vThree[1], vThree[2]);
    const avLen = Math.hypot(avThree[0], avThree[1], avThree[2]);

    probePos.set(vThree[0], vThree[1], vThree[2]);
    probe.updatePosition(probePos, FLOOR_Y);
    probe.setLocked(r.isEigenLocked);
    lockRing.position.copy(probePos);
    dragPlane.setFromNormalAndCoplanarPoint(new THREE.Vector3(0, 1, 0), probePos);

    tempDir.set(vThree[0], vThree[1], vThree[2]);
    probeArrow.setVector(origin, tempDir, vLen);

    tempDir.set(avThree[0], avThree[1], avThree[2]);
    imageArrow.setVector(origin, tempDir, avLen);

    ringMat.opacity = r.isEigenLocked ? 0.92 : 0;

    const topEig = r.eigenpairs[0];
    return {
      kind: "LINEAR_TRANSFORM",
      headline: r.isEigenLocked
        ? `Eigenvector Locked · λ ≈ ${r.matchedEigenvalue?.toFixed(2) ?? "—"}`
        : `det(A) = ${r.determinant.toFixed(2)} · tr(A) = ${r.trace.toFixed(2)}`,
      values: {
        det: r.determinant.toFixed(2),
        trace: r.trace.toFixed(2),
        lambda1: topEig ? topEig.eigenvalue.toFixed(2) : "complex",
        vx: r.probeVector[0].toFixed(2),
        vy: r.probeVector[1].toFixed(2),
        vz: r.probeVector[2].toFixed(2),
        alignment: `${(r.alignmentCosine * 100).toFixed(1)}%`,
      },
      isLocked: r.isEigenLocked,
      ariaAnnouncement: r.isEigenLocked
        ? `Eigenvector aligned with eigenvalue ${r.matchedEigenvalue?.toFixed(2)}`
        : `Probe alignment ${(r.alignmentCosine * 100).toFixed(0)} percent, determinant ${r.determinant.toFixed(2)}`,
    };
  }

  let latestReadout = syncGeometry();

  return {
    kind: "LINEAR_TRANSFORM",
    updateParams(nextParams) {
      params = { ...nextParams };
      if (nextParams.morphT !== undefined) {
        morphSpring.target = nextParams.morphT;
      }
      latestReadout = syncGeometry();
    },
    setHighlightTarget(targetId) {
      eigenRodMat.emissiveIntensity = targetId?.startsWith("eigen-axis") ? 0.55 : 0.18;
      sphereMat.opacity = targetId === "unit-sphere" ? 0.28 : 0.16;
      probeArrow.setHighlighted(targetId === "probe-vector");
      probe.setLocked(Boolean(latestReadout.isLocked), targetId === "probe-vector");
    },
    getDragHandle() {
      return probe.handle;
    },
    getDragPlane() {
      return dragPlane;
    },
    onDragMove(worldPoint) {
      const m = threeVecToMath([worldPoint.x, worldPoint.y, worldPoint.z]);
      const mag = Math.hypot(m[0], m[1], m[2]);
      const maxR = 2.4;
      const scale = mag > maxR ? maxR / mag : 1;
      probeVec = [m[0] * scale, m[1] * scale, m[2] * scale];
      latestReadout = syncGeometry();
      return latestReadout;
    },
    step(dtSec, elapsedSec) {
      const moving = stepSpring(morphSpring, dtSec);
      if (moving) {
        latestReadout = syncGeometry();
      }
      probe.step(elapsedSec);
      if (latestReadout.isLocked) {
        lockRing.rotation.z = elapsedSec * 0.45;
      }
      return moving;
    },
    getReadout() {
      return latestReadout;
    },
    dispose() {
      plinth.dispose();
      axes.dispose();
      probe.dispose();
      probeArrow.dispose();
      imageArrow.dispose();
      basisArrows.forEach((b) => b.dispose());
      latticeGeo.dispose();
      latticeMat.dispose();
      sphereGeo.dispose();
      sphereMat.dispose();
      meridianGeo.dispose();
      meridianMat.dispose();
      eigenRodGeo.dispose();
      eigenBeaconGeo.dispose();
      eigenRodMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
    },
  };
}
