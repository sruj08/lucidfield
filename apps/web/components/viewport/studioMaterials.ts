import * as THREE from "three";

/**
 * Procedural Studio HDR Environment, Cached PBR Micro-Textures, Drafted Plinths,
 * Calibrated Coordinate Axes, and Machined Gimbal/Arrow Instrument Assemblies.
 * Immutable procedural textures are cached once per session for <2ms stage switching.
 */

let cachedMicroNormal: THREE.DataTexture | null = null;
let cachedBrushedNormal: THREE.DataTexture | null = null;
let cachedIsolineTex: THREE.CanvasTexture | null = null;
let cachedPlinthTex: THREE.CanvasTexture | null = null;
const cachedReticleMap = new Map<string, THREE.CanvasTexture>();

/**
 * Ultra-fast equirectangular softbox reflection texture for software WebGL rasterizers,
 * plus full PMREM convolved studio room environment for hardware GPUs.
 */
export function buildStudioEnvironmentTexture(
  renderer: THREE.WebGLRenderer,
  isSoftwareWebGL = false
): THREE.Texture {
  if (isSoftwareWebGL) {
    const w = 32;
    const h = 16;
    const data = new Uint8Array(w * h * 4);
    for (let y = 0; y < h; y++) {
      const v = y / (h - 1);
      // Zenith bright softbox -> horizon warm studio -> floor cool slate
      const lum = v > 0.65 ? 250 : v > 0.35 ? 232 : 185;
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        data[i] = lum;
        data[i + 1] = Math.min(255, lum + 3);
        data[i + 2] = Math.min(255, lum + 8);
        data[i + 3] = 255;
      }
    }
    const tex = new THREE.DataTexture(data, w, h, THREE.RGBAFormat);
    tex.mapping = THREE.EquirectangularReflectionMapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0xf4f7fb);

  const disposables: { dispose(): void }[] = [];
  const addPanel = (
    w: number,
    h: number,
    colorHex: number,
    intensity: number,
    pos: [number, number, number],
    lookAt: [number, number, number]
  ) => {
    const geo = new THREE.PlaneGeometry(w, h);
    const col = new THREE.Color(colorHex).multiplyScalar(intensity);
    const mat = new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.lookAt(lookAt[0], lookAt[1], lookAt[2]);
    envScene.add(mesh);
    disposables.push(geo, mat);
  };

  addPanel(14, 14, 0xffffff, 2.35, [0, 10, 0], [0, 0, 0]);
  addPanel(10, 8, 0xfff7ed, 1.8, [9, 5, 7], [0, 0, 0]);
  addPanel(10, 8, 0xdbeafe, 1.5, [-9, 4, -6], [0, 0, 0]);
  addPanel(8, 5, 0xe0f2fe, 1.3, [0, 3, -10], [0, 0, 0]);
  addPanel(18, 18, 0xcbd5e1, 0.45, [0, -9, 0], [0, 0, 0]);

  const rt = pmrem.fromScene(envScene, 0.035);
  disposables.forEach((d) => d.dispose());
  pmrem.dispose();
  return rt.texture;
}

export function getSharedMicroNormalMap(brushed = false): THREE.DataTexture {
  if (brushed && cachedBrushedNormal) return cachedBrushedNormal;
  if (!brushed && cachedMicroNormal) return cachedMicroNormal;

  const size = 96;
  const data = new Uint8Array(size * size * 4);
  let seed = brushed ? 0x9e3779b9 : 0x243f6a88;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (let y = 0; y < size; y++) {
    const rowStreak = (nextRand() - 0.5) * (brushed ? 18 : 4);
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const nx = 128 + Math.round((nextRand() - 0.5) * (brushed ? 8 : 10));
      const ny = 128 + Math.round(rowStreak + (nextRand() - 0.5) * 9);
      data[idx] = Math.min(255, Math.max(0, nx));
      data[idx + 1] = Math.min(255, Math.max(0, ny));
      data[idx + 2] = 250;
      data[idx + 3] = 255;
    }
  }

  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(brushed ? 4 : 8, brushed ? 4 : 8);
  tex.needsUpdate = true;

  if (brushed) cachedBrushedNormal = tex;
  else cachedMicroNormal = tex;
  return tex;
}

