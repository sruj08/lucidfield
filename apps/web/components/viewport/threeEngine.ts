import * as THREE from "three";
import type { ConceptSceneIR } from "@lucidfield/core";
import { createSpring, stepSpring } from "../../lib/springs";
import { createLinearTransformStage } from "./eigenStage";
import type {
  CameraViewPreset,
  EngineCallbacks,
  KernelStageController,
  LiveReadout,
} from "./engineTypes";
import { createVectorFieldStage } from "./fieldStage";
import { createStereoMoleculeStage } from "./stereoStage";
import { buildStudioEnvironmentTexture } from "./studioMaterials";
import { createSurfaceStage } from "./surfaceStage";
import { createWaveFourierStage } from "./waveStage";

export type StageFactory = (
  scene: ConceptSceneIR,
  root: THREE.Group,
  initialParams: Record<string, number>
) => KernelStageController | null;

declare global {
  interface Window {
    __tick?: (dtSec: number) => void;
    __lucidEngine?: LucidFieldThreeEngine;
  }
}

export class LucidFieldThreeEngine {
  private readonly container: HTMLElement;
  private readonly callbacks: EngineCallbacks;
  private readonly extraFactories: StageFactory[];
  private renderer: THREE.WebGLRenderer | null = null;
  private envTexture: THREE.Texture | null = null;
  private readonly scene = new THREE.Scene();
  private readonly camera: THREE.PerspectiveCamera;
  private readonly stageRoot = new THREE.Group();

  private activeStage: KernelStageController | null = null;
  private rafId: number | null = null;
  private lastFrameTs = 0;
  private elapsedSec = 0;
  private dirtyFrames = 4;
  private isVisible = true;
  private isContextLost = false;
  private isCaptureMode = false;

  // Critically damped spherical orbit springs (Apple WWDC 2018)
  private readonly thetaSpring = createSpring(0.72, { dampingRatio: 1.0, response: 0.35 });
  private readonly phiSpring = createSpring(1.06, { dampingRatio: 1.0, response: 0.35 });
  private readonly radiusSpring = createSpring(6.8, { dampingRatio: 1.0, response: 0.35 });

  // Pointer interaction state (zero React state during drags)
  private pointerMode: "none" | "orbit" | "drag-handle" = "none";
  private activePointerId: number | null = null;
  private lastPointerX = 0;
  private lastPointerY = 0;
  private readonly raycaster = new THREE.Raycaster();
  private readonly ndc = new THREE.Vector2();
  private readonly intersectPoint = new THREE.Vector3();
  private readonly grabOffset = new THREE.Vector3();

  // FPS telemetry
  private frameCounter = 0;
  private fpsAccumMs = 0;

  private resizeObserver: ResizeObserver | null = null;
  private intersectionObserver: IntersectionObserver | null = null;
  private disposed = false;

  constructor(
    container: HTMLElement,
    callbacks: EngineCallbacks = {},
    extraFactories: StageFactory[] = []
  ) {
    this.container = container;
    this.callbacks = callbacks;
    this.extraFactories = extraFactories;
    this.isCaptureMode =
      typeof window !== "undefined" &&
      new URLSearchParams(window.location.search).get("capture") === "1";

    this.scene.background = new THREE.Color(0xffffff);
    this.scene.add(this.stageRoot);

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 240);
    this.camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    this.updateCameraFromSprings();

    // Architectural gallery softbox lighting + real contact shadow rig on #ffffff stage
    const hemi = new THREE.HemisphereLight(0xffffff, 0xe2e8f0, 0.74);
    const key = new THREE.DirectionalLight(0xfffcf8, 1.15);
    key.position.set(5.5, 9.5, 6.5);
    key.castShadow = true;
    key.shadow.mapSize.set(512, 512);
    key.shadow.camera.near = 0.5;
    key.shadow.camera.far = 26;
    key.shadow.camera.left = -4.8;
    key.shadow.camera.right = 4.8;
    key.shadow.camera.top = 4.8;
    key.shadow.camera.bottom = -4.8;
    key.shadow.bias = -0.0006;
    key.shadow.radius = 2.5;

