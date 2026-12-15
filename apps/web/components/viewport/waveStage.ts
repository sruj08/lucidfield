import * as THREE from "three";
import {
  OKABE_ITO_INK,
  type WaveFourierSceneIR,
  evaluateWaveReadout,
  fillComponentWavePositions,
  fillCompositeWavePositions,
} from "@lucidfield/core";
import type { KernelStageController, LiveReadout } from "./engineTypes";
import {
  createDraftedPlinth,
  createGimbalProbe,
  createMicroNormalMap,
} from "./studioMaterials";

const SAMPLE_COUNT = 160;
const COMB_PIN_COUNT = 56;
const MAX_COMPONENTS = 6;
const FLOOR_Y = -2.18;
const COMPONENT_COLORS = [
  OKABE_ITO_INK.teal,
  OKABE_ITO_INK.amber,
  OKABE_ITO_INK.violet,
  OKABE_ITO_INK.crimson,
  OKABE_ITO_INK.cobalt,
  "#475569",
];

function createWaveRibbonMesh(
  sampleCount: number,
  halfDepth: number,
  material: THREE.Material
): {
  mesh: THREE.Mesh;
  positions: Float32Array;
  posAttr: THREE.BufferAttribute;
  updateFromLineSamples: (lineSamples: Float32Array) => void;
  dispose: () => void;
} {
  const vertCount = sampleCount * 2;
  const positions = new Float32Array(vertCount * 3);
  const normals = new Float32Array(vertCount * 3);
  for (let i = 0; i < vertCount; i++) {
    normals[i * 3 + 1] = 1;
  }
  const indices = new Uint16Array((sampleCount - 1) * 6);

  let ptr = 0;
  for (let i = 0; i < sampleCount - 1; i++) {
    const a = i * 2;
    const b = a + 1;
    const c = a + 2;
    const d = a + 3;
    indices[ptr++] = a;
    indices[ptr++] = c;
    indices[ptr++] = b;
    indices[ptr++] = b;
    indices[ptr++] = c;
    indices[ptr++] = d;
  }

  const geo = new THREE.BufferGeometry();
  const posAttr = new THREE.BufferAttribute(positions, 3);
  posAttr.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute("position", posAttr);
  geo.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
  geo.setIndex(new THREE.BufferAttribute(indices, 1));

  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true;

  return {
    mesh,
    positions,
    posAttr,
    updateFromLineSamples(lineSamples) {
      for (let i = 0; i < sampleCount; i++) {
        const sx = lineSamples[i * 3]!;
        const sy = lineSamples[i * 3 + 1]!;
        const sz = lineSamples[i * 3 + 2]!;
        const v0 = i * 6;
        positions[v0] = sx;
        positions[v0 + 1] = sy;
        positions[v0 + 2] = sz - halfDepth;

        positions[v0 + 3] = sx;
        positions[v0 + 4] = sy;
        positions[v0 + 5] = sz + halfDepth;
      }
      posAttr.needsUpdate = true;
    },
    dispose() {
      geo.dispose();
    },
  };
}

