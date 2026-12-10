import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ChevronDown,
  ChevronUp,
  Compass,
  Eye,
  Glasses,
  Layers,
  RotateCcw,
  Wind,
} from 'lucide-react';
import {
  buildConceptVehicle,
  createContactShadowTexture,
  createTurntableTexture,
  type VehicleHandles,
} from '../scene/buildConceptVehicle';

type VrViewMode = 'orbit-360' | 'vr-stereo' | 'cockpit-360';
type LightingPresetId = 'obsidian' | 'twilight' | 'wind-tunnel';

interface PaintFinish {
  id: string;
  label: string;
  hex: string;
  metalness: number;
  roughness: number;
}

const PAINT_FINISHES: PaintFinish[] = [
  { id: 'gunmetal', label: 'Liquid Gunmetal', hex: '#3C434E', metalness: 0.92, roughness: 0.16 },
  { id: 'corsa', label: 'Maserati Corsa', hex: '#8F1D2C', metalness: 0.84, roughness: 0.18 },
  { id: 'titanium', label: 'Satin Titanium', hex: '#9AA3B0', metalness: 0.95, roughness: 0.22 },
  { id: 'basalt', label: 'Obsidian Matte', hex: '#1B1E24', metalness: 0.35, roughness: 0.56 },
];

const LIGHTING_PRESETS: Record<
  LightingPresetId,
  { label: string; bgHex: string; fogHex: string; keyHex: string; hemiSky: string; keyIntensity: number }
> = {
  obsidian: {
    label: 'Obsidian Studio',
    bgHex: '#07080C',
    fogHex: '#07080C',
    keyHex: '#FFE2B8',
    hemiSky: '#6C84AD',
    keyIntensity: 2.6,
  },
  twilight: {
    label: 'Alpine Twilight',
    bgHex: '#0B1320',
    fogHex: '#0B1320',
    keyHex: '#FFB97A',
    hemiSky: '#7AA3DB',
    keyIntensity: 2.4,
  },
  'wind-tunnel': {
    label: 'Aero Lab',
    bgHex: '#060A10',
    fogHex: '#060A10',
    keyHex: '#DCE9FF',
    hemiSky: '#98B4D4',
    keyIntensity: 2.8,
  },
};

