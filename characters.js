import * as THREE from 'three';

/**
 * Generates procedural CanvasTextures for distressed leather, denim, flannel,
 * gabardine trench fabric, and woven wool.
 */
function createFabricTexture({ baseColor, pattern = 'weave', stripeColor = '#1a1a1a', size = 256 }) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, size, size);

  if (pattern === 'leather') {
    // Distressed worn leather creases and scuffs
    for (let i = 0; i < 1800; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 225, 190, 0.05)' : 'rgba(12, 7, 4, 0.14)';
      ctx.fillRect(x, y, 3, 2);
    }
    ctx.strokeStyle = 'rgba(24, 14, 8, 0.28)';
    for (let c = 0; c < 36; c++) {
      let cx = Math.random() * size;
      let cy = Math.random() * size;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      for (let s = 0; s < 5; s++) {
        cx += (Math.random() - 0.5) * 32;
        cy += (Math.random() - 0.5) * 32;
        ctx.lineTo(cx, cy);
      }
      ctx.stroke();
    }
  } else if (pattern === 'plaid') {
    // Sam's layered flannel plaid pattern
    const step = 32;
    ctx.fillStyle = stripeColor;
    for (let x = 0; x < size; x += step) {
      ctx.globalAlpha = 0.36;
      ctx.fillRect(x, 0, 14, size);
      ctx.fillRect(0, x, size, 14);
    }
    ctx.fillStyle = '#0d0f12';
    for (let x = 8; x < size; x += step) {
      ctx.globalAlpha = 0.42;
      ctx.fillRect(x, 0, 4, size);
      ctx.fillRect(0, x, size, 4);
    }
    ctx.globalAlpha = 1.0;
  } else if (pattern === 'denim') {
    // Diagonal denim twill weave
    for (let y = 0; y < size; y += 3) {
      for (let x = 0; x < size; x += 3) {
        const diag = (x + y) % 6 === 0;
        ctx.fillStyle = diag ? 'rgba(130, 155, 190, 0.12)' : 'rgba(10, 14, 22, 0.22)';
        ctx.fillRect(x, y, 2, 2);
      }
    }
  } else {
    // Subtle gabardine / wool micro-weave
    for (let i = 0; i < 3200; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.07)';
      ctx.fillRect(x, y, 2, 1);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

/**
 * Articulated 3D Hunter Rig with procedural gait, inverse-kinematics-style leg/knee solver,
 * upper-body camera aim pitch, and character-specific equipment & abilities.
 */
export class HunterRig {
  constructor(characterId = 'dean', options = {}) {
    this.characterId = ['dean', 'sam', 'castiel'].includes(characterId) ? characterId : 'dean';
    this.isLocalPlayer = Boolean(options.isLocalPlayer);
    this.scaleFactor = this.characterId === 'sam' ? 1.08 : 1.0;

    this.root = new THREE.Group();
    this.root.scale.setScalar(this.scaleFactor);

    // Joint Pivots
    this.pelvisPivot = new THREE.Group();
    this.pelvisPivot.position.set(0, 0.94, 0);
    this.root.add(this.pelvisPivot);

    this.torsoPivot = new THREE.Group();
    this.torsoPivot.position.set(0, 0.08, 0);
    this.pelvisPivot.add(this.torsoPivot);

    this.chestPivot = new THREE.Group();
    this.chestPivot.position.set(0, 0.24, 0);
    this.torsoPivot.add(this.chestPivot);

    this.neckPivot = new THREE.Group();
    this.neckPivot.position.set(0, 0.34, 0);
    this.chestPivot.add(this.neckPivot);

    this.headPivot = new THREE.Group();
    this.headPivot.position.set(0, 0.08, 0);
    this.neckPivot.add(this.headPivot);

    // Arms
    this.leftShoulderPivot = new THREE.Group();
    this.leftShoulderPivot.position.set(-0.23, 0.28, 0);
    this.chestPivot.add(this.leftShoulderPivot);

    this.leftElbowPivot = new THREE.Group();
    this.leftElbowPivot.position.set(0, -0.28, 0);
    this.leftShoulderPivot.add(this.leftElbowPivot);

    this.leftHandPivot = new THREE.Group();
    this.leftHandPivot.position.set(0, -0.26, 0);
    this.leftElbowPivot.add(this.leftHandPivot);

    this.rightShoulderPivot = new THREE.Group();
    this.rightShoulderPivot.position.set(0.23, 0.28, 0);
    this.chestPivot.add(this.rightShoulderPivot);

    this.rightElbowPivot = new THREE.Group();
    this.rightElbowPivot.position.set(0, -0.28, 0);
    this.rightShoulderPivot.add(this.rightElbowPivot);

    this.rightHandPivot = new THREE.Group();
    this.rightHandPivot.position.set(0, -0.26, 0);
    this.rightElbowPivot.add(this.rightHandPivot);

    // Legs
    this.leftHipPivot = new THREE.Group();
    this.leftHipPivot.position.set(-0.11, -0.02, 0);
    this.pelvisPivot.add(this.leftHipPivot);

    this.leftKneePivot = new THREE.Group();
    this.leftKneePivot.position.set(0, -0.42, 0);
    this.leftHipPivot.add(this.leftKneePivot);

    this.rightHipPivot = new THREE.Group();
    this.rightHipPivot.position.set(0.11, -0.02, 0);
    this.pelvisPivot.add(this.rightHipPivot);

    this.rightKneePivot = new THREE.Group();
    this.rightKneePivot.position.set(0, -0.42, 0);
    this.rightHipPivot.add(this.rightKneePivot);

    // Interactive Equipment & VFX references
    this.flashlightSpot = null;
    this.flashlightTarget = null;
    this.flashlightBeamMesh = null;
    this.emfLeds = [];
    this.muzzleFlashLight = null;
    this.muzzleFlashMesh = null;
    this.wingLeftPivot = null;
    this.wingRightPivot = null;
    this.wingMaterials = [];
    this.graceParticles = null;
    this.graceLight = null;
    this.firstPersonHiddenMeshes = [];

    // Procedural Gait & Inertia State
    this.smoothVel = new THREE.Vector3();
    this.gaitPhase = 0;
    this.lastStepHalfCycle = -1;
    this.justStepped = false;
    this.aimPitch = 0;
    this.toolActionTimer = 0;
    this.activeToolAction = null;
    this.abilityFlareTimer = 0;

    this._buildMaterials();
    this._buildBodyGeometry();
    this._buildCharacterOutfitAndGear();

    if (this.isLocalPlayer) {
      this.setFirstPersonMode(true);
    }
  }

  _buildMaterials() {
    this.skinMat = new THREE.MeshStandardMaterial({
      color: 0xd8a888,
      roughness: 0.72,
      metalness: 0.02
    });

    this.eyeWhiteMat = new THREE.MeshBasicMaterial({ color: 0xeee9df });
    this.irisMat = new THREE.MeshBasicMaterial({
      color: this.characterId === 'dean' ? 0x3b6e3c : this.characterId === 'sam' ? 0x5c4732 : 0x2e649e
    });

    this.bootMat = new THREE.MeshStandardMaterial({
      color: this.characterId === 'castiel' ? 0x141518 : 0x261a12,
      roughness: 0.65,
      metalness: 0.1
    });

    if (this.characterId === 'dean') {
      const leatherTex = createFabricTexture({ baseColor: '#4a2e1b', pattern: 'leather' });
      const denimTex = createFabricTexture({ baseColor: '#223044', pattern: 'denim' });
      this.jacketMat = new THREE.MeshStandardMaterial({
        map: leatherTex,
        bumpMap: leatherTex,
        bumpScale: 0.03,
        roughness: 0.62,
        metalness: 0.08
      });
      this.underShirtMat = new THREE.MeshStandardMaterial({ color: 0x363b36, roughness: 0.88 });
      this.pantsMat = new THREE.MeshStandardMaterial({ map: denimTex, roughness: 0.85 });
      this.hairMat = new THREE.MeshStandardMaterial({ color: 0x695032, roughness: 0.8 });
    } else if (this.characterId === 'sam') {
      const plaidTex = createFabricTexture({ baseColor: '#692522', pattern: 'plaid', stripeColor: '#1f2833' });
      const denimTex = createFabricTexture({ baseColor: '#1f2a38', pattern: 'denim' });
      this.jacketMat = new THREE.MeshStandardMaterial({ map: plaidTex, roughness: 0.86 });
      this.underShirtMat = new THREE.MeshStandardMaterial({ color: 0x2c3036, roughness: 0.9 });
      this.pantsMat = new THREE.MeshStandardMaterial({ map: denimTex, roughness: 0.86 });
      this.hairMat = new THREE.MeshStandardMaterial({ color: 0x362417, roughness: 0.78 });
    } else {
      const trenchTex = createFabricTexture({ baseColor: '#9c8c72', pattern: 'weave' });
      const suitTex = createFabricTexture({ baseColor: '#1a1d24', pattern: 'weave' });
      this.jacketMat = new THREE.MeshStandardMaterial({
        map: trenchTex,
        bumpMap: trenchTex,
        bumpScale: 0.02,
        roughness: 0.82
      });
      this.underShirtMat = new THREE.MeshStandardMaterial({ map: suitTex, roughness: 0.78 });
      this.pantsMat = new THREE.MeshStandardMaterial({ map: suitTex, roughness: 0.8 });
      this.hairMat = new THREE.MeshStandardMaterial({ color: 0x161414, roughness: 0.82 });
    }
  }

  _addPart(parent, geo, mat, x, y, z, { castShadow = true, hideInFirstPerson = false } = {}) {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = true;
    parent.add(mesh);
    if (hideInFirstPerson) {
      this.firstPersonHiddenMeshes.push(mesh);
    }
    return mesh;
  }

  _buildBodyGeometry() {
    // Pelvis & Belt
    this._addPart(this.pelvisPivot, new THREE.BoxGeometry(0.34, 0.16, 0.22), this.pantsMat, 0, 0, 0, { hideInFirstPerson: true });
    const beltMat = new THREE.MeshStandardMaterial({ color: 0x1c140e, roughness: 0.5, metalness: 0.3 });
    this._addPart(this.pelvisPivot, new THREE.BoxGeometry(0.355, 0.05, 0.235), beltMat, 0, 0.06, 0, { hideInFirstPerson: true });

    // Abdomen / Lower Torso
    this._addPart(this.torsoPivot, new THREE.BoxGeometry(0.33, 0.26, 0.21), this.underShirtMat, 0, 0.12, 0, { hideInFirstPerson: true });

    // Upper Chest (with open front revealing undershirt / shirt & tie)
    this._addPart(this.chestPivot, new THREE.BoxGeometry(0.38, 0.34, 0.23), this.underShirtMat, 0, 0.16, 0, { hideInFirstPerson: true });

    // Left & Right Jacket / Coat Panels
    this._addPart(this.chestPivot, new THREE.BoxGeometry(0.13, 0.36, 0.255), this.jacketMat, -0.135, 0.16, 0.005, { hideInFirstPerson: true });
    this._addPart(this.chestPivot, new THREE.BoxGeometry(0.13, 0.36, 0.255), this.jacketMat, 0.135, 0.16, 0.005, { hideInFirstPerson: true });
    // Back of Jacket / Coat
    this._addPart(this.chestPivot, new THREE.BoxGeometry(0.4, 0.36, 0.08), this.jacketMat, 0, 0.16, -0.09, { hideInFirstPerson: true });

    // Neck & Sculpted Head
    this._addPart(this.neckPivot, new THREE.CylinderGeometry(0.06, 0.07, 0.11, 12), this.skinMat, 0, 0.04, 0, { hideInFirstPerson: true });

    // Cranium & Jaw
    this._addPart(this.headPivot, new THREE.BoxGeometry(0.2, 0.22, 0.22), this.skinMat, 0, 0.11, 0.01, { hideInFirstPerson: true });
    this._addPart(this.headPivot, new THREE.BoxGeometry(0.16, 0.08, 0.18), this.skinMat, 0, 0.02, 0.025, { hideInFirstPerson: true });
    // Nose bridge
    this._addPart(this.headPivot, new THREE.BoxGeometry(0.03, 0.055, 0.04), this.skinMat, 0, 0.11, 0.13, { hideInFirstPerson: true });

    // Eyes & Brows
    [-0.046, 0.046].forEach((ex) => {
      this._addPart(this.headPivot, new THREE.PlaneGeometry(0.034, 0.018), this.eyeWhiteMat, ex, 0.13, 0.122, { castShadow: false, hideInFirstPerson: true });
      this._addPart(this.headPivot, new THREE.PlaneGeometry(0.016, 0.016), this.irisMat, ex, 0.13, 0.123, { castShadow: false, hideInFirstPerson: true });
      this._addPart(this.headPivot, new THREE.BoxGeometry(0.044, 0.012, 0.018), this.hairMat, ex, 0.148, 0.122, { castShadow: false, hideInFirstPerson: true });
    });

    // Articulated Arms (Upper Arm, Forearm, Hands)
    [
      { shoulder: this.leftShoulderPivot, elbow: this.leftElbowPivot, hand: this.leftHandPivot, side: -1 },
      { shoulder: this.rightShoulderPivot, elbow: this.rightElbowPivot, hand: this.rightHandPivot, side: 1 }
    ].forEach(({ shoulder, elbow, hand }) => {
      this._addPart(shoulder, new THREE.CylinderGeometry(0.062, 0.055, 0.28, 10), this.jacketMat, 0, -0.14, 0);
      this._addPart(elbow, new THREE.CylinderGeometry(0.052, 0.044, 0.26, 10), this.jacketMat, 0, -0.13, 0);
      this._addPart(hand, new THREE.BoxGeometry(0.065, 0.09, 0.075), this.skinMat, 0, -0.04, 0.01);
    });

    // Articulated Legs (Thighs, Shins, Boots)
    [
      { hip: this.leftHipPivot, knee: this.leftKneePivot },
      { hip: this.rightHipPivot, knee: this.rightKneePivot }
    ].forEach(({ hip, knee }) => {
      this._addPart(hip, new THREE.CylinderGeometry(0.088, 0.074, 0.42, 10), this.pantsMat, 0, -0.21, 0, { hideInFirstPerson: true });
      this._addPart(knee, new THREE.CylinderGeometry(0.072, 0.058, 0.40, 10), this.pantsMat, 0, -0.20, 0, { hideInFirstPerson: true });
      // Rugged Hunter Boot
      this._addPart(knee, new THREE.BoxGeometry(0.11, 0.11, 0.24), this.bootMat, 0, -0.43, 0.045, { hideInFirstPerson: true });
    });
  }

  _buildCharacterOutfitAndGear() {
    // 1. Hair & Signature Wardrobe Details
    if (this.characterId === 'dean') {
      // Short dirty-blonde cropped hair & front texture
      this._addPart(this.headPivot, new THREE.BoxGeometry(0.215, 0.07, 0.235), this.hairMat, 0, 0.22, 0.005, { hideInFirstPerson: true });
      this._addPart(this.headPivot, new THREE.BoxGeometry(0.19, 0.045, 0.08), this.hairMat, 0, 0.235, 0.075, { hideInFirstPerson: true });
      // Leather Jacket Lapels
      this._addPart(this.chestPivot, new THREE.BoxGeometry(0.06, 0.16, 0.03), this.jacketMat, -0.075, 0.26, 0.13, { hideInFirstPerson: true });
      this._addPart(this.chestPivot, new THREE.BoxGeometry(0.06, 0.16, 0.03), this.jacketMat, 0.075, 0.26, 0.13, { hideInFirstPerson: true });

      // Right Hand: Sawed-Off Rock-Salt Shotgun
      this._attachShotgun(this.rightHandPivot);
      // Left Hand: Heavy Tactical Flashlight
      this._attachFlashlight(this.leftHandPivot);
    } else if (this.characterId === 'sam') {
      // Longer layered brown hair
      this._addPart(this.headPivot, new THREE.BoxGeometry(0.23, 0.08, 0.25), this.hairMat, 0, 0.22, 0.0, { hideInFirstPerson: true });
      this._addPart(this.headPivot, new THREE.BoxGeometry(0.235, 0.18, 0.09), this.hairMat, 0, 0.12, -0.09, { hideInFirstPerson: true });
      this._addPart(this.headPivot, new THREE.BoxGeometry(0.035, 0.15, 0.16), this.hairMat, -0.11, 0.13, 0.01, { hideInFirstPerson: true });
      this._addPart(this.headPivot, new THREE.BoxGeometry(0.035, 0.15, 0.16), this.hairMat, 0.11, 0.13, 0.01, { hideInFirstPerson: true });
      // Hoodie Hood behind Collar
      this._addPart(this.chestPivot, new THREE.BoxGeometry(0.26, 0.11, 0.12), this.underShirtMat, 0, 0.31, -0.12, { hideInFirstPerson: true });

      // Right Hand: Custom EMF Reader with 5 Dynamic LEDs
      this._attachEMFReader(this.rightHandPivot);
      // Left Hand: Heavy Flashlight
      this._attachFlashlight(this.leftHandPivot);
    } else {
      // Castiel: Messy tousled dark hair
      this._addPart(this.headPivot, new THREE.BoxGeometry(0.225, 0.085, 0.245), this.hairMat, 0, 0.225, 0.005, { hideInFirstPerson: true });
      this._addPart(this.headPivot, new THREE.BoxGeometry(0.08, 0.05, 0.08), this.hairMat, -0.05, 0.255, 0.03, { hideInFirstPerson: true });
      this._addPart(this.headPivot, new THREE.BoxGeometry(0.07, 0.055, 0.07), this.hairMat, 0.06, 0.255, -0.02, { hideInFirstPerson: true });

      // White Dress Shirt & Slightly Crooked Blue Tie
      const shirtMat = new THREE.MeshStandardMaterial({ color: 0xe3e6ec, roughness: 0.7 });
      const tieMat = new THREE.MeshStandardMaterial({ color: 0x1c4682, roughness: 0.55 });
      this._addPart(this.chestPivot, new THREE.BoxGeometry(0.11, 0.32, 0.235), shirtMat, 0, 0.17, 0.005, { hideInFirstPerson: true });
      const tie = this._addPart(this.chestPivot, new THREE.BoxGeometry(0.042, 0.27, 0.02), tieMat, 0.008, 0.16, 0.126, { hideInFirstPerson: true });
      tie.rotation.z = -0.08; // Iconic slightly crooked blue tie

      // Trench Coat Lapels, Belt & Flowing Lower Coat Tails
      this._addPart(this.chestPivot, new THREE.BoxGeometry(0.075, 0.22, 0.035), this.jacketMat, -0.085, 0.24, 0.132, { hideInFirstPerson: true });
      this._addPart(this.chestPivot, new THREE.BoxGeometry(0.075, 0.22, 0.035), this.jacketMat, 0.085, 0.24, 0.132, { hideInFirstPerson: true });
      this._addPart(this.torsoPivot, new THREE.BoxGeometry(0.37, 0.055, 0.25), this.jacketMat, 0, 0.06, 0, { hideInFirstPerson: true });
      // Trench Coat Skirt Panels
      this._addPart(this.pelvisPivot, new THREE.BoxGeometry(0.41, 0.44, 0.06), this.jacketMat, 0, -0.20, -0.11, { hideInFirstPerson: true });
      this._addPart(this.pelvisPivot, new THREE.BoxGeometry(0.14, 0.44, 0.25), this.jacketMat, -0.15, -0.20, 0, { hideInFirstPerson: true });
      this._addPart(this.pelvisPivot, new THREE.BoxGeometry(0.14, 0.44, 0.25), this.jacketMat, 0.15, -0.20, 0, { hideInFirstPerson: true });

      // Right Hand: Angel Blade
      this._attachAngelBlade(this.rightHandPivot);
      // Left Hand: Flashlight
      this._attachFlashlight(this.leftHandPivot);
      // Translucent Angelic Wing Silhouettes & Blue Grace Particles
      this._attachAngelicWingsAndGrace();
    }
  }

  _attachFlashlight(handPivot) {
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x16191f, metalness: 0.85, roughness: 0.28 });
    const lensMat = new THREE.MeshBasicMaterial({ color: 0xfff5d6 });

    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.022, 0.22, 12), bodyMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, -0.05, 0.08);
    handPivot.add(barrel);

    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.025, 0.055, 12), bodyMat);
    head.rotation.x = Math.PI / 2;
    head.position.set(0, -0.05, 0.19);
    handPivot.add(head);

    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.031, 12), lensMat);
    lens.position.set(0, -0.05, 0.219);
    handPivot.add(lens);

    // High-power nocturnal Spotlight
    const spot = new THREE.SpotLight(0xfff1d0, 26, 46, Math.PI / 5.5, 0.42, 1.35);
    spot.position.set(0, -0.05, 0.23);
    spot.castShadow = true;
    spot.shadow.mapSize.width = 1024;
    spot.shadow.mapSize.height = 1024;
    spot.shadow.camera.near = 0.4;
    spot.shadow.camera.far = 46;

    const target = new THREE.Object3D();
    target.position.set(0, -0.05, 6.0);
    handPivot.add(target);
    spot.target = target;
    handPivot.add(spot);

    // Subtle volumetric beam cone
    const beamGeo = new THREE.ConeGeometry(1.15, 6.5, 16, 1, true);
    beamGeo.translate(0, -3.25, 0);
    beamGeo.rotateX(-Math.PI / 2);
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xfff3d6,
      transparent: true,
      opacity: 0.045,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const beamMesh = new THREE.Mesh(beamGeo, beamMat);
    beamMesh.position.set(0, -0.05, 0.24);
    handPivot.add(beamMesh);

    this.flashlightSpot = spot;
    this.flashlightTarget = target;
    this.flashlightBeamMesh = beamMesh;
  }

  _attachShotgun(handPivot) {
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x452816, roughness: 0.65 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x1c2026, metalness: 0.88, roughness: 0.28 });

    const stock = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 0.24), woodMat);
    stock.position.set(0, -0.05, -0.04);
    handPivot.add(stock);

    const barrelLeft = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.56, 10), steelMat);
    barrelLeft.rotation.x = Math.PI / 2;
    barrelLeft.position.set(-0.015, -0.035, 0.30);
    handPivot.add(barrelLeft);

    const barrelRight = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.56, 10), steelMat);
    barrelRight.rotation.x = Math.PI / 2;
    barrelRight.position.set(0.015, -0.035, 0.30);
    handPivot.add(barrelRight);

    const flashLight = new THREE.PointLight(0xff9a3b, 0, 12, 1.5);
    flashLight.position.set(0, -0.03, 0.62);
    handPivot.add(flashLight);

    const flashMesh = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.12, 0),
      new THREE.MeshBasicMaterial({ color: 0xffc966, transparent: true, opacity: 0.0 })
    );
    flashMesh.position.set(0, -0.03, 0.60);
    handPivot.add(flashMesh);

    this.muzzleFlashLight = flashLight;
    this.muzzleFlashMesh = flashMesh;
  }

  _attachEMFReader(handPivot) {
    const caseMat = new THREE.MeshStandardMaterial({ color: 0x262b33, roughness: 0.45, metalness: 0.5 });
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.035, 0.16), caseMat);
    box.position.set(0, -0.04, 0.08);
    handPivot.add(box);

    const antenna = new THREE.Mesh(
      new THREE.CylinderGeometry(0.005, 0.007, 0.11, 8),
      new THREE.MeshStandardMaterial({ color: 0xb0b8c4, metalness: 0.9, roughness: 0.2 })
    );
    antenna.rotation.x = Math.PI / 2;
    antenna.position.set(0.025, -0.035, 0.20);
    handPivot.add(antenna);

    const ledColors = [0x2ecc71, 0xa3e635, 0xfacc15, 0xf97316, 0xef4444];
    this.emfLeds = [];
    for (let i = 0; i < 5; i++) {
      const ledMat = new THREE.MeshStandardMaterial({
        color: 0x14181f,
        emissive: new THREE.Color(ledColors[i]),
        emissiveIntensity: i === 0 ? 1.5 : 0.0
      });
      const led = new THREE.Mesh(new THREE.BoxGeometry(0.011, 0.008, 0.014), ledMat);
      led.position.set(-0.028 + i * 0.014, -0.02, 0.11);
      handPivot.add(led);
      this.emfLeds.push(ledMat);
    }
  }

  _attachAngelBlade(handPivot) {
    const hiltMat = new THREE.MeshStandardMaterial({ color: 0x2a2c30, metalness: 0.85, roughness: 0.3 });
    const bladeMat = new THREE.MeshStandardMaterial({
      color: 0xdce6f2,
      emissive: new THREE.Color(0x1b4b7a),
      emissiveIntensity: 0.25,
      metalness: 0.96,
      roughness: 0.12
    });

    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.14, 8), hiltMat);
    grip.rotation.x = Math.PI / 2;
    grip.position.set(0, -0.04, 0.04);
    handPivot.add(grip);

    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.02, 0.025), hiltMat);
    guard.position.set(0, -0.04, 0.11);
    handPivot.add(guard);

    // Triangular fluted angel blade
    const blade = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.48, 3), bladeMat);
    blade.rotation.x = Math.PI / 2;
    blade.position.set(0, -0.04, 0.35);
    handPivot.add(blade);
  }

  _attachAngelicWingsAndGrace() {
    this.wingLeftPivot = new THREE.Group();
    this.wingLeftPivot.position.set(-0.08, 0.24, -0.14);
    this.chestPivot.add(this.wingLeftPivot);

    this.wingRightPivot = new THREE.Group();
    this.wingRightPivot.position.set(0.08, 0.24, -0.14);
    this.chestPivot.add(this.wingRightPivot);

    const buildWing = (pivot, sign) => {
      const featherCount = 14;
      for (let i = 0; i < featherCount; i++) {
        const t = i / (featherCount - 1);
        const len = 0.75 + Math.sin(t * Math.PI * 0.85) * 0.85;
        const wMat = new THREE.MeshBasicMaterial({
          color: 0x162840,
          emissive: new THREE.Color(0x3b82f6),
          transparent: true,
          opacity: 0.12,
          side: THREE.DoubleSide,
          depthWrite: false
        });
        this.wingMaterials.push(wMat);

        const feather = new THREE.Mesh(new THREE.PlaneGeometry(0.16, len), wMat);
        feather.position.set(sign * (0.25 + t * 0.85), 0.15 - t * 0.55, -0.08 - t * 0.18);
        feather.rotation.z = sign * (0.35 + t * 0.85);
        feather.rotation.y = sign * -0.28;
        pivot.add(feather);
      }
    };

    buildWing(this.wingLeftPivot, -1);
    buildWing(this.wingRightPivot, 1);

    // Blue Grace Particle Halo
    const pCount = 80;
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 1.8;
      pPos[i * 3 + 1] = Math.random() * 2.0;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 1.4;
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0x60a5fa,
      size: 0.06,
      transparent: true,
      opacity: 0.25
    });
    this.graceParticles = new THREE.Points(pGeo, pMat);
    this.root.add(this.graceParticles);

    this.graceLight = new THREE.PointLight(0x3b82f6, 0, 14, 1.5);
    this.graceLight.position.set(0, 1.35, -0.25);
    this.root.add(this.graceLight);
  }

  /**
   * Hides head/torso meshes in local first-person view while keeping arms and held gear visible.
   */
  setFirstPersonMode(enabled) {
    this.isLocalPlayer = Boolean(enabled);
    this.firstPersonHiddenMeshes.forEach((m) => {
      m.visible = !this.isLocalPlayer;
    });
  }

  setFlashlight(on) {
    if (this.flashlightSpot) this.flashlightSpot.visible = Boolean(on);
    if (this.flashlightBeamMesh) this.flashlightBeamMesh.visible = Boolean(on);
  }

  setEMFLevel(level) {
    this.emfLeds.forEach((mat, idx) => {
      mat.emissiveIntensity = idx < level ? 2.2 : 0.0;
    });
  }

  /**
   * Triggers Castiel's angelic grace wing flare or hunter tool recoil/melee animation.
   */
  triggerAbility() {
    this.abilityFlareTimer = 2.4;
  }

  triggerToolUse(actionType = 'fire') {
    this.activeToolAction = actionType;
    this.toolActionTimer = 0.28;
    if (actionType === 'fire' && this.muzzleFlashLight && this.muzzleFlashMesh) {
      this.muzzleFlashLight.intensity = 18;
      this.muzzleFlashMesh.material.opacity = 0.95;
    }
  }

  /**
   * Procedural Gait & Physics Engine:
   * - Smooth acceleration/deceleration velocity damping
   * - Inverse-kinematics-style leg swing & knee flexion
   * - Pelvis sway, vertical footstep bob, arm counter-swing & upper-body camera aim pitch
   */
  update(delta, input = {}) {
    const dt = Math.min(0.05, Math.max(0.001, delta));
    const targetVel = input.velocity || new THREE.Vector3();
    const accelRate = targetVel.lengthSq() > 0.01 ? 11.0 : 8.5;
    this.smoothVel.lerp(targetVel, Math.min(1, dt * accelRate));

    const horizSpeed = Math.hypot(this.smoothVel.x, this.smoothVel.z);
    const isMoving = horizSpeed > 0.15;
    const isSprinting = Boolean(input.isSprinting) && horizSpeed > 4.2;

    if (typeof input.yaw === 'number') {
      this.root.rotation.y = input.yaw;
    }
    if (typeof input.aimPitch === 'number') {
      this.aimPitch = THREE.MathUtils.lerp(this.aimPitch, THREE.MathUtils.clamp(input.aimPitch, -1.15, 1.15), Math.min(1, dt * 16));
    }
    if (typeof input.flashlightOn === 'boolean') {
      this.setFlashlight(input.flashlightOn);
    }
    if (typeof input.emfLevel === 'number') {
      this.setEMFLevel(input.emfLevel);
    }

    // Stride frequency scales smoothly with velocity
    const strideFreq = isMoving ? (isSprinting ? 11.5 : 7.8) * Math.min(1.35, horizSpeed / 3.8) : 1.6;
    this.gaitPhase += dt * strideFreq;

    // Detect heel-strike footstep zero-crossings
    const halfCycle = Math.floor(this.gaitPhase / Math.PI);
    this.justStepped = isMoving && halfCycle !== this.lastStepHalfCycle;
    this.lastStepHalfCycle = halfCycle;

    // 1. Inverse-Kinematics-Style Leg Swing & Knee Flexion
    const strideAmp = isMoving ? Math.min(0.78, horizSpeed * 0.13) : 0.0;
    const leftSwing = Math.sin(this.gaitPhase) * strideAmp;
    const rightSwing = Math.sin(this.gaitPhase + Math.PI) * strideAmp;

    // Knee bends when leg lifts forward/back and absorbs weight during stance
    const leftLift = Math.max(0, Math.cos(this.gaitPhase)) * strideAmp * 1.25;
    const rightLift = Math.max(0, Math.cos(this.gaitPhase + Math.PI)) * strideAmp * 1.25;

    this.leftHipPivot.rotation.x = -leftSwing;
    this.leftKneePivot.rotation.x = leftLift;

    this.rightHipPivot.rotation.x = -rightSwing;
    this.rightKneePivot.rotation.x = rightLift;

    // 2. Pelvis Vertical Bob & Lateral Hip Sway
    const bobAmp = isMoving ? (isSprinting ? 0.055 : 0.032) : 0.006;
    const verticalBob = Math.abs(Math.sin(this.gaitPhase)) * bobAmp;
    const hipSway = isMoving ? Math.cos(this.gaitPhase) * 0.035 : 0.0;

    this.pelvisPivot.position.y = 0.94 - verticalBob;
    this.pelvisPivot.position.x = hipSway;
    this.pelvisPivot.rotation.z = -hipSway * 0.85;

    // 3. Upper-Body Aim Pitch & Torso Counter-Twist
    this.torsoPivot.rotation.y = isMoving ? -Math.sin(this.gaitPhase) * 0.06 : 0.0;
    this.chestPivot.rotation.x = -this.aimPitch * 0.65 + (isSprinting ? 0.12 : 0.0);
    this.headPivot.rotation.x = -this.aimPitch * 0.35;

    // 4. Arm Poses: Ready Tool Aim + Subtle Gait Counter-Sway + Action Recoil
    let recoilPitch = 0;
    if (this.toolActionTimer > 0) {
      this.toolActionTimer = Math.max(0, this.toolActionTimer - dt);
      const t = this.toolActionTimer / 0.28;
      recoilPitch = this.activeToolAction === 'melee' ? Math.sin(t * Math.PI) * 1.1 : t * 0.38;

      if (this.muzzleFlashLight && this.muzzleFlashMesh) {
        this.muzzleFlashLight.intensity = t * 18;
        this.muzzleFlashMesh.material.opacity = t * 0.95;
      }
    }

    const armWalkBob = isMoving ? Math.sin(this.gaitPhase * 2) * 0.025 : Math.sin(this.gaitPhase) * 0.01;

    // Left Arm holds Flashlight forward
    this.leftShoulderPivot.rotation.x = -0.68 - this.aimPitch * 0.35 + armWalkBob;
    this.leftElbowPivot.rotation.x = -0.45;

    // Right Arm holds Shotgun / EMF Reader / Angel Blade forward
    this.rightShoulderPivot.rotation.x = -0.74 - this.aimPitch * 0.35 - armWalkBob - recoilPitch;
    this.rightElbowPivot.rotation.x = -0.42 + recoilPitch * 0.4;

    // 5. Castiel Angelic Wing & Grace Particle Flare
    if (this.characterId === 'castiel' && this.wingLeftPivot && this.wingRightPivot) {
      if (this.abilityFlareTimer > 0) {
        this.abilityFlareTimer = Math.max(0, this.abilityFlareTimer - dt);
      }
      const flare = this.abilityFlareTimer > 0 ? Math.sin((this.abilityFlareTimer / 2.4) * Math.PI) : 0;
      const wingSpread = 0.08 + flare * 0.65;
      this.wingLeftPivot.rotation.y = -wingSpread;
      this.wingRightPivot.rotation.y = wingSpread;

      this.wingMaterials.forEach((m) => {
        m.opacity = 0.1 + flare * 0.58;
      });
      if (this.graceParticles) {
        this.graceParticles.rotation.y += dt * (0.4 + flare * 2.5);
        this.graceParticles.material.opacity = 0.22 + flare * 0.72;
      }
      if (this.graceLight) {
        this.graceLight.intensity = flare * 16;
      }
    }
  }
}