export function createWaveFourierStage(
  sceneIR: WaveFourierSceneIR,
  root: THREE.Group,
  initialParams: Record<string, number>
): KernelStageController {
  let params: Record<string, number> = { ...initialParams };
  let probeX = sceneIR.domainLength * 0.25;
  let simTime = 0;

  const plinth = createDraftedPlinth(FLOOR_Y, 4.1);
  root.add(plinth.group);

  const brushedNormal = createMicroNormalMap(true);

  // Machined optical-bench equilibrium rail + end-pedestals
  const railMat = new THREE.MeshStandardMaterial({
    color: 0x475569,
    metalness: 0.85,
    roughness: 0.22,
    normalMap: brushedNormal,
  });
  const railGeo = new THREE.CylinderGeometry(0.022, 0.022, 6.2, 18);
  railGeo.rotateZ(Math.PI / 2);
  const railMesh = new THREE.Mesh(railGeo, railMat);
  railMesh.castShadow = true;
  root.add(railMesh);

  const postGeo = new THREE.CylinderGeometry(0.045, 0.065, Math.abs(FLOOR_Y), 20);
  const leftPost = new THREE.Mesh(postGeo, railMat);
  leftPost.position.set(-3.08, FLOOR_Y * 0.5, 0);
  leftPost.castShadow = true;
  const rightPost = new THREE.Mesh(postGeo, railMat);
  rightPost.position.set(3.08, FLOOR_Y * 0.5, 0);
  rightPost.castShadow = true;
  root.add(leftPost, rightPost);

  // InstancedMesh Vertical Harmonic Comb Oscillator Pins + Tip Beads (zero per-frame allocations)
  const pinGeo = new THREE.CylinderGeometry(0.008, 0.008, 1, 8);
  pinGeo.translate(0, 0.5, 0);
  const beadGeo = new THREE.SphereGeometry(0.024, 10, 10);
  const pinMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    metalness: 0.72,
    roughness: 0.28,
  });
  const beadMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(OKABE_ITO_INK.cobalt),
    metalness: 0.3,
    roughness: 0.2,
    clearcoat: 0.8,
  });

  const pinInst = new THREE.InstancedMesh(pinGeo, pinMat, COMB_PIN_COUNT);
  const beadInst = new THREE.InstancedMesh(beadGeo, beadMat, COMB_PIN_COUNT);
  root.add(pinInst, beadInst);

  // Volumetric 3D ceramic-metal ribbon for composite wave
  const compositeSamples = new Float32Array(SAMPLE_COUNT * 3);
  const compositeMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(OKABE_ITO_INK.cobalt),
    roughness: 0.18,
    metalness: 0.2,
    clearcoat: 0.85,
    side: THREE.DoubleSide,
  });
  const compositeRibbon = createWaveRibbonMesh(SAMPLE_COUNT, 0.065, compositeMat);
  compositeRibbon.mesh.name = "wave-ribbon";
  root.add(compositeRibbon.mesh);

  // Translucent physical harmonic overtone ribbons stacked cleanly along -Z
  const componentRibbons: {
    ribbon: ReturnType<typeof createWaveRibbonMesh>;
    samples: Float32Array;
    mat: THREE.MeshPhysicalMaterial;
  }[] = [];

  for (let i = 0; i < MAX_COMPONENTS; i++) {
    const samples = new Float32Array(SAMPLE_COUNT * 3);
    const mat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(COMPONENT_COLORS[i % COMPONENT_COLORS.length]),
      transparent: true,
      opacity: 0.56,
      roughness: 0.22,
      clearcoat: 0.65,
      side: THREE.DoubleSide,
    });
    const ribbon = createWaveRibbonMesh(SAMPLE_COUNT, 0.036, mat);
    ribbon.mesh.visible = sceneIR.showComponents;
    root.add(ribbon.mesh);
    componentRibbons.push({ ribbon, samples, mat });
  }

  // Precision Leica gimbal probe sliding along the composite wave
  const probe = createGimbalProbe(OKABE_ITO_INK.teal, true);
  root.add(probe.handle);
  root.add(probe.plumbGroup);

  const dragPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  const tempMatrix = new THREE.Matrix4();
  const tempPos = new THREE.Vector3();
  const tempScale = new THREE.Vector3();
  const identityQuat = new THREE.Quaternion();
  const flipQuat = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI);

  function syncWave(): LiveReadout {
    fillCompositeWavePositions(sceneIR, simTime, SAMPLE_COUNT, compositeSamples, params);
    compositeRibbon.updateFromLineSamples(compositeSamples);

    // Update 56 InstancedMesh harmonic comb pins
    for (let p = 0; p < COMB_PIN_COUNT; p++) {
      const sampleIdx = Math.round((p / (COMB_PIN_COUNT - 1)) * (SAMPLE_COUNT - 1));
      const x = compositeSamples[sampleIdx * 3]!;
      const y = compositeSamples[sampleIdx * 3 + 1]!;
      const absY = Math.max(0.005, Math.abs(y));

      tempPos.set(x, 0, 0);
      tempScale.set(1, absY, 1);
      tempMatrix.compose(tempPos, y >= 0 ? identityQuat : flipQuat, tempScale);
      pinInst.setMatrixAt(p, tempMatrix);

      tempPos.set(x, y, 0);
      tempScale.set(1, 1, 1);
      tempMatrix.compose(tempPos, identityQuat, tempScale);
      beadInst.setMatrixAt(p, tempMatrix);
    }
    pinInst.instanceMatrix.needsUpdate = true;
    beadInst.instanceMatrix.needsUpdate = true;

    for (let i = 0; i < componentRibbons.length; i++) {
      const comp = componentRibbons[i]!;
      const zOffset = -(i + 1) * 0.48;
      const active =
        sceneIR.showComponents &&
        fillComponentWavePositions(sceneIR, i, simTime, SAMPLE_COUNT, zOffset, comp.samples, params);
      comp.ribbon.mesh.visible = active;
      if (active) {
        comp.ribbon.updateFromLineSamples(comp.samples);
      }
    }

    const r = evaluateWaveReadout(sceneIR, probeX, simTime, params);
    const frac = probeX / sceneIR.domainLength;
    tempPos.set(-3.0 + frac * 6.0, r.probeAmplitude, 0);
    probe.updatePosition(tempPos, FLOOR_Y);

    return {
      kind: "WAVE_FOURIER",
      headline: `u(${r.probeX.toFixed(2)}, t) = ${r.probeAmplitude.toFixed(2)} · E = ${r.parsevalEnergy.toFixed(3)}`,
      values: {
        x: r.probeX.toFixed(2),
        u: r.probeAmplitude.toFixed(2),
        energy: r.parsevalEnergy.toFixed(3),
        modes: String(r.harmonicCount),
      },
      ariaAnnouncement: `Wave amplitude ${r.probeAmplitude.toFixed(2)} at position ${r.probeX.toFixed(1)}, Parseval energy ${r.parsevalEnergy.toFixed(3)}`,
    };
  }

  let latestReadout = syncWave();

  return {
    kind: "WAVE_FOURIER",
    updateParams(nextParams) {
      params = { ...nextParams };
      latestReadout = syncWave();
    },
    setHighlightTarget(targetId) {
      const active = targetId === "wave-ribbon";
      compositeMat.emissive.set(active ? OKABE_ITO_INK.cobalt : "#000000");
      compositeMat.emissiveIntensity = active ? 0.25 : 0;
      probe.setLocked(false, active);
    },
    getDragHandle() {
      return probe.handle;
    },
    getDragPlane() {
      return dragPlane;
    },
    onDragMove(worldPoint) {
      const clampedX = Math.min(Math.max(worldPoint.x, -3.0), 3.0);
      probeX = ((clampedX + 3.0) / 6.0) * sceneIR.domainLength;
      latestReadout = syncWave();
      return latestReadout;
    },
    step(dtSec, elapsedSec) {
      simTime += dtSec;
      probe.step(elapsedSec);
      latestReadout = syncWave();
      return true;
    },
    getReadout() {
      return latestReadout;
    },
    dispose() {
      plinth.dispose();
      probe.dispose();
      railGeo.dispose();
      postGeo.dispose();
      railMat.dispose();
      pinGeo.dispose();
      beadGeo.dispose();
      pinMat.dispose();
      beadMat.dispose();
      compositeRibbon.dispose();
      compositeMat.dispose();
      componentRibbons.forEach((c) => {
        c.ribbon.dispose();
        c.mat.dispose();
      });
    },
  };
}
