/* ==========================================================================
   MORZEN INDUSTRIES — 5-Scene Luxury Golden Reveal (React + Three.js + GSAP)
   16:9 · 60 FPS · 4K Exportable · Uses exact gallery/image.png Mi reference
   ========================================================================== */

import React, { useCallback, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import * as THREE from "three";
import gsap from "gsap";

const DURATION = 8.8; // 6.8s reveal + 2.0s exact reference still hold
const HOLD_START = 6.8;

const HEX_VERTICES = [
  [0.50, 0.944],
  [0.912, 0.719],
  [0.912, 0.281],
  [0.50, 0.055],
  [0.088, 0.281],
  [0.088, 0.719]
];

function createRoundedHexShape(radius, cornerRadius) {
  const shape = new THREE.Shape();
  const pts = [];
  for (let i = 0; i < 6; i += 1) {
    const angle = (Math.PI / 3) * i + Math.PI / 2;
    pts.push(new THREE.Vector2(Math.cos(angle) * radius, Math.sin(angle) * radius));
  }
  for (let i = 0; i < 6; i += 1) {
    const prev = pts[(i + 5) % 6];
    const curr = pts[i];
    const next = pts[(i + 1) % 6];
    const v1 = prev.clone().sub(curr).normalize().multiplyScalar(cornerRadius);
    const v2 = next.clone().sub(curr).normalize().multiplyScalar(cornerRadius);
    const start = curr.clone().add(v1);
    const end = curr.clone().add(v2);
    if (i === 0) shape.moveTo(start.x, start.y);
    else shape.lineTo(start.x, start.y);
    shape.quadraticCurveTo(curr.x, curr.y, end.x, end.y);
  }
  shape.closePath();
  return shape;
}

function getHexPointAt(progress, size) {
  const segs = 6;
  const clamped = ((progress % 1) + 1) % 1;
  const f = clamped * segs;
  const idx = Math.floor(f) % segs;
  const frac = f - Math.floor(f);
  const a = HEX_VERTICES[idx];
  const b = HEX_VERTICES[(idx + 1) % segs];
  const x = (a[0] + (b[0] - a[0]) * frac - 0.5) * size;
  const y = (a[1] + (b[1] - a[1]) * frac - 0.5) * size;
  return [x, y];
}

function LogoRevealApp() {
  const stageRef = useRef(null);
  const canvasWrapRef = useRef(null);
  const timelineRef = useRef(null);

  const [elapsed, setElapsed] = useState(0);
  const [sceneIdx, setSceneIdx] = useState(1);
  const [showFinalRef, setShowFinalRef] = useState(false);

  const buildAnimation = useCallback(() => {
    const host = canvasWrapRef.current;
    if (!host) return () => {};
    host.innerHTML = "";

    const width = host.clientWidth || 1280;
    const height = host.clientHeight || 720;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
      powerPreference: "high-performance"
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 50);
    camera.position.set(0, 0, 5.5);

    // Warm studio environment for crisp metallic hexagon bevels
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0xf0ede4);
    const keyPanel = new THREE.Mesh(
      new THREE.PlaneGeometry(10, 6),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffe198).multiplyScalar(2.0), side: THREE.DoubleSide })
    );
    keyPanel.position.set(4, 3, 4);
    keyPanel.lookAt(0, 0, 0);
    envScene.add(keyPanel);
    scene.environment = pmrem.fromScene(envScene, 0.04).texture;
    pmrem.dispose();

    scene.add(new THREE.AmbientLight(0xfffaf0, 0.8));
    const dirLight = new THREE.DirectionalLight(0xffe092, 2.2);
    dirLight.position.set(3.5, 4.2, 4.5);
    scene.add(dirLight);

    // 3D Matte Black Hexagonal Base
    const hexGeo = new THREE.ExtrudeGeometry(createRoundedHexShape(1.06, 0.14), {
      depth: 0.18,
      bevelEnabled: true,
      bevelSegments: 5,
      bevelSize: 0.055,
      bevelThickness: 0.06
    });
    hexGeo.center();

    const hexMat = new THREE.MeshPhysicalMaterial({
      color: "#0e0f12",
      metalness: 0.72,
      roughness: 0.34,
      clearcoat: 0.45,
      transparent: true,
      opacity: 0
    });
    const hexMesh = new THREE.Mesh(hexGeo, hexMat);
    scene.add(hexMesh);

    // Exact Supplied Logo Reference Shader Plane (M sweep + i stem + descending circular dot + reflection)
    const tex = new THREE.TextureLoader().load("gallery/image.png");
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;

    const logoPlaneSize = 2.34;
    const logoMat = new THREE.ShaderMaterial({
      transparent: true,
      uniforms: {
        uTex: { value: tex },
        uHexAlpha: { value: 0 },
        uSweepM: { value: 0 },
        uRevealIStem: { value: 0 },
        uDotDrop: { value: 0.16 },
        uDotAlpha: { value: 0 },
        uReflect: { value: -0.5 }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D uTex;
        uniform float uHexAlpha;
        uniform float uSweepM;
        uniform float uRevealIStem;
        uniform float uDotDrop;
        uniform float uDotAlpha;
        uniform float uReflect;
        varying vec2 vUv;

        void main() {
          vec4 texel = texture2D(uTex, vUv);
          // Discard off-white textured paper outer area
          if (texel.r > 0.78 && texel.g > 0.75 && texel.b > 0.68) discard;

          float isGold = smoothstep(0.18, 0.42, texel.r - texel.b * 0.6);

          // Sample descending circular dot independently from its exact position (0.7159, 0.683)
          vec2 dotSampleUv = vec2(vUv.x, vUv.y - uDotDrop);
          vec2 dDelta = (dotSampleUv - vec2(0.7159, 0.683)) / vec2(0.088, 0.078);
          float inDroppedDot = 1.0 - smoothstep(0.88, 1.02, length(dDelta));
          vec4 dotTex = texture2D(uTex, dotSampleUv);
          float dotGold = smoothstep(0.18, 0.42, dotTex.r - dotTex.b * 0.6);

          // Static dot area mask inside base plane so dot only appears via descending layer
          vec2 sDelta = (vUv - vec2(0.7159, 0.683)) / vec2(0.088, 0.078);
          float inStaticDot = 1.0 - smoothstep(0.88, 1.02, length(sDelta));

          // M vs i-stem split at x = 0.635
          float isM = 1.0 - smoothstep(0.625, 0.64, vUv.x);
          float mMask = smoothstep(uSweepM * 0.68 - 0.1, uSweepM * 0.68, vUv.x);
          float revealM = 1.0 - mMask;

          float stemMask = smoothstep(0.27 + uRevealIStem * 0.36 - 0.06, 0.27 + uRevealIStem * 0.36, vUv.y);
          float revealI = 1.0 - stemMask;

          float goldReveal = mix(revealI, revealM, isM) * (1.0 - inStaticDot);

          // Diagonal metallic reflection sweep across complete Mi logo
          float diag = vUv.x * 0.7 + vUv.y * 0.7;
          float beam = exp(-pow((diag - uReflect) * 10.0, 2.0));

          vec3 baseCol = texel.rgb + isGold * beam * vec3(0.36, 0.28, 0.1);
          float baseAlpha = mix(uHexAlpha, goldReveal, isGold);

          // Composite descending circular dot cleanly
          float dotVis = inDroppedDot * dotGold * uDotAlpha;
          vec3 finalCol = mix(baseCol, dotTex.rgb + beam * vec3(0.36, 0.28, 0.1), dotVis);
          float finalAlpha = max(baseAlpha, dotVis);

          if (finalAlpha < 0.02) discard;
          gl_FragColor = vec4(finalCol, finalAlpha);
        }
      `
    });
    const logoMesh = new THREE.Mesh(new THREE.PlaneGeometry(logoPlaneSize, logoPlaneSize), logoMat);
    logoMesh.position.z = 0.16;
    scene.add(logoMesh);

    // Scene 1 & 2 Golden Spark & Hexagonal Perimeter Path Particles
    const sparkGeo = new THREE.BufferGeometry();
    const sparkCount = 48;
    const sparkPos = new Float32Array(sparkCount * 3);
    sparkGeo.setAttribute("position", new THREE.BufferAttribute(sparkPos, 3));
    const sparkMat = new THREE.PointsMaterial({
      size: 0.095,
      color: "#c68b14",
      transparent: true,
      opacity: 0.92,
      depthWrite: false
    });
    const sparkPoints = new THREE.Points(sparkGeo, sparkMat);
    sparkPoints.position.z = 0.24;
    scene.add(sparkPoints);

    const state = {
      time: 0,
      camZ: 5.5,
      sparkAlpha: 1,
      hexTrace: 0,
      hexAlpha: 0,
      sweepM: 0,
      revealIStem: 0,
      dotDrop: 0.16,
      dotAlpha: 0,
      reflect: -0.45
    };

    const tl = gsap.timeline({
      onUpdate: () => {
        const t = state.time;
        setElapsed(t);
        setSceneIdx(t < 1.4 ? 1 : t < 3.3 ? 2 : t < 5.5 ? 3 : t < 6.8 ? 4 : 5);
        setShowFinalRef(t >= HOLD_START);

        camera.position.z = state.camZ;
        hexMat.opacity = state.hexAlpha * 0.94;
        logoMat.uniforms.uHexAlpha.value = state.hexAlpha;
        logoMat.uniforms.uSweepM.value = state.sweepM;
        logoMat.uniforms.uRevealIStem.value = state.revealIStem;
        logoMat.uniforms.uDotDrop.value = state.dotDrop;
        logoMat.uniforms.uDotAlpha.value = state.dotAlpha;
        logoMat.uniforms.uReflect.value = state.reflect;

        // Update spark trail & hexagonal perimeter path
        const arr = sparkGeo.attributes.position.array;
        for (let i = 0; i < sparkCount; i += 1) {
          if (t < 1.4) {
            const p = Math.max(0, t / 1.4 - i * 0.012);
            const angle = p * Math.PI * 2.2;
            const rad = (1 - p) * 0.22;
            arr[i * 3] = Math.cos(angle) * rad;
            arr[i * 3 + 1] = Math.sin(angle) * rad;
            arr[i * 3 + 2] = 0;
          } else {
            const trailP = Math.max(0, state.hexTrace - i * 0.008);
            const [hx, hy] = getHexPointAt(trailP, logoPlaneSize);
            arr[i * 3] = hx;
            arr[i * 3 + 1] = hy;
            arr[i * 3 + 2] = 0;
          }
        }
        sparkGeo.attributes.position.needsUpdate = true;
        sparkMat.opacity = state.sparkAlpha;
        renderer.render(scene, camera);
      }
    });

    tl.to(state, { time: DURATION, duration: DURATION, ease: "none" }, 0)
      .to(state, { camZ: 4.85, duration: 1.4, ease: "power2.out" }, 0)
      .to(state, { hexTrace: 1, duration: 1.7, ease: "power2.inOut" }, 1.4)
      .to(state, { hexAlpha: 1, duration: 1.2, ease: "power2.out" }, 2.1)
      .to(state, { sparkAlpha: 0, duration: 0.5, ease: "power2.out" }, 3.0)
      .to(state, { sweepM: 1, duration: 1.05, ease: "power2.inOut" }, 3.3)
      .to(state, { revealIStem: 1, duration: 0.7, ease: "power2.out" }, 4.35)
      .to(state, { dotDrop: 0, dotAlpha: 1, duration: 0.85, ease: "power3.out" }, 4.65)
      .to(state, { reflect: 1.45, duration: 1.25, ease: "power2.inOut" }, 5.5)
      .to(state, { camZ: 4.3, duration: 5.4, ease: "power1.inOut" }, 1.4);

    timelineRef.current = tl;

    const onResize = () => {
      if (!host) return;
      const nw = host.clientWidth || 1280;
      const nh = host.clientHeight || 720;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
      renderer.render(scene, camera);
    };
    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("resize", onResize);
      tl.kill();
      renderer.dispose();
    };
  }, []);

  useEffect(() => {
    window.__MORZEN_REVEAL_MOUNTED__ = true;
    return buildAnimation();
  }, [buildAnimation]);

  const handleReplay = () => {
    setShowFinalRef(false);
    timelineRef.current?.restart();
  };

  const handleFullscreen = () => {
    const el = stageRef.current;
    if (!el) return;
    if (!document.fullscreenElement) el.requestFullscreen?.();
    else document.exitFullscreen?.();
  };

  const handleExport4K = () => {
    const img = new Image();
    img.src = "gallery/image.png";
    img.onload = () => {
      const exp = document.createElement("canvas");
      exp.width = 3840;
      exp.height = 2160;
      const ctx = exp.getContext("2d");
      ctx.fillStyle = "#f0ede4";
      ctx.fillRect(0, 0, 3840, 2160);
      const size = 2160 * 0.68;
      ctx.drawImage(img, (3840 - size) / 2, (2160 - size) / 2, size, size);
      const link = document.createElement("a");
      link.download = "morzen-mi-logo-4k.png";
      link.href = exp.toDataURL("image/png");
      link.click();
    };
  };

  const pct = Math.min(100, (elapsed / DURATION) * 100);

  return React.createElement(
    "div",
    { className: "reveal-shell" },
    React.createElement(
      "header",
      { className: "reveal-topbar" },
      React.createElement(
        "div",
        { className: "reveal-brand-tag" },
        React.createElement("span", { className: "dot" }),
        "MORZEN INDUSTRIES · LUXURY BRAND REVEAL (16:9 · 4K READY)"
      ),
      React.createElement("a", { href: "index.html", className: "reveal-btn reveal-btn--ghost" }, "← Back to Website")
    ),
    React.createElement(
      "div",
      { className: "reveal-stage", ref: stageRef },
      React.createElement("div", { ref: canvasWrapRef, className: "reveal-canvas" }),
      React.createElement(
        "div",
        { className: `reveal-final-ref ${showFinalRef ? "is-active" : ""}` },
        React.createElement("img", { src: "gallery/image.png", alt: "Morzen Industries Mi Logo" })
      )
    ),
    React.createElement(
      "div",
      { className: "reveal-controls" },
      React.createElement(
        "div",
        { className: "reveal-scenes" },
        [
          [1, "01 Spark"],
          [2, "02 Hexagon"],
          [3, "03 Liquid Gold Mi"],
          [4, "04 Reflection"],
          [5, "05 Final Hold (2s)"]
        ].map(([id, label]) =>
          React.createElement("span", { key: id, className: sceneIdx === id ? "is-active" : "" }, label)
        )
      ),
      React.createElement(
        "div",
        { className: "reveal-progress" },
        React.createElement("div", { className: "reveal-progress__fill", style: { width: `${pct.toFixed(1)}%` } })
      ),
      React.createElement(
        "div",
        { className: "reveal-btn-row" },
        React.createElement("button", { type: "button", className: "reveal-btn reveal-btn--gold", onClick: handleReplay }, "↻ Replay (8.8s)"),
        React.createElement("button", { type: "button", className: "reveal-btn", onClick: handleFullscreen }, "⛶ Fullscreen"),
        React.createElement("button", { type: "button", className: "reveal-btn", onClick: handleExport4K }, "↓ Export 4K Frame (3840×2160)"),
        React.createElement("span", { className: "reveal-time" }, `${elapsed.toFixed(1)}s / ${DURATION.toFixed(1)}s`)
      )
    )
  );
}

createRoot(document.getElementById("reveal-studio-root")).render(React.createElement(LogoRevealApp));
