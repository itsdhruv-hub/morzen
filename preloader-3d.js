/* ==========================================================================
   MORZEN INDUSTRIES — Precision Hex-Forge 3D Preloader
   Stack: Three.js + React Three Fiber + GSAP
   Uses exact supplied gallery/image.png Mi logo & gallery/logo-wordmark.png
   ========================================================================== */

import React, { useEffect, useMemo, useRef } from "react";
import { createRoot } from "react-dom/client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import gsap from "gsap";

const HEX_VERTICES = [
  [0.50, 0.944],
  [0.912, 0.719],
  [0.912, 0.281],
  [0.50, 0.055],
  [0.088, 0.281],
  [0.088, 0.719]
];

function createStudioEnv(gl) {
  const pmrem = new THREE.PMREMGenerator(gl);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0xf0ede4);

  const warmPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 6),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffe194).multiplyScalar(2.1), side: THREE.DoubleSide })
  );
  warmPanel.position.set(4.5, 3.2, 4.5);
  warmPanel.lookAt(0, 0, 0);
  envScene.add(warmPanel);

  const coolPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(9, 9),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0xfaf7f0).multiplyScalar(1.4), side: THREE.DoubleSide })
  );
  coolPanel.position.set(-5.0, 0.5, 4.2);
  coolPanel.lookAt(0, 0, 0);
  envScene.add(coolPanel);

  const rimPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 3),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0xd4a237).multiplyScalar(1.8), side: THREE.DoubleSide })
  );
  rimPanel.position.set(0, 5.5, -3.5);
  rimPanel.lookAt(0, 0, 0);
  envScene.add(rimPanel);

  const rt = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return rt.texture;
}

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

function HexForgeTrace({ animState }) {
  const lineRef = useRef();
  const dotSparkRef = useRef();
  const rippleRef = useRef();
  const planeSize = 2.28;

  const traceGeom = useMemo(() => {
    const pts = [];
    const stepsPerEdge = 24;
    for (let s = 0; s < 6; s += 1) {
      const a = HEX_VERTICES[s];
      const b = HEX_VERTICES[(s + 1) % 6];
      for (let k = 0; k < stepsPerEdge; k += 1) {
        const f = k / stepsPerEdge;
        pts.push(
          new THREE.Vector3(
            (a[0] + (b[0] - a[0]) * f - 0.5) * planeSize,
            (a[1] + (b[1] - a[1]) * f - 0.5) * planeSize,
            0.22
          )
        );
      }
    }
    pts.push(pts[0].clone());
    return new THREE.BufferGeometry().setFromPoints(pts);
  }, []);

  const totalVerts = 6 * 24 + 1;

  // 6 isometric converging guide sparks
  const vertexSparksGeom = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(6 * 3);
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return geo;
  }, []);

  useFrame(() => {
    const s = animState.current;
    if (lineRef.current) {
      const drawCount = Math.max(0, Math.min(totalVerts, Math.floor(s.hexTrace * totalVerts)));
      lineRef.current.geometry.setDrawRange(0, drawCount);
      lineRef.current.material.opacity = s.traceAlpha;
    }

    if (dotSparkRef.current) {
      const arr = dotSparkRef.current.geometry.attributes.position.array;
      const inDist = THREE.MathUtils.lerp(2.35, 1.0, s.sparkConverge);
      for (let i = 0; i < 6; i += 1) {
        const v = HEX_VERTICES[i];
        arr[i * 3] = (v[0] - 0.5) * planeSize * inDist;
        arr[i * 3 + 1] = (v[1] - 0.5) * planeSize * inDist;
        arr[i * 3 + 2] = 0.22;
      }
      dotSparkRef.current.geometry.attributes.position.needsUpdate = true;
      dotSparkRef.current.material.opacity = s.sparkAlpha;
    }

    if (rippleRef.current) {
      const rp = s.dotRipple;
      const dotX = (0.7159 - 0.5) * planeSize;
      const dotY = (0.683 - 0.5) * planeSize;
      rippleRef.current.position.set(dotX, dotY, 0.23);
      rippleRef.current.scale.setScalar(0.18 + rp * 0.55);
      rippleRef.current.material.opacity = rp > 0.01 && rp < 0.99 ? Math.sin(rp * Math.PI) * 0.85 : 0;
    }
  });

  return React.createElement(
    React.Fragment,
    null,
    React.createElement(
      "line",
      { ref: lineRef, geometry: traceGeom },
      React.createElement("lineBasicMaterial", {
        color: "#c6911e",
        transparent: true,
        opacity: 0.95
      })
    ),
    React.createElement(
      "points",
      { ref: dotSparkRef, geometry: vertexSparksGeom },
      React.createElement("pointsMaterial", {
        color: "#b88216",
        size: 0.085,
        transparent: true,
        opacity: 0.95,
        depthWrite: false
      })
    ),
    React.createElement(
      "mesh",
      { ref: rippleRef },
      React.createElement("ringGeometry", { args: [0.22, 0.255, 48] }),
      React.createElement("meshBasicMaterial", {
        color: "#d4a237",
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide
      })
    )
  );
}

