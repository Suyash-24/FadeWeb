import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export default function StudioTotem3D({
  activeId = 'antinuke',
  scrollSpinRef = null,
  interactive = true,
}) {
  const containerRef = useRef(null);
  const stateRef = useRef({ activeId });
  stateRef.current.activeId = activeId;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      34,
      el.clientWidth / Math.max(1, el.clientHeight),
      0.1,
      50
    );
    camera.position.set(0, 0, 5.1);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(el.clientWidth, el.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.3;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    el.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const root = new THREE.Group();
    scene.add(root);

    // Sleek SaaS Hardware / Optics Materials (Obsidian Glass, Brushed Titanium, Orchid Core)
    const matSmokedGlass = new THREE.MeshPhysicalMaterial({
      color: 0x11131c,
      metalness: 0.25,
      roughness: 0.07,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      reflectivity: 1.0,
      envMapIntensity: 1.9,
    });

    const matTitanium = new THREE.MeshStandardMaterial({
      color: 0xd8dce6,
      metalness: 0.94,
      roughness: 0.16,
      envMapIntensity: 1.7,
    });

    const matVioletCore = new THREE.MeshPhysicalMaterial({
      color: 0xc084fc,
      metalness: 0.58,
      roughness: 0.1,
      clearcoat: 1.0,
      iridescence: 0.9,
      iridescenceIOR: 1.42,
      envMapIntensity: 1.75,
    });

    const matWireframe = new THREE.LineBasicMaterial({
      color: 0xe9d5ff,
      transparent: true,
      opacity: 0.36,
    });

    const disposables = [
      matSmokedGlass,
      matTitanium,
      matVioletCore,
      matWireframe,
      envTex,
    ];

    // 1. ANTINUKE — Zero-Trust Gyroscopic Vault Core (Smoked-Glass Octahedron + 3 Gimbal Rings)
    const art1 = new THREE.Group();
    const g1OuterEdges = new THREE.EdgesGeometry(new THREE.OctahedronGeometry(1.18, 0));
    const m1Cage = new THREE.LineSegments(g1OuterEdges, matWireframe);
    const g1Core = new THREE.OctahedronGeometry(0.68, 0);
    const m1Core = new THREE.Mesh(g1Core, matSmokedGlass);
    const g1Inner = new THREE.OctahedronGeometry(0.32, 0);
    const m1Inner = new THREE.Mesh(g1Inner, matVioletCore);

    const g1RingA = new THREE.TorusGeometry(0.96, 0.017, 20, 120);
    const m1RingA = new THREE.Mesh(g1RingA, matTitanium);
    const g1RingB = new THREE.TorusGeometry(1.16, 0.015, 20, 120);
    const m1RingB = new THREE.Mesh(g1RingB, matVioletCore);
    m1RingB.rotation.x = Math.PI * 0.38;
    const g1RingC = new THREE.TorusGeometry(1.34, 0.012, 20, 120);
    const m1RingC = new THREE.Mesh(g1RingC, matTitanium);
    m1RingC.rotation.y = Math.PI * 0.42;

    art1.add(m1Cage, m1Core, m1Inner, m1RingA, m1RingB, m1RingC);
    disposables.push(g1OuterEdges, g1Core, g1Inner, g1RingA, g1RingB, g1RingC);

    // 2. VOICEMASTER — Stacked Kinetic Spatial-Audio Equalizer Plates (Zero-Vase Geometric Acoustics)
    const art2 = new THREE.Group();
    const voiceDiscs = [];
    const discRadii = [0.48, 0.78, 1.02, 0.78, 0.48];
    const discSpacing = 0.25;
    discRadii.forEach((rad, i) => {
      const gPlate = new THREE.CylinderGeometry(rad, rad, 0.055, 64);
      const isCenter = i === 2;
      const mat = isCenter ? matVioletCore : i % 2 === 0 ? matSmokedGlass : matTitanium;
      const mesh = new THREE.Mesh(gPlate, mat);
      const baseY = (i - 2) * discSpacing;
      mesh.position.y = baseY;
      mesh.userData.baseY = baseY;
      mesh.userData.phase = i * 0.75;
      voiceDiscs.push(mesh);
      art2.add(mesh);
      disposables.push(gPlate);
    });
    const g2Axis = new THREE.CylinderGeometry(0.032, 0.032, 1.45, 24);
    const m2Axis = new THREE.Mesh(g2Axis, matTitanium);
    const g2Orbit = new THREE.TorusGeometry(1.28, 0.016, 20, 120);
    const m2Orbit = new THREE.Mesh(g2Orbit, matTitanium);
    m2Orbit.rotation.x = Math.PI * 0.44;
    art2.add(m2Axis, m2Orbit);
    disposables.push(g2Axis, g2Orbit);

    // 3. AUDIO / STUDIO DSP — Precision Chrome Infinity Waveform + Telemetry Ring
    const art3 = new THREE.Group();
    const g3Knot = new THREE.TorusKnotGeometry(0.78, 0.21, 260, 48, 2, 3);
    const m3Knot = new THREE.Mesh(g3Knot, matTitanium);
    const g3Orbit = new THREE.TorusGeometry(1.36, 0.016, 20, 120);
    const m3Orbit = new THREE.Mesh(g3Orbit, matVioletCore);
    m3Orbit.rotation.x = Math.PI * 0.35;
    m3Orbit.rotation.y = Math.PI * 0.24;
    const g3Core = new THREE.SphereGeometry(0.18, 32, 32);
    const m3Core = new THREE.Mesh(g3Core, matSmokedGlass);
    art3.add(m3Knot, m3Orbit, m3Core);
    disposables.push(g3Knot, g3Orbit, g3Core);

    // 4. SERVER BRAIN — 3D Vector Embedding Tensor Matrix (Suspended Data Voxels + Bounds Grid)
    const art4 = new THREE.Group();
    const g4BoxBounds = new THREE.EdgesGeometry(new THREE.BoxGeometry(1.56, 1.56, 1.56));
    const m4Cage = new THREE.LineSegments(g4BoxBounds, matWireframe);
    art4.add(m4Cage);
    disposables.push(g4BoxBounds);

    const g4Voxel = new THREE.BoxGeometry(0.28, 0.28, 0.28);
    const g4Node = new THREE.SphereGeometry(0.055, 16, 16);
    disposables.push(g4Voxel, g4Node);

    const coords = [-0.46, 0, 0.46];
    coords.forEach((x, xi) => {
      coords.forEach((y, yi) => {
        coords.forEach((z, zi) => {
          const isCenter = xi === 1 && yi === 1 && zi === 1;
          const isDiag = (xi + yi + zi) % 2 === 0;
          if (!isCenter && !isDiag) return;
          const mat = isCenter
            ? matVioletCore
            : (xi + zi) % 2 === 0
              ? matSmokedGlass
              : matTitanium;
          const vox = new THREE.Mesh(g4Voxel, mat);
          vox.position.set(x, y, z);
          art4.add(vox);
        });
      });
    });

    [
      [-0.78, -0.78, -0.78],
      [0.78, -0.78, -0.78],
      [-0.78, 0.78, -0.78],
      [0.78, 0.78, -0.78],
      [-0.78, -0.78, 0.78],
      [0.78, -0.78, 0.78],
      [-0.78, 0.78, 0.78],
      [0.78, 0.78, 0.78],
    ].forEach(([cx, cy, cz]) => {
      const pin = new THREE.Mesh(g4Node, matTitanium);
      pin.position.set(cx, cy, cz);
      art4.add(pin);
    });

    const artifacts = {
      antinuke: art1,
      voicemaster: art2,
      music: art3,
      brain: art4,
    };
    Object.values(artifacts).forEach((g) => {
      g.visible = false;
      root.add(g);
    });

    // Cool SaaS Studio Rim Lighting (Orchid + Clean Ice-White)
    const l1 = new THREE.DirectionalLight(0xf3e8ff, 2.4);
    l1.position.set(4, 4, 4);
    const l2 = new THREE.DirectionalLight(0x93c5fd, 1.5);
    l2.position.set(-4, -3, 2);
    scene.add(l1, l2);

    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let velX = 0;
    let velY = 0.004;
    let rotX = 0.22;
    let rotY = 0.35;

    const onDown = (e) => {
      if (!interactive) return;
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onMove = (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      velY = dx * 0.009;
      velX = dy * 0.009;
      rotY += velY;
      rotX += velX;
    };
    const onUp = () => {
      dragging = false;
    };

    el.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);

    const ro = new ResizeObserver(() => {
      if (!el.clientWidth || !el.clientHeight) return;
      camera.aspect = el.clientWidth / el.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(el.clientWidth, el.clientHeight);
    });
    ro.observe(el);

    let visible = true;
    let raf = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      if (!visible) return;
      raf = requestAnimationFrame(animate);
      const dt = clock.getDelta();
      const elapsed = clock.elapsedTime;
      const cur = stateRef.current.activeId;

      Object.entries(artifacts).forEach(([k, obj]) => {
        obj.visible = k === cur;
      });

      const scrollOffset = scrollSpinRef ? scrollSpinRef.current : 0;

      if (!dragging && !reduced) {
        velX *= 0.92;
        velY = velY * 0.92 + 0.004 * 0.08;
        rotY += velY + dt * 0.26;
        rotX += velX;
        rotX += (0.22 - rotX) * 0.03;
      }

      root.rotation.y = rotY + scrollOffset * 3.2;
      root.rotation.x = rotX + Math.sin(scrollOffset * 2.0) * 0.2;

      if (!reduced) {
        m1RingA.rotation.x += dt * 0.55;
        m1RingB.rotation.z -= dt * 0.42;
        m1RingC.rotation.y += dt * 0.36;

        voiceDiscs.forEach((d) => {
          d.position.y = d.userData.baseY + Math.sin(elapsed * 2.4 + d.userData.phase) * 0.045;
        });
        m2Orbit.rotation.z -= dt * 0.35;
        m3Orbit.rotation.z += dt * 0.4;
      }

      renderer.render(scene, camera);
    };

    const io = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? true;
      if (visible && !raf) {
        clock.getDelta();
        raf = requestAnimationFrame(animate);
      } else if (!visible && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    });
    io.observe(el);

    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      el.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      pmrem.dispose();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === el) {
        el.removeChild(renderer.domElement);
      }
    };
  }, [interactive, scrollSpinRef]);

  return (
    <div
      ref={containerRef}
      className={`h-full w-full ${interactive ? 'cursor-grab active:cursor-grabbing' : ''}`}
      aria-hidden="true"
    />
  );
}
