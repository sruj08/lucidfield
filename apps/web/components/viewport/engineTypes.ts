import type * as THREE from "three";
import type { ConceptSceneIR } from "@lucidfield/core";

export type CameraViewPreset = "3d" | "xy" | "xz" | "yz";

export interface LiveReadout {
  readonly kind: ConceptSceneIR["kind"];
  readonly headline: string;
  readonly values: Readonly<Record<string, string>>;
  readonly isLocked?: boolean;
  readonly ariaAnnouncement?: string;
}

export interface StageContext {
  readonly root: THREE.Group;
  readonly camera: THREE.PerspectiveCamera;
  readonly domElement: HTMLCanvasElement;
}

export interface KernelStageController {
  readonly kind: ConceptSceneIR["kind"];
  updateParams(params: Record<string, number>): void;
  setHighlightTarget(targetId: string | null): void;
  getDragHandle(): THREE.Object3D | null;
  getDragPlane(): THREE.Plane;
  onDragMove(worldPoint: THREE.Vector3): LiveReadout | null;
  step(dtSec: number, elapsedSec: number): boolean;
  getReadout(): LiveReadout;
  dispose(): void;
}

export interface EngineCallbacks {
  onReadout?: (readout: LiveReadout) => void;
  onFps?: (fps: number) => void;
  onDragStateChange?: (dragging: boolean) => void;
}
