import * as THREE from "three";
import {
  OKABE_ITO_INK,
  type ScalarSurfaceSceneIR,
  type SurfaceMeshBuffers,
  allocateSurfaceBuffers,
  evaluateSurfaceProbe,
  fillSurfaceBuffers,
} from "@lucidfield/core";
import type { KernelStageController, LiveReadout } from "./engineTypes";
import {
  createCalibratedAxesRig,
  createDraftedPlinth,
  createGimbalProbe,
  createMachinedArrow,
  createMicroNormalMap,
  createPolarReticleTexture,
  createTopographicIsolineTexture,
} from "./studioMaterials";

const FLOOR_Y = -2.28;

export function createSurfaceStage(
  sceneIR: ScalarSurfaceSceneIR,
  root: THREE.Group,
  initialParams: Record<string, number>
): KernelStageController {
  const buffers: SurfaceMeshBuffers = allocateSurfaceBuffers(sceneIR.resolution);
  const uvs = new Float32Array(buffers.vertexCount * 2);
  let params: Record<string, number> = { ...initialParams };
  let probeX = sceneIR.probe.x;
  let probeY = sceneIR.probe.y;
  let highlightedTarget: string | null = null;

  const plinth = createDraftedPlinth(FLOOR_Y, 3.9);
  root.add(plinth.group);

  const axes = createCalibratedAxesRig({
    span: 2.35,
    originY: 0,
    labels: ["x", "y", "f(x,y)"],
  });
  root.add(axes.group);

  const geometry = new THREE.BufferGeometry();
  const posAttr = new THREE.BufferAttribute(buffers.positions, 3);
  const normAttr = new THREE.BufferAttribute(buffers.normals, 3);
  const colAttr = new THREE.BufferAttribute(buffers.colors, 3);
  const uvAttr = new THREE.BufferAttribute(uvs, 2);
  posAttr.setUsage(THREE.DynamicDrawUsage);
  normAttr.setUsage(THREE.DynamicDrawUsage);
  colAttr.setUsage(THREE.DynamicDrawUsage);
  uvAttr.setUsage(THREE.DynamicDrawUsage);

  function rebuildSurfaceData() {
    const { zMin, zMax } = fillSurfaceBuffers(sceneIR, buffers, params);
    const span = Math.max(1e-5, zMax - zMin);
    for (let i = 0; i < buffers.vertexCount; i++) {
      const yHeight = buffers.positions[i * 3 + 1]!;
      uvs[i * 2] = 0.5;
      uvs[i * 2 + 1] = Math.min(1, Math.max(0, (yHeight - zMin) / span));
    }
    posAttr.needsUpdate = true;
    normAttr.needsUpdate = true;
    colAttr.needsUpdate = true;
    uvAttr.needsUpdate = true;
  }

  rebuildSurfaceData();

  geometry.setAttribute("position", posAttr);
  geometry.setAttribute("normal", normAttr);
  geometry.setAttribute("color", colAttr);
  geometry.setAttribute("uv", uvAttr);
  geometry.setIndex(new THREE.BufferAttribute(buffers.indices, 1));

  const microNormal = createMicroNormalMap(false);
  const isolineTex = createTopographicIsolineTexture();

  const surfaceMat = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    map: sceneIR.showLevelContours ? isolineTex : null,
    normalMap: microNormal,
    normalScale: new THREE.Vector2(0.09, 0.09),
    roughness: 0.24,
    metalness: 0.05,
    clearcoat: 0.62,
    clearcoatRoughness: 0.14,
    reflectivity: 0.7,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.96,
  });
  const surfaceMesh = new THREE.Mesh(geometry, surfaceMat);
  surfaceMesh.name = "surface-mesh";
  surfaceMesh.castShadow = true;
  surfaceMesh.receiveShadow = true;
  root.add(surfaceMesh);

  // Ultra-fine drafted parametric mesh lines
  const wireMat = new THREE.MeshBasicMaterial({
    color: 0x0f172a,
    wireframe: true,
    transparent: true,
    opacity: 0.045,
  });
  const wireMesh = new THREE.Mesh(geometry, wireMat);
  wireMesh.position.y = 0.002;
  root.add(wireMesh);

  // Precision Leica/Apple gimbal probe with vertical plumb-line to plinth
  const probe = createGimbalProbe(OKABE_ITO_INK.teal, true);
  root.add(probe.handle);
  root.add(probe.plumbGroup);

  // Volumetric 3D machined crimson gradient arrow
  const gradArrow = createMachinedArrow(OKABE_ITO_INK.crimson, 0.026);
  gradArrow.group.name = "gradient-arrow";
  gradArrow.group.visible = sceneIR.showGradientArrow;
  root.add(gradArrow.group);

  // Laser-etched polar reticle tangent plane + brushed cobalt titanium bezel
  const tangentGroup = new THREE.Group();
  tangentGroup.name = "tangent-plane";
  tangentGroup.visible = sceneIR.showTangentPlane;
  root.add(tangentGroup);

  const reticleTex = createPolarReticleTexture(OKABE_ITO_INK.cobalt);
  const tangentGeo = new THREE.CircleGeometry(0.64, 48);
  const tangentMat = new THREE.MeshPhysicalMaterial({
    map: reticleTex,
    color: 0xffffff,
    transparent: true,
    opacity: 0.88,
    roughness: 0.15,
    clearcoat: 0.8,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const tangentDisc = new THREE.Mesh(tangentGeo, tangentMat);
  tangentGroup.add(tangentDisc);

  const bezelGeo = new THREE.TorusGeometry(0.64, 0.011, 12, 56);
  const bezelMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(OKABE_ITO_INK.cobalt),
    metalness: 0.72,
    roughness: 0.24,
  });
  const bezelRing = new THREE.Mesh(bezelGeo, bezelMat);
  tangentGroup.add(bezelRing);

  const upVec = new THREE.Vector3(0, 0, 1);
  const normalVec = new THREE.Vector3();
  const gradDir = new THREE.Vector3();
  const probePos = new THREE.Vector3();
  const arrowOrigin = new THREE.Vector3();
  const dragPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

  function syncProbeVisuals(): LiveReadout {
    const r = evaluateSurfaceProbe(sceneIR, probeX, probeY, params);
    probePos.set(r.x, r.z, -r.y);
    probe.updatePosition(probePos, FLOOR_Y);
    probe.setLocked(
      r.classification === "critical",
      highlightedTarget === "probe-handle" || highlightedTarget === "gradient-arrow"
    );
    dragPlane.setFromNormalAndCoplanarPoint(new THREE.Vector3(0, 1, 0), probePos);

    if (sceneIR.showTangentPlane) {
      tangentGroup.position.set(r.x, r.z + 0.012, -r.y);
      normalVec.set(r.normal[0], r.normal[1], r.normal[2]).normalize();
      tangentGroup.quaternion.setFromUnitVectors(upVec, normalVec);
    }

    if (sceneIR.showGradientArrow) {
      arrowOrigin.set(r.x, r.z + 0.028, -r.y);
      const len = Math.min(1.65, Math.max(0.24, r.gradMagnitude * 0.38));
      if (r.gradMagnitude > 1e-4) {
        gradDir.set(r.dfdx, r.gradMagnitude * 0.12, -r.dfdy).normalize();
        gradArrow.setVector(arrowOrigin, gradDir, len);
      } else {
        gradArrow.group.visible = false;
      }
    }

    return {
      kind: "SCALAR_SURFACE",
      headline: `f(${r.x.toFixed(2)}, ${r.y.toFixed(2)}) = ${r.z.toFixed(2)}`,
      values: {
        x: r.x.toFixed(2),
        y: r.y.toFixed(2),
        z: r.z.toFixed(2),
        dfdx: r.dfdx.toFixed(2),
        dfdy: r.dfdy.toFixed(2),
        gradMag: r.gradMagnitude.toFixed(2),
      },
      isLocked: r.classification === "critical",
      ariaAnnouncement: `Probe at x ${r.x.toFixed(1)}, y ${r.y.toFixed(1)}, height ${r.z.toFixed(2)}, gradient magnitude ${r.gradMagnitude.toFixed(2)}`,
    };
  }

  let latestReadout = syncProbeVisuals();

  return {
    kind: "SCALAR_SURFACE",
    updateParams(nextParams) {
      params = { ...nextParams };
      rebuildSurfaceData();
      latestReadout = syncProbeVisuals();
    },
    setHighlightTarget(targetId) {
      highlightedTarget = targetId;
      surfaceMat.emissive.set(
        targetId === "surface-mesh" ? new THREE.Color(OKABE_ITO_INK.cobalt) : new THREE.Color(0x000000)
      );
      surfaceMat.emissiveIntensity = targetId === "surface-mesh" ? 0.14 : 0;
      gradArrow.setHighlighted(targetId === "gradient-arrow");
      probe.setLocked(Boolean(latestReadout.isLocked), targetId === "probe-handle");
      tangentMat.opacity = targetId === "tangent-plane" ? 1.0 : 0.88;
    },
    getDragHandle() {
      return probe.handle;
    },
    getDragPlane() {
      return dragPlane;
    },
    onDragMove(worldPoint) {
      probeX = Math.min(Math.max(worldPoint.x, sceneIR.domain.xMin), sceneIR.domain.xMax);
      probeY = Math.min(Math.max(-worldPoint.z, sceneIR.domain.yMin), sceneIR.domain.yMax);
      latestReadout = syncProbeVisuals();
      return latestReadout;
    },
    step(_dtSec, elapsedSec) {
      probe.step(elapsedSec);
      return false;
    },
    getReadout() {
      return latestReadout;
    },
    dispose() {
      plinth.dispose();
      axes.dispose();
      probe.dispose();
      gradArrow.dispose();
      geometry.dispose();
      surfaceMat.dispose();
      wireMat.dispose();
      tangentGeo.dispose();
      tangentMat.dispose();
      bezelGeo.dispose();
      bezelMat.dispose();
    },
  };
}