/** Backwards-compatible alias that avoids per-stage texture re-creation or premature disposal */
export function createMicroNormalMap(brushed = false): THREE.DataTexture {
  return getSharedMicroNormalMap(brushed);
}

export function createTopographicIsolineTexture(): THREE.CanvasTexture | null {
  if (cachedIsolineTex) return cachedIsolineTex;
  if (typeof document === "undefined") return null;

  const canvas = document.createElement("canvas");
  canvas.width = 32;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, 32, 512);

  for (let y = 0; y < 512; y += 16) {
    const isMajor = y % 64 === 0;
    ctx.fillStyle = isMajor ? "rgba(15, 23, 42, 0.24)" : "rgba(71, 85, 105, 0.10)";
    ctx.fillRect(0, y, 32, isMajor ? 2 : 1);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  cachedIsolineTex = tex;
  return tex;
}

function getSharedPlinthTexture(): THREE.CanvasTexture | null {
  if (cachedPlinthTex) return cachedPlinthTex;
  if (typeof document === "undefined") return null;

  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const cx = 256;
  const cy = 256;

  const grad = ctx.createRadialGradient(cx, cy, 18, cx, cy, 248);
  grad.addColorStop(0, "rgba(238, 243, 249, 0.95)");
  grad.addColorStop(0.65, "rgba(241, 245, 249, 0.65)");
  grad.addColorStop(1, "rgba(241, 245, 249, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, 236, 0, Math.PI * 2);
  ctx.clip();

  ctx.lineWidth = 1;
  for (let i = -240; i <= 240; i += 20) {
    const isMajor = i % 80 === 0;
    ctx.strokeStyle = isMajor ? "rgba(100, 116, 139, 0.24)" : "rgba(148, 163, 184, 0.12)";
    ctx.beginPath();
    ctx.moveTo(cx + i, 12);
    ctx.lineTo(cx + i, 500);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(12, cy + i);
    ctx.lineTo(500, cy + i);
    ctx.stroke();
  }
  ctx.restore();

  for (const r of [80, 160, 232]) {
    ctx.strokeStyle = r === 232 ? "rgba(100, 116, 139, 0.30)" : "rgba(148, 163, 184, 0.18)";
    ctx.lineWidth = r === 232 ? 1.4 : 1;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  for (let deg = 0; deg < 360; deg += 10) {
    const rad = (deg * Math.PI) / 180;
    const isMajor = deg % 30 === 0;
    const rIn = isMajor ? 221 : 227;
    const rOut = 232;
    ctx.strokeStyle = isMajor ? "rgba(71, 85, 105, 0.38)" : "rgba(148, 163, 184, 0.22)";
    ctx.lineWidth = isMajor ? 1.4 : 1;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(rad) * rIn, cy + Math.sin(rad) * rIn);
    ctx.lineTo(cx + Math.cos(rad) * rOut, cy + Math.sin(rad) * rOut);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  cachedPlinthTex = tex;
  return tex;
}

export function createDraftedPlinth(floorY = -2.25, radius = 3.8): {
  group: THREE.Group;
  setDarkStage: (dark: boolean) => void;
  dispose: () => void;
} {
  const group = new THREE.Group();
  group.position.y = floorY;

  const dialTex = getSharedPlinthTexture();
  const discGeo = new THREE.CircleGeometry(radius, 56);
  const discMat = new THREE.MeshStandardMaterial({
    map: dialTex,
    color: 0xffffff,
    transparent: true,
    roughness: 0.85,
    metalness: 0.02,
    depthWrite: false,
  });
  const disc = new THREE.Mesh(discGeo, discMat);
  disc.rotation.x = -Math.PI / 2;
  disc.receiveShadow = true;
  group.add(disc);

  const shadowMat = new THREE.ShadowMaterial({ opacity: 0.15, color: 0x0f172a });
  const shadowPlane = new THREE.Mesh(discGeo, shadowMat);
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.002;
  shadowPlane.receiveShadow = true;
  group.add(shadowPlane);

  return {
    group,
    setDarkStage(dark) {
      discMat.color.setHex(dark ? 0x1e293b : 0xffffff);
      discMat.opacity = dark ? 0.55 : 1;
      shadowMat.opacity = dark ? 0.35 : 0.15;
    },
    dispose() {
      discGeo.dispose();
      discMat.dispose();
      shadowMat.dispose();
    },
  };
}

export function createPolarReticleTexture(accentHex = "#0B57D0"): THREE.CanvasTexture | null {
  const cached = cachedReticleMap.get(accentHex);
  if (cached) return cached;
  if (typeof document === "undefined") return null;

  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const cx = 128;
  const cy = 128;
  const grad = ctx.createRadialGradient(cx, cy, 8, cx, cy, 124);
  grad.addColorStop(0, "rgba(11, 87, 208, 0.10)");
  grad.addColorStop(0.85, "rgba(11, 87, 208, 0.18)");
  grad.addColorStop(1, "rgba(11, 87, 208, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = accentHex;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 1.6;
  for (const r of [38, 78, 118]) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.globalAlpha = 0.38;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(cx - 118, cy);
  ctx.lineTo(cx + 118, cy);
  ctx.moveTo(cx, cy - 118);
  ctx.lineTo(cx, cy + 118);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  cachedReticleMap.set(accentHex, tex);
  return tex;
}

function createTextBadgeSprite(
  text: string,
  accentHex: string,
  scale = 0.42
): { sprite: THREE.Sprite; dispose: () => void } {
  let tex: THREE.CanvasTexture | null = null;
  if (typeof document !== "undefined") {
    const canvas = document.createElement("canvas");
    canvas.width = 160;
    canvas.height = 80;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
      ctx.strokeStyle = "rgba(148, 163, 184, 0.55)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(14, 12, 132, 56, 28);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = accentHex;
      ctx.font = "600 30px 'Google Sans Flex', system-ui, -apple-system, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, 80, 41);

      tex = new THREE.CanvasTexture(canvas);
      tex.needsUpdate = true;
    }
  }
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthTest: false,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(scale * 2, scale, 1);
  return {
    sprite,
    dispose() {
      mat.dispose();
      tex?.dispose();
    },
  };
}

export function createCalibratedAxesRig(options?: {
  span?: number;
  originY?: number;
  labels?: [string, string, string];
}): { group: THREE.Group; dispose: () => void } {
  const span = options?.span ?? 2.5;
  const originY = options?.originY ?? 0;
  const labels = options?.labels ?? ["x", "y", "z"];

  const group = new THREE.Group();
  group.position.y = originY;
  const disposables: { dispose(): void }[] = [];

  const shaftMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    metalness: 0.65,
    roughness: 0.32,
  });
  const tickMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    metalness: 0.75,
    roughness: 0.25,
  });
  disposables.push(shaftMat, tickMat);

  const shaftGeo = new THREE.CylinderGeometry(0.014, 0.014, span * 2, 10);
  const coneGeo = new THREE.ConeGeometry(0.048, 0.14, 14);
  const tickGeo = new THREE.TorusGeometry(0.03, 0.007, 6, 14);
  disposables.push(shaftGeo, coneGeo, tickGeo);

  const axes: Array<{
    dir: THREE.Vector3;
    rot: THREE.Euler;
    tickRot: THREE.Euler;
    color: string;
    label: string;
  }> = [
    {
      dir: new THREE.Vector3(1, 0, 0),
      rot: new THREE.Euler(0, 0, -Math.PI / 2),
      tickRot: new THREE.Euler(0, Math.PI / 2, 0),
      color: "#0B57D0",
      label: labels[0],
    },
    {
      dir: new THREE.Vector3(0, 0, -1),
      rot: new THREE.Euler(-Math.PI / 2, 0, 0),
      tickRot: new THREE.Euler(0, 0, 0),
      color: "#0F766E",
      label: labels[1],
    },
    {
      dir: new THREE.Vector3(0, 1, 0),
      rot: new THREE.Euler(0, 0, 0),
      tickRot: new THREE.Euler(Math.PI / 2, 0, 0),
      color: "#D97706",
      label: labels[2],
    },
  ];

  for (const ax of axes) {
    const shaft = new THREE.Mesh(shaftGeo, shaftMat);
    shaft.rotation.copy(ax.rot);
    group.add(shaft);

    const tipMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(ax.color),
      metalness: 0.45,
      roughness: 0.25,
    });
    disposables.push(tipMat);

    const tip = new THREE.Mesh(coneGeo, tipMat);
    tip.position.copy(ax.dir).multiplyScalar(span + 0.06);
    tip.rotation.copy(ax.rot);
    group.add(tip);

    const maxTick = Math.floor(span - 0.2);
    for (let t = -maxTick; t <= maxTick; t++) {
      if (t === 0) continue;
      const ring = new THREE.Mesh(tickGeo, tickMat);
      ring.position.copy(ax.dir).multiplyScalar(t);
      ring.rotation.copy(ax.tickRot);
      group.add(ring);
    }

    const badge = createTextBadgeSprite(ax.label, ax.color, 0.34);
    badge.sprite.position.copy(ax.dir).multiplyScalar(span + 0.32);
    group.add(badge.sprite);
    disposables.push(badge);
  }

  const originGeo = new THREE.SphereGeometry(0.042, 14, 14);
  const originMesh = new THREE.Mesh(originGeo, tickMat);
  disposables.push(originGeo);
  group.add(originMesh);

  return {
    group,
    dispose() {
      disposables.forEach((d) => d.dispose());
    },
  };
}

