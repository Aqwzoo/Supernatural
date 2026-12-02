import * as THREE from 'three';

/**
 * Shared AABB collider array for walls, vehicles, trees, graves, and solid props.
 * Format: { minX, maxX, minY, maxY, minZ, maxZ, tag }
 */
export const colliders = [];

/**
 * Structured world coordinates, interactables, and distinct case-category spawn nodes.
 */
export const zoneLocations = {
  // Default Headquarters Spawn: Men of Letters Bunker War Room (Lebanon, KS)
  playerSpawns: [
    new THREE.Vector3(-2.5, 0, 125.0),
    new THREE.Vector3(2.5, 0, 125.0),
    new THREE.Vector3(-2.5, 0, 129.0),
    new THREE.Vector3(2.5, 0, 129.0)
  ],
  bunker: {
    entrancePos: new THREE.Vector3(0.0, 0, 111.0),
    warRoomCenter: new THREE.Vector3(0.0, 0, 127.0),
    mapTablePos: new THREE.Vector3(0.0, 0.95, 127.0),
    archivePos: new THREE.Vector3(-7.5, 0, 130.0)
  },
  impala: {
    position: new THREE.Vector3(-8.5, 0, 101.0),
    rotationY: Math.PI,
    trunkInteractPos: new THREE.Vector3(-8.5, 1.0, 104.2),
    driverInteractPos: new THREE.Vector3(-9.8, 1.0, 101.0),
    isTrunkOpen: false,
    isDriven: false,
    toggleTrunk: null,
    controller: null
  },
  motel: {
    center: new THREE.Vector3(-28.0, 0, 72.0),
    neonSignPos: new THREE.Vector3(-11.0, 4.6, 89.0),
    rooms: [
      { id: 'Room 101', center: new THREE.Vector3(-29.0, 0, 83.2), doorPos: new THREE.Vector3(-22.5, 0, 83.2), mirrorPos: new THREE.Vector3(-33.8, 1.6, 85.8) },
      { id: 'Room 102', center: new THREE.Vector3(-29.0, 0, 72.0), doorPos: new THREE.Vector3(-22.5, 0, 72.0), mirrorPos: new THREE.Vector3(-33.8, 1.6, 74.6) },
      { id: 'Room 103', center: new THREE.Vector3(-29.0, 0, 60.8), doorPos: new THREE.Vector3(-22.5, 0, 60.8), mirrorPos: new THREE.Vector3(-33.8, 1.6, 63.4) }
    ],
    mirrors: [
      new THREE.Vector3(-33.8, 1.6, 85.8),
      new THREE.Vector3(-33.8, 1.6, 74.6),
      new THREE.Vector3(-33.8, 1.6, 63.4)
    ]
  },
  mainStreet: {
    dinerPos: new THREE.Vector3(24.0, 0, 34.0),
    libraryPos: new THREE.Vector3(24.0, 0, -18.0),
    crossroadCenter: new THREE.Vector3(0.0, 0, 20.0)
  },
  salvageYard: {
    center: new THREE.Vector3(-76.0, 0, -82.0),
    bobbyHousePos: new THREE.Vector3(-85.0, 0, -72.0),
    panicRoomPos: new THREE.Vector3(-84.0, 0, -90.0),
    panicDoorPos: new THREE.Vector3(-78.5, 0, -90.0),
    wreckedCars: []
  },
  cemetery: {
    churchPos: new THREE.Vector3(-96.0, 0, 38.0),
    altarPos: new THREE.Vector3(-103.5, 0.5, 38.0),
    gatePos: new THREE.Vector3(-72.0, 0, 14.0),
    mausoleums: [
      new THREE.Vector3(-82.0, 0, 6.0),
      new THREE.Vector3(-106.0, 0, -8.0)
    ],
    graves: []
  },
  forest: {
    bridgePos: new THREE.Vector3(85.0, 0.35, 20.0),
    cabinPos: new THREE.Vector3(134.0, 0, -36.0),
    clearingPos: new THREE.Vector3(122.0, 0, 52.0)
  },
  // Distinct Spawn Coordinates by Supernatural Case Category
  caseCategorySpawns: {
    Ghosts: [
      new THREE.Vector3(85.0, 0, 20.0),   // Blackwater Bridge (Woman in White)
      new THREE.Vector3(-29.0, 0, 72.0),  // Starlight / Pierpont Motel (Bloody Mary)
      new THREE.Vector3(-96.0, 0, 38.0),  // St. Jude's Church (Hook Man)
      new THREE.Vector3(-90.0, 0, -8.0)   // Old Cemetery (Rogue Reaper / Hellhound)
    ],
    'Demons & Witches': [
      new THREE.Vector3(0.0, 0, 20.0),    // Main Street Crossroads (Crossroads Demon)
      new THREE.Vector3(-76.0, 0, -82.0), // Bobby's Salvage Yard (Knight of Hell)
      new THREE.Vector3(124.0, 0, -24.0), // Blackwater Ridge (Grand Coven Witch)
      new THREE.Vector3(24.0, 0, 34.0)    // Biggerson's Diner (Acheri / Black-Eyed Demon)
    ],
    Monsters: [
      new THREE.Vector3(128.0, 0, 12.0),  // Blackwater Ridge Forest (Wendigo)
      new THREE.Vector3(-72.0, 0, -78.0), // Salvage Yard (Nest Vampire / Djinn)
      new THREE.Vector3(134.0, 0, -36.0), // Hunting Cabin (Rugaru)
      new THREE.Vector3(-98.0, 0, -16.0)  // Old Cemetery (Ghoul / Skinwalker)
    ],
    'Cosmic & Pagan': [
      new THREE.Vector3(122.0, 0, 52.0),  // Forest Clearing (Pagan Scarecrow God)
      new THREE.Vector3(-22.0, 0, 72.0),  // Motel Parking Lot (Trickster / Loki)
      new THREE.Vector3(24.0, 0, 34.0),   // Biggerson's Diner (Leviathan / Siren)
      new THREE.Vector3(-96.0, 0, 38.0)   // St. Jude's Sanctuary (Rogue Angel / Grigori)
    ]
  },
  allClueSpawns: [],
  allHexBagSpawns: [],
  allGraves: [],
  monsterPatrolNodes: [],
  interactables: []
};

/**
 * Realistic Arcade-Sim Vehicle Physics Controller for the 1967 Chevy Impala ("Baby").
 * Supports acceleration, braking/reverse, speed-sensitive steering, handbrake drift friction,
 * suspension body roll & pitch, spinning wheels, high-beams, brake lights, and AABB collision.
 */
export class VehicleController {
  constructor(vehicleParts, worldColliders, impalaMeta) {
    this.root = vehicleParts.root;
    this.chassisPivot = vehicleParts.chassisPivot;
    this.wheelSpinMeshes = vehicleParts.wheelSpinMeshes;
    this.frontWheelSteerPivots = vehicleParts.frontWheelSteerPivots;
    this.steeringWheelPivot = vehicleParts.steeringWheelPivot;
    this.headlights = vehicleParts.headlights;
    this.headlightBeams = vehicleParts.headlightBeams;
    this.taillightMaterials = vehicleParts.taillightMaterials;

    this.colliders = worldColliders;
    this.impalaMeta = impalaMeta;

    // Physics State
    this.position = this.root.position;
    this.heading = this.root.rotation.y;
    this.velocity = new THREE.Vector3();
    this.forwardSpeed = 0;
    this.lateralSpeed = 0;
    this.steerAngle = 0;
    this.wheelRotation = 0;
    this.rollAngle = 0;
    this.pitchAngle = 0;

    // Tuning Constants (Heavy 1967 V8 Muscle Sedan)
    this.maxForwardSpeed = 26.0;
    this.maxReverseSpeed = -10.5;
    this.engineForce = 24.0;
    this.brakeForce = 34.0;
    this.rollingDrag = 1.65;
    this.maxSteerAngle = 0.52;
    this.steerSpeed = 3.2;
    this.wheelBase = 3.3;
    this.collisionRadius = 1.45;

    this.highBeamsOn = true;
    this.isBraking = false;
    this.isDrifting = false;
  }

  setHighBeams(enabled) {
    this.highBeamsOn = Boolean(enabled);
    this.headlights.forEach((spot) => {
      spot.intensity = this.highBeamsOn ? 48 : 0;
    });
    this.headlightBeams.forEach((beam) => {
      beam.visible = this.highBeamsOn;
    });
  }

  /**
   * Steps vehicle physics given input flags: { throttle, brake, steer, handbrake }
   * Or reads directly from a key-code Set if passed as { keys: Set }.
   */
  update(delta, input = {}) {
    const dt = Math.min(0.05, Math.max(0.001, delta));

    let throttle = input.throttle || 0;
    let brake = input.brake || 0;
    let steerInput = input.steer || 0;
    let handbrake = Boolean(input.handbrake);

    if (input.keys instanceof Set) {
      const k = input.keys;
      throttle = k.has('KeyW') || k.has('ArrowUp') ? 1 : 0;
      brake = k.has('KeyS') || k.has('ArrowDown') ? 1 : 0;
      steerInput = (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0) - (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0);
      handbrake = k.has('Space');
    }

    // 1. Steering Angle & Cabin Steering Wheel Rotation
    const speedFactor = THREE.MathUtils.clamp(1.0 - Math.abs(this.forwardSpeed) / 42.0, 0.42, 1.0);
    const targetSteer = steerInput * this.maxSteerAngle * speedFactor;
    this.steerAngle = THREE.MathUtils.lerp(this.steerAngle, targetSteer, Math.min(1, dt * this.steerSpeed * 2.2));

    this.frontWheelSteerPivots.forEach((pivot) => {
      pivot.rotation.y = this.steerAngle;
    });
    if (this.steeringWheelPivot) {
      this.steeringWheelPivot.rotation.z = -this.steerAngle * 3.4;
    }

    // 2. Longitudinal Acceleration, Braking & Reverse
    const prevForwardSpeed = this.forwardSpeed;
    this.isBraking = false;

    if (throttle > 0) {
      if (this.forwardSpeed < -0.5) {
        this.forwardSpeed += this.brakeForce * dt;
        this.isBraking = true;
      } else {
        this.forwardSpeed += this.engineForce * throttle * dt;
      }
    }

    if (brake > 0) {
      if (this.forwardSpeed > 0.6) {
        this.forwardSpeed -= this.brakeForce * brake * dt;
        this.isBraking = true;
      } else {
        this.forwardSpeed -= this.engineForce * 0.68 * brake * dt;
      }
    }

    if (handbrake) {
      this.isBraking = true;
      this.forwardSpeed *= Math.max(0, 1 - 2.6 * dt);
    }

    // Natural rolling resistance & aerodynamic drag
    if (throttle === 0 && brake === 0) {
      const dragDrop = this.rollingDrag * dt;
      if (Math.abs(this.forwardSpeed) <= dragDrop) {
        this.forwardSpeed = 0;
      } else {
        this.forwardSpeed -= Math.sign(this.forwardSpeed) * dragDrop;
      }
    }

    this.forwardSpeed = THREE.MathUtils.clamp(this.forwardSpeed, this.maxReverseSpeed, this.maxForwardSpeed);

    // 3. Bicycle Kinematic Yaw + Drift Lateral Slip Friction
    const forwardDir = new THREE.Vector3(Math.sin(this.heading), 0, Math.cos(this.heading));
    const rightDir = new THREE.Vector3(Math.cos(this.heading), 0, -Math.sin(this.heading));

    if (Math.abs(this.forwardSpeed) > 0.15) {
      const reverseSign = this.forwardSpeed >= 0 ? 1 : -1;
      const angularVel = (this.forwardSpeed / this.wheelBase) * Math.tan(this.steerAngle) * (handbrake ? 1.48 : 1.0);
      this.heading += angularVel * dt * reverseSign;

      // Induce lateral drift velocity when cornering hard or pulling handbrake
      const cornerLoad = angularVel * this.forwardSpeed;
      this.lateralSpeed += cornerLoad * (handbrake ? 0.42 : 0.16) * dt;
    }

    // Tire lateral grip dampens sideways drift
    const lateralGrip = handbrake ? 2.1 : 6.8;
    this.lateralSpeed *= Math.max(0, 1 - lateralGrip * dt);
    this.isDrifting = Math.abs(this.lateralSpeed) > 1.8;

    // Compose world velocity and integrate position
    forwardDir.set(Math.sin(this.heading), 0, Math.cos(this.heading));
    rightDir.set(Math.cos(this.heading), 0, -Math.sin(this.heading));

    this.velocity
      .copy(forwardDir)
      .multiplyScalar(this.forwardSpeed)
      .addScaledVector(rightDir, this.lateralSpeed);

    const nextPos = this.position.clone().addScaledVector(this.velocity, dt);
    this._resolveVehicleCollisions(nextPos);
    this.position.copy(nextPos);
    this.root.rotation.y = this.heading;

    // 4. Wheel Spin & Soft 1960s Coil-Spring Suspension Roll / Pitch
    const wheelRadius = 0.38;
    this.wheelRotation += (this.forwardSpeed * dt) / wheelRadius;
    this.wheelSpinMeshes.forEach((w) => {
      w.rotation.x = this.wheelRotation;
    });

    const accelDelta = (this.forwardSpeed - prevForwardSpeed) / dt;
    const targetPitch = THREE.MathUtils.clamp(-accelDelta * 0.0022, -0.045, 0.045);
    const targetRoll = THREE.MathUtils.clamp(-this.steerAngle * (this.forwardSpeed / 16.0) * 0.09, -0.075, 0.075);

    this.pitchAngle = THREE.MathUtils.lerp(this.pitchAngle, targetPitch, Math.min(1, dt * 10));
    this.rollAngle = THREE.MathUtils.lerp(this.rollAngle, targetRoll, Math.min(1, dt * 10));

    if (this.chassisPivot) {
      this.chassisPivot.rotation.x = this.pitchAngle;
      this.chassisPivot.rotation.z = this.rollAngle;
    }

    // 5. Taillight Brake Glow
    const tailEmissive = this.isBraking ? 3.2 : 0.65;
    this.taillightMaterials.forEach((mat) => {
      mat.emissiveIntensity = tailEmissive;
    });

    // 6. Keep exported zoneLocations.impala coordinates synchronized
    if (this.impalaMeta) {
      this.impalaMeta.position.copy(this.position);
      this.impalaMeta.rotationY = this.heading;
      this.impalaMeta.trunkInteractPos
        .copy(this.position)
        .addScaledVector(forwardDir, -3.25)
        .setY(1.0);
      this.impalaMeta.driverInteractPos
        .copy(this.position)
        .addScaledVector(rightDir, 1.35)
        .setY(1.0);
    }
  }