export function VrConceptShowroom() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [vrMode, setVrMode] = useState<VrViewMode>('orbit-360');
  const [lightingPreset, setLightingPreset] = useState<LightingPresetId>('obsidian');
  const [finishId, setFinishId] = useState<string>('gunmetal');
  const [exploded, setExploded] = useState<number>(0);
  const [showAeroVfx, setShowAeroVfx] = useState<boolean>(true);
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);
  const [vrNotice, setVrNotice] = useState<string | null>(null);
  const [webglUnavailable, setWebglUnavailable] = useState<boolean>(false);

  // Store live interactive state in refs so React UI updates never tear down WebGL
  const stateRef = useRef({
    vrMode,
    lightingPreset,
    finishId,
    exploded,
    showAeroVfx,
    resetCameraTick: 0,
  });

  stateRef.current.vrMode = vrMode;
  stateRef.current.lightingPreset = lightingPreset;
  stateRef.current.finishId = finishId;
  stateRef.current.exploded = exploded;
  stateRef.current.showAeroVfx = showAeroVfx;

  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);

  const handleLaunchWebXR = async () => {
    const navXr = (navigator as Navigator & {
      xr?: {
        isSessionSupported: (mode: string) => Promise<boolean>;
        requestSession: (mode: string) => Promise<XRSession>;
      };
    }).xr;

    if (navXr && rendererRef.current) {
      try {
        const supported = await navXr.isSessionSupported('immersive-vr');
        if (supported) {
          rendererRef.current.xr.enabled = true;
          const session = await navXr.requestSession('immersive-vr');
          await rendererRef.current.xr.setSession(session);
          setVrNotice('Immersive WebXR headset session active.');
          return;
        }
      } catch {
        // Fallback smoothly to stereoscopic split-screen VR preview
      }
    }

    setVrMode('vr-stereo');
    setVrNotice(
      'Stereoscopic Dual-Eye VR active. Connect a WebXR headset or use a VR viewer for full head-tracking.'
    );
  };

  useEffect(() => {
    const mountEl = containerRef.current;
    if (!mountEl) return;

    // Detect software WebGL via renderer string probe (never userAgent)
    const probeCanvas = document.createElement('canvas');
    const probeGl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!probeGl) {
      setWebglUnavailable(true);
      return;
    }

    const debugExt = probeGl.getExtension('WEBGL_debug_renderer_info');
    const gpuParam = debugExt ? debugExt.UNMASKED_RENDERER_WEBGL : probeGl.RENDERER;
    const gpuName = String(probeGl.getParameter(gpuParam) || '');
    probeGl.getExtension('WEBGL_lose_context')?.loseContext();
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpuName);

    const width = mountEl.clientWidth || 960;
    const height = mountEl.clientHeight || 560;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(LIGHTING_PRESETS.obsidian.bgHex);
    scene.fog = new THREE.FogExp2(LIGHTING_PRESETS.obsidian.fogHex, 0.042);

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 80);
    camera.position.set(4.8, 2.05, 4.4);

    // Pre-allocated stereo cameras (zero per-frame GC)
    const leftEyeCam = new THREE.PerspectiveCamera(48, width / 2 / height, 0.1, 80);
    const rightEyeCam = new THREE.PerspectiveCamera(48, width / 2 / height, 0.1, 80);
    const _eyeOffset = new THREE.Vector3();
    const _rightAxis = new THREE.Vector3();
    const _targetCamPos = new THREE.Vector3();
    const _targetLook = new THREE.Vector3();

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    rendererRef.current = renderer;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mountEl.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    // Mandatory Studio RoomEnvironment for metallic/glass reflections on every device
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    // Balanced 3-point warm/cool studio lighting rig
    const hemiLight = new THREE.HemisphereLight('#6C84AD', '#0F1117', 0.95);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#FFE2B8', 2.6);
    keyLight.position.set(6.5, 8.5, 5.2);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -5;
    keyLight.shadow.camera.right = 5;
    keyLight.shadow.camera.top = 5;
    keyLight.shadow.camera.bottom = -5;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#7EB5FF', 1.45);
    rimLight.position.set(-6.5, 4.2, -5.5);
    scene.add(rimLight);

    // Studio Turntable Floor + Contact Shadow Grounding
    const turntableTex = createTurntableTexture(renderer.capabilities.getMaxAnisotropy());
    const turntableGeo = new THREE.CylinderGeometry(5.6, 5.8, 0.16, 64);
    const turntableMat = new THREE.MeshStandardMaterial({
      map: turntableTex,
      roughness: 0.34,
      metalness: 0.45,
    });
    const turntable = new THREE.Mesh(turntableGeo, turntableMat);
    turntable.position.set(0, -0.08, 0);
    turntable.receiveShadow = true;
    scene.add(turntable);

    const outerFloorGeo = new THREE.PlaneGeometry(70, 70);
    outerFloorGeo.rotateX(-Math.PI / 2);
    const outerFloorMat = new THREE.MeshStandardMaterial({
      color: '#06070B',
      roughness: 0.72,
      metalness: 0.25,
    });
    const outerFloor = new THREE.Mesh(outerFloorGeo, outerFloorMat);
    outerFloor.position.set(0, -0.11, 0);
    scene.add(outerFloor);

    const shadowTex = createContactShadowTexture();
    const contactShadowGeo = new THREE.PlaneGeometry(5.4, 3.1);
    contactShadowGeo.rotateX(-Math.PI / 2);
    const contactShadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.72,
    });
    const contactShadow = new THREE.Mesh(contactShadowGeo, contactShadowMat);
    contactShadow.position.set(0, 0.015, 0);
    scene.add(contactShadow);

    // Overhead Architectural Studio Light Blades & 360° VR Pavilion Pillars
    const lightStripGeo = new THREE.BoxGeometry(7.2, 0.06, 0.32);
    const lightStripMat = new THREE.MeshBasicMaterial({ color: '#FFE6BF' });
    const overheadStrip = new THREE.Mesh(lightStripGeo, lightStripMat);
    overheadStrip.position.set(0, 4.4, 0);
    scene.add(overheadStrip);

    const ringGeo = new THREE.TorusGeometry(9.5, 0.04, 12, 80);
    ringGeo.rotateX(Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({ color: '#2B3040' });
    const horizonRing = new THREE.Mesh(ringGeo, ringMat);
    horizonRing.position.set(0, 3.2, 0);
    scene.add(horizonRing);

    // Composite Concept Vehicle
    const vehicle: VehicleHandles = buildConceptVehicle(isSoftwareGl);
    scene.add(vehicle.root);

    // OrbitControls for 360° interaction
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 1.6;
    controls.maxDistance = 11.5;
    controls.maxPolarAngle = Math.PI / 2 - 0.03;
    controls.target.set(0, 0.72, 0);

    let activePresetTransition = false;
    let lastMode: VrViewMode = stateRef.current.vrMode;
    let lastResetTick = stateRef.current.resetCameraTick;

    const cancelTransition = () => {
      activePresetTransition = false;
    };
    controls.addEventListener('start', cancelTransition);

    // Pre-warm shaders on GPU
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const handleResize = () => {
      if (!mountEl) return;
      const w = mountEl.clientWidth || 960;
      const h = mountEl.clientHeight || 560;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Paced render loop (uses fence-sync afterDraw on software WebGL)
    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const renderFrame = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();
      const st = stateRef.current;

      // Sync vehicle paint finish
      const paint = PAINT_FINISHES.find((p) => p.id === st.finishId) || PAINT_FINISHES[0];
      vehicle.bodyMat.color.lerp(new THREE.Color(paint.hex), Math.min(1, delta * 8));
      vehicle.bodyMat.metalness = THREE.MathUtils.damp(
        vehicle.bodyMat.metalness,
        paint.metalness,
        6,
        delta
      );
      vehicle.bodyMat.roughness = THREE.MathUtils.damp(
        vehicle.bodyMat.roughness,
        paint.roughness,
        6,
        delta
      );

      // Sync lighting preset
      const preset = LIGHTING_PRESETS[st.lightingPreset];
      (scene.background as THREE.Color).lerp(new THREE.Color(preset.bgHex), Math.min(1, delta * 6));
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.copy(scene.background as THREE.Color);
      }
      keyLight.color.lerp(new THREE.Color(preset.keyHex), Math.min(1, delta * 6));
      keyLight.intensity = THREE.MathUtils.damp(keyLight.intensity, preset.keyIntensity, 6, delta);
      hemiLight.color.lerp(new THREE.Color(preset.hemiSky), Math.min(1, delta * 6));

      // Smooth exploded-view layer separation
      const targetCanopyY = st.exploded * 0.72;
      const targetBodyY = st.exploded * 0.24;
      vehicle.canopyGroup.position.y = THREE.MathUtils.damp(
        vehicle.canopyGroup.position.y,
        targetCanopyY,
        6,
        delta
      );
      vehicle.bodyShellGroup.position.y = THREE.MathUtils.damp(
        vehicle.bodyShellGroup.position.y,
        targetBodyY,
        6,
        delta
      );

      // Toggle aerodynamic wind streamlines
      vehicle.aeroStreamGroup.visible = st.showAeroVfx;
      if (st.showAeroVfx) {
        vehicle.aeroStreamGroup.position.x = Math.sin(elapsed * 2.2) * 0.08;
      }

      // Subtle turntable wheel rotation when aero VFX is active
      if (st.showAeroVfx) {
        for (let i = 0; i < vehicle.wheels.length; i++) {
          vehicle.wheels[i].rotation.z -= delta * 1.4;
        }
      }

      // Handle camera mode switches smoothly
      if (st.vrMode !== lastMode || st.resetCameraTick !== lastResetTick) {
        lastMode = st.vrMode;
        lastResetTick = st.resetCameraTick;
        activePresetTransition = true;
        if (st.vrMode === 'cockpit-360') {
          _targetCamPos.set(-0.08, 1.24, 0.32);
          _targetLook.set(2.4, 0.92, 0.05);
        } else {
          _targetCamPos.set(4.8, 2.05, 4.4);
          _targetLook.set(0, 0.72, 0);
        }
      }

      if (activePresetTransition) {
        camera.position.lerp(_targetCamPos, 1 - Math.exp(-5 * delta));
        controls.target.lerp(_targetLook, 1 - Math.exp(-5 * delta));
        if (
          camera.position.distanceTo(_targetCamPos) < 0.03 &&
          controls.target.distanceTo(_targetLook) < 0.03
        ) {
          activePresetTransition = false;
        }
      }

      controls.update();

      const curW = mountEl.clientWidth || width;
      const curH = mountEl.clientHeight || height;

      // Stereoscopic Dual-Eye VR Rendering vs Single Viewport Rendering
      if (st.vrMode === 'vr-stereo') {
        const halfW = Math.floor(curW / 2);
        const ipdHalf = 0.065;

        camera.updateMatrixWorld();
        _rightAxis.setFromMatrixColumn(camera.matrixWorld, 0).normalize();

        // Left Eye
        leftEyeCam.aspect = halfW / curH;
        leftEyeCam.updateProjectionMatrix();
        _eyeOffset.copy(_rightAxis).multiplyScalar(-ipdHalf);
        leftEyeCam.position.copy(camera.position).add(_eyeOffset);
        leftEyeCam.quaternion.copy(camera.quaternion);

        // Right Eye
        rightEyeCam.aspect = halfW / curH;
        rightEyeCam.updateProjectionMatrix();
        _eyeOffset.copy(_rightAxis).multiplyScalar(ipdHalf);
        rightEyeCam.position.copy(camera.position).add(_eyeOffset);
        rightEyeCam.quaternion.copy(camera.quaternion);

        renderer.setScissorTest(true);

        renderer.setViewport(0, 0, halfW, curH);
        renderer.setScissor(0, 0, halfW, curH);
        renderer.render(scene, leftEyeCam);

        renderer.setViewport(halfW, 0, curW - halfW, curH);
        renderer.setScissor(halfW, 0, curW - halfW, curH);
        renderer.render(scene, rightEyeCam);

        renderer.setScissorTest(false);
      } else {
        renderer.setScissorTest(false);
        renderer.setViewport(0, 0, curW, curH);
        renderer.render(scene, camera);
      }

      if (isSoftwareGl) {
        afterDraw(renderFrame);
      } else {
        frameId = requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      controls.removeEventListener('start', cancelTransition);
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);

      vehicle.disposables.geometries.forEach((g) => g.dispose());
      vehicle.disposables.materials.forEach((m) => m.dispose());
      vehicle.disposables.textures.forEach((t) => t.dispose());

      turntableGeo.dispose();
      turntableMat.dispose();
      turntableTex.dispose();
      outerFloorGeo.dispose();
      outerFloorMat.dispose();
      contactShadowGeo.dispose();
      contactShadowMat.dispose();
      shadowTex.dispose();
      lightStripGeo.dispose();
      lightStripMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      envTex.dispose();

      renderer.dispose();
      if (renderer.domElement.parentNode === mountEl) {
        mountEl.removeChild(renderer.domElement);
      }
      rendererRef.current = null;
    };
  }, []);

  return (
    <section id="vr-studio" className="border-b border-white/8 bg-[#050507] py-20 lg:py-28">
      <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-6 pb-8 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-medium text-[#E5A93B]">
              03. Virtual Reality & 3D Concept Pavilion
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Step Inside the 360° VR Concept Stage
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#9A9CA6] sm:text-base">
              Inspect Rahesh Creations&apos; futuristic vehicle sculpture in real-time 3D. Drag to
              orbit 360°, switch to stereoscopic dual-eye VR split-screen, explore cockpit look,
              inspect exploded body layers, or launch a WebXR headset session.
            </p>
          </div>

          <button
            type="button"
            onClick={handleLaunchWebXR}
            className="inline-flex items-center gap-2 self-start rounded-md bg-[#E5A93B] px-5 py-2.5 text-xs font-semibold text-[#050507] whitespace-nowrap shrink-0 transition-colors hover:bg-[#F0BA54] lg:self-auto cursor-pointer"
          >
            <Glasses className="h-4 w-4" />
            <span>Enter VR Headset / Stereo Mode</span>
          </button>
        </div>

        {/* Unobstructed 3D / VR Viewport with Collapsible Bottom Dock */}
        <div className="relative h-[540px] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#07080C] sm:h-[620px]">
          {webglUnavailable ? (
            <div className="flex h-full flex-col items-center justify-center p-8 text-center">
              <Glasses className="h-10 w-10 text-[#E5A93B] mb-4" />
              <h3 className="font-display text-xl font-semibold text-white">
                3D WebGL Viewport Unavailable
              </h3>
              <p className="mt-2 max-w-md text-sm text-[#9A9CA6]">
                Enable hardware acceleration or WebGL in your browser to interact with the 360° VR
                Concept Pavilion.
              </p>
            </div>
          ) : (
            <div
              ref={containerRef}
              className="h-full w-full cursor-grab active:cursor-grabbing"
              aria-label="Interactive 3D and Virtual Reality concept vehicle showroom"
            />
          )}

          {/* Minimal Top-Left Viewport Info (no backdrop-filter over WebGL) */}
          <div className="pointer-events-none absolute left-4 top-4 rounded-lg border border-white/10 bg-[#0A0B0F]/92 px-3.5 py-2 text-xs text-[#D4D6DE]">
            <span className="font-medium text-white">
              {vrMode === 'vr-stereo'
                ? 'VR Dual-Eye Stereoscopic'
                : vrMode === 'cockpit-360'
                  ? '360° Cockpit Perspective'
                  : '360° Orbital Showroom'}
            </span>
            <span aria-hidden="true" className="mx-2 text-white/30">·</span>
            <span className="text-[#9A9CA6]">Drag to rotate · Scroll to zoom</span>
          </div>

          {/* VR Stereoscopic center divider line */}
          {vrMode === 'vr-stereo' && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 left-1/2 top-0 w-px bg-[#E5A93B]/60"
            />
          )}

          {/* Contextual VR session feedback banner */}
          {vrNotice && (
            <div className="absolute right-4 top-4 flex max-w-sm items-center justify-between gap-3 rounded-lg border border-[#E5A93B]/40 bg-[#0A0B0F]/95 px-3.5 py-2 text-xs text-[#F4F4F6]">
              <span>{vrNotice}</span>
              <button
                type="button"
                onClick={() => setVrNotice(null)}
                className="text-[#E5A93B] font-semibold hover:underline cursor-pointer shrink-0"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Unified Collapsible Bottom Control Dock (Zero Viewport Occlusion, no backdrop-filter) */}
          <div className="pointer-events-none absolute bottom-4 left-1/2 z-20 flex w-[94%] max-w-[920px] -translate-x-1/2 flex-col items-center">
            <button
              type="button"
              onClick={() => setDockCollapsed((prev) => !prev)}
              className="pointer-events-auto mb-2 inline-flex items-center gap-1.5 rounded-md border border-white/14 bg-[#0A0B0F]/95 px-3 py-1.5 text-[11px] font-medium text-[#D4D6DE] transition-colors hover:border-[#E5A93B] hover:text-white cursor-pointer"
            >
              {dockCollapsed ? (
                <>
                  <ChevronUp className="h-3.5 w-3.5 text-[#E5A93B]" />
                  <span>Show VR Controls</span>
                </>
              ) : (
                <>
                  <ChevronDown className="h-3.5 w-3.5 text-[#E5A93B]" />
                  <span>Hide Controls</span>
                </>
              )}
            </button>

            <div
              className={`pointer-events-auto w-full rounded-xl border border-white/12 bg-[#0A0B0F]/94 p-3.5 transition-transform duration-300 ease-out ${
                dockCollapsed ? 'translate-y-[140%] pointer-events-none' : 'translate-y-0'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                {/* VR Viewing Modes */}
                <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-[#12141B] p-1">
                  {(
                    [
                      { id: 'orbit-360', label: '360° Orbit', icon: Compass },
                      { id: 'vr-stereo', label: 'VR Stereo', icon: Glasses },
                      { id: 'cockpit-360', label: 'Cockpit', icon: Eye },
                    ] as const
                  ).map((mode) => {
                    const Icon = mode.icon;
                    const active = vrMode === mode.id;
                    return (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => setVrMode(mode.id)}
                        className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#E5A93B] text-[#050507]'
                            : 'text-[#A1A3AD] hover:text-white'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        <span>{mode.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Paint Finish Swatches */}
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-medium text-[#8E919D]">Finish</span>
                  <div className="flex items-center gap-1.5">
                    {PAINT_FINISHES.map((paint) => (
                      <button
                        key={paint.id}
                        type="button"
                        title={paint.label}
                        aria-label={`Select ${paint.label} paint finish`}
                        onClick={() => setFinishId(paint.id)}
                        className={`h-6 w-6 rounded-full border transition-transform cursor-pointer ${
                          finishId === paint.id
                            ? 'scale-110 border-[#E5A93B] ring-2 ring-[#E5A93B]/40'
                            : 'border-white/25 hover:scale-105'
                        }`}
                        style={{ backgroundColor: paint.hex }}
                      />
                    ))}
                  </div>
                </div>

                {/* Lighting Environment */}
                <div className="flex items-center gap-1">
                  {(Object.keys(LIGHTING_PRESETS) as LightingPresetId[]).map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setLightingPreset(key)}
                      className={`rounded-md border px-2.5 py-1.5 text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                        lightingPreset === key
                          ? 'border-[#E5A93B] bg-[#191713] text-white'
                          : 'border-white/10 bg-[#12141B] text-[#9A9CA6] hover:text-white'
                      }`}
                    >
                      {LIGHTING_PRESETS[key].label}
                    </button>
                  ))}
                </div>

                {/* Exploded View Slider + Aero VFX + Reset */}
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    <Layers className="h-3.5 w-3.5 text-[#E5A93B]" />
                    <label htmlFor="vr-exploded-slider" className="text-[11px] text-[#9A9CA6] whitespace-nowrap">
                      Explode
                    </label>
                    <input
                      id="vr-exploded-slider"
                      type="range"
                      min={0}
                      max={100}
                      value={Math.round(exploded * 100)}
                      onChange={(e) => setExploded(Number(e.target.value) / 100)}
                      className="h-1 w-20 cursor-pointer accent-[#E5A93B]"
                    />
                  </div>

                  <button
                    type="button"
                    aria-pressed={showAeroVfx}
                    onClick={() => setShowAeroVfx((prev) => !prev)}
                    className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                      showAeroVfx
                        ? 'border-[#E5A93B] bg-[#191713] text-[#E5A93B]'
                        : 'border-white/10 bg-[#12141B] text-[#9A9CA6] hover:text-white'
                    }`}
                  >
                    <Wind className="h-3.5 w-3.5" />
                    <span>Aero VFX</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setVrMode('orbit-360');
                      setExploded(0);
                      stateRef.current.resetCameraTick += 1;
                    }}
                    aria-label="Reset camera and exploded view"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/10 bg-[#12141B] text-[#A1A3AD] transition-colors hover:border-white/30 hover:text-white cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