export interface MachinedArrow {
  readonly group: THREE.Group;
  setVector: (origin: THREE.Vector3, dir: THREE.Vector3, length: number) => void;
  setHighlighted: (active: boolean) => void;
  dispose: () => void;
}

export function createMachinedArrow(colorHex: string, shaftRadius = 0.028): MachinedArrow {
  const group = new THREE.Group();
  const brushedNormal = getSharedMicroNormalMap(true);

  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(colorHex),
    metalness: 0.38,
    roughness: 0.24,
    clearcoat: 0.65,
    clearcoatRoughness: 0.15,
    normalMap: brushedNormal,
    normalScale: new THREE.Vector2(0.18, 0.18),
  });

  const ferruleMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.85,
    roughness: 0.2,
  });

  const shaftGeo = new THREE.CylinderGeometry(shaftRadius, shaftRadius, 1, 16);
  shaftGeo.translate(0, 0.5, 0);
  const shaftMesh = new THREE.Mesh(shaftGeo, bodyMat);
  shaftMesh.castShadow = true;
  group.add(shaftMesh);

  const headHeight = shaftRadius * 6.2;
  const headGeo = new THREE.ConeGeometry(shaftRadius * 2.45, headHeight, 18);
  headGeo.translate(0, headHeight * 0.5, 0);
  const headMesh = new THREE.Mesh(headGeo, bodyMat);
  headMesh.castShadow = true;
  group.add(headMesh);

  const ferruleGeo = new THREE.CylinderGeometry(
    shaftRadius * 1.45,
    shaftRadius * 1.45,
    shaftRadius * 1.2,
    16
  );
  const ferruleMesh = new THREE.Mesh(ferruleGeo, ferruleMat);
  group.add(ferruleMesh);

  const up = new THREE.Vector3(0, 1, 0);
  const normDir = new THREE.Vector3();

  return {
    group,
    setVector(origin, dir, length) {
      if (length <= 1e-4 || dir.lengthSq() <= 1e-8) {
        group.visible = false;
        return;
      }
      group.visible = true;
      group.position.copy(origin);
      normDir.copy(dir).normalize();
      group.quaternion.setFromUnitVectors(up, normDir);

      const actualHead = Math.min(headHeight, length * 0.42);
      const shaftLen = Math.max(0.01, length - actualHead);
      shaftMesh.scale.set(1, shaftLen, 1);
      headMesh.position.set(0, shaftLen, 0);
      headMesh.scale.setScalar(actualHead / headHeight);
      ferruleMesh.position.set(0, shaftLen, 0);
    },
    setHighlighted(active) {
      bodyMat.emissive.set(active ? colorHex : "#000000");
      bodyMat.emissiveIntensity = active ? 0.35 : 0;
    },
    dispose() {
      shaftGeo.dispose();
      headGeo.dispose();
      ferruleGeo.dispose();
      bodyMat.dispose();
      ferruleMat.dispose();
    },
  };
}

