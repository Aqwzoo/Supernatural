import * as THREE from 'three';

/**
 * Shared AABB collider array for walls, vehicles, trees, graves, and solid props.
 * Format: { minX, maxX, minY, maxY, minZ, maxZ, tag }
 */
export const colliders = [];

/**
 * Structured world coordinates and spawn nodes for clues, hex bags, graves,
 * interactive props, and entity patrol routes.
 */
export const zoneLocations = {
  playerSpawns: [
    new THREE.Vector3(-8.5, 0, 72.0),
    new THREE.Vector3(-6.5, 0, 70.5),
    new THREE.Vector3(-8.5, 0, 68.5),
    new THREE.Vector3(-6.5, 0, 66.5)
  ],
  impala: {
    position: new THREE.Vector3(-12.5, 0, 70.0),
    trunkInteractPos: new THREE.Vector3(-12.5, 1.0, 66.8),
    isTrunkOpen: false,
    toggleTrunk: null
  },
  motel: {
    center: new THREE.Vector3(-28.0, 0, 72.0),
    neonSignPos: new THREE.Vector3(-11.0, 4.6, 89.0),
    rooms: [
      { id: 'Room 101', center: new THREE.Vector3(-29.0, 0, 82.0), doorPos: new THREE.Vector3(-22.5, 0, 82.0), mirrorPos: new THREE.Vector3(-33.8, 1.6, 84.5) },
      { id: 'Room 102', center: new THREE.Vector3(-29.0, 0, 72.0), doorPos: new THREE.Vector3(-22.5, 0, 72.0), mirrorPos: new THREE.Vector3(-33.8, 1.6, 74.5) },
      { id: 'Room 103', center: new THREE.Vector3(-29.0, 0, 62.0), doorPos: new THREE.Vector3(-22.5, 0, 62.0), mirrorPos: new THREE.Vector3(-33.8, 1.6, 64.5) }
    ],
    mirrors: [
      new THREE.Vector3(-33.8, 1.6, 84.5),
      new THREE.Vector3(-33.8, 1.6, 74.5),
      new THREE.Vector3(-33.8, 1.6, 64.5)
    ]
  },
  mainStreet: {
    dinerPos: new THREE.Vector3(24.0, 0, 34.0),
    libraryPos: new THREE.Vector3(24.0, 0, -18.0),
    crossroadCenter: new THREE.Vector3(0.0, 0, 20.0)
  },
  salvageYard: {
    center: new THREE.Vector3(-76.0, 0, -82.0),
    panicRoomPos: new THREE.Vector3(-84.0, 0, -90.0),
    panicDoorPos: new THREE.Vector3(-78.5, 0, -90.0),
    wreckedCars: []
  },
  cemetery: {
    churchPos: new THREE.Vector3(-96.0, 0, 38.0),
    altarPos: new THREE.Vector3(-103.5, 0.5, 38.0),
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
  allClueSpawns: [],
  allHexBagSpawns: [],
  allGraves: [],
  monsterPatrolNodes: [],
  interactables: []
};

export class WorldBuilder {
  constructor(scene) {
    this.scene = scene;
    this.colliders = colliders;
    this.zoneLocations = zoneLocations;
    this.materials = {};
    this.animatedObjects = {
      neonMaterial: null,
      neonLight: null,
      impalaTrunkPivot: null,
      impalaTrunkLight: null,
      impalaHeadlights: [],
      panicDoorPivot: null,
      ambientDust: null
    };
    this.impalaTrunkOpen = false;
    this.panicDoorOpen = false;
  }

  /**
   * Configures renderer shadows, tone mapping, exponential fog, moonlight, and starfield.
   */
  setupEnvironment(renderer) {
    if (renderer) {
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
    }

    const fogColor = new THREE.Color(0x070b12);
    this.scene.background = fogColor;
    this.scene.fog = new THREE.FogExp2(0x070b12, 0.0135);

    // Ambient hemisphere bounce (cold night sky vs damp earth)
    const hemiLight = new THREE.HemisphereLight(0x23344d, 0x0b0f0a, 0.52);
    hemiLight.position.set(0, 50, 0);
    this.scene.add(hemiLight);

    // Pale silver-blue full moonlight casting crisp soft shadows
    const moonLight = new THREE.DirectionalLight(0x8bb2e8, 1.35);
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

    // Full Moon Disc in the sky
    const moonDisc = new THREE.Mesh(
      new THREE.SphereGeometry(7.5, 24, 24),
      new THREE.MeshBasicMaterial({ color: 0xdbe9ff, fog: false })
    );
    moonDisc.position.set(-140, 175, 120);
    this.scene.add(moonDisc);

    // Procedural Starfield
    const starCount = 1200;
    const starGeo = new THREE.BufferGeometry();
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.46;
      const r = 270;
      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = r * Math.cos(phi) + 15;
      starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const stars = new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({ color: 0xc8daf5, size: 0.75, fog: false })
    );
    this.scene.add(stars);
  }

  /**
   * Builds all world zones, procedural textures, colliders, and spawn registries.
   */
  build(renderer = null) {
    // Reset arrays in case of rebuild
    this.colliders.length = 0;
    this.zoneLocations.allClueSpawns.length = 0;
    this.zoneLocations.allHexBagSpawns.length = 0;
    this.zoneLocations.allGraves.length = 0;
    this.zoneLocations.monsterPatrolNodes.length = 0;
    this.zoneLocations.interactables.length = 0;
    this.zoneLocations.cemetery.graves.length = 0;
    this.zoneLocations.salvageYard.wreckedCars.length = 0;

    this.setupEnvironment(renderer);
    this.createMaterials();

    this._buildTerrainAndRoads();
    this._buildPierpontMotel();
    this._buildChevyImpala();
    this._buildMainStreet();
    this._buildBobbySalvageYard();
    this._buildStJudesChurchAndCemetery();
    this._buildBlackwaterForestAndBridge();
    this._buildAmbientParticles();
    this._populatePatrolNetwork();

    return {
      colliders: this.colliders,
      zoneLocations: this.zoneLocations
    };
  }

  /**
   * Generates procedural CanvasTextures (Diffuse, Bump, Roughness) for nocturnal realism.
   */
  createMaterials() {
    // 1. Cracked Asphalt with tar veins and worn yellow road stripes
    this.materials.asphalt = this._makeProceduralPBR({
      size: 512,
      repeatX: 1,
      repeatY: 28,
      roughnessBase: 0.86,
      metalness: 0.05,
      draw(ctx, bCtx, rCtx, s) {
        ctx.fillStyle = '#1b1e24';
        ctx.fillRect(0, 0, s, s);
        bCtx.fillStyle = '#808080';
        bCtx.fillRect(0, 0, s, s);
        rCtx.fillStyle = '#dcdcdc';
        rCtx.fillRect(0, 0, s, s);

        // Aggregate asphalt grain
        for (let i = 0; i < 9000; i++) {
          const x = Math.random() * s;
          const y = Math.random() * s;
          const v = 20 + Math.floor(Math.random() * 26);
          ctx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
          ctx.fillRect(x, y, 2, 2);
          const bv = 100 + Math.floor(Math.random() * 55);
          bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
          bCtx.fillRect(x, y, 2, 2);
        }

        // Damp rainwater sheen patches (darker + lower roughness)
        for (let i = 0; i < 14; i++) {
          const px = Math.random() * s;
          const py = Math.random() * s;
          const rad = 28 + Math.random() * 65;
          const grad = rCtx.createRadialGradient(px, py, 4, px, py, rad);
          grad.addColorStop(0, 'rgba(35,35,35,0.85)');
          grad.addColorStop(1, 'rgba(220,220,220,0)');
          rCtx.fillStyle = grad;
          rCtx.beginPath();
          rCtx.arc(px, py, rad, 0, Math.PI * 2);
          rCtx.fill();
        }

        // Jagged tar cracks
        ctx.strokeStyle = '#0c0d10';
        bCtx.strokeStyle = '#242424';
        for (let c = 0; c < 18; c++) {
          let cx = Math.random() * s;
          let cy = Math.random() * s;
          ctx.lineWidth = 1.5;
          bCtx.lineWidth = 2.5;
          ctx.beginPath();
          bCtx.beginPath();
          ctx.moveTo(cx, cy);
          bCtx.moveTo(cx, cy);
          for (let step = 0; step < 8; step++) {
            cx += (Math.random() - 0.5) * 44;
            cy += (Math.random() - 0.5) * 44;
            ctx.lineTo(cx, cy);
            bCtx.lineTo(cx, cy);
          }
          ctx.stroke();
          bCtx.stroke();
        }

        // Faded double yellow center lines
        ctx.fillStyle = 'rgba(196, 152, 44, 0.68)';
        ctx.fillRect(s * 0.482, 0, 5, s);
        ctx.fillRect(s * 0.508, 0, 5, s);
      }
    });

    // 2. Wet Grass & Nocturnal Forest Floor
    this.materials.wetGrass = this._makeProceduralPBR({
      size: 512,
      repeatX: 48,
      repeatY: 48,
      roughnessBase: 0.78,
      metalness: 0.04,
      draw(ctx, bCtx, rCtx, s) {
        ctx.fillStyle = '#131d12';
        ctx.fillRect(0, 0, s, s);
        bCtx.fillStyle = '#7a7a7a';
        bCtx.fillRect(0, 0, s, s);
        rCtx.fillStyle = '#c8c8c8';
        rCtx.fillRect(0, 0, s, s);

        // Soil & moss blotches
        for (let i = 0; i < 160; i++) {
          const x = Math.random() * s;
          const y = Math.random() * s;
          const rad = 10 + Math.random() * 28;
          ctx.fillStyle = i % 3 === 0 ? 'rgba(26, 22, 16, 0.35)' : 'rgba(22, 38, 20, 0.35)';
          ctx.beginPath();
          ctx.arc(x, y, rad, 0, Math.PI * 2);
          ctx.fill();
        }

        // Grass blades
        for (let i = 0; i < 7500; i++) {
          const x = Math.random() * s;
          const y = Math.random() * s;
          const g = 24 + Math.floor(Math.random() * 28);
          ctx.strokeStyle = `rgb(${Math.floor(g * 0.6)}, ${g}, ${Math.floor(g * 0.55)})`;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + (Math.random() - 0.5) * 4, y - 4 - Math.random() * 6);
          ctx.stroke();

          bCtx.fillStyle = '#a8a8a8';
          bCtx.fillRect(x, y, 1.5, 3);
        }

        // Wet dew sheen puddles
        for (let i = 0; i < 12; i++) {
          const px = Math.random() * s;
          const py = Math.random() * s;
          const rad = 24 + Math.random() * 52;
          const grad = rCtx.createRadialGradient(px, py, 2, px, py, rad);
          grad.addColorStop(0, 'rgba(40,40,40,0.8)');
          grad.addColorStop(1, 'rgba(200,200,200,0)');
          rCtx.fillStyle = grad;
          rCtx.beginPath();
          rCtx.arc(px, py, rad, 0, Math.PI * 2);
          rCtx.fill();
        }
      }
    });

    // 3. Weathered Brick
    this.materials.brick = this._makeProceduralPBR({
      size: 512,
      repeatX: 4,
      repeatY: 3,
      roughnessBase: 0.88,
      metalness: 0.04,
      draw(ctx, bCtx, rCtx, s) {
        ctx.fillStyle = '#383430';
        ctx.fillRect(0, 0, s, s);
        bCtx.fillStyle = '#282828';
        bCtx.fillRect(0, 0, s, s);
        rCtx.fillStyle = '#e5e5e5';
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
            const shade = 68 + Math.floor(Math.random() * 34);
            ctx.fillStyle = `rgb(${shade + 22}, ${Math.floor(shade * 0.58)}, ${Math.floor(shade * 0.48)})`;
            ctx.fillRect(bx, by, bw, bh);

            const bShade = 165 + Math.floor(Math.random() * 45);
            bCtx.fillStyle = `rgb(${bShade},${bShade},${bShade})`;
            bCtx.fillRect(bx, by, bw, bh);
          }
        }
      }
    });

    // 4. Peeling Paint Wood Siding (Motel & Cabin)
    this.materials.peelingPaint = this._makeProceduralPBR({
      size: 512,
      repeatX: 3,
      repeatY: 2,
      roughnessBase: 0.82,
      metalness: 0.03,
      draw(ctx, bCtx, rCtx, s) {
        // Painted off-white / faded cream base
        ctx.fillStyle = '#8b8578';
        ctx.fillRect(0, 0, s, s);
        bCtx.fillStyle = '#9a9a9a';
        bCtx.fillRect(0, 0, s, s);
        rCtx.fillStyle = '#bcbcbc';
        rCtx.fillRect(0, 0, s, s);

        // Horizontal siding plank seams
        const planks = 14;
        const ph = s / planks;
        for (let p = 0; p < planks; p++) {
          const y = p * ph;
          ctx.fillStyle = '#2e2923';
          ctx.fillRect(0, y, s, 3);
          bCtx.fillStyle = '#252525';
          bCtx.fillRect(0, y, s, 4);
        }

        // Peeling paint patches exposing dark weathered timber underneath
        for (let i = 0; i < 42; i++) {
          const px = Math.random() * s;
          const py = Math.random() * s;
          const pw = 16 + Math.random() * 48;
          const ph2 = 8 + Math.random() * 24;
          ctx.fillStyle = '#3a2b1d';
          ctx.fillRect(px, py, pw, ph2);
          bCtx.fillStyle = '#404040';
          bCtx.fillRect(px, py, pw, ph2);
          rCtx.fillStyle = '#efefef';
          rCtx.fillRect(px, py, pw, ph2);
        }
      }
    });

    // 5. Mossy Gothic Stone (Church, Mausoleums, Headstones)
    this.materials.mossyStone = this._makeProceduralPBR({
      size: 512,
      repeatX: 3,
      repeatY: 3,
      roughnessBase: 0.9,
      metalness: 0.03,
      draw(ctx, bCtx, rCtx, s) {
        ctx.fillStyle = '#4a4e52';
        ctx.fillRect(0, 0, s, s);
        bCtx.fillStyle = '#888888';
        bCtx.fillRect(0, 0, s, s);
        rCtx.fillStyle = '#e0e0e0';
        rCtx.fillRect(0, 0, s, s);

        // Ashlar stone blocks
        const rows = 10;
        const cols = 5;
        const rh = s / rows;
        const cw = s / cols;
        for (let r = 0; r < rows; r++) {
          const off = (r % 2) * (cw * 0.5);
          for (let c = -1; c <= cols; c++) {
            const x = c * cw + off + 2;
            const y = r * rh + 2;
            const v = 68 + Math.floor(Math.random() * 24);
            ctx.fillStyle = `rgb(${v},${v + 2},${v + 4})`;
            ctx.fillRect(x, y, cw - 4, rh - 4);
            bCtx.fillStyle = '#b4b4b4';
            bCtx.fillRect(x, y, cw - 4, rh - 4);
          }
        }

        // Organic green/black moss growth
        for (let i = 0; i < 65; i++) {
          const mx = Math.random() * s;
          const my = Math.random() * s;
          const rad = 12 + Math.random() * 34;
          ctx.fillStyle = i % 2 === 0 ? 'rgba(34, 54, 28, 0.45)' : 'rgba(22, 26, 22, 0.42)';
          ctx.beginPath();
          ctx.arc(mx, my, rad, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    });

    // 6. Rusty Corrugated Metal (Bobby's Salvage Yard & Panic Room)
    this.materials.rustyMetal = this._makeProceduralPBR({
      size: 512,
      repeatX: 2,
      repeatY: 2,
      roughnessBase: 0.72,
      metalness: 0.55,
      draw(ctx, bCtx, rCtx, s) {
        ctx.fillStyle = '#474c52';
        ctx.fillRect(0, 0, s, s);
        bCtx.fillStyle = '#808080';
        bCtx.fillRect(0, 0, s, s);
        rCtx.fillStyle = '#909090';
        rCtx.fillRect(0, 0, s, s);

        // Corrugated vertical ribs
        for (let x = 0; x < s; x += 16) {
          ctx.fillStyle = 'rgba(0,0,0,0.28)';
          ctx.fillRect(x, 0, 6, s);
          bCtx.fillStyle = '#383838';
          bCtx.fillRect(x, 0, 6, s);
          bCtx.fillStyle = '#d4d4d4';
          bCtx.fillRect(x + 7, 0, 6, s);
        }

        // Heavy rust oxidation streaks
        for (let i = 0; i < 90; i++) {
          const rx = Math.random() * s;
          const ry = Math.random() * s;
          const rw = 10 + Math.random() * 38;
          const rh = 18 + Math.random() * 64;
          ctx.fillStyle = i % 2 === 0 ? 'rgba(112, 48, 22, 0.52)' : 'rgba(82, 34, 16, 0.58)';
          ctx.fillRect(rx, ry, rw, rh);
          rCtx.fillStyle = '#efefef';
          rCtx.fillRect(rx, ry, rw, rh);
        }
      }
    });

    // 7. Retro 1970s Motel Interior Wallpaper & Carpet
    this.materials.motelWallpaper = this._makeProceduralPBR({
      size: 256,
      repeatX: 4,
      repeatY: 2,
      roughnessBase: 0.88,
      metalness: 0.0,
      draw(ctx, bCtx, rCtx, s) {
        ctx.fillStyle = '#6c5d49';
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

    this.materials.motelCarpet = new THREE.MeshStandardMaterial({
      color: 0x3b1f1c,
      roughness: 0.94,
      metalness: 0.02
    });

    this.materials.darkWood = new THREE.MeshStandardMaterial({
      color: 0x2e2016,
      roughness: 0.85,
      metalness: 0.05
    });

    this.materials.concrete = new THREE.MeshStandardMaterial({
      color: 0x3b3e44,
      roughness: 0.9,
      metalness: 0.05
    });

    this.materials.pineBark = new THREE.MeshStandardMaterial({
      color: 0x2a1d15,
      roughness: 0.95,
      metalness: 0.02
    });

    this.materials.pineNeedles = new THREE.MeshStandardMaterial({
      color: 0x0f2114,
      roughness: 0.86,
      metalness: 0.03
    });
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
      bumpScale: 0.08,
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

  _addStreetLamp(x, z, color = 0xffb85c, intensity = 14) {
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x1e2229, roughness: 0.5, metalness: 0.7 });
    this._createBox(0.22, 6.2, 0.22, poleMat, x, 3.1, z, { tag: 'lamp_pole' });
    this._createBox(1.4, 0.14, 0.14, poleMat, x + 0.6, 6.1, z, { collide: false });

    const bulb = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.14, 0.24),
      new THREE.MeshBasicMaterial({ color })
    );
    bulb.position.set(x + 1.15, 6.0, z);
    this.scene.add(bulb);

    const light = new THREE.PointLight(color, intensity, 26, 1.6);
    light.position.set(x + 1.15, 5.75, z);
    this.scene.add(light);
    return light;
  }

  /**
   * Builds the nocturnal ground plane, main highway, crossroad, and Blackwater Creek.
   */
  _buildTerrainAndRoads() {
    // Main Town & Forest Terrain
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(380, 380), this.materials.wetGrass);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.scene.add(ground);

    // North-South Main Highway (x = 0)
    const mainRoad = new THREE.Mesh(new THREE.PlaneGeometry(11, 320), this.materials.asphalt);
    mainRoad.rotation.x = -Math.PI / 2;
    mainRoad.position.set(0, 0.02, 0);
    mainRoad.receiveShadow = true;
    this.scene.add(mainRoad);

    // East-West Crossroad (z = 20, from Church at x=-95 to Forest Bridge at x=85)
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

    // Salvage Yard Gravel Spur Road (z = -82, x = -5 to -72)
    const gravelMat = new THREE.MeshStandardMaterial({ color: 0x2a2927, roughness: 0.95 });
    const salvageRoad = new THREE.Mesh(new THREE.PlaneGeometry(72, 7.5), gravelMat);
    salvageRoad.rotation.x = -Math.PI / 2;
    salvageRoad.position.set(-38, 0.02, -82);
    salvageRoad.receiveShadow = true;
    this.scene.add(salvageRoad);

    // Pierpont Inn Parking Lot Asphalt
    const motelLot = new THREE.Mesh(new THREE.PlaneGeometry(24, 42), gravelMat);
    motelLot.rotation.x = -Math.PI / 2;
    motelLot.position.set(-14, 0.02, 72);
    motelLot.receiveShadow = true;
    this.scene.add(motelLot);

    // Blackwater Creek (North-South dark water channel at x = 85)
    const waterMat = new THREE.MeshStandardMaterial({
      color: 0x091621,
      roughness: 0.14,
      metalness: 0.82
    });
    const creek = new THREE.Mesh(new THREE.PlaneGeometry(11, 340), waterMat);
    creek.rotation.x = -Math.PI / 2;
    creek.position.set(85, 0.04, 0);
    creek.receiveShadow = true;
    this.scene.add(creek);

    // Street Lamps along Highway & Crossroad
    this._addStreetLamp(-6.2, 88);
    this._addStreetLamp(-6.2, 46);
    this._addStreetLamp(6.2, 26);
    this._addStreetLamp(6.2, -16);
    this._addStreetLamp(-6.2, -76);
    this._addStreetLamp(-45, 25.2);
  }

  /**
   * Zone 1: The Pierpont Inn (Enterable 3-room roadside motel + flickering neon sign).
   */
  _buildPierpontMotel() {
    // Foundation & Covered Walkway
    this._createBox(16, 0.25, 36, this.materials.concrete, -27, 0.125, 72, { collide: false });
    // Roof & Overhang
    this._createBox(16.6, 0.45, 36.6, this.materials.darkWood, -27, 3.85, 72, { collide: false });

    // Wooden Porch Posts along x = -20.2
    [-88, -80, -72, -64, -56].forEach((pz) => {
      this._createBox(0.24, 3.6, 0.24, this.materials.darkWood, -20.2, 1.9, pz, { tag: 'motel_post' });
    });

    // Back West Wall (x = -34.5, z = 55..89)
    this._createBox(0.4, 3.6, 34, this.materials.peelingPaint, -34.5, 1.9, 72, { tag: 'motel_wall' });

    // Outer North & South Walls
    this._createBox(12, 3.6, 0.4, this.materials.peelingPaint, -28.5, 1.9, 89, { tag: 'motel_wall' });
    this._createBox(12, 3.6, 0.4, this.materials.peelingPaint, -28.5, 1.9, 55, { tag: 'motel_wall' });

    // Interior Divider Walls between Rooms 101, 102, 103
    this._createBox(12, 3.6, 0.3, this.materials.motelWallpaper, -28.5, 1.9, 77.5, { tag: 'motel_wall' });
    this._createBox(12, 3.6, 0.3, this.materials.motelWallpaper, -28.5, 1.9, 66.5, { tag: 'motel_wall' });

    // Build 3 Enterable Rooms (East front wall at x = -22.5 with wide 2.2m open doorways!)
    const roomConfigs = [
      { name: 'Room 101', zCenter: 83.2 },
      { name: 'Room 102', zCenter: 72.0 },
      { name: 'Room 103', zCenter: 60.8 }
    ];

    roomConfigs.forEach((rc, idx) => {
      const zMin = rc.zCenter - 5.4;
      const zMax = rc.zCenter + 5.4;
      const doorZ = rc.zCenter;

      // Front wall left & right of open doorway (door gap: doorZ - 1.1 to doorZ + 1.1)
      this._createBox(0.35, 3.6, 4.3, this.materials.peelingPaint, -22.5, 1.9, zMin + 2.15, { tag: 'motel_wall' });
      this._createBox(0.35, 3.6, 4.3, this.materials.peelingPaint, -22.5, 1.9, zMax - 2.15, { tag: 'motel_wall' });
      // Header above door
      this._createBox(0.35, 1.1, 2.2, this.materials.peelingPaint, -22.5, 3.15, doorZ, { collide: false });

      // Interior Carpet
      const carpet = new THREE.Mesh(new THREE.PlaneGeometry(11.4, 10.4), this.materials.motelCarpet);
      carpet.rotation.x = -Math.PI / 2;
      carpet.position.set(-28.5, 0.26, rc.zCenter);
      carpet.receiveShadow = true;
      this.scene.add(carpet);

      // Queen Bed
      const bedFrame = this._createBox(2.4, 0.55, 1.9, this.materials.darkWood, -32.6, 0.52, rc.zCenter - 1.5, { tag: 'bed' });
      const mattress = new THREE.Mesh(
        new THREE.BoxGeometry(2.25, 0.28, 1.78),
        new THREE.MeshStandardMaterial({ color: 0x9c8e7b, roughness: 0.9 })
      );
      mattress.position.set(-32.6, 0.92, rc.zCenter - 1.5);
      this.scene.add(mattress);

      // Nightstand & Warm Lamp
      this._createBox(0.75, 0.68, 0.75, this.materials.darkWood, -33.4, 0.58, rc.zCenter + 0.3, { tag: 'nightstand' });
      const roomLight = new THREE.PointLight(0xffa94d, idx === 1 ? 6.5 : 3.5, 11, 1.8);
      roomLight.position.set(-33.2, 1.55, rc.zCenter + 0.3);
      this.scene.add(roomLight);

      // Wall Mirror (Reflective glass pane + wood frame on back wall)
      const mirrorFrame = this._createBox(0.14, 1.45, 1.05, this.materials.darkWood, -34.2, 1.75, rc.zCenter + 2.6, { collide: false });
      const mirrorGlass = new THREE.Mesh(
        new THREE.PlaneGeometry(0.88, 1.28),
        new THREE.MeshStandardMaterial({ color: 0xaec6cf, roughness: 0.06, metalness: 0.94 })
      );
      mirrorGlass.rotation.y = Math.PI / 2;
      mirrorGlass.position.set(-34.12, 1.75, rc.zCenter + 2.6);
      this.scene.add(mirrorGlass);
      mirrorFrame.userData.roomName = rc.name;

      // Clue & Hex Bag spawns inside motel rooms
      this.zoneLocations.allClueSpawns.push({
        position: new THREE.Vector3(-32.8, 1.05, rc.zCenter + 0.3),
        zone: `Pierpont Inn (${rc.name})`
      });
      if (idx === 2) {
        this.zoneLocations.allHexBagSpawns.push({
          position: new THREE.Vector3(-32.2, 0.35, rc.zCenter - 1.5),
          zone: 'Pierpont Inn (Under Bed in Room 103)'
        });
      }
    });

    // Flickering Neon Sign ("PIERPONT INN / VACANCY")
    const signCanvas = document.createElement('canvas');
    signCanvas.width = 512;
    signCanvas.height = 256;
    const sCtx = signCanvas.getContext('2d');
    sCtx.fillStyle = '#0c0a12';
    sCtx.fillRect(0, 0, 512, 256);
    sCtx.strokeStyle = '#ff2a6d';
    sCtx.lineWidth = 10;
    sCtx.strokeRect(12, 12, 488, 232);
    sCtx.font = 'bold 54px Courier New';
    sCtx.textAlign = 'center';
    sCtx.fillStyle = '#05d9e8';
    sCtx.shadowColor = '#05d9e8';
    sCtx.shadowBlur = 18;
    sCtx.fillText('PIERPONT INN', 256, 105);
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
      emissiveIntensity: 1.85,
      roughness: 0.3
    });
    this.animatedObjects.neonMaterial = neonMat;

    // Sign Poles & Box
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x262a30, metalness: 0.7, roughness: 0.4 });
    this._createBox(0.25, 5.8, 0.25, steelMat, -12.8, 2.9, 89, { tag: 'sign_pole' });
    this._createBox(0.25, 5.8, 0.25, steelMat, -9.2, 2.9, 89, { tag: 'sign_pole' });

    const signMesh = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.1, 0.35), neonMat);
    signMesh.position.set(-11.0, 4.7, 89);
    this.scene.add(signMesh);

    const neonLight = new THREE.PointLight(0xff3b7f, 12, 22, 1.6);
    neonLight.position.set(-11.0, 4.5, 90.2);
    this.scene.add(neonLight);
    this.animatedObjects.neonLight = neonLight;
  }

  /**
   * Zone 2: 1967 Chevy Impala ("Baby") with interactive trunk, Devil's Trap, and weapons cache.
   */
  _buildChevyImpala() {
    const carRoot = new THREE.Group();
    const pos = this.zoneLocations.impala.position;
    carRoot.position.copy(pos);
    this.scene.add(carRoot);

    const glossBlack = new THREE.MeshStandardMaterial({
      color: 0x090a0d,
      roughness: 0.16,
      metalness: 0.88
    });
    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0xd9e0e8,
      roughness: 0.15,
      metalness: 0.95
    });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x101822,
      roughness: 0.1,
      metalness: 0.85,
      transparent: true,
      opacity: 0.72
    });
    const rubberMat = new THREE.MeshStandardMaterial({ color: 0x141517, roughness: 0.9 });

    // Lower Chassis & Long Hood (Facing +Z toward road exit)
    const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.68, 5.35), glossBlack);
    lowerBody.position.set(0, 0.62, 0);
    lowerBody.castShadow = true;
    lowerBody.receiveShadow = true;
    carRoot.add(lowerBody);

    // Cabin Roof & Pillars
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.56, 2.25), glossBlack);
    cabin.position.set(0, 1.22, -0.15);
    cabin.castShadow = true;
    carRoot.add(cabin);

    // Windshields & Side Windows
    const windshield = new THREE.Mesh(new THREE.PlaneGeometry(1.74, 0.58), glassMat);
    windshield.position.set(0, 1.21, 0.98);
    windshield.rotation.x = -0.35;
    carRoot.add(windshield);

    const rearGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.72, 0.54), glassMat);
    rearGlass.position.set(0, 1.21, -1.28);
    rearGlass.rotation.x = Math.PI + 0.38;
    carRoot.add(rearGlass);

    // Chrome Front & Rear Bumpers + Grille
    const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.22, 0.24), chromeMat);
    frontBumper.position.set(0, 0.52, 2.72);
    carRoot.add(frontBumper);

    const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.22, 0.24), chromeMat);
    rearBumper.position.set(0, 0.52, -2.72);
    carRoot.add(rearBumper);

    const grille = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.34, 0.08), chromeMat);
    grille.position.set(0, 0.72, 2.68);
    carRoot.add(grille);

    // Quad Round Headlights
    const hlMat = new THREE.MeshBasicMaterial({ color: 0xfff2cc });
    [-0.78, -0.54, 0.54, 0.78].forEach((hx) => {
      const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.08, 16), hlMat);
      hl.rotation.x = Math.PI / 2;
      hl.position.set(hx, 0.72, 2.71);
      carRoot.add(hl);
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
    plateMesh.position.set(0, 0.52, -2.85);
    plateMesh.rotation.y = Math.PI;
    carRoot.add(plateMesh);

    // Four Wheels with Chrome Hubcaps
    const wheelGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.26, 20);
    const hubGeo = new THREE.CylinderGeometry(0.21, 0.21, 0.28, 16);
    [
      [-0.98, 0.38, 1.65],
      [0.98, 0.38, 1.65],
      [-0.98, 0.38, -1.65],
      [0.98, 0.38, -1.65]
    ].forEach(([wx, wy, wz]) => {
      const tire = new THREE.Mesh(wheelGeo, rubberMat);
      tire.rotation.z = Math.PI / 2;
      tire.position.set(wx, wy, wz);
      carRoot.add(tire);

      const hub = new THREE.Mesh(hubGeo, chromeMat);
      hub.rotation.z = Math.PI / 2;
      hub.position.set(wx, wy, wz);
      carRoot.add(hub);
    });

    // Trunk Interior Weapons Cache (at rear z = -1.35 to -2.62)
    const trunkBay = new THREE.Mesh(
      new THREE.BoxGeometry(1.76, 0.36, 1.25),
      new THREE.MeshStandardMaterial({ color: 0x2b1d12, roughness: 0.85 })
    );
    trunkBay.position.set(0, 0.78, -1.98);
    carRoot.add(trunkBay);

    // Weapons & Hunter Gear inside Trunk:
    // 1. Rock Salt Shotgun
    const shotgun = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.12, 1.05),
      new THREE.MeshStandardMaterial({ color: 0x3b2618, metalness: 0.4, roughness: 0.5 })
    );
    shotgun.position.set(-0.45, 1.02, -1.98);
    shotgun.rotation.y = 0.12;
    carRoot.add(shotgun);

    // 2. Iron Crowbar
    const crowbar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.025, 0.85, 8),
      new THREE.MeshStandardMaterial({ color: 0x7a2020, metalness: 0.8, roughness: 0.3 })
    );
    crowbar.rotation.x = Math.PI / 2;
    crowbar.position.set(0.05, 1.0, -1.95);
    carRoot.add(crowbar);

    // 3. Rock Salt Canisters & Holy Water Flasks
    const saltCan = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 0.26, 12),
      new THREE.MeshStandardMaterial({ color: 0xd9d4c7, roughness: 0.5 })
    );
    saltCan.position.set(0.52, 1.08, -1.85);
    carRoot.add(saltCan);

    // Warm Trunk Interior Light (illuminates when trunk opens)
    const trunkLight = new THREE.PointLight(0xffb866, 0, 4.5, 1.5);
    trunkLight.position.set(0, 1.35, -2.0);
    carRoot.add(trunkLight);
    this.animatedObjects.impalaTrunkLight = trunkLight;

    // Hinged Trunk Lid Pivot (hinged at rear window base z = -1.32, y = 0.96)
    const trunkPivot = new THREE.Group();
    trunkPivot.position.set(0, 0.96, -1.32);
    carRoot.add(trunkPivot);

    const trunkLid = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.08, 1.34), glossBlack);
    trunkLid.position.set(0, 0, -0.67);
    trunkLid.castShadow = true;
    trunkPivot.add(trunkLid);

    // Painted Devil's Trap on the underside of the Trunk Lid!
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
    // Pentagram star lines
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

    // Impala Collider
    this._addCollider(pos.x - 1.15, pos.x + 1.15, 0, 1.65, pos.z - 2.75, pos.z + 2.75, 'impala');

    // Register Interactive Trunk
    const toggleTrunk = () => {
      this.impalaTrunkOpen = !this.impalaTrunkOpen;
      this.zoneLocations.impala.isTrunkOpen = this.impalaTrunkOpen;
      return this.impalaTrunkOpen;
    };
    this.zoneLocations.impala.toggleTrunk = toggleTrunk;

    this.zoneLocations.interactables.push({
      id: 'impala_trunk',
      position: this.zoneLocations.impala.trunkInteractPos,
      radius: 2.4,
      getPrompt: () => (this.impalaTrunkOpen ? '[E] Close Impala Trunk / Restock Salt' : '[E] Open Impala Trunk'),
      interact: toggleTrunk
    });
  }

  /**
   * Zone 3: Main Street — Greasy-Spoon Diner & Men of Letters Lore Library.
   */
  _buildMainStreet() {
    // --- A. BIGGERSON'S GREASY-SPOON DINER (x: 24, z: 34) ---
    const dx = 24;
    const dz = 34;
    // Floor & Roof
    this._createBox(14, 0.2, 16, this.materials.concrete, dx, 0.1, dz, { collide: false });
    this._createBox(14.6, 0.4, 16.6, this.materials.rustyMetal, dx, 3.8, dz, { collide: false });

    // North, South, East solid walls
    this._createBox(14, 3.6, 0.4, this.materials.brick, dx, 1.9, dz + 7.8, { tag: 'diner_wall' });
    this._createBox(14, 3.6, 0.4, this.materials.brick, dx, 1.9, dz - 7.8, { tag: 'diner_wall' });
    this._createBox(0.4, 3.6, 16, this.materials.brick, dx + 6.8, 1.9, dz, { tag: 'diner_wall' });

    // West Front Wall (x = 17.2) with open central doorway (z = 32.8..35.2)
    this._createBox(0.4, 3.6, 6.6, this.materials.brick, dx - 6.8, 1.9, dz + 4.5, { tag: 'diner_wall' });
    this._createBox(0.4, 3.6, 6.6, this.materials.brick, dx - 6.8, 1.9, dz - 4.5, { tag: 'diner_wall' });

    // Diner Counter & Stools
    this._createBox(1.2, 1.05, 9.5, this.materials.darkWood, dx + 2.2, 0.62, dz, { tag: 'diner_counter' });
    for (let sz = dz - 3.6; sz <= dz + 3.6; sz += 1.8) {
      const stool = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.22, 0.72, 12),
        new THREE.MeshStandardMaterial({ color: 0x9c2828, roughness: 0.4 })
      );
      stool.position.set(dx + 1.0, 0.46, sz);
      this.scene.add(stool);
    }

    // Warm Diner Interior Light & Neon Window Sign
    const dinerLight = new THREE.PointLight(0xffbe73, 11, 18, 1.6);
    dinerLight.position.set(dx, 3.1, dz);
    this.scene.add(dinerLight);

    const dinerSign = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.85, 3.2),
      new THREE.MeshBasicMaterial({ color: 0xff6b35 })
    );
    dinerSign.position.set(dx - 7.05, 2.9, dz + 4.2);
    this.scene.add(dinerSign);

    this.zoneLocations.allClueSpawns.push(
      { position: new THREE.Vector3(dx + 2.2, 1.2, dz - 2.0), zone: 'Main Street Diner (Counter)' },
      { position: new THREE.Vector3(dx - 3.5, 0.9, dz + 5.2), zone: 'Main Street Diner (Corner Booth)' }
    );
    this.zoneLocations.allHexBagSpawns.push({
      position: new THREE.Vector3(dx + 3.4, 0.35, dz + 3.8),
      zone: 'Main Street Diner (Behind Counter)'
    });

    // --- B. LEBANON LORE LIBRARY (x: 24, z: -18) ---
    const lx = 24;
    const lz = -18;
    this._createBox(16, 0.2, 18, this.materials.concrete, lx, 0.1, lz, { collide: false });
    this._createBox(16.6, 0.5, 18.6, this.materials.mossyStone, lx, 4.3, lz, { collide: false });

    // North, South, East Walls
    this._createBox(16, 4.1, 0.45, this.materials.brick, lx, 2.15, lz + 8.8, { tag: 'library_wall' });
    this._createBox(16, 4.1, 0.45, this.materials.brick, lx, 2.15, lz - 8.8, { tag: 'library_wall' });
    this._createBox(0.45, 4.1, 18, this.materials.brick, lx + 7.8, 2.15, lz, { tag: 'library_wall' });

    // West Front Wall with wide entrance (z = -19.2..-16.8)
    this._createBox(0.45, 4.1, 7.6, this.materials.brick, lx - 7.8, 2.15, lz + 5.0, { tag: 'library_wall' });
    this._createBox(0.45, 4.1, 7.6, this.materials.brick, lx - 7.8, 2.15, lz - 5.0, { tag: 'library_wall' });

    // Oak Bookshelves & Research Table
    [-4.5, 0, 4.5].forEach((bz) => {
      this._createBox(4.2, 2.7, 0.65, this.materials.darkWood, lx + 3.5, 1.45, lz + bz, { tag: 'bookshelf' });
    });
    this._createBox(1.6, 0.85, 3.2, this.materials.darkWood, lx - 2.2, 0.52, lz, { tag: 'research_table' });

    const libLight = new THREE.PointLight(0x78b88a, 8, 17, 1.7);
    libLight.position.set(lx - 2.2, 2.2, lz);
    this.scene.add(libLight);

    this.zoneLocations.allClueSpawns.push(
      { position: new THREE.Vector3(lx - 2.2, 1.0, lz + 0.5), zone: 'Lore Library (Occult Research Desk)' },
      { position: new THREE.Vector3(lx + 1.2, 1.1, lz - 4.5), zone: 'Lore Library (Restricted Archives)' }
    );
  }

  /**
   * Zone 4: Bobby's Salvage Yard & Iron-Lined Panic Room.
   */
  _buildBobbySalvageYard() {
    const sx = -76;
    const sz = -82;

    // Rusty Corrugated Perimeter Fence with East Entry Opening (z = -85..-79)
    this._createBox(34, 2.8, 0.3, this.materials.rustyMetal, sx, 1.4, sz + 16, { tag: 'yard_fence' });
    this._createBox(34, 2.8, 0.3, this.materials.rustyMetal, sx, 1.4, sz - 16, { tag: 'yard_fence' });
    this._createBox(0.3, 2.8, 32, this.materials.rustyMetal, sx - 17, 1.4, sz, { tag: 'yard_fence' });
    // East fence segments leaving 6m wide entrance gate
    this._createBox(0.3, 2.8, 12.5, this.materials.rustyMetal, sx + 17, 1.4, sz + 9.75, { tag: 'yard_fence' });
    this._createBox(0.3, 2.8, 12.5, this.materials.rustyMetal, sx + 17, 1.4, sz - 9.75, { tag: 'yard_fence' });

    // Wrecked Junkyard Cars
    const wreckColors = [0x4f2c22, 0x2c3c47, 0x454228, 0x382836, 0x2b362b];
    const wreckCoords = [
      { x: -65, z: -72, rot: 0.35 },
      { x: -68, z: -91, rot: -0.5 },
      { x: -84, z: -71, rot: 1.1 },
      { x: -74, z: -76, rot: -0.2 },
      { x: -64, z: -86, rot: 0.85 }
    ];

    wreckCoords.forEach((wc, idx) => {
      const mat = new THREE.MeshStandardMaterial({
        color: wreckColors[idx % wreckColors.length],
        roughness: 0.88,
        metalness: 0.45
      });
      const hull = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.85, 4.4), mat);
      hull.position.set(wc.x, 0.45, wc.z);
      hull.rotation.y = wc.rot;
      hull.castShadow = true;
      hull.receiveShadow = true;
      this.scene.add(hull);

      const roof = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.55, 2.1), mat);
      roof.position.set(wc.x, 1.1, wc.z);
      roof.rotation.y = wc.rot;
      this.scene.add(roof);

      this._addCollider(wc.x - 1.6, wc.x + 1.6, 0, 1.5, wc.z - 2.0, wc.z + 2.0, 'wrecked_car');
      this.zoneLocations.salvageYard.wreckedCars.push(new THREE.Vector3(wc.x, 0, wc.z));
    });

    this.zoneLocations.allHexBagSpawns.push({
      position: new THREE.Vector3(-68, 0.6, -91),
      zone: "Bobby's Salvage Yard (Wrecked Sedan)"
    });

    // --- BOBBY'S IRON-LINED PANIC ROOM (x: -84, z: -90) ---
    const px = -84;
    const pz = -90;
    const ironMat = new THREE.MeshStandardMaterial({
      color: 0x3b4048,
      roughness: 0.42,
      metalness: 0.85
    });

    this._createBox(8, 0.25, 8, ironMat, px, 0.125, pz, { collide: false });
    this._createBox(8.4, 0.35, 8.4, ironMat, px, 3.3, pz, { collide: false });

    // North, South, West solid iron walls
    this._createBox(8, 3.1, 0.35, ironMat, px, 1.65, pz + 3.85, { tag: 'panic_wall' });
    this._createBox(8, 3.1, 0.35, ironMat, px, 1.65, pz - 3.85, { tag: 'panic_wall' });
    this._createBox(0.35, 3.1, 8, ironMat, px - 3.85, 1.65, pz, { tag: 'panic_wall' });

    // East wall with open doorway (z = -91.1..-88.9)
    this._createBox(0.35, 3.1, 2.8, ironMat, px + 3.85, 1.65, pz + 2.5, { tag: 'panic_wall' });
    this._createBox(0.35, 3.1, 2.8, ironMat, px + 3.85, 1.65, pz - 2.5, { tag: 'panic_wall' });

    // Hinged Iron Bar Door
    const doorPivot = new THREE.Group();
    doorPivot.position.set(px + 3.85, 0.25, pz - 1.05);
    this.scene.add(doorPivot);
    const doorMesh = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.85, 2.05), ironMat);
    doorMesh.position.set(0, 1.42, 1.02);
    doorPivot.add(doorMesh);
    this.animatedObjects.panicDoorPivot = doorPivot;

    // Panic Room Occult Table & Cold Lantern
    this._createBox(1.4, 0.85, 2.4, this.materials.darkWood, px - 1.8, 0.55, pz, { tag: 'panic_table' });
    const panicLight = new THREE.PointLight(0xe89b48, 7.5, 12, 1.6);
    panicLight.position.set(px, 2.7, pz);
    this.scene.add(panicLight);

    this.zoneLocations.allClueSpawns.push(
      { position: new THREE.Vector3(px - 1.8, 1.05, pz), zone: "Bobby's Panic Room (Iron Table)" },
      { position: new THREE.Vector3(-74, 0.9, -76), zone: "Bobby's Salvage Yard (Scrap Pile)" }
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
   * Zone 5: St. Jude's Gothic Stone Church & Old Cemetery with diggable graves.
   */
  _buildStJudesChurchAndCemetery() {
    // --- A. ST. JUDE'S CHURCH (x: -96, z: 38) ---
    const cx = -96;
    const cz = 38;
    this._createBox(18, 0.3, 12, this.materials.mossyStone, cx, 0.15, cz, { collide: false });

    // North, South, West Gothic Stone Walls
    this._createBox(18, 5.4, 0.55, this.materials.mossyStone, cx, 2.8, cz + 5.75, { tag: 'church_wall' });
    this._createBox(18, 5.4, 0.55, this.materials.mossyStone, cx, 2.8, cz - 5.75, { tag: 'church_wall' });
    this._createBox(0.55, 5.4, 12, this.materials.mossyStone, cx - 8.75, 2.8, cz, { tag: 'church_wall' });

    // East Entrance Wall with wide Gothic archway (z = 36.7..39.3)
    this._createBox(0.55, 5.4, 4.6, this.materials.mossyStone, cx + 8.75, 2.8, cz + 3.5, { tag: 'church_wall' });
    this._createBox(0.55, 5.4, 4.6, this.materials.mossyStone, cx + 8.75, 2.8, cz - 3.5, { tag: 'church_wall' });

    // Pitched Roof & Bell Tower Steeple
    const roofLeft = new THREE.Mesh(new THREE.BoxGeometry(18.6, 0.4, 7.6), this.materials.darkWood);
    roofLeft.position.set(cx, 6.8, cz - 3.1);
    roofLeft.rotation.x = 0.52;
    this.scene.add(roofLeft);

    const roofRight = new THREE.Mesh(new THREE.BoxGeometry(18.6, 0.4, 7.6), this.materials.darkWood);
    roofRight.position.set(cx, 6.8, cz + 3.1);
    roofRight.rotation.x = -0.52;
    this.scene.add(roofRight);

    const steeple = this._createBox(3.4, 5.5, 3.4, this.materials.mossyStone, cx + 6.8, 8.2, cz, { collide: false });
    const spire = new THREE.Mesh(new THREE.ConeGeometry(2.5, 4.8, 4), this.materials.darkWood);
    spire.position.set(cx + 6.8, 13.3, cz);
    spire.rotation.y = Math.PI / 4;
    this.scene.add(spire);
    steeple.userData.landmark = 'St. Jude Steeple';

    // Wooden Pews & Stone Altar
    [-3.2, -0.4, 2.4].forEach((pxOff) => {
      this._createBox(0.75, 0.9, 3.4, this.materials.darkWood, cx + pxOff, 0.6, cz - 2.6, { tag: 'pew' });
      this._createBox(0.75, 0.9, 3.4, this.materials.darkWood, cx + pxOff, 0.6, cz + 2.6, { tag: 'pew' });
    });
    this._createBox(1.3, 1.15, 2.8, this.materials.mossyStone, cx - 6.8, 0.72, cz, { tag: 'altar' });

    const churchLight = new THREE.PointLight(0x88a8d8, 8.5, 20, 1.6);
    churchLight.position.set(cx - 5.5, 3.8, cz);
    this.scene.add(churchLight);

    this.zoneLocations.allClueSpawns.push(
      { position: new THREE.Vector3(cx - 6.8, 1.35, cz), zone: "St. Jude's Church (Stone Altar)" },
      { position: new THREE.Vector3(cx - 0.4, 1.1, cz + 2.6), zone: "St. Jude's Church (Nave Pews)" }
    );

    // --- B. OLD CEMETERY (x: -76..-112, z: -22..12) ---
    // Two Stone Mausoleums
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

    // 24 Crooked Weathered Headstones
    for (let i = 0; i < 24; i++) {
      const col = i % 6;
      const row = Math.floor(i / 6);
      const hx = -78 - col * 5.2 + (Math.random() - 0.5) * 1.4;
      const hz = -3 - row * 5.0 + (Math.random() - 0.5) * 1.4;
      const hHeight = 1.05 + Math.random() * 0.55;

      const stone = new THREE.Mesh(
        new THREE.BoxGeometry(0.75, hHeight, 0.22),
        this.materials.mossyStone
      );
      stone.position.set(hx, hHeight / 2, hz);
      stone.rotation.z = (Math.random() - 0.5) * 0.22;
      stone.rotation.y = (Math.random() - 0.5) * 0.18;
      stone.castShadow = true;
      stone.receiveShadow = true;
      this.scene.add(stone);

      this._addCollider(hx - 0.45, hx + 0.45, 0, hHeight, hz - 0.25, hz + 0.25, 'headstone');
    }

    // 6 Diggable Grave Mounds (Freshly turned dark earth)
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
            const fireLight = new THREE.PointLight(0xff6a1a, 9, 8, 1.5);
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
   * Zone 6: Blackwater Ridge Forest, Old Wooden Creek Bridge & Abandoned Hunter's Cabin.
   */
  _buildBlackwaterForestAndBridge() {
    // --- A. OLD WOODEN CREEK BRIDGE (x: 85, z: 20) ---
    const bx = 85;
    const bz = 20;
    // Plank Deck spanning Blackwater Creek
    this._createBox(14.5, 0.35, 6.4, this.materials.darkWood, bx, 0.42, bz, { collide: false });
    // Side Timber Railings (solid colliders so player doesn't fall off bridge edges)
    this._createBox(14.5, 1.05, 0.28, this.materials.darkWood, bx, 1.05, bz + 3.05, { tag: 'bridge_rail' });
    this._createBox(14.5, 1.05, 0.28, this.materials.darkWood, bx, 1.05, bz - 3.05, { tag: 'bridge_rail' });

    // Support Pilings
    [-5.5, 0, 5.5].forEach((pxOff) => {
      this._createBox(0.35, 1.6, 0.35, this.materials.darkWood, bx + pxOff, 0.2, bz + 3.05, { collide: false });
      this._createBox(0.35, 1.6, 0.35, this.materials.darkWood, bx + pxOff, 0.2, bz - 3.05, { collide: false });
    });

    this.zoneLocations.allClueSpawns.push({
      position: new THREE.Vector3(bx, 0.75, bz + 2.1),
      zone: 'Blackwater Bridge (Railing)'
    });
    this.zoneLocations.allHexBagSpawns.push({
      position: new THREE.Vector3(bx - 6.2, 0.35, bz + 3.6),
      zone: 'Blackwater Bridge (North Abutment)'
    });

    // --- B. ABANDONED HUNTER'S CABIN (x: 134, z: -36) ---
    const kx = 134;
    const kz = -36;
    this._createBox(10, 0.25, 10, this.materials.darkWood, kx, 0.125, kz, { collide: false });
    this._createBox(10.6, 0.4, 10.6, this.materials.peelingPaint, kx, 3.5, kz, { collide: false });

    // North, South, East rotting timber walls
    this._createBox(10, 3.3, 0.35, this.materials.peelingPaint, kx, 1.75, kz + 4.8, { tag: 'cabin_wall' });
    this._createBox(10, 3.3, 0.35, this.materials.peelingPaint, kx, 1.75, kz - 4.8, { tag: 'cabin_wall' });
    this._createBox(0.35, 3.3, 10, this.materials.peelingPaint, kx + 4.8, 1.75, kz, { tag: 'cabin_wall' });

    // West front wall with open doorway (z = -37.1..-34.9)
    this._createBox(0.35, 3.3, 3.7, this.materials.peelingPaint, kx - 4.8, 1.75, kz + 2.95, { tag: 'cabin_wall' });
    this._createBox(0.35, 3.3, 3.7, this.materials.peelingPaint, kx - 4.8, 1.75, kz - 2.95, { tag: 'cabin_wall' });

    // Stone Chimney & Occult Ritual Table inside Cabin
    this._createBox(1.4, 5.2, 1.8, this.materials.mossyStone, kx + 4.2, 2.6, kz, { tag: 'chimney' });
    this._createBox(1.5, 0.85, 1.5, this.materials.darkWood, kx, 0.52, kz, { tag: 'cabin_table' });

    const cabinEmber = new THREE.PointLight(0xd9572b, 5.5, 12, 1.7);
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

    // --- C. DENSE PROCEDURAL PINE WOODS (InstancedMesh for 60 FPS + accurate colliders) ---
    const treePositions = [];
    // Populate Blackwater Ridge (x: 96..170, z: -155..155) + town perimeter woods
    for (let i = 0; i < 220; i++) {
      let tx, tz;
      if (i < 155) {
        // Dense Blackwater Ridge East of Creek
        tx = 96 + Math.random() * 74;
        tz = -155 + Math.random() * 310;
      } else {
        // Scattered perimeter pines behind Motel, Church, and Salvage Yard
        tx = -165 + Math.random() * 235;
        tz = -165 + Math.random() * 330;
      }

      // Keep roads, creek, bridge path, and building interiors clear
      const onMainRoad = Math.abs(tx) < 9.5;
      const onCrossRoad = Math.abs(tz - 20) < 8.5 && tx > -105 && tx < 105;
      const inCreek = Math.abs(tx - 85) < 8.5;
      const nearMotel = tx > -40 && tx < -4 && tz > 50 && tz < 95;
      const nearDinerOrLib = tx > 12 && tx < 38 && tz > -32 && tz < 48;
      const nearSalvage = tx > -98 && tx < -54 && tz > -102 && tz < -62;
      const nearChurchOrCem = tx > -116 && tx < -72 && tz > -26 && tz < 48;
      const nearCabin = Math.hypot(tx - kx, tz - kz) < 9.5;

      if (
        onMainRoad ||
        onCrossRoad ||
        inCreek ||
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

      // Trunk AABB collider
      const r = 0.42 * s;
      this._addCollider(tp.x - r, tp.x + r, 0, 5 * s, tp.z - r, tp.z + r, 'pine_tree');
    });
  }

  /**
   * Adds drifting nocturnal mist motes and forest fireflies.
   */
  _buildAmbientParticles() {
    const moteCount = 450;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 260;
      pos[i * 3 + 1] = 0.4 + Math.random() * 4.5;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 260;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      color: 0x9ab8d9,
      size: 0.14,
      transparent: true,
      opacity: 0.42
    });
    const points = new THREE.Points(geo, mat);
    this.scene.add(points);
    this.animatedObjects.ambientDust = points;
  }

  /**
   * Populates AI entity patrol nodes across town roads, motel, cemetery, salvage yard, and ridge.
   */
  _populatePatrolNetwork() {
    this.zoneLocations.monsterPatrolNodes.push(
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
   * Per-frame animation loop for flickering neon, Impala trunk hinge, panic door, and mist.
   */
  update(elapsed, delta = 0.016) {
    // 1. Pierpont Inn Neon Sign electrical buzz/flicker
    if (this.animatedObjects.neonMaterial && this.animatedObjects.neonLight) {
      const flickerWave = Math.sin(elapsed * 29.0) * Math.sin(elapsed * 7.3);
      const buzz = flickerWave > 0.78 ? 0.35 : 1.75 + Math.sin(elapsed * 4.0) * 0.2;
      this.animatedObjects.neonMaterial.emissiveIntensity = buzz;
      this.animatedObjects.neonLight.intensity = buzz * 6.5;
    }

    // 2. Smooth 1967 Impala Trunk Open/Close Animation
    if (this.animatedObjects.impalaTrunkPivot) {
      const targetRot = this.impalaTrunkOpen ? 0.92 : 0.0;
      this.animatedObjects.impalaTrunkPivot.rotation.x = THREE.MathUtils.lerp(
        this.animatedObjects.impalaTrunkPivot.rotation.x,
        targetRot,
        Math.min(1, delta * 7.5)
      );
      if (this.animatedObjects.impalaTrunkLight) {
        const targetIntensity = this.impalaTrunkOpen ? 4.5 : 0.0;
        this.animatedObjects.impalaTrunkLight.intensity = THREE.MathUtils.lerp(
          this.animatedObjects.impalaTrunkLight.intensity,
          targetIntensity,
          Math.min(1, delta * 8.0)
        );
      }
    }

    // 3. Smooth Panic Room Iron Door Swing
    if (this.animatedObjects.panicDoorPivot) {
      const targetDoorY = this.panicDoorOpen ? -1.45 : 0.0;
      this.animatedObjects.panicDoorPivot.rotation.y = THREE.MathUtils.lerp(
        this.animatedObjects.panicDoorPivot.rotation.y,
        targetDoorY,
        Math.min(1, delta * 6.5)
      );
    }

    // 4. Subtle Nocturnal Mist Drift
    if (this.animatedObjects.ambientDust) {
      this.animatedObjects.ambientDust.rotation.y = elapsed * 0.012;
      this.animatedObjects.ambientDust.position.y = Math.sin(elapsed * 0.6) * 0.18;
    }
  }
}