  _resolveVehicleCollisions(pos) {
    // Check front & rear bumper spheres against all non-impala AABB colliders
    const forwardDir = new THREE.Vector3(Math.sin(this.heading), 0, Math.cos(this.heading));
    const sampleOffsets = [-1.75, 0.0, 1.75];

    for (const offset of sampleOffsets) {
      const sampleX = pos.x + forwardDir.x * offset;
      const sampleZ = pos.z + forwardDir.z * offset;

      for (let i = 0; i < this.colliders.length; i++) {
        const c = this.colliders[i];
        if (c.tag === 'impala' || c.maxY < 0.25 || c.minY > 2.4) continue;

        const closestX = THREE.MathUtils.clamp(sampleX, c.minX, c.maxX);
        const closestZ = THREE.MathUtils.clamp(sampleZ, c.minZ, c.maxZ);
        const dx = sampleX - closestX;
        const dz = sampleZ - closestZ;
        const distSq = dx * dx + dz * dz;

        if (distSq < this.collisionRadius * this.collisionRadius) {
          const dist = Math.sqrt(distSq) || 0.0001;
          const overlap = this.collisionRadius - dist;
          pos.x += (dx / dist) * overlap;
          pos.z += (dz / dist) * overlap;
          this.forwardSpeed *= 0.62;
          this.lateralSpeed *= 0.5;
        }
      }
    }

    pos.x = THREE.MathUtils.clamp(pos.x, -168, 168);
    pos.z = THREE.MathUtils.clamp(pos.z, -168, 168);
  }
}

export class WorldBuilder {
  constructor(scene) {
    this.scene = scene;
    this.colliders = colliders;
    this.zoneLocations = zoneLocations;
    this.materials = {};
    this.animatedObjects = {
      neonMaterial: null,
      neonLight: null,
      dinerNeonMat: null,
      bunkerMapMat: null,
      impalaTrunkPivot: null,
      impalaTrunkLight: null,
      panicDoorPivot: null,
      flickerStreetLights: [],
      volumetricShafts: [],
      groundMist: null,
      ambientDust: null
    };
    this.impalaTrunkOpen = false;
    this.panicDoorOpen = false;
    this.vehicleController = null;
  }

  /**
   * Configures PCFSoftShadowMap, ACESFilmicToneMapping, dense exponential night fog,
   * volumetric moonlight shafts, and starfield.
   */
  setupEnvironment(renderer) {
    if (renderer) {
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
    }

    const fogColor = new THREE.Color(0x05070a);
    this.scene.background = fogColor;
    this.scene.fog = new THREE.FogExp2(0x05070a, 0.028);

    // Cold nocturnal hemisphere bounce
    const hemiLight = new THREE.HemisphereLight(0x1e2f47, 0x090c08, 0.48);
    hemiLight.position.set(0, 50, 0);
    this.scene.add(hemiLight);

    // Pale silver-blue full moonlight casting crisp soft shadows
    const moonLight = new THREE.DirectionalLight(0x88b0e8, 1.45);
    moonLight.position.set(-75, 115, 65);
    moonLight.castShadow = true;
    moonLight.shadow.mapSize.width = 2048;
    moonLight.shadow.mapSize.height = 2048;
    moonLight.shadow.camera.near = 15;
    moonLight.shadow.camera.far = 340;
    const d = 155;
    moonLight.shadow.camera.left = -d;
    moonLight.shadow.camera.right = d;
    moonLight.shadow.camera.top = d;
    moonLight.shadow.camera.bottom = -d;
    moonLight.shadow.bias = -0.0005;
    this.scene.add(moonLight);

    // Full Moon Disc (unaffected by fog)
    const moonDisc = new THREE.Mesh(
      new THREE.SphereGeometry(8.5, 24, 24),
      new THREE.MeshBasicMaterial({ color: 0xdceaff, fog: false })
    );
    moonDisc.position.set(-135, 170, 115);
    this.scene.add(moonDisc);

    // Starfield
    const starCount = 1400;
    const starGeo = new THREE.BufferGeometry();
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.45;
      const r = 275;
      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = r * Math.cos(phi) + 18;
      starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const stars = new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({ color: 0xc2d6f2, size: 0.85, fog: false })
    );
    this.scene.add(stars);

