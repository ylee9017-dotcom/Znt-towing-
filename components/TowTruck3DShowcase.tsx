'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Camera, Lightbulb, RotateCcw, SlidersHorizontal } from 'lucide-react';

type CameraPreset = 'hero' | 'cab' | 'winch';

const CAMERA_PRESETS: Record<
  CameraPreset,
  { pos: [number, number, number]; target: [number, number, number]; label: string }
> = {
  hero: {
    pos: [9.2, 4.1, 8.8],
    target: [0, 1.15, 0],
    label: '3/4 Recovery View',
  },
  cab: {
    pos: [5.2, 2.3, 4.9],
    target: [2.2, 1.35, 0],
    label: 'Cab & Lightbar',
  },
  winch: {
    pos: [-8.6, 3.3, 5.4],
    target: [-2.1, 1.1, 0],
    label: 'Flatbed & Winch',
  },
};

function createAsphaltTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#1b222e';
    ctx.fillRect(0, 0, 512, 512);

    // Subtle aggregate grit
    for (let i = 0; i < 6500; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const shade = 24 + Math.floor(Math.random() * 24);
      ctx.fillStyle = `rgb(${shade}, ${shade + 4}, ${shade + 10})`;
      ctx.fillRect(x, y, 1.6, 1.6);
    }

    // Center dashed recovery gold road markings
    ctx.fillStyle = '#E7A52D';
    for (let x = 24; x < 512; x += 128) {
      ctx.fillRect(x, 250, 72, 12);
    }

    // Edge shoulder lines
    ctx.fillStyle = 'rgba(244, 246, 248, 0.35)';
    ctx.fillRect(0, 36, 512, 6);
    ctx.fillRect(0, 470, 512, 6);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  tex.anisotropy = 4;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
    grad.addColorStop(0, 'rgba(4, 8, 16, 0.72)');
    grad.addColorStop(0.55, 'rgba(4, 8, 16, 0.36)');
    grad.addColorStop(1, 'rgba(4, 8, 16, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  return tex;
}