function HexEmblem({ animState }) {
  const groupRef = useRef();
  const sweepLightRef = useRef();
  const rimMatRef = useRef();
  const hexMatRef = useRef();
  const { gl, scene, camera } = useThree();

  useEffect(() => {
    const env = createStudioEnv(gl);
    scene.environment = env;
    return () => {
      scene.environment = null;
      env.dispose();
    };
  }, [gl, scene]);

  const hexGeo = useMemo(() => {
    const shape = createRoundedHexShape(1.03, 0.14);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.2,
      bevelEnabled: true,
      bevelSegments: 5,
      steps: 1,
      bevelSize: 0.055,
      bevelThickness: 0.065
    });
    geo.center();
    return geo;
  }, []);

  const goldRimGeo = useMemo(() => {
    const outer = createRoundedHexShape(1.08, 0.15);
    const hole = createRoundedHexShape(1.035, 0.14);
    outer.holes.push(hole);
    const geo = new THREE.ExtrudeGeometry(outer, {
      depth: 0.045,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.012,
      bevelThickness: 0.018
    });
    geo.center();
    return geo;
  }, []);

  const logoShaderMat = useMemo(() => {
    const loader = new THREE.TextureLoader();
    const tex = loader.load("gallery/image.png");
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;

    return new THREE.ShaderMaterial({
      transparent: true,
      uniforms: {
        uTex: { value: tex },
        uHexAlpha: { value: 0 },
        uLigature: { value: 0 },
        uDotDrop: { value: 0.16 },
        uDotAlpha: { value: 0 },
        uSweep: { value: -0.4 },
        uGlow: { value: 0 }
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
        uniform float uLigature;
        uniform float uDotDrop;
        uniform float uDotAlpha;
        uniform float uSweep;
        uniform float uGlow;
        varying vec2 vUv;

        void main() {
          vec4 texel = texture2D(uTex, vUv);
          if (texel.a < 0.04) discard;
          if (texel.r > 0.78 && texel.g > 0.75 && texel.b > 0.68) discard;

          float isGold = smoothstep(0.18, 0.42, texel.r - texel.b * 0.6);

          // Static circular dot mask at (0.7159, 0.683)
          vec2 sDelta = (vUv - vec2(0.7159, 0.683)) / vec2(0.088, 0.078);
          float inStaticDot = 1.0 - smoothstep(0.88, 1.02, length(sDelta));

          // Sample independently descending circular dot
          vec2 dotSampleUv = vec2(vUv.x, vUv.y - uDotDrop);
          vec2 dDelta = (dotSampleUv - vec2(0.7159, 0.683)) / vec2(0.088, 0.078);
          float inDroppedDot = 1.0 - smoothstep(0.88, 1.02, length(dDelta));
          vec4 dotTex = texture2D(uTex, dotSampleUv);
          float dotGold = smoothstep(0.18, 0.42, dotTex.r - dotTex.b * 0.6);

          // Continuous molten-gold calligraphic sweep across M -> i ligature (x: 0.18 -> 0.84)
          float sweepFront = 0.16 + uLigature * 0.72;
          float ligReveal = 1.0 - smoothstep(sweepFront - 0.07, sweepFront + 0.01, vUv.x + (1.0 - vUv.y) * 0.06);
          float forgeGlow = exp(-pow((vUv.x - sweepFront) * 28.0, 2.0)) * step(0.01, uLigature) * (1.0 - step(0.99, uLigature));
          float goldMask = ligReveal * (1.0 - inStaticDot);

          // Diagonal golden specular reflection across completed Mi
          float diag = (vUv.x * 0.72 + vUv.y * 0.68);
          float beam = exp(-pow((diag - uSweep) * 10.5, 2.0));

          vec3 col = texel.rgb;
          col += isGold * (beam * vec3(0.42, 0.34, 0.12) + forgeGlow * vec3(0.55, 0.42, 0.14));
          col += isGold * uGlow * vec3(0.2, 0.15, 0.05);

          float alpha = mix(uHexAlpha, goldMask * uHexAlpha, isGold);
          float dotVis = inDroppedDot * dotGold * uDotAlpha;
          col = mix(col, dotTex.rgb + beam * vec3(0.42, 0.34, 0.12), dotVis);
          alpha = max(alpha, dotVis);

          if (alpha < 0.02) discard;
          gl_FragColor = vec4(col, alpha);
        }
      `
    });
  }, []);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const s = animState.current;

    if (groupRef.current) {
      groupRef.current.scale.setScalar(s.hexScale);
      groupRef.current.position.y = Math.sin(t * 1.4) * 0.016;
      groupRef.current.rotation.y = s.hexRotY + state.pointer.x * 0.14;
      groupRef.current.rotation.x = s.hexRotX - state.pointer.y * 0.09;
    }

    if (hexMatRef.current) {
      hexMatRef.current.opacity = s.hexAlpha * 0.96;
    }

    if (sweepLightRef.current) {
      sweepLightRef.current.position.x = -3.0 + s.sweep * 6.0;
      sweepLightRef.current.position.y = 2.0 - s.sweep * 2.0;
      sweepLightRef.current.intensity = 5.0 + s.glow * 5.0;
    }

    if (rimMatRef.current) {
      rimMatRef.current.opacity = s.hexAlpha;
      rimMatRef.current.emissiveIntensity = 0.25 + s.glow * 1.1;
    }

    logoShaderMat.uniforms.uHexAlpha.value = s.hexAlpha;
    logoShaderMat.uniforms.uLigature.value = s.ligature;
    logoShaderMat.uniforms.uDotDrop.value = s.dotDrop;
    logoShaderMat.uniforms.uDotAlpha.value = s.dotAlpha;
    logoShaderMat.uniforms.uSweep.value = s.sweep;
    logoShaderMat.uniforms.uGlow.value = s.glow;

    camera.position.z = s.camZ;
    camera.position.x = state.pointer.x * 0.15;
    camera.position.y = 0.1 + state.pointer.y * 0.1;
    camera.lookAt(0, 0, 0);
  });

  return React.createElement(
    React.Fragment,
    null,
    React.createElement("ambientLight", { intensity: 0.78, color: "#fffaf0" }),
    React.createElement("directionalLight", { position: [3.5, 4.5, 4.5], intensity: 2.3, color: "#ffe199" }),
    React.createElement("directionalLight", { position: [-4.0, -2.0, 2.5], intensity: 1.3, color: "#e2e8f0" }),
    React.createElement("pointLight", { ref: sweepLightRef, position: [-2.5, 1.5, 2.6], intensity: 5.0, distance: 10, color: "#ffe18c" }),
    React.createElement(
      "group",
      { ref: groupRef, position: [0, 0.04, 0] },
      React.createElement(
        "mesh",
        { geometry: hexGeo },
        React.createElement("meshPhysicalMaterial", {
          ref: hexMatRef,
          color: "#121110",
          metalness: 0.85,
          roughness: 0.26,
          clearcoat: 0.85,
          clearcoatRoughness: 0.18,
          transparent: true,
          opacity: 0
        })
      ),
      React.createElement(
        "mesh",
        { geometry: goldRimGeo, position: [0, 0, 0.09] },
        React.createElement("meshStandardMaterial", {
          ref: rimMatRef,
          color: "#d4a237",
          metalness: 0.95,
          roughness: 0.22,
          emissive: "#b8821c",
          emissiveIntensity: 0.25,
          transparent: true,
          opacity: 0
        })
      ),
      React.createElement(
        "mesh",
        { position: [0, 0, 0.178], material: logoShaderMat },
        React.createElement("planeGeometry", { args: [2.22, 2.34] })
      )
    )
  );
}

function PreloaderScene({ animState }) {
  return React.createElement(
    Canvas,
    {
      dpr: [1, 2],
      gl: { antialias: true, alpha: true, powerPreference: "high-performance" },
      camera: { position: [0, 0.1, 5.4], fov: 38 }
    },
    React.createElement(HexForgeTrace, { animState }),
    React.createElement(HexEmblem, { animState })
  );
}

function initR3FPreloader() {
  const preloader = document.getElementById("morzen-preloader");
  const canvasHost = document.getElementById("preloaderCanvasHost");
  const ringProgress = document.getElementById("preloaderRingProgress");
  const percentEl = document.getElementById("preloaderPercent");
  const statusEl = document.getElementById("preloaderStatus");
  const horizonLine = document.getElementById("preloaderHorizonLine");
  const wordmarkWrap = document.getElementById("preloaderWordmarkWrap");
  const skipBtn = document.getElementById("preloaderSkip");

  if (!preloader || !canvasHost || !ringProgress || !percentEl) return;

  window.__MORZEN_R3F_ACTIVE__ = true;

  const CIRC = 2 * Math.PI * 102;
  const animState = {
    current: {
      sparkConverge: 0,
      sparkAlpha: 1,
      hexTrace: 0,
      traceAlpha: 1,
      hexScale: 0.9,
      hexRotY: -0.45,
      hexRotX: 0.18,
      hexAlpha: 0,
      ligature: 0,
      dotDrop: 0.16,
      dotAlpha: 0,
      dotRipple: 0,
      sweep: -0.35,
      glow: 0,
      camZ: 5.4,
      progress: 0
    }
  };

  let root = null;
  try {
    root = createRoot(canvasHost);
    root.render(React.createElement(PreloaderScene, { animState }));
  } catch {
    window.__MORZEN_R3F_ACTIVE__ = false;
    return;
  }

  let finished = false;
  function finishPreloader() {
    if (finished) return;
    finished = true;
    preloader.classList.add("is-glowing");
    document.body.classList.remove("is-preloading");
    setTimeout(() => {
      preloader.classList.add("is-done");
      setTimeout(() => {
        if (root) root.unmount();
        preloader.remove();
      }, 850);
    }, 380);
  }

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const tl = gsap.timeline({
    defaults: { ease: "power3.out" },
    onUpdate: () => {
      const p = Math.min(100, Math.round(animState.current.progress));
      percentEl.textContent = `${p}%`;
      ringProgress.style.strokeDashoffset = String(CIRC * (1 - p / 100));
    },
    onComplete: finishPreloader
  });

  if (prefersReduced) {
    Object.assign(animState.current, {
      sparkConverge: 1,
      sparkAlpha: 0,
      traceAlpha: 0,
      hexScale: 1,
      hexRotY: 0,
      hexRotX: 0,
      hexAlpha: 1,
      ligature: 1,
      dotDrop: 0,
      dotAlpha: 1,
      camZ: 4.35
    });
    horizonLine?.classList.add("is-expanded");
    wordmarkWrap?.classList.add("is-revealed");
    tl.to(animState.current, { progress: 100, duration: 0.45 });
  } else {
    tl.to(animState.current, { sparkConverge: 1, duration: 0.55, ease: "power2.out" }, 0)
      .to(animState.current, { hexTrace: 1, duration: 0.85, ease: "power2.inOut" }, 0.32)
      .to(animState.current, { hexAlpha: 1, hexScale: 1, hexRotY: 0, hexRotX: 0, camZ: 4.35, duration: 1.05, ease: "power3.out" }, 0.68)
      .to(animState.current, { sparkAlpha: 0, traceAlpha: 0, duration: 0.45 }, 1.15)
      .to(animState.current, { progress: 34, duration: 1.0, ease: "power1.inOut" }, 0)
      .call(() => {
        if (statusEl) statusEl.textContent = "CRAFTING LIQUID GOLD";
      }, null, 1.05)
      .to(animState.current, { ligature: 1, duration: 1.05, ease: "power2.inOut" }, 1.15)
      .to(animState.current, { dotDrop: 0, dotAlpha: 1, duration: 0.65, ease: "power3.out" }, 1.85)
      .to(animState.current, { dotRipple: 1, duration: 0.65, ease: "power2.out" }, 2.38)
      .to(animState.current, { progress: 78, duration: 1.4, ease: "power1.out" }, 1.0)
      .call(() => {
        if (statusEl) statusEl.textContent = "MORZEN INDUSTRIES";
        horizonLine?.classList.add("is-expanded");
        wordmarkWrap?.classList.add("is-revealed");
      }, null, 2.35)
      .to(animState.current, { sweep: 1.45, duration: 0.95, ease: "power2.inOut" }, 2.45)
      .to(animState.current, { progress: 100, glow: 1, duration: 0.9, ease: "power2.out" }, 2.4);
  }

  skipBtn?.addEventListener("click", () => {
    tl.kill();
    animState.current.progress = 100;
    percentEl.textContent = "100%";
    ringProgress.style.strokeDashoffset = "0";
    horizonLine?.classList.add("is-expanded");
    wordmarkWrap?.classList.add("is-revealed");
    finishPreloader();
  });
}

initR3FPreloader();