export interface GimbalProbeAssembly {
  readonly handle: THREE.Group;
  readonly plumbGroup: THREE.Group;
  updatePosition: (pos: THREE.Vector3, floorY?: number) => void;
  setLocked: (locked: boolean, highlighted?: boolean) => void;
  step: (elapsedSec: number) => void;
  dispose: () => void;
}

export function createGimbalProbe(
  accentHex: string,
  withPlumbLine = false
): GimbalProbeAssembly {
  const handle = new THREE.Group();
  handle.name = "probe-handle";
  const plumbGroup = new THREE.Group();

  const microNormal = getSharedMicroNormalMap(false);
  const brushedNormal = getSharedMicroNormalMap(true);

  const coreGeo = new THREE.SphereGeometry(0.115, 28, 28);
  const coreMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(accentHex),
    emissive: new THREE.Color(accentHex),
    emissiveIntensity: 0.14,
    roughness: 0.16,
    metalness: 0.08,
    clearcoat: 0.9,
    clearcoatRoughness: 0.08,
    normalMap: microNormal,
    normalScale: new THREE.Vector2(0.12, 0.12),
  });
  const coreMesh = new THREE.Mesh(coreGeo, coreMat);
  coreMesh.castShadow = true;
  handle.add(coreMesh);

  const outerRingGeo = new THREE.TorusGeometry(0.165, 0.016, 14, 40);
  const metalMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    metalness: 0.85,
    roughness: 0.22,
    normalMap: brushedNormal,
    normalScale: new THREE.Vector2(0.25, 0.25),
  });
  const outerRing = new THREE.Mesh(outerRingGeo, metalMat);
  outerRing.rotation.x = Math.PI / 2;
  outerRing.castShadow = true;
  handle.add(outerRing);

  const innerRingGeo = new THREE.TorusGeometry(0.142, 0.01, 10, 36);
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    metalness: 0.82,
    roughness: 0.24,
  });
  const innerRing = new THREE.Mesh(innerRingGeo, brassMat);
  handle.add(innerRing);

  const hitGeo = new THREE.SphereGeometry(0.28, 10, 10);
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });
  const hitMesh = new THREE.Mesh(hitGeo, hitMat);
  handle.add(hitMesh);

  const linePositions = new Float32Array(6);
  const lineGeo = new THREE.BufferGeometry();
  const lineAttr = new THREE.BufferAttribute(linePositions, 3);
  lineGeo.setAttribute("position", lineAttr);
  const lineMat = new THREE.LineDashedMaterial({
    color: new THREE.Color(accentHex),
    dashSize: 0.08,
    gapSize: 0.06,
    transparent: true,
    opacity: 0.5,
  });
  const dropLine = new THREE.Line(lineGeo, lineMat);
  dropLine.visible = withPlumbLine;
  plumbGroup.add(dropLine);

  const footGeo = new THREE.RingGeometry(0.08, 0.125, 28);
  const footMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(accentHex),
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.42,
  });
  const footRing = new THREE.Mesh(footGeo, footMat);
  footRing.rotation.x = -Math.PI / 2;
  footRing.visible = withPlumbLine;
  plumbGroup.add(footRing);

  return {
    handle,
    plumbGroup,
    updatePosition(pos, floorY = -2.24) {
      handle.position.copy(pos);
      if (withPlumbLine) {
        linePositions[0] = pos.x;
        linePositions[1] = pos.y;
        linePositions[2] = pos.z;
        linePositions[3] = pos.x;
        linePositions[4] = floorY;
        linePositions[5] = pos.z;
        lineAttr.needsUpdate = true;
        dropLine.computeLineDistances();
        footRing.position.set(pos.x, floorY + 0.005, pos.z);
      }
    },
    setLocked(locked, highlighted = false) {
      coreMat.emissiveIntensity = locked ? 0.48 : highlighted ? 0.36 : 0.14;
      brassMat.emissive.setHex(locked ? 0x0f766e : 0x000000);
      brassMat.emissiveIntensity = locked ? 0.45 : 0;
    },
    step(elapsedSec) {
      innerRing.rotation.y = elapsedSec * 0.55;
      outerRing.rotation.z = Math.sin(elapsedSec * 0.8) * 0.12;
    },
    dispose() {
      coreGeo.dispose();
      coreMat.dispose();
      outerRingGeo.dispose();
      metalMat.dispose();
      innerRingGeo.dispose();
      brassMat.dispose();
      hitGeo.dispose();
      hitMat.dispose();
      lineGeo.dispose();
      lineMat.dispose();
      footGeo.dispose();
      footMat.dispose();
    },
  };
}