export function TowTruck3DShowcase() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [preset, setPreset] = useState<CameraPreset>('hero');
  const [deckTilted, setDeckTilted] = useState(false);
  const [beaconsOn, setBeaconsOn] = useState(true);
  const [webglError, setWebglError] = useState(false);

  const controlsApiRef = useRef<{
    setCameraPreset: (p: CameraPreset) => void;
    setTilted: (t: boolean) => void;
    setBeacons: (b: boolean) => void;
  } | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      const probeCanvas = document.createElement('canvas');
      const glProbe =
        probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
      if (!glProbe) {
        window.requestAnimationFrame(() => setWebglError(true));
        return;
      }
      const debugInfo = glProbe.getExtension('WEBGL_debug_renderer_info');
      const glRendererName = debugInfo
        ? String(glProbe.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || '')
        : String(glProbe.getParameter(glProbe.RENDERER) || '');
      const isSoftwareGl = /SwiftShader|llvmpipe|Software|Mesa|Basic Render/i.test(
        glRendererName
      );

      const width = container.clientWidth || 720;
      const height = container.clientHeight || 420;

      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(
        isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
      );
      renderer.setSize(width, height);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
      renderer.shadowMap.enabled = !isSoftwareGl;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;

      container.innerHTML = '';
      container.appendChild(renderer.domElement);
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';

      const scene = new THREE.Scene();
      scene.background = new THREE.Color('#0E182A');
      scene.fog = new THREE.FogExp2('#0E182A', 0.022);

      const pmremGenerator = new THREE.PMREMGenerator(renderer);
      const roomEnv = new RoomEnvironment();
      const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
      scene.environment = envRT.texture;
      scene.environmentIntensity = 0.72;
      roomEnv.dispose();

      const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
      camera.position.set(...CAMERA_PRESETS.hero.pos);

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = !isSoftwareGl;
      controls.dampingFactor = 0.07;
      controls.target.set(...CAMERA_PRESETS.hero.target);
      controls.minDistance = 4.5;
      controls.maxDistance = 18;
      controls.maxPolarAngle = Math.PI / 2 - 0.04;

      // Lighting
      const hemiLight = new THREE.HemisphereLight('#c7dbff', '#162030', 0.9);
      scene.add(hemiLight);

      const keyLight = new THREE.DirectionalLight('#fff2da', 2.1);
      keyLight.position.set(10, 14, 9);
      if (!isSoftwareGl) {
        keyLight.castShadow = true;
        keyLight.shadow.mapSize.set(1024, 1024);
        keyLight.shadow.camera.near = 2;
        keyLight.shadow.camera.far = 36;
        keyLight.shadow.camera.left = -9;
        keyLight.shadow.camera.right = 9;
        keyLight.shadow.camera.top = 9;
        keyLight.shadow.camera.bottom = -9;
        keyLight.shadow.bias = -0.0005;
      }
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight('#6088bd', 0.85);
      rimLight.position.set(-10, 6, -8);
      scene.add(rimLight);

      // Asphalt Road Surface
      const asphaltTex = createAsphaltTexture();
      const roadGeo = new THREE.PlaneGeometry(38, 14);
      const roadMat = new THREE.MeshStandardMaterial({
        map: asphaltTex,
        roughness: 0.86,
        metalness: 0.08,
      });
      const roadMesh = new THREE.Mesh(roadGeo, roadMat);
      roadMesh.rotation.x = -Math.PI / 2;
      roadMesh.receiveShadow = !isSoftwareGl;
      scene.add(roadMesh);

      // Ground Contact Shadow Disc
      const shadowTex = createContactShadowTexture();
      const contactMat = new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
      });
      const truckShadow = new THREE.Mesh(new THREE.PlaneGeometry(11.5, 4.4), contactMat);
      truckShadow.rotation.x = -Math.PI / 2;
      truckShadow.position.set(0.3, 0.01, 0);
      scene.add(truckShadow);

      // Shared Materials (disposed on cleanup)
      const navyPaint = new THREE.MeshPhysicalMaterial({
        color: '#101D31',
        metalness: 0.55,
        roughness: 0.28,
        clearcoat: 0.8,
        clearcoatRoughness: 0.16,
      });
      const goldAccentMat = new THREE.MeshPhysicalMaterial({
        color: '#E7A52D',
        metalness: 0.42,
        roughness: 0.32,
        clearcoat: 0.55,
      });
      const steelMat = new THREE.MeshStandardMaterial({
        color: '#29394D',
        metalness: 0.72,
        roughness: 0.38,
      });
      const deckMetalMat = new THREE.MeshStandardMaterial({
        color: '#252d38',
        metalness: 0.65,
        roughness: 0.48,
      });
      const chromeMat = new THREE.MeshStandardMaterial({
        color: '#dfe5ec',
        metalness: 0.92,
        roughness: 0.14,
      });
      const tireMat = new THREE.MeshStandardMaterial({
        color: '#17191d',
        metalness: 0.05,
        roughness: 0.88,
      });
      const glassMat = new THREE.MeshPhysicalMaterial({
        color: '#8db4d9',
        metalness: 0.15,
        roughness: 0.08,
        transmission: 0.32,
        transparent: true,
        opacity: 0.88,
      });
      const headlightMat = new THREE.MeshStandardMaterial({
        color: '#fff9e6',
        emissive: '#ffe9ad',
        emissiveIntensity: 1.4,
      });
      const taillightMat = new THREE.MeshStandardMaterial({
        color: '#cf2a2a',
        emissive: '#ff2b2b',
        emissiveIntensity: 1.1,
      });
      const amberBeaconMat = new THREE.MeshStandardMaterial({
        color: '#ffb020',
        emissive: '#ff9d00',
        emissiveIntensity: 2.0,
        roughness: 0.2,
      });

      // Composite Flatbed Tow Truck Group
      const truckGroup = new THREE.Group();
      scene.add(truckGroup);

      // 1. Main steel frame rails
      const chassis = new THREE.Mesh(new THREE.BoxGeometry(8.1, 0.28, 1.5), steelMat);
      chassis.position.set(0.25, 0.66, 0);
      chassis.castShadow = !isSoftwareGl;
      truckGroup.add(chassis);

      // 2. Cab lower body
      const cabBody = new THREE.Mesh(new THREE.BoxGeometry(2.45, 1.25, 2.15), navyPaint);
      cabBody.position.set(2.85, 1.38, 0);
      cabBody.castShadow = !isSoftwareGl;
      truckGroup.add(cabBody);

      // 3. Cab hood
      const cabHood = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.85, 2.08), navyPaint);
      cabHood.position.set(4.1, 1.18, 0);
      cabHood.castShadow = !isSoftwareGl;
      truckGroup.add(cabHood);

      // 4. Cab upper roof & pillars
      const cabRoof = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.78, 2.04), navyPaint);
      cabRoof.position.set(2.58, 2.34, 0);
      cabRoof.castShadow = !isSoftwareGl;
      truckGroup.add(cabRoof);

      // 5. Windshield & side glass
      const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.66, 1.88), glassMat);
      windshield.position.set(3.52, 2.28, 0);
      windshield.rotation.z = -0.22;
      truckGroup.add(windshield);

      const sideWindow = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.56, 2.08), glassMat);
      sideWindow.position.set(2.56, 2.32, 0);
      truckGroup.add(sideWindow);

      // 6. Chrome grille + front bumper + gold trim stripe
      const grille = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.64, 1.48), chromeMat);
      grille.position.set(4.63, 1.18, 0);
      truckGroup.add(grille);

      const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 2.24), chromeMat);
      frontBumper.position.set(4.68, 0.68, 0);
      truckGroup.add(frontBumper);

      const cabGoldStripe = new THREE.Mesh(new THREE.BoxGeometry(2.48, 0.14, 2.19), goldAccentMat);
      cabGoldStripe.position.set(2.85, 1.15, 0);
      truckGroup.add(cabGoldStripe);

      // Headlights
      for (const zSign of [-1, 1]) {
        const hl = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.2, 0.34), headlightMat);
        hl.position.set(4.63, 1.12, zSign * 0.78);
        truckGroup.add(hl);

        const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.42, 0.14), chromeMat);
        mirror.position.set(3.22, 2.12, zSign * 1.16);
        truckGroup.add(mirror);
      }

      // 7. Roof Amber Lightbar
      const lightbarBase = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.1, 1.65), steelMat);
      lightbarBase.position.set(2.7, 2.78, 0);
      truckGroup.add(lightbarBase);

      const beaconLeft = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.52), amberBeaconMat);
      beaconLeft.position.set(2.7, 2.86, -0.5);
      truckGroup.add(beaconLeft);

      const beaconRight = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.52), amberBeaconMat);
      beaconRight.position.set(2.7, 2.86, 0.5);
      truckGroup.add(beaconRight);

      // 8. Underbody toolboxes & fuel tank
      const toolboxL = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.48, 0.35), chromeMat);
      toolboxL.position.set(0.6, 0.64, 0.92);
      truckGroup.add(toolboxL);

      const toolboxR = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.48, 0.35), chromeMat);
      toolboxR.position.set(0.6, 0.64, -0.92);
      truckGroup.add(toolboxR);

      // 9. Rear wheel-lift stinger
      const wheelLift = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.2, 0.7), steelMat);
      wheelLift.position.set(-4.0, 0.46, 0);
      truckGroup.add(wheelLift);

      // 10. Wheels (Front single steer + rear dual drive axle)
      const wheelPositions: Array<{ x: number; z: number; dual?: boolean }> = [
        { x: 3.45, z: 0.98 },
        { x: 3.45, z: -0.98 },
        { x: -1.85, z: 0.88, dual: true },
        { x: -1.85, z: -0.88, dual: true },
      ];
      for (const wp of wheelPositions) {
        const tireWidth = wp.dual ? 0.56 : 0.32;
        const tire = new THREE.Mesh(
          new THREE.CylinderGeometry(0.52, 0.52, tireWidth, 24),
          tireMat
        );
        tire.rotation.x = Math.PI / 2;
        tire.position.set(wp.x, 0.52, wp.z);
        tire.castShadow = !isSoftwareGl;
        truckGroup.add(tire);

        const rim = new THREE.Mesh(
          new THREE.CylinderGeometry(0.29, 0.29, tireWidth + 0.03, 16),
          chromeMat
        );
        rim.rotation.x = Math.PI / 2;
        rim.position.set(wp.x, 0.52, wp.z);
        truckGroup.add(rim);
      }

      // Hydraulic Rollback Flatbed Pivot Group (pivots near rear axle)
      const deckPivot = new THREE.Group();
      deckPivot.position.set(-2.3, 0.92, 0);
      truckGroup.add(deckPivot);

      const deckMesh = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.18, 2.26), deckMetalMat);
      deckMesh.position.set(0.7, 0.09, 0);
      deckMesh.castShadow = !isSoftwareGl;
      deckMesh.receiveShadow = !isSoftwareGl;
      deckPivot.add(deckMesh);

      // Gold side rub-rails on flatbed
      for (const zSign of [-1, 1]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(5.62, 0.22, 0.09), goldAccentMat);
        rail.position.set(0.7, 0.14, zSign * 1.13);
        deckPivot.add(rail);
      }

      // Headache rack & winch housing at front of deck
      const headacheRack = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.32, 2.18), steelMat);
      headacheRack.position.set(3.4, 0.78, 0);
      headacheRack.castShadow = !isSoftwareGl;
      deckPivot.add(headacheRack);

      const winchDrum = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.18, 0.72, 16),
        goldAccentMat
      );
      winchDrum.rotation.x = Math.PI / 2;
      winchDrum.position.set(3.12, 0.32, 0);
      deckPivot.add(winchDrum);

      // Rear deck taillights
      for (const zSign of [-1, 1]) {
        const tl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.3), taillightMat);
        tl.position.set(-2.1, 0.1, zSign * 0.84);
        deckPivot.add(tl);
      }

      // Composite Cloud-White Sedan secured on flatbed
      const sedanGroup = new THREE.Group();
      sedanGroup.position.set(0.55, 0.18, 0);
      deckPivot.add(sedanGroup);

      const sedanPaint = new THREE.MeshPhysicalMaterial({
        color: '#F4F6F8',
        metalness: 0.32,
        roughness: 0.26,
        clearcoat: 0.85,
      });

      const sedanLower = new THREE.Mesh(new THREE.BoxGeometry(3.65, 0.56, 1.56), sedanPaint);
      sedanLower.position.set(0, 0.52, 0);
      sedanLower.castShadow = !isSoftwareGl;
      sedanGroup.add(sedanLower);

      const sedanCabin = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.48, 1.38), sedanPaint);
      sedanCabin.position.set(-0.14, 1.0, 0);
      sedanCabin.castShadow = !isSoftwareGl;
      sedanGroup.add(sedanCabin);

      const sedanGlass = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.36, 1.41), glassMat);
      sedanGlass.position.set(-0.14, 0.98, 0);
      sedanGroup.add(sedanGlass);

      for (const sx of [-1.1, 1.1]) {
        for (const sz of [-0.74, 0.74]) {
          const sTire = new THREE.Mesh(
            new THREE.CylinderGeometry(0.32, 0.32, 0.22, 20),
            tireMat
          );
          sTire.rotation.x = Math.PI / 2;
          sTire.position.set(sx, 0.32, sz);
          sedanGroup.add(sTire);

          const sRim = new THREE.Mesh(
            new THREE.CylinderGeometry(0.19, 0.19, 0.24, 12),
            chromeMat
          );
          sRim.rotation.x = Math.PI / 2;
          sRim.position.set(sx, 0.32, sz);
          sedanGroup.add(sRim);
        }
      }

      // Animation state
      let targetTiltRad = 0;
      let currentTiltRad = 0;
      let beaconsActive = true;
      let rafId = 0;
      let renderScheduled = false;
      const clock = new THREE.Clock();

      const renderScene = () => {
        controls.update();
        renderer.render(scene, camera);
      };

      const requestRender = () => {
        if (renderScheduled) return;
        renderScheduled = true;
        rafId = window.requestAnimationFrame(() => {
          renderScheduled = false;
          renderScene();
        });
      };

      const stepContinuous = () => {
        const elapsed = clock.getElapsedTime();
        const tiltDiff = targetTiltRad - currentTiltRad;
        if (Math.abs(tiltDiff) > 0.001) {
          currentTiltRad += tiltDiff * 0.1;
          deckPivot.rotation.z = currentTiltRad;
          deckPivot.position.x = -2.3 - Math.sin(currentTiltRad) * 0.65;
        }

        if (beaconsActive) {
          const pulse = 1.2 + Math.sin(elapsed * 7.5) * 1.1;
          amberBeaconMat.emissiveIntensity = Math.max(0.3, pulse);
        } else {
          amberBeaconMat.emissiveIntensity = 0.05;
        }

        renderScene();
        if (!isSoftwareGl || Math.abs(targetTiltRad - currentTiltRad) > 0.002) {
          rafId = window.requestAnimationFrame(stepContinuous);
        }
      };

      const onControlChange = () => {
        if (isSoftwareGl) {
          requestRender();
        }
      };
      controls.addEventListener('change', onControlChange);

      controlsApiRef.current = {
        setCameraPreset: (p: CameraPreset) => {
          const cfg = CAMERA_PRESETS[p];
          camera.position.set(...cfg.pos);
          controls.target.set(...cfg.target);
          controls.update();
          if (isSoftwareGl) requestRender();
        },
        setTilted: (tilted: boolean) => {
          targetTiltRad = tilted ? 0.26 : 0;
          if (isSoftwareGl) {
            window.cancelAnimationFrame(rafId);
            rafId = window.requestAnimationFrame(stepContinuous);
          }
        },
        setBeacons: (active: boolean) => {
          beaconsActive = active;
          amberBeaconMat.emissiveIntensity = active ? 2.0 : 0.05;
          if (isSoftwareGl) requestRender();
        },
      };

      // Initial render / start loop
      if (isSoftwareGl) {
        renderScene();
      } else {
        rafId = window.requestAnimationFrame(stepContinuous);
      }

      const handleResize = () => {
        if (!container) return;
        const w = container.clientWidth || 720;
        const h = container.clientHeight || 420;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        if (isSoftwareGl) requestRender();
      };
      window.addEventListener('resize', handleResize);

      return () => {
        window.removeEventListener('resize', handleResize);
        controls.removeEventListener('change', onControlChange);
        window.cancelAnimationFrame(rafId);
        controls.dispose();
        asphaltTex.dispose();
        shadowTex.dispose();
        envRT.dispose();
        pmremGenerator.dispose();
        scene.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.geometry?.dispose();
            if (Array.isArray(obj.material)) {
              obj.material.forEach((m) => m.dispose());
            } else {
              obj.material?.dispose();
            }
          }
        });
        renderer.dispose();
        container.innerHTML = '';
      };
    } catch {
      window.requestAnimationFrame(() => setWebglError(true));
    }
  }, []);

  const applyPreset = (nextPreset: CameraPreset) => {
    setPreset(nextPreset);
    controlsApiRef.current?.setCameraPreset(nextPreset);
  };

  const toggleTilt = () => {
    const next = !deckTilted;
    setDeckTilted(next);
    controlsApiRef.current?.setTilted(next);
  };

  const toggleBeacons = () => {
    const next = !beaconsOn;
    setBeaconsOn(next);
    controlsApiRef.current?.setBeacons(next);
  };

  return (
    <section className="py-16 lg:py-20 bg-[#101D31] text-white border-y border-[#29394D]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#E7A52D] mb-2">
              Interactive Equipment Preview
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Flatbed Rollback Recovery Demonstration
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-slate-300 leading-relaxed">
              Orbit around our interactive flatbed rollback model to preview how passenger vehicles are positioned on a tilted recovery deck. (Illustrative 3D model — actual fleet inventory is not advertised online.)
            </p>
          </div>
          <p className="text-xs text-slate-400">
            Drag to orbit · Scroll to zoom · Use controls below
          </p>
        </div>

        <div className="rounded-xl border border-[#29394D] overflow-hidden bg-[#0E182A] shadow-2xl">
          <div
            ref={containerRef}
            data-testid="tow-truck-3d-canvas"
            className="w-full h-[340px] sm:h-[420px] lg:h-[460px] relative"
          >
            {webglError && (
              <div className="w-full h-full flex items-center justify-center p-8 text-center text-sm text-slate-300">
                Interactive 3D view requires WebGL support in your browser. Please call (425) 524-8826 or use the booking request form below.
              </div>
            )}
          </div>

          {/* Dedicated non-overlapping control dock below WebGL canvas */}
          <div className="bg-[#0B1424] border-t border-[#29394D] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 mr-1">
                <Camera className="w-3.5 h-3.5 text-[#E7A52D]" aria-hidden="true" />
                <span>Camera:</span>
              </span>
              {(Object.keys(CAMERA_PRESETS) as CameraPreset[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => applyPreset(key)}
                  className={`text-xs font-medium px-3 py-1.5 rounded-md border transition-colors ${
                    preset === key
                      ? 'bg-[#E7A52D] text-[#101D31] border-[#E7A52D] font-semibold'
                      : 'bg-[#101D31] text-slate-200 border-[#29394D] hover:border-slate-400'
                  }`}
                >
                  {CAMERA_PRESETS[key].label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={toggleTilt}
                className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-md border transition-colors ${
                  deckTilted
                    ? 'bg-[#E7A52D] text-[#101D31] border-[#E7A52D] font-semibold'
                    : 'bg-[#101D31] text-slate-200 border-[#29394D] hover:border-slate-400'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{deckTilted ? 'Raise Flatbed' : 'Tilt Flatbed'}</span>
              </button>

              <button
                type="button"
                onClick={toggleBeacons}
                className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-md border transition-colors ${
                  beaconsOn
                    ? 'bg-[#29394D] text-[#E7A52D] border-[#E7A52D]/60'
                    : 'bg-[#101D31] text-slate-300 border-[#29394D]'
                }`}
              >
                <Lightbulb className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{beaconsOn ? 'Beacons On' : 'Beacons Off'}</span>
              </button>

              <button
                type="button"
                onClick={() => applyPreset('hero')}
                aria-label="Reset 3D camera"
                className="inline-flex items-center gap-1 text-xs text-slate-300 hover:text-white px-2.5 py-1.5 rounded-md border border-[#29394D] bg-[#101D31]"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
