import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { buildMesh } from "../lib/mesh.js";

/** A turnable 3D preview of the build. Every block is a coloured cube. */
export default function SchematicViewer({ parts }) {
  const box = useRef(null);
  const [status, setStatus] = useState("");

  useEffect(() => {
    const mesh = buildMesh(parts);
    if (!mesh) { setStatus("This build is too big to preview, but the list below is complete."); return; }
    const el = box.current;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      setStatus("3D preview needs WebGL, which this browser has turned off.");
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    el.append(renderer.domElement);

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(mesh.pos, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(mesh.col, 3));
    geometry.setIndex(new THREE.BufferAttribute(mesh.idx, 1));
    const material = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
    const scene = new THREE.Scene();
    scene.add(new THREE.Mesh(geometry, material));

    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 5000);
    const reach = Math.max(...mesh.size) * 1.6;
    camera.position.set(mesh.center[0] + reach, mesh.center[1] + reach * 0.7, mesh.center[2] + reach);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...mesh.center);
    controls.enableDamping = true;
    controls.autoRotate = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    controls.autoRotateSpeed = 1.2;

    const resize = () => {
      renderer.setSize(el.clientWidth, el.clientHeight);
      camera.aspect = el.clientWidth / el.clientHeight;
      camera.updateProjectionMatrix();
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(el);

    let frame;
    const loop = () => { controls.update(); renderer.render(scene, camera); frame = requestAnimationFrame(loop); };
    loop();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      controls.dispose();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [parts]);

  return <div className="viewer-box" ref={box} role="img" aria-label="3D preview of the schematic">{status && <p className="muted">{status}</p>}</div>;
}
