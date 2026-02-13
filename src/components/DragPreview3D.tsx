"use client";

import { useRef, useEffect } from "react";
import * as THREE from "three";
import type { PieceShape } from "@/lib/gameLogic";

const CANVAS_SIZE = 100;
const BLOCK_COLOR = 0xf59e0b;
const AMBIENT = 0x404040;

/** Offset so the 3D preview doesn't sit exactly under the cursor - user can't pinpoint exact drag. */
const DRAG_OFFSET_X = 14;
const DRAG_OFFSET_Y = 14;

type DragPreview3DProps = {
  piece: PieceShape;
  x: number;
  y: number;
};

export function DragPreview3D({ piece, x, y }: DragPreview3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const groupRef = useRef<THREE.Group | null>(null);

  useEffect(() => {
    if (typeof window === "undefined" || !containerRef.current) return;

    const scene = new THREE.Scene();
    scene.background = null;
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
    camera.position.set(2.2, 2.2, 3.5);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(CANVAS_SIZE, CANVAS_SIZE);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    const canvas = renderer.domElement;
    canvas.style.border = "none";
    canvas.style.outline = "none";
    canvas.style.display = "block";
    containerRef.current.appendChild(canvas);
    rendererRef.current = renderer;

    scene.add(new THREE.AmbientLight(AMBIENT));
    const dir = new THREE.DirectionalLight(0xffffff, 0.9);
    dir.position.set(2, 3, 2);
    scene.add(dir);

    return () => {
      renderer.dispose();
      if (containerRef.current && renderer.domElement.parentNode === containerRef.current) {
        containerRef.current.removeChild(renderer.domElement);
      }
      sceneRef.current = null;
      rendererRef.current = null;
      cameraRef.current = null;
      groupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const scene = sceneRef.current;
    const renderer = rendererRef.current;
    const camera = cameraRef.current;
    if (!scene || !renderer || !camera) return;

    if (groupRef.current) {
      scene.remove(groupRef.current);
      groupRef.current.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose();
          if (Array.isArray(o.material)) o.material.forEach((m) => m.dispose());
          else o.material.dispose();
        }
      });
    }

    const rows = piece.length;
    const cols = piece[0]?.length ?? 0;
    const group = new THREE.Group();
    const geometry = new THREE.BoxGeometry(0.9, 0.9, 0.9);
    const material = new THREE.MeshLambertMaterial({ color: BLOCK_COLOR });

    const cx = (cols - 1) / 2;
    const cy = (rows - 1) / 2;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (piece[r][c]) {
          const mesh = new THREE.Mesh(geometry.clone(), material.clone());
          mesh.position.set(c - cx, -(r - cy), 0);
          group.add(mesh);
        }
      }
    }

    group.rotation.x = -0.35;
    group.rotation.y = 0.4;
    scene.add(group);
    groupRef.current = group;

    renderer.render(scene, camera);
  }, [piece]);

  return (
    <div
      ref={containerRef}
      className="pointer-events-none fixed left-0 top-0 z-50 overflow-hidden rounded-xl border-0 outline-none"
      style={{
        width: CANVAS_SIZE,
        height: CANVAS_SIZE,
        willChange: "transform",
        transform: `translate3d(${x + DRAG_OFFSET_X}px, ${y + DRAG_OFFSET_Y}px, 0) translate(-50%, -50%)`,
        border: "none",
        outline: "none",
      }}
    />
  );
}