    // Volumetric Moonlight Shafts piercing fog at key landmarks
    this._buildVolumetricMoonShafts();
  }

  _buildVolumetricMoonShafts() {
    const shaftCanvas = document.createElement('canvas');
    shaftCanvas.width = 128;
    shaftCanvas.height = 256;
    const ctx = shaftCanvas.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0.0, 'rgba(145, 185, 240, 0.0)');
    grad.addColorStop(0.35, 'rgba(145, 185, 240, 0.14)');
    grad.addColorStop(1.0, 'rgba(145, 185, 240, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 256);

    const shaftTex = new THREE.CanvasTexture(shaftCanvas);
    shaftTex.colorSpace = THREE.SRGBColorSpace;

    const shaftLocations = [
      { x: -10, z: 96, rTop: 2.5, rBot: 9.5, h: 36 },   // Bunker & Impala clearing
      { x: -88, z: 12, rTop: 3.0, rBot: 11.0, h: 40 },  // St. Jude's Cemetery
      { x: 85, z: 20, rTop: 2.8, rBot: 10.0, h: 38 },   // Blackwater Creek Bridge
      { x: 122, z: 46, rTop: 3.2, rBot: 11.5, h: 42 }   // Blackwater Ridge Forest Clearing
    ];

    shaftLocations.forEach((loc, idx) => {
      const geo = new THREE.CylinderGeometry(loc.rTop, loc.rBot, loc.h, 20, 1, true);
      const mat = new THREE.MeshBasicMaterial({
        map: shaftTex,
        color: 0x8bb6f0,
        transparent: true,
        opacity: 0.22,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
      const shaft = new THREE.Mesh(geo, mat);
      shaft.position.set(loc.x, loc.h * 0.45, loc.z);
      shaft.rotation.z = -0.26;
      shaft.rotation.x = 0.18;
      this.scene.add(shaft);
      this.animatedObjects.volumetricShafts.push({ mesh: shaft, baseOpacity: 0.2, phase: idx * 1.4 });
    });
  }

  /**
   * Builds all world zones, procedural PBR materials, instanced props, and Drivable Impala.
   */
  build(renderer = null) {
    this.colliders.length = 0;
    this.zoneLocations.allClueSpawns.length = 0;
    this.zoneLocations.allHexBagSpawns.length = 0;
    this.zoneLocations.allGraves.length = 0;
    this.zoneLocations.monsterPatrolNodes.length = 0;
    this.zoneLocations.interactables.length = 0;
    this.zoneLocations.cemetery.graves.length = 0;
    this.zoneLocations.salvageYard.wreckedCars.length = 0;
    this.animatedObjects.flickerStreetLights.length = 0;
    this.animatedObjects.volumetricShafts.length = 0;

    this.setupEnvironment(renderer);
    this.createMaterials();

    this._buildTerrainAndRoads();
    this._buildMenOfLettersBunker();
    this._buildPierpontMotel();
    this._buildChevyImpala();
    this._buildMainStreet();
    this._buildBobbySalvageYard();
    this._buildStJudesChurchAndCemetery();
    this._buildBlackwaterForestAndBridge();
    this._buildDynamicGroundMist();
    this._populatePatrolNetwork();

    return {
      colliders: this.colliders,
      zoneLocations: this.zoneLocations,
      vehicleController: this.vehicleController
    };
  }

  /**
   * Generates procedural CanvasTextures (Diffuse + Bump + Roughness) to eliminate flat plastic look.
   */
  createMaterials() {
    // 1. Wet Cracked Asphalt
    this.materials.asphalt = this._makeProceduralPBR({
      size: 512,
      repeatX: 1,
      repeatY: 32,
      roughnessBase: 0.82,
      metalness: 0.06,
      draw(ctx, bCtx, rCtx, s) {
        ctx.fillStyle = '#181b21';
        ctx.fillRect(0, 0, s, s);
        bCtx.fillStyle = '#808080';
        bCtx.fillRect(0, 0, s, s);
        rCtx.fillStyle = '#d8d8d8';
        rCtx.fillRect(0, 0, s, s);

        // Coarse mineral aggregate
        for (let i = 0; i < 10000; i++) {
          const x = Math.random() * s;
          const y = Math.random() * s;
          const v = 18 + Math.floor(Math.random() * 28);
          ctx.fillStyle = `rgb(${v},${v + 2},${v + 6})`;
          ctx.fillRect(x, y, 2, 2);
          const bv = 95 + Math.floor(Math.random() * 65);
          bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
          bCtx.fillRect(x, y, 2, 2);
        }

        // Rainwater reflection puddles (glossy low-roughness regions)
        for (let i = 0; i < 18; i++) {
          const px = Math.random() * s;
          const py = Math.random() * s;
          const rad = 26 + Math.random() * 68;
          const rGrad = rCtx.createRadialGradient(px, py, 3, px, py, rad);
          rGrad.addColorStop(0, 'rgba(22, 22, 22, 0.92)');
          rGrad.addColorStop(1, 'rgba(216, 216, 216, 0)');
          rCtx.fillStyle = rGrad;
          rCtx.beginPath();
          rCtx.arc(px, py, rad, 0, Math.PI * 2);
          rCtx.fill();

          ctx.fillStyle = 'rgba(10, 14, 22, 0.25)';
          ctx.beginPath();
          ctx.arc(px, py, rad * 0.85, 0, Math.PI * 2);
          ctx.fill();
        }

        // Jagged tar-sealed cracks
        ctx.strokeStyle = '#090a0d';
        bCtx.strokeStyle = '#1f1f1f';
        for (let c = 0; c < 22; c++) {
          let cx = Math.random() * s;
          let cy = Math.random() * s;
          ctx.lineWidth = 1.6;
          bCtx.lineWidth = 2.8;
          ctx.beginPath();
          bCtx.beginPath();
          ctx.moveTo(cx, cy);
          bCtx.moveTo(cx, cy);
          for (let step = 0; step < 9; step++) {
            cx += (Math.random() - 0.5) * 42;
            cy += (Math.random() - 0.5) * 42;
            ctx.lineTo(cx, cy);
            bCtx.lineTo(cx, cy);
          }
          ctx.stroke();
          bCtx.stroke();
        }

        // Worn double-yellow highway centerline
        ctx.fillStyle = 'rgba(204, 156, 42, 0.72)';
        ctx.fillRect(s * 0.482, 0, 5, s);
        ctx.fillRect(s * 0.508, 0, 5, s);
      }
    });

    // 2. Muddy Forest Floor & Wet Nocturnal Grass
    this.materials.wetGrass = this._makeProceduralPBR({
      size: 512,
      repeatX: 52,
      repeatY: 52,
      roughnessBase: 0.76,
      metalness: 0.05,
      draw(ctx, bCtx, rCtx, s) {
        ctx.fillStyle = '#141911';
        ctx.fillRect(0, 0, s, s);
        bCtx.fillStyle = '#787878';
        bCtx.fillRect(0, 0, s, s);
        rCtx.fillStyle = '#c4c4c4';
        rCtx.fillRect(0, 0, s, s);

        // Mud & rich forest loam patches
        for (let i = 0; i < 180; i++) {
          const x = Math.random() * s;
          const y = Math.random() * s;
          const rad = 10 + Math.random() * 30;
          ctx.fillStyle = i % 2 === 0 ? 'rgba(34, 25, 17, 0.45)' : 'rgba(19, 34, 17, 0.42)';
          ctx.beginPath();
          ctx.arc(x, y, rad, 0, Math.PI * 2);
          ctx.fill();
        }

        // Fallen pine needles & grass blades
        for (let i = 0; i < 8500; i++) {
          const x = Math.random() * s;
          const y = Math.random() * s;
          const g = 22 + Math.floor(Math.random() * 30);
          ctx.strokeStyle = i % 5 === 0 ? '#3b2818' : `rgb(${Math.floor(g * 0.58)}, ${g}, ${Math.floor(g * 0.52)})`;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + (Math.random() - 0.5) * 5, y - 4 - Math.random() * 6);
          ctx.stroke();

          bCtx.fillStyle = '#a6a6a6';
          bCtx.fillRect(x, y, 1.5, 3);
        }

        // Wet mud puddles
        for (let i = 0; i < 14; i++) {
          const px = Math.random() * s;
          const py = Math.random() * s;
          const rad = 22 + Math.random() * 48;
          const grad = rCtx.createRadialGradient(px, py, 2, px, py, rad);
          grad.addColorStop(0, 'rgba(32, 32, 32, 0.88)');
          grad.addColorStop(1, 'rgba(196, 196, 196, 0)');
          rCtx.fillStyle = grad;
          rCtx.beginPath();
          rCtx.arc(px, py, rad, 0, Math.PI * 2);
          rCtx.fill();
        }
      }
    });

    // 3. Weathered Red Brick
    this.materials.brick = this._makeProceduralPBR({
      size: 512,
      repeatX: 4,
      repeatY: 3,
      roughnessBase: 0.88,
      metalness: 0.04,
      draw(ctx, bCtx, rCtx, s) {
        ctx.fillStyle = '#2f2c28';
        ctx.fillRect(0, 0, s, s);
        bCtx.fillStyle = '#222222';
        bCtx.fillRect(0, 0, s, s);
        rCtx.fillStyle = '#e8e8e8';
        rCtx.fillRect(0, 0, s, s);

        const rows = 16;
        const cols = 8;
        const rh = s / rows;
        const cw = s / cols;

        for (let r = 0; r < rows; r++) {
          const offset = (r % 2) * (cw * 0.5);
          for (let c = -1; c <= cols; c++) {
            const bx = c * cw + offset + 2;
            const by = r * rh + 2;
            const bw = cw - 4;
            const bh = rh - 4;
            const shade = 64 + Math.floor(Math.random() * 38);
            ctx.fillStyle = `rgb(${shade + 32}, ${Math.floor(shade * 0.52)}, ${Math.floor(shade * 0.42)})`;
            ctx.fillRect(bx, by, bw, bh);

            const bShade = 165 + Math.floor(Math.random() * 50);
            bCtx.fillStyle = `rgb(${bShade},${bShade},${bShade})`;
            bCtx.fillRect(bx, by, bw, bh);
          }
        }
      }
    });

    // 4. Peeling Motel & Clapboard Wood
    this.materials.peelingPaint = this._makeProceduralPBR({
      size: 512,
      repeatX: 3,
      repeatY: 2,
      roughnessBase: 0.84,
      metalness: 0.03,
      draw(ctx, bCtx, rCtx, s) {
        ctx.fillStyle = '#8a8375';
        ctx.fillRect(0, 0, s, s);
        bCtx.fillStyle = '#9a9a9a';
        bCtx.fillRect(0, 0, s, s);
        rCtx.fillStyle = '#bebebe';
        rCtx.fillRect(0, 0, s, s);

        const planks = 14;
        const ph = s / planks;
        for (let p = 0; p < planks; p++) {
          const y = p * ph;
          ctx.fillStyle = '#2a241e';
          ctx.fillRect(0, y, s, 3);
          bCtx.fillStyle = '#222222';
          bCtx.fillRect(0, y, s, 4);
        }

        // Flaked & peeling paint exposing raw timber
        for (let i = 0; i < 48; i++) {
          const px = Math.random() * s;
          const py = Math.random() * s;
          const pw = 14 + Math.random() * 48;
          const ph2 = 7 + Math.random() * 24;
          ctx.fillStyle = '#382819';
          ctx.fillRect(px, py, pw, ph2);
          bCtx.fillStyle = '#3c3c3c';
          bCtx.fillRect(px, py, pw, ph2);
          rCtx.fillStyle = '#f0f0f0';
          rCtx.fillRect(px, py, pw, ph2);
        }
      }
    });

    // 5. Mossy Tombstones & Gothic Church Ashlar Stone
    this.materials.mossyStone = this._makeProceduralPBR({
      size: 512,
      repeatX: 3,
      repeatY: 3,
      roughnessBase: 0.9,
      metalness: 0.03,
      draw(ctx, bCtx, rCtx, s) {
        ctx.fillStyle = '#484c50';
        ctx.fillRect(0, 0, s, s);
        bCtx.fillStyle = '#888888';
        bCtx.fillRect(0, 0, s, s);
        rCtx.fillStyle = '#e0e0e0';
        rCtx.fillRect(0, 0, s, s);

        const rows = 10;
        const cols = 5;
        const rh = s / rows;
        const cw = s / cols;
        for (let r = 0; r < rows; r++) {
          const off = (r % 2) * (cw * 0.5);
          for (let c = -1; c <= cols; c++) {
            const x = c * cw + off + 2;
            const y = r * rh + 2;
            const v = 64 + Math.floor(Math.random() * 26);
            ctx.fillStyle = `rgb(${v},${v + 2},${v + 4})`;
            ctx.fillRect(x, y, cw - 4, rh - 4);
            bCtx.fillStyle = '#b8b8b8';
            bCtx.fillRect(x, y, cw - 4, rh - 4);
          }
        }

        // Deep green/black lichen & moss patches
        for (let i = 0; i < 75; i++) {
          const mx = Math.random() * s;
          const my = Math.random() * s;
          const rad = 10 + Math.random() * 34;
          ctx.fillStyle = i % 2 === 0 ? 'rgba(32, 56, 26, 0.52)' : 'rgba(20, 26, 20, 0.46)';
          ctx.beginPath();
          ctx.arc(mx, my, rad, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    });

    // 6. Rusted Corrugated Metal (Salvage Yard & Panic Room)
    this.materials.rustyMetal = this._makeProceduralPBR({
      size: 512,
      repeatX: 2,
      repeatY: 2,
      roughnessBase: 0.72,
      metalness: 0.58,
      draw(ctx, bCtx, rCtx, s) {
        ctx.fillStyle = '#454a50';
        ctx.fillRect(0, 0, s, s);
        bCtx.fillStyle = '#808080';
        bCtx.fillRect(0, 0, s, s);
        rCtx.fillStyle = '#909090';
        rCtx.fillRect(0, 0, s, s);

        for (let x = 0; x < s; x += 16) {
          ctx.fillStyle = 'rgba(0,0,0,0.3)';
          ctx.fillRect(x, 0, 6, s);
          bCtx.fillStyle = '#363636';
          bCtx.fillRect(x, 0, 6, s);
          bCtx.fillStyle = '#d8d8d8';
          bCtx.fillRect(x + 7, 0, 6, s);
        }

        for (let i = 0; i < 95; i++) {
          const rx = Math.random() * s;
          const ry = Math.random() * s;
          const rw = 10 + Math.random() * 38;
          const rh = 18 + Math.random() * 64;
          ctx.fillStyle = i % 2 === 0 ? 'rgba(116, 48, 22, 0.55)' : 'rgba(84, 34, 16, 0.6)';
          ctx.fillRect(rx, ry, rw, rh);
          rCtx.fillStyle = '#f2f2f2';
          rCtx.fillRect(rx, ry, rw, rh);
        }
      }
    });

    // 7. Men of Letters Bunker Concrete & Art-Deco Steel
    this.materials.bunkerWall = this._makeProceduralPBR({
      size: 256,
      repeatX: 4,
      repeatY: 2,
      roughnessBase: 0.68,
      metalness: 0.25,
      draw(ctx, bCtx, rCtx, s) {
        ctx.fillStyle = '#2d3538';
        ctx.fillRect(0, 0, s, s);
        bCtx.fillStyle = '#808080';
        bCtx.fillRect(0, 0, s, s);
        rCtx.fillStyle = '#b4b4b4';
        rCtx.fillRect(0, 0, s, s);

        // Art-Deco vertical rib paneling
        ctx.strokeStyle = '#1b2124';
        ctx.lineWidth = 3;
        for (let x = 0; x < s; x += 32) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, s);
          ctx.stroke();
          bCtx.fillStyle = '#404040';
          bCtx.fillRect(x - 1, 0, 3, s);
        }
      }
    });

    // 8. Motel Wallpaper
    this.materials.motelWallpaper = this._makeProceduralPBR({
      size: 256,
      repeatX: 4,
      repeatY: 2,
      roughnessBase: 0.88,
      metalness: 0.0,
      draw(ctx, bCtx, rCtx, s) {
        ctx.fillStyle = '#6b5c48';
        ctx.fillRect(0, 0, s, s);
        bCtx.fillStyle = '#808080';
        bCtx.fillRect(0, 0, s, s);
        rCtx.fillStyle = '#dcdcdc';
        rCtx.fillRect(0, 0, s, s);

        ctx.strokeStyle = 'rgba(46, 36, 24, 0.45)';
        ctx.lineWidth = 2;
        for (let y = 16; y < s; y += 32) {
          for (let x = 16; x < s; x += 32) {
            ctx.strokeRect(x - 8, y - 8, 16, 16);
          }
        }
      }
    });

    this.materials.motelCarpet = new THREE.MeshStandardMaterial({ color: 0x3b1f1c, roughness: 0.94, metalness: 0.02 });
    this.materials.darkWood = new THREE.MeshStandardMaterial({ color: 0x2e2016, roughness: 0.85, metalness: 0.05 });
    this.materials.concrete = new THREE.MeshStandardMaterial({ color: 0x393c42, roughness: 0.9, metalness: 0.05 });
    this.materials.pineBark = new THREE.MeshStandardMaterial({ color: 0x2a1d15, roughness: 0.95, metalness: 0.02 });
    this.materials.pineNeedles = new THREE.MeshStandardMaterial({ color: 0x0f2114, roughness: 0.86, metalness: 0.03 });
  }

  _makeProceduralPBR({ size, repeatX, repeatY, roughnessBase, metalness, draw }) {
    const diffCanvas = document.createElement('canvas');
    const bumpCanvas = document.createElement('canvas');
    const roughCanvas = document.createElement('canvas');
    diffCanvas.width = bumpCanvas.width = roughCanvas.width = size;
    diffCanvas.height = bumpCanvas.height = roughCanvas.height = size;

    const ctx = diffCanvas.getContext('2d');
    const bCtx = bumpCanvas.getContext('2d');
    const rCtx = roughCanvas.getContext('2d');

    draw(ctx, bCtx, rCtx, size);

    const map = new THREE.CanvasTexture(diffCanvas);
    map.colorSpace = THREE.SRGBColorSpace;
    const bumpMap = new THREE.CanvasTexture(bumpCanvas);
    const roughnessMap = new THREE.CanvasTexture(roughCanvas);

    [map, bumpMap, roughnessMap].forEach((tex) => {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(repeatX, repeatY);
      tex.needsUpdate = true;
    });

    return new THREE.MeshStandardMaterial({
      map,
      bumpMap,
      bumpScale: 0.085,
      roughnessMap,
      roughness: roughnessBase,
      metalness
    });
  }

  _addCollider(minX, maxX, minY, maxY, minZ, maxZ, tag = 'solid') {
    this.colliders.push({ minX, maxX, minY, maxY, minZ, maxZ, tag });
  }

  _createBox(w, h, d, material, x, y, z, { castShadow = true, receiveShadow = true, collide = true, tag = 'wall' } = {}) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    mesh.position.set(x, y, z);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = receiveShadow;
    this.scene.add(mesh);

    if (collide) {
      this._addCollider(x - w / 2, x + w / 2, y - h / 2, y + h / 2, z - d / 2, z + d / 2, tag);
    }
    return mesh;
  }

  /**
   * Sodium-vapor streetlight with warm amber glow, optional shadow casting, and electrical flicker.
   */
  _addStreetLamp(x, z, { castShadow = false, flicker = false } = {}) {
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x1e2229, roughness: 0.5, metalness: 0.72 });
    this._createBox(0.22, 6.2, 0.22, poleMat, x, 3.1, z, { tag: 'lamp_pole' });
    const armDir = x < 0 ? 1 : -1;
    this._createBox(1.4, 0.14, 0.14, poleMat, x + armDir * 0.6, 6.1, z, { collide: false });

    const sodiumColor = 0xff9d3b;
    const bulbMat = new THREE.MeshBasicMaterial({ color: sodiumColor });
    const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.14, 0.26), bulbMat);
    bulb.position.set(x + armDir * 1.15, 6.0, z);
    this.scene.add(bulb);

    const light = new THREE.PointLight(sodiumColor, 18, 28, 1.55);
    light.position.set(x + armDir * 1.15, 5.75, z);
    if (castShadow) {
      light.castShadow = true;
      light.shadow.mapSize.width = 512;
      light.shadow.mapSize.height = 512;
      light.shadow.camera.near = 0.5;
      light.shadow.camera.far = 26;
    }
    this.scene.add(light);

    if (flicker) {
      this.animatedObjects.flickerStreetLights.push({
        light,
        bulbMat,
        baseIntensity: 18,
        seed: x * 0.37 + z * 0.19
      });
    }
    return light;
  }

  /**
   * Builds terrain, Main Highway, Crossroad, Bunker access apron, and Blackwater Creek.
   */
  _buildTerrainAndRoads() {
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(380, 380), this.materials.wetGrass);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.scene.add(ground);

    // North-South Main Highway (x = 0, z = -140..112)
    const mainRoad = new THREE.Mesh(new THREE.PlaneGeometry(11, 255), this.materials.asphalt);
    mainRoad.rotation.x = -Math.PI / 2;
    mainRoad.position.set(0, 0.02, -14);
    mainRoad.receiveShadow = true;
    this.scene.add(mainRoad);

    // East-West Crossroad (z = 20, from Church at x=-95 to Bridge at x=85)
    const crossRoadMat = this.materials.asphalt.clone();
    crossRoadMat.map = this.materials.asphalt.map.clone();
    crossRoadMat.map.repeat.set(1, 16);
    crossRoadMat.map.needsUpdate = true;

    const crossRoad = new THREE.Mesh(new THREE.PlaneGeometry(9, 185), crossRoadMat);
    crossRoad.rotation.x = -Math.PI / 2;
    crossRoad.rotation.z = Math.PI / 2;
    crossRoad.position.set(-4, 0.025, 20);
    crossRoad.receiveShadow = true;
    this.scene.add(crossRoad);

    // Men of Letters Bunker Gravel Turnaround & Impala Parking Apron (z = 96..113)
    const gravelMat = new THREE.MeshStandardMaterial({ color: 0x262523, roughness: 0.94 });
    const bunkerApron = new THREE.Mesh(new THREE.PlaneGeometry(24, 18), gravelMat);
    bunkerApron.rotation.x = -Math.PI / 2;
    bunkerApron.position.set(-3, 0.02, 104);
    bunkerApron.receiveShadow = true;
    this.scene.add(bunkerApron);

    // Salvage Yard Gravel Spur Road (z = -82)
    const salvageRoad = new THREE.Mesh(new THREE.PlaneGeometry(72, 7.5), gravelMat);
    salvageRoad.rotation.x = -Math.PI / 2;
    salvageRoad.position.set(-38, 0.02, -82);
    salvageRoad.receiveShadow = true;
    this.scene.add(salvageRoad);

    // Starlight / Pierpont Motel Parking Lot
    const motelLot = new THREE.Mesh(new THREE.PlaneGeometry(24, 42), gravelMat);
    motelLot.rotation.x = -Math.PI / 2;
    motelLot.position.set(-14, 0.02, 72);
    motelLot.receiveShadow = true;
    this.scene.add(motelLot);

    // Blackwater Creek (x = 85)
    const waterMat = new THREE.MeshStandardMaterial({
      color: 0x07131d,
      roughness: 0.12,
      metalness: 0.85
    });
    const creek = new THREE.Mesh(new THREE.PlaneGeometry(11, 340), waterMat);
    creek.rotation.x = -Math.PI / 2;
    creek.position.set(85, 0.04, 0);
    creek.receiveShadow = true;
    this.scene.add(creek);

    // Sodium-Vapor Streetlights (select lights cast real shadows + electrical flicker)
    this._addStreetLamp(-6.2, 98, { castShadow: true, flicker: false });
    this._addStreetLamp(-6.2, 62, { castShadow: true, flicker: true });
    this._addStreetLamp(6.2, 26, { castShadow: true, flicker: true });
    this._addStreetLamp(6.2, -16, { castShadow: false, flicker: false });
    this._addStreetLamp(-6.2, -76, { castShadow: false, flicker: true });
    this._addStreetLamp(-45, 25.2, { castShadow: false, flicker: true });
  }

  /**
   * Location 1: The Men of Letters Bunker (Lebanon, KS)
   * Hidden hillside entrance (z = 112) opening into a vaulted War Room (z = 127)
   * with the glowing Aquarian Star Map Table, library shelves, and lore archives.
   */
  _buildMenOfLettersBunker() {
    const bx = 0;
    const bz = 127;

    // Exterior Grassy Hillside Mound covering the Bunker (hollow interior!)
    const hillMat = this.materials.wetGrass;
    // Left & Right Hillside Berms flanking the hidden steel doorway (x = -1.8..1.8 open)
    this._createBox(12, 5.2, 24, hillMat, -7.8, 2.6, 123, { collide: false });
    this._createBox(12, 5.2, 24, hillMat, 7.8, 2.6, 123, { collide: false });
    // Overhanging hillside roof & rear embankment
    this._createBox(28, 2.4, 26, hillMat, bx, 5.6, 124, { collide: false });
    this._createBox(28, 6.8, 4.0, hillMat, bx, 3.4, 137, { collide: false });

    // Bunker Interior Terrazzo / Concrete Floor & Ceiling
    this._createBox(22, 0.25, 22, this.materials.concrete, bx, 0.125, bz, { collide: false });
    this._createBox(22, 0.35, 22, this.materials.bunkerWall, bx, 4.4, bz, { collide: false });

    // Bunker Perimeter Concrete/Steel Walls
    this._createBox(22, 4.3, 0.5, this.materials.bunkerWall, bx, 2.15, bz + 10.5, { tag: 'bunker_wall' });
    this._createBox(0.5, 4.3, 22, this.materials.bunkerWall, bx - 10.5, 2.15, bz, { tag: 'bunker_wall' });
    this._createBox(0.5, 4.3, 22, this.materials.bunkerWall, bx + 10.5, 2.15, bz, { tag: 'bunker_wall' });

    // North Entrance Wall (z = 116.2) with wide 3.2m Blast Door Opening (x = -1.6..1.6)
    this._createBox(8.9, 4.3, 0.6, this.materials.bunkerWall, -6.05, 2.15, 116.2, { tag: 'bunker_wall' });
    this._createBox(8.9, 4.3, 0.6, this.materials.bunkerWall, 6.05, 2.15, 116.2, { tag: 'bunker_wall' });
    this._createBox(3.4, 1.2, 0.6, this.materials.bunkerWall, 0, 3.7, 116.2, { collide: false });

    // Entrance Tunnel Side Walls (z = 111.5..116.2) & Open Heavy Steel Blast Doors
    this._createBox(0.45, 3.4, 4.8, this.materials.rustyMetal, -1.8, 1.7, 113.8, { tag: 'bunker_tunnel' });
    this._createBox(0.45, 3.4, 4.8, this.materials.rustyMetal, 1.8, 1.7, 113.8, { tag: 'bunker_tunnel' });

    const doorMat = new THREE.MeshStandardMaterial({ color: 0x25302d, metalness: 0.85, roughness: 0.35 });
    const leftDoor = new THREE.Mesh(new THREE.BoxGeometry(1.55, 3.0, 0.18), doorMat);
    leftDoor.position.set(-1.55, 1.5, 111.5);
    leftDoor.rotation.y = 1.25;
    this.scene.add(leftDoor);

    const rightDoor = new THREE.Mesh(new THREE.BoxGeometry(1.55, 3.0, 0.18), doorMat);
    rightDoor.position.set(1.55, 1.5, 111.5);
    rightDoor.rotation.y = -1.25;
    this.scene.add(rightDoor);

    // Iconic Men of Letters War Room Map Table (Center of Bunker: x = 0, z = 127)
    const tableBase = this._createBox(4.4, 0.88, 2.6, doorMat, bx, 0.56, bz, { tag: 'bunker_map_table' });
    tableBase.userData.landmark = 'Men of Letters Map Table';

    // Procedural Glowing Amber/Green Map Canvas on Table Top
    const mapCanvas = document.createElement('canvas');
    mapCanvas.width = 512;
    mapCanvas.height = 256;
    const mCtx = mapCanvas.getContext('2d');
    mCtx.fillStyle = '#071c18';
    mCtx.fillRect(0, 0, 512, 256);
    mCtx.strokeStyle = '#10b981';
    mCtx.lineWidth = 2;
    for (let gx = 0; gx < 512; gx += 32) {
      mCtx.beginPath();
      mCtx.moveTo(gx, 0);
      mCtx.lineTo(gx, 256);
      mCtx.stroke();
    }
    for (let gy = 0; gy < 256; gy += 32) {
      mCtx.beginPath();
      mCtx.moveTo(0, gy);
      mCtx.lineTo(512, gy);
      mCtx.stroke();
    }
    // Aquarian Star & Supernatural Hotspot Beacons
    mCtx.strokeStyle = '#f59e0b';
    mCtx.lineWidth = 4;
    mCtx.beginPath();
    mCtx.arc(256, 128, 72, 0, Math.PI * 2);
    mCtx.stroke();
    mCtx.fillStyle = '#ef4444';
    [
      [140, 80],
      [210, 175],
      [340, 95],
      [390, 160],
      [256, 128]
    ].forEach(([px, py]) => {
      mCtx.beginPath();
      mCtx.arc(px, py, 7, 0, Math.PI * 2);
      mCtx.fill();
    });

    const mapTex = new THREE.CanvasTexture(mapCanvas);
    mapTex.colorSpace = THREE.SRGBColorSpace;
    const mapMat = new THREE.MeshStandardMaterial({
      map: mapTex,
      emissiveMap: mapTex,
      emissive: new THREE.Color(0x34d399),
      emissiveIntensity: 1.35,
      roughness: 0.25
    });
    this.animatedObjects.bunkerMapMat = mapMat;

    const mapScreen = new THREE.Mesh(new THREE.PlaneGeometry(4.1, 2.3), mapMat);
    mapScreen.rotation.x = -Math.PI / 2;
    mapScreen.position.set(bx, 1.02, bz);
    this.scene.add(mapScreen);

    // Library Bookcases & Lore Archives lining West & East Bunker Wings
    [-7.5, 7.5].forEach((wx) => {
      [121, 127, 133].forEach((wz) => {
        this._createBox(1.1, 3.1, 3.6, this.materials.darkWood, wx, 1.65, wz, { tag: 'bunker_bookshelf' });
      });
    });

    // Warm Brass Green-Shaded Banker Lamps & Overhead War-Room Illumination
    const mapGlow = new THREE.PointLight(0x34d399, 10, 15, 1.5);
    mapGlow.position.set(bx, 2.1, bz);
    this.scene.add(mapGlow);

    const bunkerWarmLight = new THREE.PointLight(0xffb45c, 12, 22, 1.5);
    bunkerWarmLight.position.set(bx, 3.8, bz - 4);
    this.scene.add(bunkerWarmLight);

    // Register Bunker Lore Archive Clue Spawn
    this.zoneLocations.allClueSpawns.push({
      position: new THREE.Vector3(-6.2, 1.0, 127.0),
      zone: 'Men of Letters Bunker (Lore Archives)'
    });
  }

  /**
   * Location 2: The Pierpont Inn / Starlight Motel
   * Classic 1960s roadside motor-court with flickering neon sign, enterable rooms,
   * beds, tiled bathrooms, and haunted mirrors.
   */
  _buildPierpontMotel() {
    this._createBox(16, 0.25, 36, this.materials.concrete, -27, 0.125, 72, { collide: false });
    this._createBox(16.6, 0.45, 36.6, this.materials.darkWood, -27, 3.85, 72, { collide: false });

    // Wooden Porch Columns
    [88, 80, 72, 64, 56].forEach((pz) => {
      this._createBox(0.24, 3.6, 0.24, this.materials.darkWood, -20.2, 1.9, pz, { tag: 'motel_post' });
    });

    // Outer Motel Walls
    this._createBox(0.4, 3.6, 34, this.materials.peelingPaint, -34.5, 1.9, 72, { tag: 'motel_wall' });
    this._createBox(12, 3.6, 0.4, this.materials.peelingPaint, -28.5, 1.9, 89, { tag: 'motel_wall' });
    this._createBox(12, 3.6, 0.4, this.materials.peelingPaint, -28.5, 1.9, 55, { tag: 'motel_wall' });

    // Room Divider Walls
    this._createBox(12, 3.6, 0.3, this.materials.motelWallpaper, -28.5, 1.9, 77.6, { tag: 'motel_wall' });
    this._createBox(12, 3.6, 0.3, this.materials.motelWallpaper, -28.5, 1.9, 66.4, { tag: 'motel_wall' });

    const roomConfigs = [
      { name: 'Room 101', zCenter: 83.2 },
      { name: 'Room 102', zCenter: 72.0 },
      { name: 'Room 103', zCenter: 60.8 }
    ];

    const tileMat = new THREE.MeshStandardMaterial({ color: 0x7c8a8e, roughness: 0.35, metalness: 0.1 });

    roomConfigs.forEach((rc, idx) => {
      const zMin = rc.zCenter - 5.4;
      const zMax = rc.zCenter + 5.4;
      const doorZ = rc.zCenter;

      // Front wall with open doorway
      this._createBox(0.35, 3.6, 4.3, this.materials.peelingPaint, -22.5, 1.9, zMin + 2.15, { tag: 'motel_wall' });
      this._createBox(0.35, 3.6, 4.3, this.materials.peelingPaint, -22.5, 1.9, zMax - 2.15, { tag: 'motel_wall' });
      this._createBox(0.35, 1.1, 2.2, this.materials.peelingPaint, -22.5, 3.15, doorZ, { collide: false });

      // Carpet
      const carpet = new THREE.Mesh(new THREE.PlaneGeometry(11.4, 10.4), this.materials.motelCarpet);
      carpet.rotation.x = -Math.PI / 2;
      carpet.position.set(-28.5, 0.26, rc.zCenter);
      carpet.receiveShadow = true;
      this.scene.add(carpet);

      // Bed & Mattress
      this._createBox(2.4, 0.55, 1.9, this.materials.darkWood, -32.6, 0.52, rc.zCenter - 2.2, { tag: 'bed' });
      const mattress = new THREE.Mesh(
        new THREE.BoxGeometry(2.25, 0.28, 1.78),
        new THREE.MeshStandardMaterial({ color: 0x9c8e7b, roughness: 0.9 })
      );
      mattress.position.set(-32.6, 0.92, rc.zCenter - 2.2);
      this.scene.add(mattress);

      // Nightstand & Lamp
      this._createBox(0.75, 0.68, 0.75, this.materials.darkWood, -33.4, 0.58, rc.zCenter - 0.5, { tag: 'nightstand' });
      const roomLight = new THREE.PointLight(0xffa94d, idx === 1 ? 7.0 : 4.0, 11, 1.8);
      roomLight.position.set(-33.2, 1.55, rc.zCenter - 0.5);
      this.scene.add(roomLight);

      // Bathroom Alcove Partition & Vanity Sink + Haunted Mirror
      this._createBox(3.4, 3.4, 0.24, this.materials.motelWallpaper, -32.5, 1.8, rc.zCenter + 1.1, { tag: 'bath_wall' });
      const bathTile = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.6), tileMat);
      bathTile.rotation.x = -Math.PI / 2;
      bathTile.position.set(-32.4, 0.27, rc.zCenter + 3.1);
      this.scene.add(bathTile);

      // Bathroom Porcelain Sink
      this._createBox(0.65, 0.82, 0.9, tileMat, -33.8, 0.52, rc.zCenter + 2.6, { tag: 'sink' });

      // Haunted Wall Mirror above Sink
      this._createBox(0.14, 1.45, 1.05, this.materials.darkWood, -34.2, 1.75, rc.zCenter + 2.6, { collide: false });
      const mirrorGlass = new THREE.Mesh(
        new THREE.PlaneGeometry(0.88, 1.28),
        new THREE.MeshStandardMaterial({ color: 0xaec6cf, roughness: 0.05, metalness: 0.95 })
      );
      mirrorGlass.rotation.y = Math.PI / 2;
      mirrorGlass.position.set(-34.12, 1.75, rc.zCenter + 2.6);
      this.scene.add(mirrorGlass);

      this.zoneLocations.allClueSpawns.push({
        position: new THREE.Vector3(-32.8, 1.05, rc.zCenter - 0.5),
        zone: `Pierpont Inn (${rc.name})`
      });
      if (idx === 2) {
        this.zoneLocations.allHexBagSpawns.push({
          position: new THREE.Vector3(-32.2, 0.35, rc.zCenter - 2.2),
          zone: 'Pierpont Inn (Under Bed in Room 103)'
        });
      }
    });

    // Flickering Neon Sign ("STARLIGHT / PIERPONT INN - VACANCY")
    const signCanvas = document.createElement('canvas');
    signCanvas.width = 512;
    signCanvas.height = 256;
    const sCtx = signCanvas.getContext('2d');
    sCtx.fillStyle = '#0c0a12';
    sCtx.fillRect(0, 0, 512, 256);
    sCtx.strokeStyle = '#ff2a6d';
    sCtx.lineWidth = 10;
    sCtx.strokeRect(12, 12, 488, 232);
    sCtx.font = 'bold 50px Courier New';
    sCtx.textAlign = 'center';
    sCtx.fillStyle = '#05d9e8';
    sCtx.shadowColor = '#05d9e8';
    sCtx.shadowBlur = 18;
    sCtx.fillText('PIERPONT INN', 256, 102);
    sCtx.font = 'bold 46px Courier New';
    sCtx.fillStyle = '#ff2a6d';
    sCtx.shadowColor = '#ff2a6d';
    sCtx.fillText('VACANCY', 256, 185);

    const neonTex = new THREE.CanvasTexture(signCanvas);
    neonTex.colorSpace = THREE.SRGBColorSpace;
    const neonMat = new THREE.MeshStandardMaterial({
      map: neonTex,
      emissiveMap: neonTex,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 1.9,
      roughness: 0.3
    });
    this.animatedObjects.neonMaterial = neonMat;

    const steelMat = new THREE.MeshStandardMaterial({ color: 0x262a30, metalness: 0.72, roughness: 0.4 });
    this._createBox(0.25, 5.8, 0.25, steelMat, -12.8, 2.9, 89, { tag: 'sign_pole' });
    this._createBox(0.25, 5.8, 0.25, steelMat, -9.2, 2.9, 89, { tag: 'sign_pole' });

    const signMesh = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.1, 0.35), neonMat);
    signMesh.position.set(-11.0, 4.7, 89);
    this.scene.add(signMesh);

    const neonLight = new THREE.PointLight(0xff3b7f, 14, 24, 1.6);
    neonLight.position.set(-11.0, 4.5, 90.2);
    this.scene.add(neonLight);
    this.animatedObjects.neonLight = neonLight;
  }

  /**
   * Location 3: Drivable 1967 Chevy Impala ("Baby")
   * Detailed four-door black hardtop with chrome bumpers/grille, red interior bench seats,
   * steering wheel, spinning wheels, dual high-beam spotlights, brake taillights, and trunk cache.
   */
  _buildChevyImpala() {
    const carRoot = new THREE.Group();
    const pos = this.zoneLocations.impala.position;
    carRoot.position.copy(pos);
    carRoot.rotation.y = this.zoneLocations.impala.rotationY;
    this.scene.add(carRoot);

    // Suspension-sprung Chassis Group (rolls & pitches dynamically during driving)
    const chassisPivot = new THREE.Group();
    carRoot.add(chassisPivot);

    const glossBlack = new THREE.MeshStandardMaterial({
      color: 0x07080b,
      roughness: 0.14,
      metalness: 0.9
    });
    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.14,
      metalness: 0.96
    });
    const redLeatherMat = new THREE.MeshStandardMaterial({
      color: 0x6b141a,
      roughness: 0.62,
      metalness: 0.08
    });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x101822,
      roughness: 0.08,
      metalness: 0.85,
      transparent: true,
      opacity: 0.42
    });
    const rubberMat = new THREE.MeshStandardMaterial({ color: 0x121316, roughness: 0.92 });

    // Lower Chassis Tub & Long Sculpted Hood
    const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.66, 5.4), glossBlack);
    lowerBody.position.set(0, 0.60, 0);
    lowerBody.castShadow = true;
    lowerBody.receiveShadow = true;
    chassisPivot.add(lowerBody);

    // Red Interior Bench Seats (Front & Rear) + Dashboard
    const frontBench = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.34, 0.62), redLeatherMat);
    frontBench.position.set(0, 0.94, 0.32);
    chassisPivot.add(frontBench);

    const frontBackrest = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.46, 0.16), redLeatherMat);
    frontBackrest.position.set(0, 1.14, 0.05);
    frontBackrest.rotation.x = -0.14;
    chassisPivot.add(frontBackrest);

    const rearBench = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.34, 0.64), redLeatherMat);
    rearBench.position.set(0, 0.94, -0.62);
    chassisPivot.add(rearBench);

    const dashboard = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.24, 0.36), glossBlack);
    dashboard.position.set(0, 1.04, 0.86);
    chassisPivot.add(dashboard);

    // Glowing Green Speedometer Cluster & Rotating Steering Wheel
    const dashGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(0.45, 0.12),
      new THREE.MeshBasicMaterial({ color: 0x34d399 })
    );
    dashGlow.position.set(0.45, 1.08, 0.67);
    dashGlow.rotation.y = Math.PI;
    chassisPivot.add(dashGlow);

    const steeringWheelPivot = new THREE.Group();
    steeringWheelPivot.position.set(0.45, 1.12, 0.62);
    steeringWheelPivot.rotation.x = -0.42;
    chassisPivot.add(steeringWheelPivot);

    const steeringRim = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.02, 8, 20), redLeatherMat);
    steeringWheelPivot.add(steeringRim);
    const steeringSpoke = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.025, 0.02), chromeMat);
    steeringWheelPivot.add(steeringSpoke);

    // Four-Door Hardtop Roof & Thin Chrome Pillars (No B-Pillar!)
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.1, 2.15), glossBlack);
    roof.position.set(0, 1.50, -0.16);
    roof.castShadow = true;
    chassisPivot.add(roof);

    [
      [-0.86, 1.24, 0.86, 0.28],
      [0.86, 1.24, 0.86, 0.28],
      [-0.86, 1.24, -1.16, -0.32],
      [0.86, 1.24, -1.16, -0.32]
    ].forEach(([px, py, pz, tilt]) => {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.56, 0.1), chromeMat);
      pillar.position.set(px, py, pz);
      pillar.rotation.x = tilt;
      chassisPivot.add(pillar);
    });

    // Windshields
    const windshield = new THREE.Mesh(new THREE.PlaneGeometry(1.74, 0.58), glassMat);
    windshield.position.set(0, 1.23, 0.96);
    windshield.rotation.x = -0.36;
    chassisPivot.add(windshield);

    const rearGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.72, 0.56), glassMat);
    rearGlass.position.set(0, 1.23, -1.24);
    rearGlass.rotation.x = Math.PI + 0.38;
    chassisPivot.add(rearGlass);

    // Chrome Bumpers, Grille & Side Trim Molding
    const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(2.24, 0.22, 0.24), chromeMat);
    frontBumper.position.set(0, 0.50, 2.75);
    chassisPivot.add(frontBumper);

    const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(2.24, 0.22, 0.24), chromeMat);
    rearBumper.position.set(0, 0.50, -2.75);
    chassisPivot.add(rearBumper);

    const grille = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.34, 0.08), chromeMat);
    grille.position.set(0, 0.72, 2.71);
    chassisPivot.add(grille);

    [-1.08, 1.08].forEach((sx) => {
      const sideTrim = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.04, 5.1), chromeMat);
      sideTrim.position.set(sx, 0.76, 0);
      chassisPivot.add(sideTrim);
    });

    // Quad Round Headlights + Dual High-Beam SpotLights + Volumetric Cones
    const hlMat = new THREE.MeshBasicMaterial({ color: 0xfff4d4 });
    [-0.78, -0.54, 0.54, 0.78].forEach((hx) => {
      const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.08, 16), hlMat);
      hl.rotation.x = Math.PI / 2;
      hl.position.set(hx, 0.72, 2.74);
      chassisPivot.add(hl);
    });

    const headlights = [];
    const headlightBeams = [];
    const beamGeo = new THREE.ConeGeometry(1.6, 12.0, 16, 1, true);
    beamGeo.translate(0, -6.0, 0);
    beamGeo.rotateX(-Math.PI / 2);
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xfff3d1,
      transparent: true,
      opacity: 0.055,
      side: THREE.DoubleSide,
      depthWrite: false
    });

    [-0.66, 0.66].forEach((hx) => {
      const spot = new THREE.SpotLight(0xfff1cc, 48, 65, Math.PI / 5.2, 0.4, 1.25);
      spot.position.set(hx, 0.75, 2.8);
      const target = new THREE.Object3D();
      target.position.set(hx, 0.45, 16.0);
      chassisPivot.add(target);
      spot.target = target;
      chassisPivot.add(spot);
      headlights.push(spot);

      const cone = new THREE.Mesh(beamGeo, beamMat);
      cone.position.set(hx, 0.75, 2.82);
      chassisPivot.add(cone);
      headlightBeams.push(cone);
    });

    // Triple Red Taillight Lenses (Glow intensely when braking)
    const taillightMaterials = [];
    [-0.78, -0.62, -0.46, 0.46, 0.62, 0.78].forEach((tx) => {
      const tMat = new THREE.MeshStandardMaterial({
        color: 0x991b1b,
        emissive: new THREE.Color(0xef4444),
        emissiveIntensity: 0.65,
        roughness: 0.25
      });
      taillightMaterials.push(tMat);
      const lens = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 0.06), tMat);
      lens.position.set(tx, 0.72, -2.72);
      chassisPivot.add(lens);
    });

    // Kansas License Plate ("KAZ 2Y5")
    const plateCanvas = document.createElement('canvas');
    plateCanvas.width = 256;
    plateCanvas.height = 128;
    const pCtx = plateCanvas.getContext('2d');
    pCtx.fillStyle = '#d7e2ec';
    pCtx.fillRect(0, 0, 256, 128);
    pCtx.strokeStyle = '#1b365d';
    pCtx.lineWidth = 8;
    pCtx.strokeRect(6, 6, 244, 116);
    pCtx.fillStyle = '#1b365d';
    pCtx.font = 'bold 24px Courier New';
    pCtx.textAlign = 'center';
    pCtx.fillText('KANSAS', 128, 34);
    pCtx.font = 'bold 54px Courier New';
    pCtx.fillText('KAZ 2Y5', 128, 96);
    const plateTex = new THREE.CanvasTexture(plateCanvas);
    plateTex.colorSpace = THREE.SRGBColorSpace;
    const plateMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.42, 0.21),
      new THREE.MeshBasicMaterial({ map: plateTex })
    );
    plateMesh.position.set(0, 0.50, -2.88);
    plateMesh.rotation.y = Math.PI;
    chassisPivot.add(plateMesh);

    // Four Articulated Spinning Wheels (with front steering pivots)
    const wheelSpinMeshes = [];
    const frontWheelSteerPivots = [];
    const wheelGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.26, 20);
    const hubGeo = new THREE.CylinderGeometry(0.21, 0.21, 0.28, 16);

    [
      { x: -1.0, y: 0.38, z: 1.65, front: true },
      { x: 1.0, y: 0.38, z: 1.65, front: true },
      { x: -1.0, y: 0.38, z: -1.65, front: false },
      { x: 1.0, y: 0.38, z: -1.65, front: false }
    ].forEach((wc) => {
      const steerPivot = new THREE.Group();
      steerPivot.position.set(wc.x, wc.y, wc.z);
      carRoot.add(steerPivot);
      if (wc.front) frontWheelSteerPivots.push(steerPivot);

      const spinGroup = new THREE.Group();
      steerPivot.add(spinGroup);
      wheelSpinMeshes.push(spinGroup);

      const tire = new THREE.Mesh(wheelGeo, rubberMat);
      tire.rotation.z = Math.PI / 2;
      spinGroup.add(tire);

      const hub = new THREE.Mesh(hubGeo, chromeMat);
      hub.rotation.z = Math.PI / 2;
      spinGroup.add(hub);
    });

    // Trunk Interior Weapons Cache (Shotgun, Crowbar, Salt, Holy Oil, Flare Gun)
    const trunkBay = new THREE.Mesh(
      new THREE.BoxGeometry(1.76, 0.36, 1.25),
      new THREE.MeshStandardMaterial({ color: 0x2b1d12, roughness: 0.85 })
    );
    trunkBay.position.set(0, 0.78, -1.98);
    chassisPivot.add(trunkBay);

    const shotgun = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.12, 1.05),
      new THREE.MeshStandardMaterial({ color: 0x3b2618, metalness: 0.4, roughness: 0.5 })
    );
    shotgun.position.set(-0.45, 1.02, -1.98);
    shotgun.rotation.y = 0.12;
    chassisPivot.add(shotgun);

    const crowbar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.025, 0.85, 8),
      new THREE.MeshStandardMaterial({ color: 0x7a2020, metalness: 0.8, roughness: 0.3 })
    );
    crowbar.rotation.x = Math.PI / 2;
    crowbar.position.set(0.05, 1.0, -1.95);
    chassisPivot.add(crowbar);

    const saltCan = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 0.26, 12),
      new THREE.MeshStandardMaterial({ color: 0xd9d4c7, roughness: 0.5 })
    );
    saltCan.position.set(0.52, 1.08, -1.85);
    chassisPivot.add(saltCan);

    const trunkLight = new THREE.PointLight(0xffb866, 0, 4.5, 1.5);
    trunkLight.position.set(0, 1.35, -2.0);
    chassisPivot.add(trunkLight);
    this.animatedObjects.impalaTrunkLight = trunkLight;

    // Hinged Trunk Lid with Underside Devil's Trap
    const trunkPivot = new THREE.Group();
    trunkPivot.position.set(0, 0.96, -1.32);
    chassisPivot.add(trunkPivot);

    const trunkLid = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.08, 1.34), glossBlack);
    trunkLid.position.set(0, 0, -0.67);
    trunkLid.castShadow = true;
    trunkPivot.add(trunkLid);

    const trapCanvas = document.createElement('canvas');
    trapCanvas.width = 256;
    trapCanvas.height = 256;
    const tCtx = trapCanvas.getContext('2d');
    tCtx.fillStyle = '#141210';
    tCtx.fillRect(0, 0, 256, 256);
    tCtx.strokeStyle = '#b82525';
    tCtx.lineWidth = 5;
    tCtx.beginPath();
    tCtx.arc(128, 128, 102, 0, Math.PI * 2);
    tCtx.stroke();
    tCtx.beginPath();
    tCtx.arc(128, 128, 86, 0, Math.PI * 2);
    tCtx.stroke();
    tCtx.beginPath();
    for (let i = 0; i < 5; i++) {
      const a1 = (i * 4 * Math.PI) / 5 - Math.PI / 2;
      const a2 = ((i + 1) * 4 * Math.PI) / 5 - Math.PI / 2;
      tCtx.moveTo(128 + 86 * Math.cos(a1), 128 + 86 * Math.sin(a1));
      tCtx.lineTo(128 + 86 * Math.cos(a2), 128 + 86 * Math.sin(a2));
    }
    tCtx.stroke();

    const trapTex = new THREE.CanvasTexture(trapCanvas);
    trapTex.colorSpace = THREE.SRGBColorSpace;
    const trapDecal = new THREE.Mesh(
      new THREE.PlaneGeometry(1.18, 1.18),
      new THREE.MeshBasicMaterial({ map: trapTex })
    );
    trapDecal.rotation.x = Math.PI / 2;
    trapDecal.position.set(0, -0.045, -0.67);
    trunkPivot.add(trapDecal);

    this.animatedObjects.impalaTrunkPivot = trunkPivot;

    // Initialize VehicleController for driving physics
    this.vehicleController = new VehicleController(
      {
        root: carRoot,
        chassisPivot,
        wheelSpinMeshes,
        frontWheelSteerPivots,
        steeringWheelPivot,
        headlights,
        headlightBeams,
        taillightMaterials
      },
      this.colliders,
      this.zoneLocations.impala
    );
    this.zoneLocations.impala.controller = this.vehicleController;

    // Interactive Trunk Registration
    const toggleTrunk = () => {
      this.impalaTrunkOpen = !this.impalaTrunkOpen;
      this.zoneLocations.impala.isTrunkOpen = this.impalaTrunkOpen;
      return this.impalaTrunkOpen;
    };
    this.zoneLocations.impala.toggleTrunk = toggleTrunk;

    this.zoneLocations.interactables.push({
      id: 'impala_trunk',
      position: this.zoneLocations.impala.trunkInteractPos,
      radius: 2.5,
      getPrompt: () => (this.impalaTrunkOpen ? '[E] Close Impala Trunk / Restock Salt' : '[E] Open Impala Trunk'),
      interact: toggleTrunk
    });

    this.zoneLocations.interactables.push({
      id: 'impala_drive',
      position: this.zoneLocations.impala.driverInteractPos,
      radius: 2.5,
      getPrompt: () => (this.zoneLocations.impala.isDriven ? '[E] Exit 1967 Impala' : '[E] Drive 1967 Impala ("Baby")'),
      interact: () => {
        this.zoneLocations.impala.isDriven = !this.zoneLocations.impala.isDriven;
        return this.zoneLocations.impala.isDriven;
      }
    });
  }

  /**
   * Location 4: Main Street — Biggerson's Greasy-Spoon Diner & Lebanon Lore Library.
   */
  _buildMainStreet() {
    // --- A. BIGGERSON'S GREASY-SPOON DINER (x: 24, z: 34) ---
    const dx = 24;
    const dz = 34;
    this._createBox(14, 0.2, 16, this.materials.concrete, dx, 0.1, dz, { collide: false });
    this._createBox(14.6, 0.4, 16.6, this.materials.rustyMetal, dx, 3.8, dz, { collide: false });

    this._createBox(14, 3.6, 0.4, this.materials.brick, dx, 1.9, dz + 7.8, { tag: 'diner_wall' });
    this._createBox(14, 3.6, 0.4, this.materials.brick, dx, 1.9, dz - 7.8, { tag: 'diner_wall' });
    this._createBox(0.4, 3.6, 16, this.materials.brick, dx + 6.8, 1.9, dz, { tag: 'diner_wall' });

    // West Front Wall with open central doorway
    this._createBox(0.4, 3.6, 6.6, this.materials.brick, dx - 6.8, 1.9, dz + 4.5, { tag: 'diner_wall' });
    this._createBox(0.4, 3.6, 6.6, this.materials.brick, dx - 6.8, 1.9, dz - 4.5, { tag: 'diner_wall' });

    // Diner Counter, Red Vinyl Booths & Stools
    this._createBox(1.2, 1.05, 9.5, this.materials.darkWood, dx + 2.2, 0.62, dz, { tag: 'diner_counter' });
    const vinylMat = new THREE.MeshStandardMaterial({ color: 0x8f1d24, roughness: 0.42 });
    [dz - 4.5, dz + 4.5].forEach((bz) => {
      this._createBox(2.2, 0.95, 0.7, vinylMat, dx - 3.6, 0.58, bz - 1.1, { tag: 'booth' });
      this._createBox(2.2, 0.95, 0.7, vinylMat, dx - 3.6, 0.58, bz + 1.1, { tag: 'booth' });
      this._createBox(2.0, 0.78, 0.9, this.materials.concrete, dx - 3.6, 0.48, bz, { tag: 'booth_table' });
    });

    for (let sz = dz - 3.6; sz <= dz + 3.6; sz += 1.8) {
      const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.72, 12), vinylMat);
      stool.position.set(dx + 1.0, 0.46, sz);
      this.scene.add(stool);
    }

    // Flickering Fluorescent Ceiling Light + Neon Window Sign
    const dinerLight = new THREE.PointLight(0xdff5ff, 12, 18, 1.6);
    dinerLight.position.set(dx, 3.2, dz);
    this.scene.add(dinerLight);
    this.animatedObjects.flickerStreetLights.push({
      light: dinerLight,
      bulbMat: null,
      baseIntensity: 12,
      seed: 4.7
    });

    const dinerSign = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.9, 3.6),
      new THREE.MeshBasicMaterial({ color: 0xff5e3a })
    );
    dinerSign.position.set(dx - 7.05, 2.9, dz + 4.2);
    this.scene.add(dinerSign);

    this.zoneLocations.allClueSpawns.push(
      { position: new THREE.Vector3(dx + 2.2, 1.2, dz - 2.0), zone: "Biggerson's Diner (Counter)" },
      { position: new THREE.Vector3(dx - 3.6, 0.95, dz + 4.5), zone: "Biggerson's Diner (Vinyl Booth)" }
    );
    this.zoneLocations.allHexBagSpawns.push({
      position: new THREE.Vector3(dx + 3.4, 0.35, dz + 3.8),
      zone: "Biggerson's Diner (Behind Counter)"
    });

    // --- B. LEBANON LORE LIBRARY (x: 24, z: -18) ---
    const lx = 24;
    const lz = -18;
    this._createBox(16, 0.2, 18, this.materials.concrete, lx, 0.1, lz, { collide: false });
    this._createBox(16.6, 0.5, 18.6, this.materials.mossyStone, lx, 4.3, lz, { collide: false });

    this._createBox(16, 4.1, 0.45, this.materials.brick, lx, 2.15, lz + 8.8, { tag: 'library_wall' });
    this._createBox(16, 4.1, 0.45, this.materials.brick, lx, 2.15, lz - 8.8, { tag: 'library_wall' });
    this._createBox(0.45, 4.1, 18, this.materials.brick, lx + 7.8, 2.15, lz, { tag: 'library_wall' });

    this._createBox(0.45, 4.1, 7.6, this.materials.brick, lx - 7.8, 2.15, lz + 5.0, { tag: 'library_wall' });
    this._createBox(0.45, 4.1, 7.6, this.materials.brick, lx - 7.8, 2.15, lz - 5.0, { tag: 'library_wall' });

    [-4.5, 0, 4.5].forEach((bz) => {
      this._createBox(4.2, 2.7, 0.65, this.materials.darkWood, lx + 3.5, 1.45, lz + bz, { tag: 'bookshelf' });
    });
    this._createBox(1.6, 0.85, 3.2, this.materials.darkWood, lx - 2.2, 0.52, lz, { tag: 'research_table' });

    const libLight = new THREE.PointLight(0x78b88a, 9, 17, 1.7);
    libLight.position.set(lx - 2.2, 2.2, lz);
    this.scene.add(libLight);

    this.zoneLocations.allClueSpawns.push(
      { position: new THREE.Vector3(lx - 2.2, 1.0, lz + 0.5), zone: 'Lore Library (Occult Research Desk)' },
      { position: new THREE.Vector3(lx + 1.2, 1.1, lz - 4.5), zone: 'Lore Library (Restricted Archives)' }
    );
  }

  /**
   * Location 5: Bobby Singer's Salvage Yard (Sioux Falls, SD)
   * Rusted classic car wrecks (InstancedMesh), Bobby's weathered house, and Iron Panic Room.
   */
  _buildBobbySalvageYard() {
    const sx = -76;
    const sz = -82;

    // Corrugated Perimeter Wall + Instanced Fence Posts
    this._createBox(34, 2.8, 0.3, this.materials.rustyMetal, sx, 1.4, sz + 16, { tag: 'yard_fence' });
    this._createBox(34, 2.8, 0.3, this.materials.rustyMetal, sx, 1.4, sz - 16, { tag: 'yard_fence' });
    this._createBox(0.3, 2.8, 32, this.materials.rustyMetal, sx - 17, 1.4, sz, { tag: 'yard_fence' });
    this._createBox(0.3, 2.8, 12.5, this.materials.rustyMetal, sx + 17, 1.4, sz + 9.75, { tag: 'yard_fence' });
    this._createBox(0.3, 2.8, 12.5, this.materials.rustyMetal, sx + 17, 1.4, sz - 9.75, { tag: 'yard_fence' });

    // Instanced Wrecked Junkyard Cars (High detail, low draw calls)
    const wreckCoords = [
      { x: -65, z: -72, rot: 0.35, color: 0x4f2c22 },
      { x: -68, z: -91, rot: -0.5, color: 0x2c3c47 },
      { x: -74, z: -76, rot: -0.2, color: 0x454228 },
      { x: -64, z: -86, rot: 0.85, color: 0x382836 },
      { x: -71, z: -94, rot: 0.15, color: 0x2b362b },
      { x: -62, z: -70, rot: -0.9, color: 0x523828 }
    ];

    const hullInst = new THREE.InstancedMesh(
      new THREE.BoxGeometry(2.0, 0.85, 4.4),
      this.materials.rustyMetal,
      wreckCoords.length
    );
    const cabinInst = new THREE.InstancedMesh(
      new THREE.BoxGeometry(1.75, 0.55, 2.1),
      this.materials.rustyMetal,
      wreckCoords.length
    );
    hullInst.castShadow = true;
    hullInst.receiveShadow = true;
    this.scene.add(hullInst);
    this.scene.add(cabinInst);

    const dummy = new THREE.Object3D();
    const tmpColor = new THREE.Color();
    wreckCoords.forEach((wc, idx) => {
      dummy.rotation.set(0, wc.rot, 0);
      dummy.position.set(wc.x, 0.45, wc.z);
      dummy.updateMatrix();
      hullInst.setMatrixAt(idx, dummy.matrix);
      tmpColor.setHex(wc.color);
      hullInst.setColorAt(idx, tmpColor);

      dummy.position.set(wc.x, 1.1, wc.z);
      dummy.updateMatrix();
      cabinInst.setMatrixAt(idx, dummy.matrix);
      cabinInst.setColorAt(idx, tmpColor);

      this._addCollider(wc.x - 1.6, wc.x + 1.6, 0, 1.5, wc.z - 2.0, wc.z + 2.0, 'wrecked_car');
      this.zoneLocations.salvageYard.wreckedCars.push(new THREE.Vector3(wc.x, 0, wc.z));
    });

    // Bobby Singer's Weathered House (x: -85, z: -72)
    const hx = -85;
    const hz = -72;
    this._createBox(10, 0.25, 10, this.materials.concrete, hx, 0.125, hz, { collide: false });
    this._createBox(10.6, 0.45, 10.6, this.materials.darkWood, hx, 3.7, hz, { collide: false });
    this._createBox(10, 3.5, 0.35, this.materials.peelingPaint, hx, 1.85, hz + 4.8, { tag: 'bobby_house' });
    this._createBox(10, 3.5, 0.35, this.materials.peelingPaint, hx, 1.85, hz - 4.8, { tag: 'bobby_house' });
    this._createBox(0.35, 3.5, 10, this.materials.peelingPaint, hx - 4.8, 1.85, hz, { tag: 'bobby_house' });
    // Open East Porch Doorway
    this._createBox(0.35, 3.5, 3.7, this.materials.peelingPaint, hx + 4.8, 1.85, hz + 2.95, { tag: 'bobby_house' });
    this._createBox(0.35, 3.5, 3.7, this.materials.peelingPaint, hx + 4.8, 1.85, hz - 2.95, { tag: 'bobby_house' });

    // Bobby's Book-Stacked Desk & Warm Lamp
    this._createBox(1.4, 0.85, 2.6, this.materials.darkWood, hx - 2.4, 0.55, hz, { tag: 'bobby_desk' });
    const bobbyLamp = new THREE.PointLight(0xffb45c, 8.5, 13, 1.6);
    bobbyLamp.position.set(hx - 2.2, 1.8, hz);
    this.scene.add(bobbyLamp);

    this.zoneLocations.allHexBagSpawns.push({
      position: new THREE.Vector3(-68, 0.6, -91),
      zone: "Bobby's Salvage Yard (Wrecked Sedan)"
    });

    // Bobby's Iron-Lined Panic Room (x: -84, z: -90)
    const px = -84;
    const pz = -90;
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x3b4048, roughness: 0.42, metalness: 0.85 });

    this._createBox(8, 0.25, 8, ironMat, px, 0.125, pz, { collide: false });
    this._createBox(8.4, 0.35, 8.4, ironMat, px, 3.3, pz, { collide: false });
    this._createBox(8, 3.1, 0.35, ironMat, px, 1.65, pz + 3.85, { tag: 'panic_wall' });
    this._createBox(8, 3.1, 0.35, ironMat, px, 1.65, pz - 3.85, { tag: 'panic_wall' });
    this._createBox(0.35, 3.1, 8, ironMat, px - 3.85, 1.65, pz, { tag: 'panic_wall' });
    this._createBox(0.35, 3.1, 2.8, ironMat, px + 3.85, 1.65, pz + 2.5, { tag: 'panic_wall' });
    this._createBox(0.35, 3.1, 2.8, ironMat, px + 3.85, 1.65, pz - 2.5, { tag: 'panic_wall' });

    const doorPivot = new THREE.Group();
    doorPivot.position.set(px + 3.85, 0.25, pz - 1.05);
    this.scene.add(doorPivot);
    const doorMesh = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.85, 2.05), ironMat);
    doorMesh.position.set(0, 1.42, 1.02);
    doorPivot.add(doorMesh);
    this.animatedObjects.panicDoorPivot = doorPivot;

    this._createBox(1.4, 0.85, 2.4, this.materials.darkWood, px - 1.8, 0.55, pz, { tag: 'panic_table' });
    const panicLight = new THREE.PointLight(0xe89b48, 8.0, 12, 1.6);
    panicLight.position.set(px, 2.7, pz);
    this.scene.add(panicLight);

    this.zoneLocations.allClueSpawns.push(
      { position: new THREE.Vector3(px - 1.8, 1.05, pz), zone: "Bobby's Panic Room (Iron Table)" },
      { position: new THREE.Vector3(hx - 2.4, 1.05, hz), zone: "Bobby's House (Research Desk)" }
    );

    this.zoneLocations.interactables.push({
      id: 'panic_room_door',
      position: this.zoneLocations.salvageYard.panicDoorPos,
      radius: 2.3,
      getPrompt: () => (this.panicDoorOpen ? '[E] Swing Iron Panic Door Shut' : '[E] Open Iron Panic Door'),
      interact: () => {
        this.panicDoorOpen = !this.panicDoorOpen;
        return this.panicDoorOpen;
      }
    });
  }

  /**
   * Location 6: St. Jude's Abandoned Church & Cemetery
   * Gothic stone sanctuary with pews, stained glass windows, instanced wrought-iron fence,
   * mausoleums, 48 instanced mossy headstones, and 6 diggable grave mounds.
   */
  _buildStJudesChurchAndCemetery() {
    const cx = -96;
    const cz = 38;
    this._createBox(18, 0.3, 12, this.materials.mossyStone, cx, 0.15, cz, { collide: false });

    this._createBox(18, 5.4, 0.55, this.materials.mossyStone, cx, 2.8, cz + 5.75, { tag: 'church_wall' });
    this._createBox(18, 5.4, 0.55, this.materials.mossyStone, cx, 2.8, cz - 5.75, { tag: 'church_wall' });
    this._createBox(0.55, 5.4, 12, this.materials.mossyStone, cx - 8.75, 2.8, cz, { tag: 'church_wall' });

    // East Gothic Archway Entrance
    this._createBox(0.55, 5.4, 4.6, this.materials.mossyStone, cx + 8.75, 2.8, cz + 3.5, { tag: 'church_wall' });
    this._createBox(0.55, 5.4, 4.6, this.materials.mossyStone, cx + 8.75, 2.8, cz - 3.5, { tag: 'church_wall' });

    // Glowing Stained Glass Windows along North & South Sanctuary Walls
    const stainedMat = new THREE.MeshStandardMaterial({
      color: 0x3b82f6,
      emissive: new THREE.Color(0x6366f1),
      emissiveIntensity: 1.15,
      roughness: 0.2
    });
    [-4, 0, 4].forEach((wxOff) => {
      const winN = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.6), stainedMat);
      winN.position.set(cx + wxOff, 3.1, cz + 5.45);
      winN.rotation.y = Math.PI;
      this.scene.add(winN);

      const winS = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.6), stainedMat);
      winS.position.set(cx + wxOff, 3.1, cz - 5.45);
      this.scene.add(winS);
    });

    // Pitched Roof & Bell Tower Spire
    const roofLeft = new THREE.Mesh(new THREE.BoxGeometry(18.6, 0.4, 7.6), this.materials.darkWood);
    roofLeft.position.set(cx, 6.8, cz - 3.1);
    roofLeft.rotation.x = 0.52;
    this.scene.add(roofLeft);

    const roofRight = new THREE.Mesh(new THREE.BoxGeometry(18.6, 0.4, 7.6), this.materials.darkWood);
    roofRight.position.set(cx, 6.8, cz + 3.1);
    roofRight.rotation.x = -0.52;
    this.scene.add(roofRight);

    this._createBox(3.4, 5.5, 3.4, this.materials.mossyStone, cx + 6.8, 8.2, cz, { collide: false });
    const spire = new THREE.Mesh(new THREE.ConeGeometry(2.5, 4.8, 4), this.materials.darkWood);
    spire.position.set(cx + 6.8, 13.3, cz);
    spire.rotation.y = Math.PI / 4;
    this.scene.add(spire);

    // Pews & Stone Altar
    [-3.2, -0.4, 2.4].forEach((pxOff) => {
      this._createBox(0.75, 0.9, 3.4, this.materials.darkWood, cx + pxOff, 0.6, cz - 2.6, { tag: 'pew' });
      this._createBox(0.75, 0.9, 3.4, this.materials.darkWood, cx + pxOff, 0.6, cz + 2.6, { tag: 'pew' });
    });
    this._createBox(1.3, 1.15, 2.8, this.materials.mossyStone, cx - 6.8, 0.72, cz, { tag: 'altar' });

    const churchLight = new THREE.PointLight(0x88a8d8, 9.5, 20, 1.6);
    churchLight.position.set(cx - 5.5, 3.8, cz);
    this.scene.add(churchLight);

    this.zoneLocations.allClueSpawns.push(
      { position: new THREE.Vector3(cx - 6.8, 1.35, cz), zone: "St. Jude's Church (Stone Altar)" },
      { position: new THREE.Vector3(cx - 0.4, 1.1, cz + 2.6), zone: "St. Jude's Church (Nave Pews)" }
    );

    // Wrought-Iron Cemetery Perimeter Fence Posts (InstancedMesh)
    const ironFenceMat = new THREE.MeshStandardMaterial({ color: 0x181a1f, metalness: 0.85, roughness: 0.35 });
    const fencePosts = [];
    for (let fz = -24; fz <= 12; fz += 2.0) {
      if (Math.abs(fz - 6) > 2.5) fencePosts.push({ x: -72, z: fz });
      fencePosts.push({ x: -114, z: fz });
    }
    for (let fx = -114; fx <= -72; fx += 2.0) {
      fencePosts.push({ x: fx, z: -24 });
    }
    const postInst = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.05, 0.06, 2.1, 6),
      ironFenceMat,
      fencePosts.length
    );
    const dummy = new THREE.Object3D();
    fencePosts.forEach((fp, i) => {
      dummy.position.set(fp.x, 1.05, fp.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      postInst.setMatrixAt(i, dummy.matrix);
    });
    this.scene.add(postInst);

    // Stone Mausoleums
    this.zoneLocations.cemetery.mausoleums.forEach((mPos, idx) => {
      this._createBox(5.2, 3.4, 0.4, this.materials.mossyStone, mPos.x, 1.7, mPos.z + 2.4, { tag: 'mausoleum' });
      this._createBox(5.2, 3.4, 0.4, this.materials.mossyStone, mPos.x, 1.7, mPos.z - 2.4, { tag: 'mausoleum' });
      this._createBox(0.4, 3.4, 5.2, this.materials.mossyStone, mPos.x - 2.4, 1.7, mPos.z, { tag: 'mausoleum' });
      this._createBox(5.6, 0.45, 5.6, this.materials.mossyStone, mPos.x, 3.5, mPos.z, { collide: false });

      if (idx === 0) {
        this.zoneLocations.allHexBagSpawns.push({
          position: new THREE.Vector3(mPos.x - 1.2, 0.4, mPos.z),
          zone: 'Old Cemetery (North Mausoleum)'
        });
      }
    });

    // 48 Crooked Weathered Headstones via InstancedMesh (1 draw call for 60 FPS)
    const stoneCount = 48;
    const stoneInst = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.75, 1.25, 0.22),
      this.materials.mossyStone,
      stoneCount
    );
    stoneInst.castShadow = true;
    stoneInst.receiveShadow = true;
    this.scene.add(stoneInst);

    for (let i = 0; i < stoneCount; i++) {
      const col = i % 8;
      const row = Math.floor(i / 8);
      const hx = -75.5 - col * 4.6 + (Math.random() - 0.5) * 1.1;
      const hz = 1.5 - row * 3.8 + (Math.random() - 0.5) * 1.1;
      const sy = 0.8 + Math.random() * 0.5;

      dummy.position.set(hx, (1.25 * sy) / 2, hz);
      dummy.rotation.set(
        (Math.random() - 0.5) * 0.14,
        (Math.random() - 0.5) * 0.22,
        (Math.random() - 0.5) * 0.24
      );
      dummy.scale.set(0.9 + Math.random() * 0.25, sy, 1.0);
      dummy.updateMatrix();
      stoneInst.setMatrixAt(i, dummy.matrix);

      this._addCollider(hx - 0.42, hx + 0.42, 0, 1.25 * sy, hz - 0.22, hz + 0.22, 'headstone');
    }

    // 6 Diggable Grave Mounds
    const dirtMat = new THREE.MeshStandardMaterial({ color: 0x241911, roughness: 0.96 });
    const graveCoords = [
      { id: 'grave_1', label: 'Plot #14 (1884)', x: -80.5, z: -3.0 },
      { id: 'grave_2', label: 'Plot #29 (1912)', x: -91.0, z: -8.0 },
      { id: 'grave_3', label: 'Plot #41 (1955)', x: -101.5, z: -13.0 },
      { id: 'grave_4', label: 'Plot #53 (1978)', x: -85.8, z: -18.0 },
      { id: 'grave_5', label: 'Plot #67 (1999)', x: -96.2, z: -3.0 },
      { id: 'grave_6', label: 'Unmarked Mound', x: -104.0, z: -18.0 }
    ];

    graveCoords.forEach((g) => {
      const mound = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.26, 2.1), dirtMat);
      mound.position.set(g.x, 0.13, g.z + 1.35);
      mound.receiveShadow = true;
      this.scene.add(mound);

      const graveRecord = {
        id: g.id,
        label: g.label,
        position: new THREE.Vector3(g.x, 0.2, g.z + 1.35),
        dug: false,
        saltedAndBurned: false,
        mesh: mound
      };
      this.zoneLocations.cemetery.graves.push(graveRecord);
      this.zoneLocations.allGraves.push(graveRecord);
      this.zoneLocations.allClueSpawns.push({
        position: graveRecord.position.clone().add(new THREE.Vector3(0, 0.3, 0)),
        zone: `Old Cemetery (${g.label})`
      });

      this.zoneLocations.interactables.push({
        id: g.id,
        position: graveRecord.position,
        radius: 2.2,
        getPrompt: () => {
          if (!graveRecord.dug) return `[E] Dig Up ${g.label}`;
          if (!graveRecord.saltedAndBurned) return `[E] Salt & Burn Remains (${g.label})`;
          return `${g.label} — Remains Purified`;
        },
        interact: () => {
          if (!graveRecord.dug) {
            graveRecord.dug = true;
            mound.scale.y = 0.35;
            mound.material = new THREE.MeshStandardMaterial({ color: 0x120c08, roughness: 1.0 });
            return 'dug';
          }
          if (!graveRecord.saltedAndBurned) {
            graveRecord.saltedAndBurned = true;
            const fireLight = new THREE.PointLight(0xff6a1a, 10, 9, 1.5);
            fireLight.position.copy(graveRecord.position).add(new THREE.Vector3(0, 0.6, 0));
            this.scene.add(fireLight);
            return 'burned';
          }
          return 'done';
        }
      });
    });
  }

  /**
   * Location 7: Blackwater Ridge Forest, Old Wooden Creek Bridge & Abandoned Hunting Cabin.
   */
  _buildBlackwaterForestAndBridge() {
    // Old Wooden Creek Bridge (wide enough for the 1967 Impala to drive across!)
    const bx = 85;
    const bz = 20;
    this._createBox(15.0, 0.35, 7.6, this.materials.darkWood, bx, 0.36, bz, { collide: false });
    this._createBox(15.0, 1.05, 0.28, this.materials.darkWood, bx, 1.02, bz + 3.65, { tag: 'bridge_rail' });
    this._createBox(15.0, 1.05, 0.28, this.materials.darkWood, bx, 1.02, bz - 3.65, { tag: 'bridge_rail' });

    [-5.5, 0, 5.5].forEach((pxOff) => {
      this._createBox(0.35, 1.6, 0.35, this.materials.darkWood, bx + pxOff, 0.2, bz + 3.65, { collide: false });
      this._createBox(0.35, 1.6, 0.35, this.materials.darkWood, bx + pxOff, 0.2, bz - 3.65, { collide: false });
    });

    const bridgeLantern = new THREE.PointLight(0xff9e3d, 9, 16, 1.6);
    bridgeLantern.position.set(bx - 6.8, 2.2, bz + 3.65);
    this.scene.add(bridgeLantern);

    this.zoneLocations.allClueSpawns.push({
      position: new THREE.Vector3(bx, 0.75, bz + 2.4),
      zone: 'Blackwater Bridge (Railing)'
    });
    this.zoneLocations.allHexBagSpawns.push({
      position: new THREE.Vector3(bx - 6.2, 0.35, bz + 4.2),
      zone: 'Blackwater Bridge (North Abutment)'
    });

    // Abandoned Hunting Cabin (x: 134, z: -36)
    const kx = 134;
    const kz = -36;
    this._createBox(10, 0.25, 10, this.materials.darkWood, kx, 0.125, kz, { collide: false });
    this._createBox(10.6, 0.4, 10.6, this.materials.peelingPaint, kx, 3.5, kz, { collide: false });

    this._createBox(10, 3.3, 0.35, this.materials.peelingPaint, kx, 1.75, kz + 4.8, { tag: 'cabin_wall' });
    this._createBox(10, 3.3, 0.35, this.materials.peelingPaint, kx, 1.75, kz - 4.8, { tag: 'cabin_wall' });
    this._createBox(0.35, 3.3, 10, this.materials.peelingPaint, kx + 4.8, 1.75, kz, { tag: 'cabin_wall' });
    this._createBox(0.35, 3.3, 3.7, this.materials.peelingPaint, kx - 4.8, 1.75, kz + 2.95, { tag: 'cabin_wall' });
    this._createBox(0.35, 3.3, 3.7, this.materials.peelingPaint, kx - 4.8, 1.75, kz - 2.95, { tag: 'cabin_wall' });

    this._createBox(1.4, 5.2, 1.8, this.materials.mossyStone, kx + 4.2, 2.6, kz, { tag: 'chimney' });
    this._createBox(1.5, 0.85, 1.5, this.materials.darkWood, kx, 0.52, kz, { tag: 'cabin_table' });

    const cabinEmber = new THREE.PointLight(0xd9572b, 6.5, 13, 1.7);
    cabinEmber.position.set(kx + 3.2, 1.2, kz);
    this.scene.add(cabinEmber);

    this.zoneLocations.allClueSpawns.push(
      { position: new THREE.Vector3(kx, 1.02, kz), zone: 'Blackwater Cabin (Ritual Table)' },
      { position: new THREE.Vector3(kx + 3.1, 0.8, kz), zone: 'Blackwater Cabin (Hearth)' }
    );
    this.zoneLocations.allHexBagSpawns.push({
      position: new THREE.Vector3(kx + 3.8, 0.4, kz + 3.8),
      zone: 'Blackwater Cabin (Corner Rafters)'
    });

    // Dense Procedural Pine Forest via InstancedMesh (4 Draw Calls for 240+ Trees)
    const treePositions = [];
    for (let i = 0; i < 250; i++) {
      let tx, tz;
      if (i < 170) {
        tx = 96 + Math.random() * 74;
        tz = -155 + Math.random() * 310;
      } else {
        tx = -165 + Math.random() * 235;
        tz = -165 + Math.random() * 330;
      }

      const onMainRoad = Math.abs(tx) < 10.5 && tz < 115;
      const onCrossRoad = Math.abs(tz - 20) < 9.5 && tx > -105 && tx < 105;
      const inCreek = Math.abs(tx - 85) < 9.0;
      const nearBunker = Math.abs(tx) < 20 && tz > 94 && tz < 142;
      const nearMotel = tx > -40 && tx < -4 && tz > 50 && tz < 95;
      const nearDinerOrLib = tx > 12 && tx < 38 && tz > -32 && tz < 48;
      const nearSalvage = tx > -98 && tx < -54 && tz > -102 && tz < -62;
      const nearChurchOrCem = tx > -118 && tx < -70 && tz > -28 && tz < 48;
      const nearCabin = Math.hypot(tx - kx, tz - kz) < 10.0;

      if (
        onMainRoad ||
        onCrossRoad ||
        inCreek ||
        nearBunker ||
        nearMotel ||
        nearDinerOrLib ||
        nearSalvage ||
        nearChurchOrCem ||
        nearCabin
      ) {
        continue;
      }

      const scale = 0.85 + Math.random() * 0.65;
      treePositions.push({ x: tx, z: tz, scale });
    }

    const count = treePositions.length;
    const trunkGeo = new THREE.CylinderGeometry(0.24, 0.38, 4.2, 8);
    const tier1Geo = new THREE.ConeGeometry(2.3, 4.4, 8);
    const tier2Geo = new THREE.ConeGeometry(1.75, 3.8, 8);
    const tier3Geo = new THREE.ConeGeometry(1.15, 3.0, 8);

    const trunkInst = new THREE.InstancedMesh(trunkGeo, this.materials.pineBark, count);
    const tier1Inst = new THREE.InstancedMesh(tier1Geo, this.materials.pineNeedles, count);
    const tier2Inst = new THREE.InstancedMesh(tier2Geo, this.materials.pineNeedles, count);
    const tier3Inst = new THREE.InstancedMesh(tier3Geo, this.materials.pineNeedles, count);

    [trunkInst, tier1Inst, tier2Inst, tier3Inst].forEach((im) => {
      im.castShadow = true;
      im.receiveShadow = true;
      this.scene.add(im);
    });

    const dummy = new THREE.Object3D();
    treePositions.forEach((tp, i) => {
      const s = tp.scale;
      dummy.scale.set(s, s, s);
      dummy.rotation.y = (i * 1.37) % (Math.PI * 2);

      dummy.position.set(tp.x, 2.1 * s, tp.z);
      dummy.updateMatrix();
      trunkInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(tp.x, 4.6 * s, tp.z);
      dummy.updateMatrix();
      tier1Inst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(tp.x, 6.8 * s, tp.z);
      dummy.updateMatrix();
      tier2Inst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(tp.x, 8.7 * s, tp.z);
      dummy.updateMatrix();
      tier3Inst.setMatrixAt(i, dummy.matrix);

      const r = 0.42 * s;
      this._addCollider(tp.x - r, tp.x + r, 0, 5 * s, tp.z - r, tp.z + r, 'pine_tree');
    });
  }

  /**
   * Adds low-lying nocturnal ground mist banks and drifting atmospheric dust motes.
   */
  _buildDynamicGroundMist() {
    const mistCanvas = document.createElement('canvas');
    mistCanvas.width = 64;
    mistCanvas.height = 64;
    const ctx = mistCanvas.getContext('2d');
    const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 32);
    grad.addColorStop(0, 'rgba(165, 190, 220, 0.35)');
    grad.addColorStop(1, 'rgba(165, 190, 220, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);

    const mistTex = new THREE.CanvasTexture(mistCanvas);
    mistTex.colorSpace = THREE.SRGBColorSpace;

    const mistCount = 360;
    const mistGeo = new THREE.BufferGeometry();
    const mistPos = new Float32Array(mistCount * 3);
    for (let i = 0; i < mistCount; i++) {
      mistPos[i * 3] = (Math.random() - 0.5) * 280;
      mistPos[i * 3 + 1] = 0.25 + Math.random() * 1.15;
      mistPos[i * 3 + 2] = (Math.random() - 0.5) * 280;
    }
    mistGeo.setAttribute('position', new THREE.BufferAttribute(mistPos, 3));

    const mistMat = new THREE.PointsMaterial({
      map: mistTex,
      size: 6.5,
      transparent: true,
      opacity: 0.26,
      depthWrite: false
    });
    const mistPoints = new THREE.Points(mistGeo, mistMat);
    this.scene.add(mistPoints);
    this.animatedObjects.groundMist = mistPoints;

    // Upper Fireflies / Mist Motes
    const moteCount = 420;
    const moteGeo = new THREE.BufferGeometry();
    const motePos = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      motePos[i * 3] = (Math.random() - 0.5) * 260;
      motePos[i * 3 + 1] = 0.6 + Math.random() * 4.5;
      motePos[i * 3 + 2] = (Math.random() - 0.5) * 260;
    }
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
    const dustPoints = new THREE.Points(
      moteGeo,
      new THREE.PointsMaterial({ color: 0x9ab8d9, size: 0.14, transparent: true, opacity: 0.38 })
    );
    this.scene.add(dustPoints);
    this.animatedObjects.ambientDust = dustPoints;
  }

  _populatePatrolNetwork() {
    this.zoneLocations.monsterPatrolNodes.push(
      new THREE.Vector3(0, 0, 96),
      new THREE.Vector3(-15, 0, 82),
      new THREE.Vector3(-15, 0, 62),
      new THREE.Vector3(0, 0, 55),
      new THREE.Vector3(0, 0, 20),
      new THREE.Vector3(14, 0, 34),
      new THREE.Vector3(14, 0, -18),
      new THREE.Vector3(0, 0, -45),
      new THREE.Vector3(-42, 0, -82),
      new THREE.Vector3(-72, 0, -82),
      new THREE.Vector3(-45, 0, 20),
      new THREE.Vector3(-84, 0, 22),
      new THREE.Vector3(-90, 0, -8),
      new THREE.Vector3(45, 0, 20),
      new THREE.Vector3(85, 0, 20),
      new THREE.Vector3(114, 0, 4),
      new THREE.Vector3(126, 0, -34)
    );
  }

  /**
   * Per-frame animation loop for neon flicker, sodium-vapor lamps, volumetric shafts,
   * ground mist drift, Impala trunk hinge, and panic room door.
   */
  update(elapsed, delta = 0.016) {
    // 1. Pierpont Inn Neon Sign electrical buzz/flicker
    if (this.animatedObjects.neonMaterial && this.animatedObjects.neonLight) {
      const flickerWave = Math.sin(elapsed * 29.0) * Math.sin(elapsed * 7.3);
      const buzz = flickerWave > 0.78 ? 0.32 : 1.85 + Math.sin(elapsed * 4.0) * 0.2;
      this.animatedObjects.neonMaterial.emissiveIntensity = buzz;
      this.animatedObjects.neonLight.intensity = buzz * 7.0;
    }

    // 2. Flickering Sodium-Vapor Streetlights & Diner Fluorescents
    for (let i = 0; i < this.animatedObjects.flickerStreetLights.length; i++) {
      const entry = this.animatedObjects.flickerStreetLights[i];
      const wave = Math.sin(elapsed * 23.0 + entry.seed) * Math.cos(elapsed * 11.7 + entry.seed * 2.1);
      const mult = wave > 0.82 ? 0.18 : 0.94 + Math.sin(elapsed * 5.0 + entry.seed) * 0.06;
      entry.light.intensity = entry.baseIntensity * mult;
    }

    // 3. Men of Letters War-Room Map Pulse
    if (this.animatedObjects.bunkerMapMat) {
      this.animatedObjects.bunkerMapMat.emissiveIntensity = 1.2 + Math.sin(elapsed * 2.5) * 0.22;
    }

    // 4. Volumetric Moonlight Shaft Subtle Shimmer
    for (let i = 0; i < this.animatedObjects.volumetricShafts.length; i++) {
      const s = this.animatedObjects.volumetricShafts[i];
      s.mesh.material.opacity = s.baseOpacity + Math.sin(elapsed * 0.7 + s.phase) * 0.04;
    }

    // 5. Smooth 1967 Impala Trunk Open/Close Animation
    if (this.animatedObjects.impalaTrunkPivot) {
      const targetRot = this.impalaTrunkOpen ? 0.92 : 0.0;
      this.animatedObjects.impalaTrunkPivot.rotation.x = THREE.MathUtils.lerp(
        this.animatedObjects.impalaTrunkPivot.rotation.x,
        targetRot,
        Math.min(1, delta * 7.5)
      );
      if (this.animatedObjects.impalaTrunkLight) {
        const targetIntensity = this.impalaTrunkOpen ? 5.0 : 0.0;
        this.animatedObjects.impalaTrunkLight.intensity = THREE.MathUtils.lerp(
          this.animatedObjects.impalaTrunkLight.intensity,
          targetIntensity,
          Math.min(1, delta * 8.0)
        );
      }
    }

    // 6. Smooth Panic Room Iron Door Swing
    if (this.animatedObjects.panicDoorPivot) {
      const targetDoorY = this.panicDoorOpen ? -1.45 : 0.0;
      this.animatedObjects.panicDoorPivot.rotation.y = THREE.MathUtils.lerp(
        this.animatedObjects.panicDoorPivot.rotation.y,
        targetDoorY,
        Math.min(1, delta * 6.5)
      );
    }

    // 7. Dynamic Ground Mist & Dust Drift
    if (this.animatedObjects.groundMist) {
      this.animatedObjects.groundMist.position.x = Math.sin(elapsed * 0.14) * 3.5;
      this.animatedObjects.groundMist.position.z = Math.cos(elapsed * 0.11) * 3.5;
    }
    if (this.animatedObjects.ambientDust) {
      this.animatedObjects.ambientDust.rotation.y = elapsed * 0.012;
      this.animatedObjects.ambientDust.position.y = Math.sin(elapsed * 0.6) * 0.18;
    }
  }
}
