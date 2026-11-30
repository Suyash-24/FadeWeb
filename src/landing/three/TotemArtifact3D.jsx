import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function TotemArtifact3D({ activeId = 'antinuke', interactive = true }) {
  const containerRef = useRef(null);
  const stateRef = useRef({ activeId });
  stateRef.current.activeId = activeId;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      36,
      el.clientWidth / Math.max(1, el.clientHeight),
      0.1,
      50
    );
    camera.position.set(0, 0, 5.4);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(el.clientWidth, el.clientHeight);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    el.appendChild(renderer.domElement);

    // Build 4 distinct sculptural 3D artifacts corresponding to Fade modules
    const root = new THREE.Group();
    scene.add(root);

    const matDarkObsidian = new THREE.MeshPhysicalMaterial({
      color: 0x100d14,
      metalness: 0.88,
      roughness: 0.16,
      clearcoat: 1.0,
      clearcoatRoughness: 0.12,
    });

    const matGold = new THREE.MeshStandardMaterial({
      color: 0xc9a24a,
      metalness: 0.94,
      roughness: 0.2,
    });

    const matOrchid = new THREE.MeshPhysicalMaterial({
      color: 0xf0c2ff,
      metalness: 0.35,
      roughness: 0.15,
      emissive: 0x3b124a,
      emissiveIntensity: 0.65,
      clearcoat: 1.0,
    });

    const disposables = [matDarkObsidian, matGold, matOrchid];

    // Artifact 1: Antinuke Shield (Faceted Icosahedron + Dual Gyro Rings)
    const art1 = new THREE.Group();
    const g1Core = new THREE.IcosahedronGeometry(1.05, 0);
    const m1Core = new THREE.Mesh(g1Core, matDarkObsidian);
    const g1Wire = new THREE.EdgesGeometry(g1Core);
    const l1WireMat = new THREE.LineBasicMaterial({ color: 0xe9b8ff, transparent: true, opacity: 0.65 });
    const l1Wire = new THREE.LineSegments(g1Wire, l1WireMat);
    l1Wire.scale.setScalar(1.03);
    const g1Ring = new THREE.TorusGeometry(1.48, 0.025, 16, 96);
    const m1RingA = new THREE.Mesh(g1Ring, matGold);
    m1RingA.rotation.x = Math.PI * 0.36;
    const m1RingB = new THREE.Mesh(g1Ring, matOrchid);
    m1RingB.rotation.y = Math.PI * 0.4;
    art1.add(m1Core, l1Wire, m1RingA, m1RingB);
    disposables.push(g1Core, g1Wire, l1WireMat, g1Ring);

    // Artifact 2: VoiceMaster Prism (Stacked Harmonic Octahedra)
    const art2 = new THREE.Group();
    const g2Top = new THREE.ConeGeometry(0.95, 1.35, 6);
    const m2Top = new THREE.Mesh(g2Top, matDarkObsidian);
    m2Top.position.y = 0.68;
    const m2Bot = new THREE.Mesh(g2Top, matOrchid);
    m2Bot.rotation.x = Math.PI;
    m2Bot.position.y = -0.68;
    const g2Halo = new THREE.TorusGeometry(1.38, 0.022, 16, 90);
    const m2Halo = new THREE.Mesh(g2Halo, matGold);
    m2Halo.rotation.x = Math.PI * 0.5;
    art2.add(m2Top, m2Bot, m2Halo);
    disposables.push(g2Top, g2Halo);

    // Artifact 3: Studio Music Sphere (Sculptural TorusKnot)
    const art3 = new THREE.Group();
    const g3Knot = new THREE.TorusKnotGeometry(0.92, 0.28, 160, 32, 2, 3);
    const m3Knot = new THREE.Mesh(g3Knot, matDarkObsidian);
    const g3KnotWire = new THREE.TorusKnotGeometry(0.96, 0.29, 72, 12, 2, 3);
    const m3WireMat = new THREE.MeshBasicMaterial({
      color: 0xffcdff,
      wireframe: true,
      transparent: true,
      opacity: 0.16,
    });
    const m3Wire = new THREE.Mesh(g3KnotWire, m3WireMat);
    art3.add(m3Knot, m3Wire);
    disposables.push(g3Knot, g3KnotWire, m3WireMat);

    // Artifact 4: Server Brain Core (Dodecahedron + Orbiting Nodes)
    const art4 = new THREE.Group();
    const g4Core = new THREE.DodecahedronGeometry(0.96, 0);
    const m4Core = new THREE.Mesh(g4Core, matDarkObsidian);
    const g4Node = new THREE.SphereGeometry(0.11, 16, 16);
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const node = new THREE.Mesh(g4Node, i % 2 === 0 ? matGold : matOrchid);
      node.position.set(Math.cos(ang) * 1.45, Math.sin(ang * 2) * 0.45, Math.sin(ang) * 1.45);
      art4.add(node);
    }
    art4.add(m4Core);
    disposables.push(g4Core, g4Node);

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

    // Dramatic Grail studio lighting (orchid key + gold rim)
    const keyLight = new THREE.DirectionalLight(0xffd7ff, 3.6);
    keyLight.position.set(4, 5, 4);
    const warmRim = new THREE.DirectionalLight(0xc9a24a, 3.2);
    warmRim.position.set(-4, -2, 3);
    const backFill = new THREE.PointLight(0x9a4dff, 6, 12);
    backFill.position.set(0, 2, -3);
    const ambient = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(keyLight, warmRim, backFill, ambient);

    // Drag-to-rotate with natural momentum
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let velX = 0;
    let velY = 0.008;
    let rotX = 0.18;
    let rotY = 0;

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
      velY = dx * 0.008;
      velX = dy * 0.008;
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
      const current = stateRef.current.activeId;

      Object.entries(artifacts).forEach(([k, obj]) => {
        obj.visible = k === current;
      });

      if (!dragging && !reduced) {
        velX *= 0.94;
        velY = velY * 0.94 + 0.006 * 0.06;
        rotY += velY + dt * 0.25;
        rotX += velX;
        rotX += (0.18 - rotX) * 0.02;
      }

      root.rotation.y = rotY;
      root.rotation.x = rotX;
      m1RingA.rotation.z += dt * 0.4;
      m1RingB.rotation.x -= dt * 0.3;
      m2Halo.rotation.z += dt * 0.35;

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
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === el) {
        el.removeChild(renderer.domElement);
      }
    };
  }, [interactive]);

  return (
    <div
      ref={containerRef}
      className={`h-full w-full ${interactive ? 'cursor-grab active:cursor-grabbing' : ''}`}
      aria-hidden="true"
    />
  );
}