    const fill = new THREE.DirectionalLight(0xdbeafe, 0.48);
    fill.position.set(-6, 4, -4.5);
    const rim = new THREE.DirectionalLight(0xf0f9ff, 0.36);
    rim.position.set(0, 3, -7);
    this.scene.add(hemi, key, fill, rim);

    this.initRenderer(width, height);
    this.bindEvents();

    if (typeof window !== "undefined") {
      window.__lucidEngine = this;
      if (this.isCaptureMode) {
        window.__tick = (dtSec: number) => this.renderTick(dtSec);
      }
    }

    if (!this.isCaptureMode) {
      this.startLoop();
    }
  }

  private initRenderer(width: number, height: number): void {
    try {
      // Probe WebGL context cleanly before constructing THREE.WebGLRenderer so environments
      // with disabled/missing GPU never emit noisy Three.js console.error diagnostics.
      const probeCanvas = document.createElement("canvas");
      const hasWebGL = Boolean(
        probeCanvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false }) ||
          probeCanvas.getContext("webgl", { failIfMajorPerformanceCaveat: false })
      );

      if (!hasWebGL) {
        const fallbackCanvas = document.createElement("canvas");
        fallbackCanvas.width = width;
        fallbackCanvas.height = height;
        fallbackCanvas.style.width = "100%";
        fallbackCanvas.style.height = "100%";
        fallbackCanvas.style.display = "block";
        fallbackCanvas.style.touchAction = "none";
        fallbackCanvas.setAttribute("data-testid", "lucidfield-webgl-canvas");
        fallbackCanvas.setAttribute("data-render-mode", "canvas2d");
        const ctx = fallbackCanvas.getContext("2d");
        if (ctx) {
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, width, height);
          ctx.strokeStyle = "#cbd5e1";
          ctx.beginPath();
          ctx.ellipse(width / 2, height * 0.62, width * 0.28, height * 0.14, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        this.container.innerHTML = "";
        this.container.appendChild(fallbackCanvas);
        this.renderer = null;
        return;
      }

      const renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
      });

      // Detect software WebGL rasterizers (SwiftShader / llvmpipe / Basic Render) so
      // headless CI & low-power Chromebooks stay snappy while hardware GPUs get full shadows & PMREM.
      let isSoftwareWebGL =
        typeof navigator !== "undefined" && navigator.webdriver === true;
      if (!isSoftwareWebGL) {
        try {
          const gl = renderer.getContext();
          const dbg = gl.getExtension("WEBGL_debug_renderer_info");
          const rendererStr = dbg
            ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) ?? "")
            : String(gl.getParameter(gl.RENDERER) ?? "");
          isSoftwareWebGL = /swiftshader|llvmpipe|software|basic render/i.test(rendererStr);
        } catch {
          isSoftwareWebGL = false;
        }
      }

      renderer.setPixelRatio(isSoftwareWebGL ? 1 : Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height, false);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.04;
      renderer.shadowMap.enabled = !isSoftwareWebGL;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;

      this.envTexture = buildStudioEnvironmentTexture(renderer, isSoftwareWebGL);
      this.scene.environment = this.envTexture;
      this.scene.environmentIntensity = 0.75;
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      renderer.domElement.style.display = "block";
      renderer.domElement.style.touchAction = "none";
      renderer.domElement.setAttribute("data-testid", "lucidfield-webgl-canvas");
      this.container.innerHTML = "";
      this.container.appendChild(renderer.domElement);
      this.renderer = renderer;
    } catch {
      this.renderer = null;
    }
  }

  private bindEvents(): void {
    const el = this.renderer?.domElement ?? this.container;
    el.addEventListener("pointerdown", this.handlePointerDown);
    el.addEventListener("pointermove", this.handlePointerMove);
    el.addEventListener("pointerup", this.handlePointerUp);
    el.addEventListener("pointercancel", this.handlePointerUp);
    el.addEventListener("wheel", this.handleWheel, { passive: false });
    el.addEventListener("webglcontextlost", this.handleContextLost);
    el.addEventListener("webglcontextrestored", this.handleContextRestored);

    document.addEventListener("visibilitychange", this.handleVisibilityChange);

    if (typeof ResizeObserver !== "undefined") {
      this.resizeObserver = new ResizeObserver(() => this.handleResize());
      this.resizeObserver.observe(this.container);
    }

    if (typeof IntersectionObserver !== "undefined") {
      this.intersectionObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          this.isVisible = entry ? entry.isIntersecting : true;
          if (this.isVisible && !this.isCaptureMode && this.rafId === null && !this.disposed) {
            this.startLoop();
          }
        },
        { threshold: 0.05 }
      );
      this.intersectionObserver.observe(this.container);
    }
  }

  public loadScene(sceneIR: ConceptSceneIR, initialParams: Record<string, number>): LiveReadout | null {
    if (this.activeStage) {
      this.activeStage.dispose();
      this.activeStage = null;
    }
    this.stageRoot.clear();

    let stage: KernelStageController | null = null;
    if (sceneIR.kind === "SCALAR_SURFACE") {
      stage = createSurfaceStage(sceneIR, this.stageRoot, initialParams);
    } else if (sceneIR.kind === "LINEAR_TRANSFORM") {
      stage = createLinearTransformStage(sceneIR, this.stageRoot, initialParams);
    } else if (sceneIR.kind === "VECTOR_FIELD") {
      stage = createVectorFieldStage(sceneIR, this.stageRoot, initialParams);
    } else if (sceneIR.kind === "WAVE_FOURIER") {
      stage = createWaveFourierStage(sceneIR, this.stageRoot, initialParams);
    } else if (sceneIR.kind === "STEREO_MOLECULE") {
      stage = createStereoMoleculeStage(sceneIR, this.stageRoot, initialParams);
    } else {
      for (const factory of this.extraFactories) {
        const created = factory(sceneIR, this.stageRoot, initialParams);
        if (created) {
          stage = created;
          break;
        }
      }
    }

    this.activeStage = stage;
    this.dirtyFrames = 4;
    const readout = stage ? stage.getReadout() : null;
    if (readout) {
      this.callbacks.onReadout?.(readout);
    }
    this.renderSingleFrame();
    return readout;
  }

  public updateParams(params: Record<string, number>): void {
    if (!this.activeStage) return;
    this.activeStage.updateParams(params);
    this.dirtyFrames = 4;
    this.callbacks.onReadout?.(this.activeStage.getReadout());
    this.renderSingleFrame();
  }

  public setHighlightTarget(targetId: string | null): void {
    this.activeStage?.setHighlightTarget(targetId);
    this.dirtyFrames = 3;
    this.renderSingleFrame();
  }

  public setHighContrastStage(darkStage: boolean): void {
    this.scene.background = new THREE.Color(darkStage ? 0x0f172a : 0xffffff);
    this.dirtyFrames = 3;
    this.renderSingleFrame();
  }

  public setCameraPreset(preset: CameraViewPreset): void {
    this.dirtyFrames = 4;
    switch (preset) {
      case "3d":
        this.thetaSpring.target = 0.72;
        this.phiSpring.target = 1.06;
        this.radiusSpring.target = 6.8;
        break;
      case "xy":
        this.thetaSpring.target = 0;
        this.phiSpring.target = 0.08;
        this.radiusSpring.target = 6.4;
        break;
      case "xz":
        this.thetaSpring.target = 0;
        this.phiSpring.target = Math.PI / 2;
        this.radiusSpring.target = 6.4;
        break;
      case "yz":
        this.thetaSpring.target = Math.PI / 2;
        this.phiSpring.target = Math.PI / 2;
        this.radiusSpring.target = 6.4;
        break;
    }
    this.renderSingleFrame();
  }

  public getHandleScreenPosition(): { x: number; y: number } | null {
    const handle = this.activeStage?.getDragHandle();
    const el = this.renderer?.domElement ?? this.container;
    if (!handle || !el) return null;
    const worldPos = new THREE.Vector3();
    handle.getWorldPosition(worldPos);
    const projected = worldPos.project(this.camera);
    const rect = el.getBoundingClientRect();
    return {
      x: ((projected.x + 1) * 0.5) * rect.width + rect.left,
      y: ((-projected.y + 1) * 0.5) * rect.height + rect.top,
    };
  }

  public nudgeProbeByKeyboard(dx: number, dy: number, dz = 0): void {
    const handle = this.activeStage?.getDragHandle();
    if (!handle || !this.activeStage) return;
    const worldPos = new THREE.Vector3();
    handle.getWorldPosition(worldPos);
    const next = worldPos.add(new THREE.Vector3(dx, dz, -dy));
    const readout = this.activeStage.onDragMove(next);
    if (readout) {
      this.callbacks.onReadout?.(readout);
    }
    this.renderSingleFrame();
  }

  private updateCameraFromSprings(): void {
    const r = this.radiusSpring.value;
    const phi = Math.min(Math.max(this.phiSpring.value, 0.06), Math.PI - 0.06);
    const theta = this.thetaSpring.value;
    this.camera.position.set(
      r * Math.sin(phi) * Math.sin(theta),
      r * Math.cos(phi),
      r * Math.sin(phi) * Math.cos(theta)
    );
    this.camera.lookAt(0, 0, 0);
  }

  private updateNdcFromPointer(e: PointerEvent): void {
    const el = this.renderer?.domElement ?? this.container;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    this.ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  private readonly handlePointerDown = (e: PointerEvent): void => {
    const el = this.renderer?.domElement ?? this.container;
    if (el.setPointerCapture) {
      try {
        el.setPointerCapture(e.pointerId);
      } catch {
        // Synthetic pointer events in tests may omit pointerId registration
      }
    }
    this.activePointerId = e.pointerId;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
    this.updateNdcFromPointer(e);

    const handle = this.activeStage?.getDragHandle();
    if (handle && this.activeStage) {
      this.raycaster.setFromCamera(this.ndc, this.camera);
      // Generous hit check: direct raycast OR screen-space 28px proximity for tactile ease
      const hits = this.raycaster.intersectObject(handle, true);
      let nearHandle = hits.length > 0;
      const worldPos = new THREE.Vector3();
      handle.getWorldPosition(worldPos);
      if (!nearHandle) {
        const projected = worldPos.clone().project(this.camera);
        const rect = el.getBoundingClientRect();
        const hx = ((projected.x + 1) * 0.5) * rect.width + rect.left;
        const hy = ((-projected.y + 1) * 0.5) * rect.height + rect.top;
        nearHandle = Math.hypot(e.clientX - hx, e.clientY - hy) <= 30;
      }

      if (nearHandle) {
        const plane = this.activeStage.getDragPlane();
        if (this.raycaster.ray.intersectPlane(plane, this.intersectPoint)) {
          this.grabOffset.copy(worldPos).sub(this.intersectPoint);
        } else {
          this.grabOffset.set(0, 0, 0);
        }
        this.pointerMode = "drag-handle";
        this.callbacks.onDragStateChange?.(true);
        return;
      }
    }

    this.pointerMode = "orbit";
  };

  private readonly handlePointerMove = (e: PointerEvent): void => {
    if (this.pointerMode === "none") return;

    if (this.pointerMode === "drag-handle" && this.activeStage) {
      this.updateNdcFromPointer(e);
      this.raycaster.setFromCamera(this.ndc, this.camera);
      const plane = this.activeStage.getDragPlane();
      if (this.raycaster.ray.intersectPlane(plane, this.intersectPoint)) {
        this.intersectPoint.add(this.grabOffset);
        const readout = this.activeStage.onDragMove(this.intersectPoint);
        if (readout) {
          this.callbacks.onReadout?.(readout);
        }
        this.renderSingleFrame();
      }
      return;
    }

    if (this.pointerMode === "orbit") {
      const dx = e.clientX - this.lastPointerX;
      const dy = e.clientY - this.lastPointerY;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
      this.thetaSpring.target -= dx * 0.008;
      this.phiSpring.target = Math.min(Math.max(this.phiSpring.target - dy * 0.008, 0.12), Math.PI - 0.12);
    }
  };

  private readonly handlePointerUp = (e: PointerEvent): void => {
    if (this.activePointerId !== null && e.pointerId !== this.activePointerId) return;
    const el = this.renderer?.domElement ?? this.container;
    if (el.releasePointerCapture && this.activePointerId !== null) {
      try {
        el.releasePointerCapture(this.activePointerId);
      } catch {
        // Ignore if capture was not set
      }
    }
    if (this.pointerMode === "drag-handle") {
      this.callbacks.onDragStateChange?.(false);
    }
    this.pointerMode = "none";
    this.activePointerId = null;
  };

  private readonly handleWheel = (e: WheelEvent): void => {
    e.preventDefault();
    this.radiusSpring.target = Math.min(Math.max(this.radiusSpring.target + e.deltaY * 0.005, 3.2), 14);
  };

  private readonly handleContextLost = (e: Event): void => {
    e.preventDefault();
    this.isContextLost = true;
    this.stopLoop();
  };

  private readonly handleContextRestored = (): void => {
    this.isContextLost = false;
    if (!this.isCaptureMode && !this.disposed) {
      this.startLoop();
    }
  };

  private readonly handleVisibilityChange = (): void => {
    if (document.hidden) {
      this.stopLoop();
    } else if (this.isVisible && !this.isCaptureMode && !this.disposed) {
      this.lastFrameTs = performance.now();
      this.startLoop();
    }
  };

  private handleResize(): void {
    if (!this.renderer) return;
    const width = Math.max(this.container.clientWidth, 1);
    const height = Math.max(this.container.clientHeight, 1);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
    this.renderSingleFrame();
  }

  private renderTick(dtSec: number): void {
    if (this.disposed || this.isContextLost) return;
    this.elapsedSec += dtSec;

    const c1 = stepSpring(this.thetaSpring, dtSec);
    const c2 = stepSpring(this.phiSpring, dtSec);
    const c3 = stepSpring(this.radiusSpring, dtSec);
    const camMoving = c1 || c2 || c3;
    if (camMoving) {
      this.updateCameraFromSprings();
    }

    const stageMoving = this.activeStage?.step(dtSec, this.elapsedSec) ?? false;
    if (camMoving || stageMoving || this.dirtyFrames > 0 || this.isCaptureMode) {
      if (this.dirtyFrames > 0) this.dirtyFrames--;
      this.renderSingleFrame();
    }
  }

  private renderSingleFrame(): void {
    if (!this.renderer || this.isContextLost || this.disposed) return;
    this.renderer.render(this.scene, this.camera);
  }

  private startLoop(): void {
    if (this.rafId !== null || this.disposed) return;
    this.lastFrameTs = performance.now();
    const loop = (now: number) => {
      if (this.disposed || !this.isVisible || document.hidden || this.isContextLost) {
        this.rafId = null;
        return;
      }
      const dtMs = Math.min(now - this.lastFrameTs, 50);
      this.lastFrameTs = now;
      this.renderTick(dtMs / 1000);

      this.frameCounter++;
      this.fpsAccumMs += dtMs;
      if (this.fpsAccumMs >= 1000) {
        const fps = Math.round((this.frameCounter * 1000) / this.fpsAccumMs);
        this.callbacks.onFps?.(fps);
        this.frameCounter = 0;
        this.fpsAccumMs = 0;
      }
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  private stopLoop(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  public dispose(): void {
    this.disposed = true;
    this.stopLoop();
    this.resizeObserver?.disconnect();
    this.intersectionObserver?.disconnect();
    document.removeEventListener("visibilitychange", this.handleVisibilityChange);

    const el = this.renderer?.domElement ?? this.container;
    el.removeEventListener("pointerdown", this.handlePointerDown);
    el.removeEventListener("pointermove", this.handlePointerMove);
    el.removeEventListener("pointerup", this.handlePointerUp);
    el.removeEventListener("pointercancel", this.handlePointerUp);
    el.removeEventListener("wheel", this.handleWheel);
    el.removeEventListener("webglcontextlost", this.handleContextLost);
    el.removeEventListener("webglcontextrestored", this.handleContextRestored);

    this.activeStage?.dispose();
    this.activeStage = null;
    this.scene.environment = null;
    this.envTexture?.dispose();
    this.envTexture = null;
    this.renderer?.dispose();
    this.renderer = null;
  }
}
