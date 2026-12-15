import * as THREE from "three";
import {
  OKABE_ITO_INK,
  type VectorFieldSceneIR,
  buildFieldLatticeArrows,
  evaluateFieldProbe,
  integrateStreamlineRK4,
  mathVecToThree,
  threeVecToMath,
} from "@lucidfield/core";
import type { KernelStageController, LiveReadout } from "./engineTypes";
import {
  createCalibratedAxesRig,
  createDraftedPlinth,
  createGimbalProbe,
  createMicroNormalMap,
} from "./studioMaterials";

const FLOOR_Y = -2.35;

export function createVectorFieldStage(
  sceneIR: VectorFieldSceneIR,
  root: THREE.Group,
  initialParams: Record<string, number>
): KernelStageController {
  let params: Record<string, number> = { ...initialParams };
  let probePos: [number, number, number] = [sceneIR.probe.x, sceneIR.probe.y, sceneIR.probe.z];
  let curlSpinSpeed = 0;

  const plinth = createDraftedPlinth(FLOOR_Y, 3.9);
  root.add(plinth.group);

  const axes = createCalibratedAxesRig({
    span: 2.35,
    originY: 0,
    labels: ["x", "y", "z"],
  });
  root.add(axes.group);

  const arrowsGroup = new THREE.Group();
  arrowsGroup.name = "field-arrows";
  root.add(arrowsGroup);

  const streamlinesGroup = new THREE.Group();
  streamlinesGroup.name = "streamlines";
  streamlinesGroup.visible = sceneIR.showStreamlines;
  root.add(streamlinesGroup);

  const brushedNormal = createMicroNormalMap(true);

  const streamMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(OKABE_ITO_INK.cobalt),
    roughness: 0.2,
    metalness: 0.15,
    clearcoat: 0.78,
    clearcoatRoughness: 0.12,
    normalMap: brushedNormal,
    normalScale: new THREE.Vector2(0.14, 0.14),
  });

  const shaftGeo = new THREE.CylinderGeometry(0.011, 0.011, 1, 10);
  shaftGeo.translate(0, 0.5, 0);
  const coneGeo = new THREE.ConeGeometry(0.032, 0.095, 12);
  coneGeo.translate(0, 0.0475, 0);

  const needleShaftMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    metalness: 0.65,
    roughness: 0.3,
  });
  const needleHeadMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    metalness: 0.75,
    roughness: 0.24,
  });

  // Precision Gyroscopic Maxwell Anemometer Curl Turbine Probe
  const probe = createGimbalProbe(OKABE_ITO_INK.teal, true);
  root.add(probe.handle);
  root.add(probe.plumbGroup);

  const turbineHousing = new THREE.Group();
  turbineHousing.name = "curl-probe";
  turbineHousing.visible = sceneIR.showCurlRings;
  root.add(turbineHousing);

  const housingRingGeo = new THREE.TorusGeometry(0.4, 0.018, 16, 48);
  const housingRingMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(OKABE_ITO_INK.amber),
    metalness: 0.82,
    roughness: 0.22,
    normalMap: brushedNormal,
  });
  const housingRing = new THREE.Mesh(housingRingGeo, housingRingMat);
  housingRing.castShadow = true;
  turbineHousing.add(housingRing);

  // 4-Blade Anodized Turbine Rotor spinning around local curl axis +Z
  const rotorGroup = new THREE.Group();
  turbineHousing.add(rotorGroup);

  const bladeGeo = new THREE.BoxGeometry(0.28, 0.075, 0.012);
  const bladeMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(OKABE_ITO_INK.teal),
    metalness: 0.55,
    roughness: 0.22,
    clearcoat: 0.7,
  });
  const refBladeMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(OKABE_ITO_INK.crimson),
    metalness: 0.5,
    roughness: 0.22,
    clearcoat: 0.7,
  });

  for (let b = 0; b < 4; b++) {
    const angle = (b * Math.PI) / 2;
    const blade = new THREE.Mesh(bladeGeo, b === 0 ? refBladeMat : bladeMat);
    blade.position.set(Math.cos(angle) * 0.22, Math.sin(angle) * 0.22, 0);
    blade.rotation.z = angle;
    blade.rotation.x = 0.35; // Pitched aerofoil turbine blade
    blade.castShadow = true;
    rotorGroup.add(blade);
  }

  const dragPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const upZ = new THREE.Vector3(0, 0, 1);
  const upY = new THREE.Vector3(0, 1, 0);
  const curlAxis = new THREE.Vector3();
  const tempPos = new THREE.Vector3();
  const tempDir = new THREE.Vector3();
  const tempQuat = new THREE.Quaternion();
  const tempScale = new THREE.Vector3();
  const tempMatrix = new THREE.Matrix4();

  function disposeGroupMeshes(group: THREE.Group, disposeGeo: boolean) {
    while (group.children.length > 0) {
      const child = group.children[0]!;
      group.remove(child);
      if (disposeGeo && child instanceof THREE.Mesh) {
        child.geometry.dispose();
      }
    }
  }

  function rebuildFieldGeometry() {
    disposeGroupMeshes(arrowsGroup, false);
    disposeGroupMeshes(streamlinesGroup, true);

    // 1. Batch all 3D machined lattice needles into 2 InstancedMesh draw calls
    const samples = buildFieldLatticeArrows(sceneIR, params);
    if (samples.length > 0) {
      const shaftInst = new THREE.InstancedMesh(shaftGeo, needleShaftMat, samples.length);
      const headInst = new THREE.InstancedMesh(coneGeo, needleHeadMat, samples.length);

      for (let i = 0; i < samples.length; i++) {
        const s = samples[i]!;
        const o = mathVecToThree(s.origin);
        const v = mathVecToThree(s.vector);
        const totalLen = Math.min(0.44, 0.16 + 0.12 * Math.log1p(s.magnitude));
        const shaftLen = Math.max(0.05, totalLen - 0.095);

        tempDir.set(v[0], v[1], v[2]).normalize();
        tempQuat.setFromUnitVectors(upY, tempDir);

        tempPos.set(o[0], o[1], o[2]);
        tempScale.set(1, shaftLen, 1);
        tempMatrix.compose(tempPos, tempQuat, tempScale);
        shaftInst.setMatrixAt(i, tempMatrix);

        tempPos.addScaledVector(tempDir, shaftLen);
        tempScale.set(1, 1, 1);
        tempMatrix.compose(tempPos, tempQuat, tempScale);
        headInst.setMatrixAt(i, tempMatrix);
      }
      shaftInst.instanceMatrix.needsUpdate = true;
      headInst.instanceMatrix.needsUpdate = true;
      arrowsGroup.add(shaftInst, headInst);
    }

    // 2. Volumetric 3D TubeGeometry RK4 streamlines + directional flow cones
    if (sceneIR.showStreamlines) {
      for (const seed of sceneIR.streamlineSeeds) {
        const ptsMath = integrateStreamlineRK4(sceneIR, seed, {
          dt: 0.05,
          steps: 126,
          paramOverrides: params,
        });
        const count = ptsMath.length / 3;
        if (count < 4) continue;

        const curvePoints: THREE.Vector3[] = [];
        for (let i = 0; i < count; i += 2) {
          const t = mathVecToThree([ptsMath[i * 3]!, ptsMath[i * 3 + 1]!, ptsMath[i * 3 + 2]!]);
          curvePoints.push(new THREE.Vector3(t[0], t[1], t[2]));
        }
        if (curvePoints.length < 3) continue;

        const curve = new THREE.CatmullRomCurve3(curvePoints);
        const tubeGeo = new THREE.TubeGeometry(curve, Math.min(84, curvePoints.length * 2), 0.024, 10, false);
        const tubeMesh = new THREE.Mesh(tubeGeo, streamMat);
        tubeMesh.castShadow = true;
        streamlinesGroup.add(tubeMesh);

        // Place machined directional flow cones at t = 0.35 and t = 0.75
        for (const u of [0.35, 0.75]) {
          const pt = curve.getPointAt(u);
          const tan = curve.getTangentAt(u);
          const flowConeGeo = new THREE.ConeGeometry(0.056, 0.14, 14);
          const flowCone = new THREE.Mesh(flowConeGeo, streamMat);
          flowCone.position.copy(pt);
          flowCone.quaternion.setFromUnitVectors(upY, tan);
          flowCone.castShadow = true;
          streamlinesGroup.add(flowCone);
        }
      }
    }
  }

  function syncProbe(): LiveReadout {
    const r = evaluateFieldProbe(sceneIR, probePos[0], probePos[1], probePos[2], params);
    const pThree = mathVecToThree([r.x, r.y, r.z]);
    tempPos.set(pThree[0], pThree[1], pThree[2]);
    probe.updatePosition(tempPos, FLOOR_Y);
    turbineHousing.position.copy(tempPos);
    dragPlane.setFromNormalAndCoplanarPoint(new THREE.Vector3(0, 1, 0), tempPos);

    curlSpinSpeed = r.curlMagnitude;
    const isDivergenceFreeCurl = Math.abs(r.divergence) < 1e-3 && r.curlMagnitude > 0.1;
    probe.setLocked(isDivergenceFreeCurl);

    if (r.curlMagnitude > 1e-4) {
      const cThree = mathVecToThree(r.curl);
      curlAxis.set(cThree[0], cThree[1], cThree[2]).normalize();
      turbineHousing.quaternion.setFromUnitVectors(upZ, curlAxis);
      turbineHousing.visible = sceneIR.showCurlRings;
    } else {
      turbineHousing.visible = false;
    }

    return {
      kind: "VECTOR_FIELD",
      headline: `|∇×F| = ${r.curlMagnitude.toFixed(2)} · ∇·F = ${r.divergence.toFixed(2)}`,
      values: {
        x: r.x.toFixed(2),
        y: r.y.toFixed(2),
        z: r.z.toFixed(2),
        curl: r.curlMagnitude.toFixed(2),
        div: r.divergence.toFixed(2),
        mag: r.magnitude.toFixed(2),
      },
      isLocked: isDivergenceFreeCurl,
      ariaAnnouncement: `Vector field probe at x ${r.x.toFixed(1)}, y ${r.y.toFixed(1)}, curl magnitude ${r.curlMagnitude.toFixed(2)}, divergence ${r.divergence.toFixed(2)}`,
    };
  }

  rebuildFieldGeometry();
  let latestReadout = syncProbe();

  return {
    kind: "VECTOR_FIELD",
    updateParams(nextParams) {
      params = { ...nextParams };
      rebuildFieldGeometry();
      latestReadout = syncProbe();
    },
    setHighlightTarget(targetId) {
      streamMat.emissive.set(targetId === "streamlines" ? OKABE_ITO_INK.cobalt : "#000000");
      streamMat.emissiveIntensity = targetId === "streamlines" ? 0.28 : 0;
      housingRingMat.emissive.set(targetId === "curl-probe" ? OKABE_ITO_INK.amber : "#000000");
      housingRingMat.emissiveIntensity = targetId === "curl-probe" ? 0.35 : 0;
      probe.setLocked(Boolean(latestReadout.isLocked), targetId === "curl-probe");
    },
    getDragHandle() {
      return probe.handle;
    },
    getDragPlane() {
      return dragPlane;
    },
    onDragMove(worldPoint) {
      const m = threeVecToMath([worldPoint.x, worldPoint.y, worldPoint.z]);
      const clamp = (v: number) => Math.min(Math.max(v, sceneIR.domain.min), sceneIR.domain.max);
      probePos = [clamp(m[0]), clamp(m[1]), clamp(m[2])];
      latestReadout = syncProbe();
      return latestReadout;
    },
    step(dtSec, elapsedSec) {
      probe.step(elapsedSec);
      if (turbineHousing.visible && curlSpinSpeed > 1e-3) {
        rotorGroup.rotateZ(curlSpinSpeed * dtSec * 1.8);
        return true;
      }
      return false;
    },
    getReadout() {
      return latestReadout;
    },
    dispose() {
      plinth.dispose();
      axes.dispose();
      probe.dispose();
      disposeGroupMeshes(arrowsGroup, false);
      disposeGroupMeshes(streamlinesGroup, true);
      shaftGeo.dispose();
      coneGeo.dispose();
      needleShaftMat.dispose();
      needleHeadMat.dispose();
      streamMat.dispose();
      housingRingGeo.dispose();
      housingRingMat.dispose();
      bladeGeo.dispose();
      bladeMat.dispose();
      refBladeMat.dispose();
    },
  };
}
