import * as THREE from 'three';

export interface VehicleHandles {
  root: THREE.Group;
  bodyMat: THREE.MeshPhysicalMaterial;
  canopyGroup: THREE.Group;
  bodyShellGroup: THREE.Group;
  aeroStreamGroup: THREE.Group;
  wheels: THREE.Group[];
  disposables: {
    geometries: THREE.BufferGeometry[];
    materials: THREE.Material[];
    textures: THREE.Texture[];
  };
}

export function createTurntableTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const cx = size / 2;
    const cy = size / 2;

    const grad = ctx.createRadialGradient(cx, cy, 40, cx, cy, size / 2);
    grad.addColorStop(0, '#1B1E26');
    grad.addColorStop(0.62, '#111319');
    grad.addColorStop(0.95, '#090A0E');
    grad.addColorStop(1, '#050507');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Subtle precision degree rings
    ctx.strokeStyle = 'rgba(229, 169, 59, 0.24)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.44, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.34, 0, Math.PI * 2);
    ctx.stroke();

    // Radial tick markings around the perimeter
    for (let i = 0; i < 72; i++) {
      const angle = (i / 72) * Math.PI * 2;
      const inner = i % 6 === 0 ? size * 0.415 : size * 0.43;
      const outer = size * 0.44;
      ctx.strokeStyle =
        i % 6 === 0 ? 'rgba(229, 169, 59, 0.45)' : 'rgba(255, 255, 255, 0.14)';
      ctx.lineWidth = i % 6 === 0 ? 2 : 1;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner);
      ctx.lineTo(cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.08,
      size / 2,
      size / 2,
      size * 0.48
    );
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.85)');
    grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.45)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds a composite 12+ part futuristic automotive concept vehicle (inspired by
 * Rahesh's @yexoria Maserati Levante GT & Peugeot Veltron concepts), grounded
 * flush at y = 0 with varied PBR roughness/metalness across adjacent assemblies.
 */
export function buildConceptVehicle(isSoftwareGl: boolean): VehicleHandles {
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  const root = new THREE.Group();
  const bodyShellGroup = new THREE.Group();
  const canopyGroup = new THREE.Group();
  const aeroStreamGroup = new THREE.Group();
  const wheels: THREE.Group[] = [];

  // PBR Material Library (varied roughness >= 0.25 between adjacent parts)
  const bodyMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#3C434E'),
      metalness: 0.92,
      roughness: 0.16,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      reflectivity: 1.0,
    })
  );

  const carbonMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#14161B'),
      metalness: 0.25,
      roughness: 0.62,
    })
  );

  const glassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#0B1018'),
      metalness: 0.1,
      roughness: 0.05,
      transmission: isSoftwareGl ? 0 : 0.72,
      transparent: true,
      opacity: isSoftwareGl ? 0.68 : 0.96,
      ior: 1.52,
      thickness: 0.6,
      clearcoat: 1.0,
      depthWrite: !isSoftwareGl,
    })
  );

  const alloyMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#C8CDD6'),
      metalness: 0.94,
      roughness: 0.22,
    })
  );

  const tireMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#121316'),
      metalness: 0.05,
      roughness: 0.88,
    })
  );

  const amberEmissiveMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#FFD27A'),
      emissive: new THREE.Color('#E5A93B'),
      emissiveIntensity: 2.6,
      roughness: 0.15,
      metalness: 0.2,
    })
  );

  const tailEmissiveMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#FF5A4E'),
      emissive: new THREE.Color('#E11D48'),
      emissiveIntensity: 2.4,
      roughness: 0.18,
      metalness: 0.2,
    })
  );

  const interiorSeatMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#2A221B'),
      metalness: 0.08,
      roughness: 0.75,
    })
  );

  // 1. Sculpted Lower Carbon Chassis Floor & Diffuser (sits above wheel clearance)
  const chassisFloorGeo = trackGeo(new THREE.BoxGeometry(4.48, 0.14, 1.88));
  const chassisFloor = new THREE.Mesh(chassisFloorGeo, carbonMat);
  chassisFloor.position.set(0, 0.34, 0);
  chassisFloor.castShadow = true;
  chassisFloor.receiveShadow = true;
  root.add(chassisFloor);

  // Front carbon aero splitter
  const splitterGeo = trackGeo(new THREE.BoxGeometry(0.55, 0.06, 1.94));
  const splitter = new THREE.Mesh(splitterGeo, carbonMat);
  splitter.position.set(2.14, 0.26, 0);
  splitter.rotation.z = 0.05;
  root.add(splitter);

  // Rear carbon diffuser with vertical fins
  const diffuserGeo = trackGeo(new THREE.BoxGeometry(0.5, 0.22, 1.82));
  const diffuser = new THREE.Mesh(diffuserGeo, carbonMat);
  diffuser.position.set(-2.12, 0.34, 0);
  diffuser.rotation.z = -0.18;
  root.add(diffuser);

  // 2. Sculpted Main Body Silhouette via Beveled ExtrudeGeometry
  const sideProfile = new THREE.Shape();
  sideProfile.moveTo(-2.22, 0.38);
  sideProfile.lineTo(2.26, 0.36);
  sideProfile.quadraticCurveTo(2.38, 0.56, 2.24, 0.74);
  sideProfile.quadraticCurveTo(1.72, 0.88, 1.05, 0.94);
  sideProfile.lineTo(-1.35, 1.02);
  sideProfile.quadraticCurveTo(-2.05, 1.0, -2.28, 0.82);
  sideProfile.quadraticCurveTo(-2.36, 0.58, -2.22, 0.38);

  const bodyExtrudeGeo = trackGeo(
    new THREE.ExtrudeGeometry(sideProfile, {
      depth: 1.72,
      bevelEnabled: true,
      bevelThickness: 0.14,
      bevelSize: 0.11,
      bevelSegments: 5,
      curveSegments: 24,
    })
  );
  bodyExtrudeGeo.translate(0, 0, -0.86);
  const mainBodyMesh = new THREE.Mesh(bodyExtrudeGeo, bodyMat);
  mainBodyMesh.castShadow = true;
  mainBodyMesh.receiveShadow = true;
  bodyShellGroup.add(mainBodyMesh);

  // Sculpted shoulder fenders (front and rear haunches)
  const fenderGeo = trackGeo(new THREE.BoxGeometry(1.18, 0.24, 2.02));
  const frontHaunch = new THREE.Mesh(fenderGeo, bodyMat);
  frontHaunch.position.set(1.38, 0.68, 0);
  bodyShellGroup.add(frontHaunch);

  const rearHaunch = new THREE.Mesh(fenderGeo, bodyMat);
  rearHaunch.position.set(-1.34, 0.76, 0);
  bodyShellGroup.add(rearHaunch);

  // 3. Signature Front Amber LED Light-Blades
  const headlampGeo = trackGeo(new THREE.BoxGeometry(0.12, 0.045, 0.64));
  const leftHeadlamp = new THREE.Mesh(headlampGeo, amberEmissiveMat);
  leftHeadlamp.position.set(2.32, 0.68, 0.56);
  leftHeadlamp.rotation.y = -0.18;
  bodyShellGroup.add(leftHeadlamp);

  const rightHeadlamp = new THREE.Mesh(headlampGeo, amberEmissiveMat);
  rightHeadlamp.position.set(2.32, 0.68, -0.56);
  rightHeadlamp.rotation.y = 0.18;
  bodyShellGroup.add(rightHeadlamp);

  // Full-width Crimson Rear LED Tailbar
  const tailbarGeo = trackGeo(new THREE.BoxGeometry(0.08, 0.05, 1.76));
  const tailbar = new THREE.Mesh(tailbarGeo, tailEmissiveMat);
  tailbar.position.set(-2.34, 0.82, 0);
  bodyShellGroup.add(tailbar);

  // Side aerodynamic camera wing-mirrors
  const mirrorGeo = trackGeo(new THREE.BoxGeometry(0.24, 0.07, 0.28));
  const leftMirror = new THREE.Mesh(mirrorGeo, carbonMat);
  leftMirror.position.set(0.68, 1.02, 1.06);
  bodyShellGroup.add(leftMirror);

  const rightMirror = new THREE.Mesh(mirrorGeo, carbonMat);
  rightMirror.position.set(0.68, 1.02, -1.06);
  bodyShellGroup.add(rightMirror);

  root.add(bodyShellGroup);

  // 4. Panoramic Smoked Glass Canopy & Sculpted Interior Cockpit
  const canopyProfile = new THREE.Shape();
  canopyProfile.moveTo(-1.42, 0.94);
  canopyProfile.lineTo(1.06, 0.9);
  canopyProfile.quadraticCurveTo(0.45, 1.46, -0.25, 1.48);
  canopyProfile.quadraticCurveTo(-0.98, 1.46, -1.42, 0.94);

  const canopyGeo = trackGeo(
    new THREE.ExtrudeGeometry(canopyProfile, {
      depth: 1.38,
      bevelEnabled: true,
      bevelThickness: 0.12,
      bevelSize: 0.08,
      bevelSegments: 4,
      curveSegments: 24,
    })
  );
  canopyGeo.translate(0, 0, -0.69);
  const canopyMesh = new THREE.Mesh(canopyGeo, glassMat);
  canopyMesh.renderOrder = 2;
  canopyGroup.add(canopyMesh);

  // Brushed metallic roof arch rails
  const railCurveL = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.38, 0.98, 0.72),
    new THREE.Vector3(-0.35, 1.47, 0.66),
    new THREE.Vector3(0.88, 0.96, 0.72),
  ]);
  const railGeoL = trackGeo(new THREE.TubeGeometry(railCurveL, 24, 0.032, 8, false));
  canopyGroup.add(new THREE.Mesh(railGeoL, alloyMat));

  const railCurveR = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.38, 0.98, -0.72),
    new THREE.Vector3(-0.35, 1.47, -0.66),
    new THREE.Vector3(0.88, 0.96, -0.72),
  ]);
  const railGeoR = trackGeo(new THREE.TubeGeometry(railCurveR, 24, 0.032, 8, false));
  canopyGroup.add(new THREE.Mesh(railGeoR, alloyMat));

  // Minimalist Interior Seats & Illuminated Dashboard Strip (visible in cockpit VR & glass)
  const seatGeo = trackGeo(new THREE.BoxGeometry(0.56, 0.44, 0.42));
  const seatL = new THREE.Mesh(seatGeo, interiorSeatMat);
  seatL.position.set(-0.22, 0.78, 0.34);
  root.add(seatL);

  const seatR = new THREE.Mesh(seatGeo, interiorSeatMat);
  seatR.position.set(-0.22, 0.78, -0.34);
  root.add(seatR);

  const dashLightGeo = trackGeo(new THREE.BoxGeometry(0.06, 0.03, 1.2));
  const dashLight = new THREE.Mesh(dashLightGeo, amberEmissiveMat);
  dashLight.position.set(0.58, 0.92, 0);
  root.add(dashLight);

  root.add(canopyGroup);

  // 5. Four Composite Multi-Spoke Wheels (ground contact flush at y = 0)
  const wheelRadius = 0.39;
  const tireGeo = trackGeo(new THREE.CylinderGeometry(wheelRadius, wheelRadius, 0.3, 32));
  tireGeo.rotateX(Math.PI / 2);

  const rimGeo = trackGeo(new THREE.CylinderGeometry(0.27, 0.27, 0.31, 24));
  rimGeo.rotateX(Math.PI / 2);

  const hubGeo = trackGeo(new THREE.CylinderGeometry(0.08, 0.08, 0.33, 16));
  hubGeo.rotateX(Math.PI / 2);

  const spokeGeo = trackGeo(new THREE.BoxGeometry(0.46, 0.05, 0.315));
  const caliperGeo = trackGeo(new THREE.BoxGeometry(0.14, 0.2, 0.12));

  const wheelPositions: [number, number, number][] = [
    [1.42, wheelRadius, 0.92],
    [1.42, wheelRadius, -0.92],
    [-1.4, wheelRadius, 0.92],
    [-1.4, wheelRadius, -0.92],
  ];

  wheelPositions.forEach(([wx, wy, wz]) => {
    const wheelGroup = new THREE.Group();
    wheelGroup.position.set(wx, wy, wz);

    const tire = new THREE.Mesh(tireGeo, tireMat);
    tire.castShadow = true;
    wheelGroup.add(tire);

    const rim = new THREE.Mesh(rimGeo, carbonMat);
    wheelGroup.add(rim);

    // 5 machined alloy spokes
    for (let s = 0; s < 5; s++) {
      const spoke = new THREE.Mesh(spokeGeo, alloyMat);
      spoke.rotation.z = (s / 5) * Math.PI;
      wheelGroup.add(spoke);
    }

    const hub = new THREE.Mesh(hubGeo, alloyMat);
    wheelGroup.add(hub);

    const caliper = new THREE.Mesh(caliperGeo, amberEmissiveMat);
    caliper.position.set(-0.15, 0.04, wz > 0 ? 0.06 : -0.06);
    wheelGroup.add(caliper);

    root.add(wheelGroup);
    wheels.push(wheelGroup);
  });

  // 6. Aerodynamic Wind-Tunnel VFX Streamlines (toggleable in VR Showroom)
  const streamMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: new THREE.Color('#E5A93B'),
      transparent: true,
      opacity: 0.55,
    })
  );

  const zOffsets = [-0.82, -0.42, 0, 0.42, 0.82];
  zOffsets.forEach((zOff) => {
    const heightBoost = Math.abs(zOff) < 0.5 ? 1.66 : 1.18;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(3.5, 0.35, zOff),
      new THREE.Vector3(2.4, 0.86, zOff),
      new THREE.Vector3(0.8, 1.38, zOff),
      new THREE.Vector3(-0.35, heightBoost, zOff),
      new THREE.Vector3(-1.85, 1.24, zOff),
      new THREE.Vector3(-3.4, 0.88, zOff),
    ]);
    const tubeGeo = trackGeo(new THREE.TubeGeometry(curve, 48, 0.012, 6, false));
    aeroStreamGroup.add(new THREE.Mesh(tubeGeo, streamMat));
  });
  aeroStreamGroup.visible = false;
  root.add(aeroStreamGroup);

  return {
    root,
    bodyMat,
    canopyGroup,
    bodyShellGroup,
    aeroStreamGroup,
    wheels,
    disposables: { geometries, materials, textures },
  };
}
