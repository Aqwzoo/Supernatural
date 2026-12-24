import * as THREE from 'three';
import { zoneLocations } from './world.js';

/**
 * Helper to create glowing eyes, spectral aura materials, and custom procedural textures
 * for all 30 Supernatural entities.
 */
function createEntityTexture(type) {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  if (type === 'djinn') {
    ctx.fillStyle = '#36586e';
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    for (let i = 0; i < 18; i++) {
      ctx.beginPath();
      ctx.arc(Math.random() * 128, Math.random() * 128, 10 + Math.random() * 18, 0, Math.PI * 1.5);
      ctx.stroke();
    }
  } else if (type === 'scarecrow') {
    ctx.fillStyle = '#7c6244';
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = '#3b2816';
    ctx.lineWidth = 2;
    for (let x = 0; x < 128; x += 8) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 128);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = '#252930';
    ctx.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 400; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.18)';
      ctx.fillRect(Math.random() * 128, Math.random() * 128, 4, 4);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function attachAnimator(root, mode = 'float') {
  root.userData.animate = (elapsed, delta, state = {}) => {
    if (mode === 'float') {
      root.position.y = Math.sin(elapsed * 2.4) * 0.14;
      root.rotation.z = Math.sin(elapsed * 1.5) * 0.04;
    } else if (mode === 'stalk') {
      const stride = Math.sin(elapsed * 7.5) * 0.35;
      if (root.userData.leftLeg) root.userData.leftLeg.rotation.x = stride;
      if (root.userData.rightLeg) root.userData.rightLeg.rotation.x = -stride;
      if (root.userData.leftArm) root.userData.leftArm.rotation.x = -stride * 0.7 - 0.3;
      if (root.userData.rightArm) root.userData.rightArm.rotation.x = stride * 0.7 - 0.3;
    } else if (mode === 'quadruped') {
      const gallop = Math.sin(elapsed * 12.0) * 0.45;
      if (root.userData.legs) {
        root.userData.legs.forEach((leg, idx) => {
          leg.rotation.x = idx % 2 === 0 ? gallop : -gallop;
        });
      }
      // Invisible unless UV / scorched-oil glasses or lightning active
      const revealed = Boolean(state.uvRevealed || state.lightningFlash);
      root.visible = revealed;
    } else if (mode === 'leviathan') {
      const mawOpen = 0.25 + Math.abs(Math.sin(elapsed * 4.5)) * 0.55;
      if (root.userData.upperHead) root.userData.upperHead.rotation.x = -mawOpen;
      if (root.userData.lowerHead) root.userData.lowerHead.rotation.x = mawOpen;
    }
  };
  return root;
}

/**
 * Generates a unique, multi-part 3D Three.js mesh group for any of the 30 Supernatural cases.
 */
export function createMonsterMesh(caseId) {
  const id = Number(caseId) || 1;
  const root = new THREE.Group();

  const ghostMat = new THREE.MeshStandardMaterial({
    color: 0xdbeafe,
    emissive: new THREE.Color(0x38bdf8),
    emissiveIntensity: 0.35,
    transparent: true,
    opacity: 0.74,
    roughness: 0.4
  });

  const bloodGhostMat = new THREE.MeshStandardMaterial({
    color: 0xfecaca,
    emissive: new THREE.Color(0x991b1b),
    emissiveIntensity: 0.45,
    transparent: true,
    opacity: 0.78
  });

  const shadowMat = new THREE.MeshStandardMaterial({
    color: 0x0f1218,
    roughness: 0.85,
    metalness: 0.15
  });

  const addEyes = (parent, colorHex, y = 1.66, z = 0.14) => {
    const eyeMat = new THREE.MeshBasicMaterial({ color: colorHex });
    [-0.048, 0.048].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), eyeMat);
      eye.position.set(ex, y, z);
      parent.add(eye);
    });
  };

  // --- GHOSTS (1-8) ---
  if (id === 1) {
    // Woman in White: Flowing Victorian gown, pale arms, dark hollow eyes
    const dress = new THREE.Mesh(new THREE.ConeGeometry(0.46, 1.45, 16, 1, true), ghostMat);
    dress.position.y = 0.78;
    root.add(dress);
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 0.45, 12), ghostMat);
    torso.position.y = 1.38;
    root.add(torso);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 14), ghostMat);
    head.position.y = 1.68;
    root.add(head);
    const hair = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.19, 0.52, 12), shadowMat);
    hair.position.set(0, 1.52, -0.04);
    root.add(hair);
    addEyes(root, 0x050505, 1.69, 0.12);
    return attachAnimator(root, 'float');
  }

  if (id === 2) {
    // Bloody Mary: Pale spectral figure surrounded by orbiting shattered mirror shards
    const gown = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.45, 14), bloodGhostMat);
    gown.position.y = 0.78;
    root.add(gown);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 14), bloodGhostMat);
    head.position.y = 1.66;
    root.add(head);
    addEyes(root, 0xef4444, 1.67, 0.12);

    const shardMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.95, roughness: 0.08, side: THREE.DoubleSide });
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const shard = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.34, 3), shardMat);
      shard.position.set(Math.cos(angle) * 0.65, 1.15 + (i % 2) * 0.35, Math.sin(angle) * 0.65);
      shard.rotation.z = angle;
      root.add(shard);
    }
    return attachAnimator(root, 'float');
  }

  if (id === 3) {
    // Hook Man: Tall shadowed preacher silhouette with gleaming curved steel hook
    const coat = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.34, 1.55, 12), shadowMat);
    coat.position.y = 0.85;
    root.add(coat);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), ghostMat);
    head.position.y = 1.74;
    root.add(head);
    addEyes(root, 0x93c5fd, 1.75, 0.13);
    const hookMat = new THREE.MeshStandardMaterial({ color: 0xe5e7eb, metalness: 0.95, roughness: 0.15 });
    const hook = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.022, 8, 16, Math.PI * 1.4), hookMat);
    hook.position.set(0.32, 1.05, 0.25);
    root.add(hook);
    return attachAnimator(root, 'float');
  }

  if (id === 4 || id === 5 || id === 6 || id === 7) {
    // Rogue Reaper (4), Poltergeist (5), Death Echo (6), Banshee (7)
    const isReaper = id === 4;
    const isBanshee = id === 7;
    const robeMat = isReaper
      ? new THREE.MeshStandardMaterial({ color: 0x111317, roughness: 0.9 })
      : isBanshee
      ? new THREE.MeshStandardMaterial({ color: 0xcbd5e1, emissive: new THREE.Color(0x6366f1), emissiveIntensity: 0.45, transparent: true, opacity: 0.78 })
      : ghostMat;
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.65, 14), robeMat);
    body.position.y = 0.88;
    root.add(body);
    const hood = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), robeMat);
    hood.position.y = 1.76;
    root.add(hood);
    addEyes(root, isBanshee ? 0xa5b4fc : 0x38bdf8, 1.76, 0.14);
    if (isBanshee) {
      const sonicRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.55, 0.02, 8, 24),
        new THREE.MeshBasicMaterial({ color: 0x818cf8, transparent: true, opacity: 0.55 })
      );
      sonicRing.position.set(0, 1.65, 0.2);
      root.add(sonicRing);
    }
    return attachAnimator(root, 'float');
  }

  if (id === 8 || id === 15) {
    // Hellhound (8) & Hellhound Familiar (15) — Quadruped invisible without UV/Scorched Oil
    const houndMat = new THREE.MeshStandardMaterial({ color: 0x090a0d, roughness: 0.7 });
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.48, 1.15), houndMat);
    torso.position.set(0, 0.65, 0);
    root.add(torso);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.42), houndMat);
    head.position.set(0, 0.84, 0.65);
    root.add(head);
    addEyes(root, 0xff2a2a, 0.88, 0.86);

    const legs = [];
    [
      [-0.18, 0.35, 0.42],
      [0.18, 0.35, 0.42],
      [-0.18, 0.35, -0.42],
      [0.18, 0.35, -0.42]
    ].forEach(([lx, ly, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.045, 0.62, 8), houndMat);
      leg.position.set(lx, ly, lz);
      root.add(leg);
      legs.push(leg);
    });
    root.userData.legs = legs;
    return attachAnimator(root, 'quadruped');
  }

  // --- DEMONS & WITCHES (9-16) ---
  if (id === 9 || id === 10 || id === 11 || id === 12 || id === 16) {
    // Crossroads Demon (9), Black-Eyed (10), White-Eyed (11), Knight of Hell (12), Acheri (16)
    const coatColor = id === 12 ? 0x5c141c : id === 11 ? 0x262930 : 0x151820;
    const suitMat = new THREE.MeshStandardMaterial({ color: coatColor, roughness: 0.65 });
    const skinMat = new THREE.MeshStandardMaterial({ color: id === 16 ? 0x7c858e : 0xcfa386, roughness: 0.75 });

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.68, 0.24), suitMat);
    torso.position.y = 1.25;
    root.add(torso);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 0.22), skinMat);
    head.position.y = 1.73;
    root.add(head);

    const leftLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.065, 0.88, 8), suitMat);
    leftLeg.position.set(-0.11, 0.45, 0);
    root.add(leftLeg);
    const rightLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.065, 0.88, 8), suitMat);
    rightLeg.position.set(0.11, 0.45, 0);
    root.add(rightLeg);

    root.userData.leftLeg = leftLeg;
    root.userData.rightLeg = rightLeg;

    const eyeHex = id === 11 ? 0xffffff : id === 12 ? 0xf97316 : id === 9 ? 0xdc2626 : 0x050505;
    addEyes(root, eyeHex, 1.75, 0.115);
    return attachAnimator(root, 'stalk');
  }

  if (id === 13 || id === 14 || id === 28) {
    // Grand Coven Witch (13), Cursed Object Witch (14), Shtriga (28)
    const robeMat = new THREE.MeshStandardMaterial({ color: 0x1e1326, roughness: 0.82 });
    const robe = new THREE.Mesh(new THREE.ConeGeometry(0.44, 1.55, 14), robeMat);
    robe.position.y = 0.8;
    root.add(robe);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 12), new THREE.MeshStandardMaterial({ color: 0xb89c84 }));
    head.position.y = 1.68;
    root.add(head);
    addEyes(root, 0x4ade80, 1.69, 0.12);

    const hexOrb = new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0x22c55e })
    );
    hexOrb.position.set(0.35, 1.25, 0.25);
    root.add(hexOrb);
    return attachAnimator(root, 'float');
  }

  // --- MONSTERS (17-24) ---
  if (id === 17) {
    // The Wendigo: Towering 2.7m emaciated pale predator with antlers & long claws
    const wendigoMat = new THREE.MeshStandardMaterial({ color: 0x6e6a64, roughness: 0.88 });
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 1.05, 10), wendigoMat);
    torso.position.y = 1.55;
    root.add(torso);
    const skull = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 0.34), new THREE.MeshStandardMaterial({ color: 0xd6cfc2 }));
    skull.position.set(0, 2.22, 0.08);
    root.add(skull);
    addEyes(root, 0xfbbf24, 2.24, 0.25);

    [-0.14, 0.14].forEach((ax) => {
      const antler = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.65, 6), new THREE.MeshStandardMaterial({ color: 0x3b2f24 }));
      antler.position.set(ax * 1.4, 2.55, 0);
      antler.rotation.z = ax * -2.2;
      root.add(antler);
    });

    const leftArm = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.035, 1.15, 8), wendigoMat);
    leftArm.position.set(-0.28, 1.45, 0.15);
    root.add(leftArm);
    const rightArm = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.035, 1.15, 8), wendigoMat);
    rightArm.position.set(0.28, 1.45, 0.15);
    root.add(rightArm);

    const leftLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.045, 1.05, 8), wendigoMat);
    leftLeg.position.set(-0.12, 0.52, 0);
    root.add(leftLeg);
    const rightLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.045, 1.05, 8), wendigoMat);
    rightLeg.position.set(0.12, 0.52, 0);
    root.add(rightLeg);

    root.userData.leftArm = leftArm;
    root.userData.rightArm = rightArm;
    root.userData.leftLeg = leftLeg;
    root.userData.rightLeg = rightLeg;
    return attachAnimator(root, 'stalk');
  }

  if (id === 18 || id === 20 || id === 22 || id === 24 || id === 26 || id === 29) {
    // Vampire (18), Shapeshifter (20), Rugaru (22), Ghoul (24), Trickster (26), Siren (29)
    const isDjinnOrBlue = false;
    const bodyColor = id === 18 ? 0x18181b : id === 22 ? 0x5c261c : id === 24 ? 0x3d382e : id === 29 ? 0x1d4ed8 : 0x292524;
    const mat = new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.75 });
    const headMat = new THREE.MeshStandardMaterial({
      color: id === 24 ? 0x78716c : id === 18 ? 0xe7e5e4 : 0xd6a88c,
      roughness: 0.72
    });

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.68, 0.24), mat);
    torso.position.y = 1.24;
    root.add(torso);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 0.22), headMat);
    head.position.y = 1.72;
    root.add(head);

    if (id === 18) {
      // Vampire double fangs
      const fangMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
      [-0.03, 0.03].forEach((fx) => {
        const fang = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.045, 6), fangMat);
        fang.rotation.x = Math.PI;
        fang.position.set(fx, 1.63, 0.12);
        root.add(fang);
      });
    }

    const leftLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.065, 0.86, 8), mat);
    leftLeg.position.set(-0.11, 0.44, 0);
    root.add(leftLeg);
    const rightLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.065, 0.86, 8), mat);
    rightLeg.position.set(0.11, 0.44, 0);
    root.add(rightLeg);
    root.userData.leftLeg = leftLeg;
    root.userData.rightLeg = rightLeg;

    addEyes(root, id === 22 ? 0xf97316 : id === 29 ? 0x38bdf8 : 0xef4444, 1.74, 0.115);
    return attachAnimator(root, isDjinnOrBlue ? 'float' : 'stalk');
  }

  if (id === 19 || id === 21) {
    // Werewolf (19) & Skinwalker (21)
    const furMat = new THREE.MeshStandardMaterial({ color: id === 19 ? 0x2b211a : 0x18181b, roughness: 0.92 });
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.74, 0.3), furMat);
    torso.position.y = 1.26;
    root.add(torso);
    const snout = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.34), furMat);
    snout.position.set(0, 1.74, 0.06);
    root.add(snout);
    addEyes(root, 0xfacc15, 1.78, 0.23);

    const leftLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.07, 0.88, 8), furMat);
    leftLeg.position.set(-0.13, 0.44, 0);
    root.add(leftLeg);
    const rightLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.07, 0.88, 8), furMat);
    rightLeg.position.set(0.13, 0.44, 0);
    root.add(rightLeg);
    root.userData.leftLeg = leftLeg;
    root.userData.rightLeg = rightLeg;
    return attachAnimator(root, 'stalk');
  }

  if (id === 23) {
    // Djinn: Blue-tattooed humanoid radiating cyan dream aura
    const djinnTex = createEntityTexture('djinn');
    const djinnMat = new THREE.MeshStandardMaterial({
      map: djinnTex,
      emissive: new THREE.Color(0x0284c7),
      emissiveIntensity: 0.55,
      roughness: 0.55
    });
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.75, 12), djinnMat);
    torso.position.y = 1.25;
    root.add(torso);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 14), djinnMat);
    head.position.y = 1.76;
    root.add(head);
    addEyes(root, 0x38bdf8, 1.77, 0.13);
    return attachAnimator(root, 'float');
  }

  // --- COSMIC & PAGAN (25-30) ---
  if (id === 25) {
    // Pagan Scarecrow God: Burlap head, stitched grin, straw coat, wooden cross limbs
    const burlapMat = new THREE.MeshStandardMaterial({ map: createEntityTexture('scarecrow'), roughness: 0.95 });
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x3b2616, roughness: 0.9 });
    const coat = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.35, 10), burlapMat);
    coat.position.y = 0.95;
    root.add(coat);
    const crossArms = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.1, 0.1), woodMat);
    crossArms.position.y = 1.48;
    root.add(crossArms);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 12), burlapMat);
    head.position.y = 1.78;
    root.add(head);
    addEyes(root, 0xf97316, 1.80, 0.15);
    return attachAnimator(root, 'stalk');
  }

  if (id === 27) {
    // Leviathan: Business-suited vessel with hinged lamprey maw
    const suitMat = new THREE.MeshStandardMaterial({ color: 0x171a21, roughness: 0.55 });
    const mawMat = new THREE.MeshStandardMaterial({ color: 0x7f1d1d, emissive: new THREE.Color(0x450a0a), roughness: 0.35 });
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.72, 0.25), suitMat);
    torso.position.y = 1.24;
    root.add(torso);

    const upperHead = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.26), mawMat);
    upperHead.position.set(0, 1.78, 0);
    root.add(upperHead);
    const lowerHead = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.26), mawMat);
    lowerHead.position.set(0, 1.65, 0);
    root.add(lowerHead);

    root.userData.upperHead = upperHead;
    root.userData.lowerHead = lowerHead;
    return attachAnimator(root, 'leviathan');
  }

  // Case 30: Rogue Angel / Grigori (Armored celestial warrior with 4 dark-gold wings)
  const armorMat = new THREE.MeshStandardMaterial({ color: 0x786c58, metalness: 0.85, roughness: 0.28 });
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.72, 0.26), armorMat);
  torso.position.y = 1.26;
  root.add(torso);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 0.22), new THREE.MeshStandardMaterial({ color: 0xd9b394 }));
  head.position.y = 1.76;
  root.add(head);
  addEyes(root, 0xfef08a, 1.78, 0.115);

  const wingMat = new THREE.MeshStandardMaterial({
    color: 0x453522,
    emissive: new THREE.Color(0xd97706),
    emissiveIntensity: 0.35,
    side: THREE.DoubleSide
  });
  [-1, 1].forEach((side) => {
    const upperWing = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.48), wingMat);
    upperWing.position.set(side * 0.75, 1.55, -0.18);
    upperWing.rotation.z = side * 0.35;
    root.add(upperWing);

    const lowerWing = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.42), wingMat);
    lowerWing.position.set(side * 0.65, 1.15, -0.2);
    lowerWing.rotation.z = side * -0.25;
    root.add(lowerWing);
  });

  return attachAnimator(root, 'float');
}

/**
 * Complete Registry of all 30 Supernatural Cases with lore, required clues,
 * specialized AI behavior, and multi-step kill rituals.
 */
export const CASES_DATA = [
  // ==================== GHOSTS (1–8) ====================
  {
    id: 1,
    title: 'Woman in White',
    category: 'Ghosts',
    entity: 'Vengeful Spirit',
    zone: 'Blackwater Bridge',
    spawnPosition: new THREE.Vector3(85, 0, 20),
    journalLore: 'Constance Welch drowned her children and leaped from Blackwater Bridge in 1981. Her spirit lures unfaithful motorists and manifests in freezing cold spots.',
    requiredClues: [
      { id: 'c1_1', zone: 'Blackwater Bridge', type: 'EMF-5', text: 'EMF-5 spike & wet footprints on Blackwater Bridge railing.' },
      { id: 'c1_2', zone: 'Pierpont Inn', type: 'UV', text: 'UV handprints & "TAKE ME HOME" scratched into Room 102 mirror.' },
      { id: 'c1_3', zone: 'Old Cemetery', type: 'Spirit Box', text: 'Weeping vocal response recorded near unmarked creek-side plot.' }
    ],
    aiBehavior: {
      type: 'teleporting',
      speed: 4.4,
      detectionRadius: 24,
      aggroRadius: 11,
      attackDamage: 22,
      specialMechanic: 'Teleports behind players near Blackwater Bridge and drains stamina via freezing aura.'
    },
    killRitual: {
      requiredItems: ['Rock Salt', 'Iron Crowbar', 'Lighter'],
      steps: [
        'Locate Constance Welch’s unmarked grave mound in St. Jude’s Old Cemetery.',
        'Dig up the grave [E] and salt & burn the physical bones [E].'
      ],
      checkComplete: (state) => Boolean(state.gravesPurified >= 1)
    }
  },
  {
    id: 2,
    title: 'Bloody Mary',
    category: 'Ghosts',
    entity: 'Mirror Wraith',
    zone: 'Pierpont Inn',
    spawnPosition: new THREE.Vector3(-29, 0, 72),
    journalLore: 'Mary Worthington was murdered before a vanity mirror. Speaking her name thrice binds her reflection to glass surfaces, allowing her to travel between mirrors.',
    requiredClues: [
      { id: 'c2_1', zone: 'Pierpont Inn', type: 'UV', text: 'Bloody UV palm print inside Pierpont Inn Room 101 bathroom mirror.' },
      { id: 'c2_2', zone: 'Pierpont Inn', type: 'EMF-5', text: 'EMF-5 surge radiating from Room 102 wall mirror.' },
      { id: 'c2_3', zone: 'Lore Library', type: 'Lore', text: '1974 Fort Wayne police clipping detailing Mary Worthington’s stolen mirror.' }
    ],
    aiBehavior: {
      type: 'mirror_spawning',
      speed: 4.8,
      detectionRadius: 22,
      aggroRadius: 10,
      attackDamage: 26,
      specialMechanic: 'Spawns directly out of Pierpont Inn room mirrors when a hunter shines a light on the glass.'
    },
    killRitual: {
      requiredItems: ['Iron Crowbar', 'Heavy Flashlight'],
      steps: [
        'Locate the cursed vanity mirror in Pierpont Inn Room 102.',
        'Shatter the cursed mirror with the Iron Crowbar [LMB] and expose her reflection to beam light.'
      ],
      checkComplete: (state) => Boolean(state.cursedMirrorShattered)
    }
  },
  {
    id: 3,
    title: 'Hook Man',
    category: 'Ghosts',
    entity: 'Poltergeist',
    zone: "St. Jude's Church",
    spawnPosition: new THREE.Vector3(-96, 0, 38),
    journalLore: 'Preacher Jacob Karns murdered 13 people with a steel hook in 1862 before being executed. Though his bones were burned, his spirit remains tethered to a melted silver hook.',
    requiredClues: [
      { id: 'c3_1', zone: "St. Jude's Church", type: 'EMF-5', text: 'Deep metallic gouges & EMF-5 reading on St. Jude’s nave pews.' },
      { id: 'c3_2', zone: 'Old Cemetery', type: 'UV', text: 'Spectral boot prints leading from Jacob Karns’s grave back to the church altar.' },
      { id: 'c3_3', zone: 'Lore Library', type: 'Lore', text: 'Parish ledger noting Karns’s steel hook was reforged into church altar silver.' }
    ],
    aiBehavior: {
      type: 'stalking',
      speed: 4.6,
      detectionRadius: 26,
      aggroRadius: 12,
      attackDamage: 28,
      specialMechanic: 'Stalks silently along church aisles and accelerates when hunters turn their backs.'
    },
    killRitual: {
      requiredItems: ['Rock Salt', 'Iron Crowbar'],
      steps: [
        'Blast Hook Man with Rock Salt to disrupt his manifestation.',
        'Salt & burn the reforged silver relic on St. Jude’s Church altar [E].'
      ],
      checkComplete: (state) => Boolean(state.relicBurned)
    }
  },
  {
    id: 4,
    title: 'Rogue Reaper',
    category: 'Ghosts',
    entity: 'Reaper',
    zone: 'Old Cemetery',
    spawnPosition: new THREE.Vector3(-90, 0, -8),
    journalLore: 'A Reaper bound by black magic and a Coptic altar necklace, forced to reap healthy townsfolk against natural law.',
    requiredClues: [
      { id: 'c4_1', zone: 'Old Cemetery', type: 'EMF-5', text: 'Sub-zero cold spot & EMF-5 near North Mausoleum.' },
      { id: 'c4_2', zone: "St. Jude's Church", type: 'UV', text: 'Coptic binding runes painted behind the church pulpit.' },
      { id: 'c4_3', zone: 'Old Cemetery', type: 'Spirit Box', text: 'Whispered clockwork ticking captured on Spirit Box.' }
    ],
    aiBehavior: {
      type: 'teleporting',
      speed: 4.2,
      detectionRadius: 28,
      aggroRadius: 9,
      attackDamage: 34,
      specialMechanic: 'Blinks silently between cemetery headstones and mausoleums.'
    },
    killRitual: {
      requiredItems: ['Iron Crowbar', 'UV Light'],
      steps: [
        'Find the hidden black-magic binding cross in the North Mausoleum.',
        'Destroy the binding altar [E] to free the Reaper.'
      ],
      checkComplete: (state) => Boolean(state.bindingDestroyed)
    }
  },
  {
    id: 5,
    title: 'Vengeful Poltergeist',
    category: 'Ghosts',
    entity: 'Poltergeist',
    zone: 'Pierpont Inn',
    spawnPosition: new THREE.Vector3(-29, 0, 82),
    journalLore: 'A violent telekinetic spirit haunting Room 101 of the Pierpont Inn, hurling furniture and draining electrical circuits.',
    requiredClues: [
      { id: 'c5_1', zone: 'Pierpont Inn', type: 'EMF-5', text: 'Erratic EMF-5 bursts around Room 101 nightstand.' },
      { id: 'c5_2', zone: 'Pierpont Inn', type: 'Spirit Box', text: 'Aggressive static screams on Spirit Box inside Room 101.' },
      { id: 'c5_3', zone: 'Old Cemetery', type: 'UV', text: 'Ectoplasmic residue trailing toward Plot #29.' }
    ],
    aiBehavior: {
      type: 'ranged_hexes',
      speed: 4.5,
      detectionRadius: 24,
      aggroRadius: 12,
      attackDamage: 20,
      specialMechanic: 'Launches telekinetic force projectiles and flickers nearby lights.'
    },
    killRitual: {
      requiredItems: ['Rock Salt', 'Iron Crowbar'],
      steps: [
        'Disrupt the Poltergeist with Rock Salt shells.',
        'Dig up Plot #29 in the Old Cemetery and salt & burn the remains [E].'
      ],
      checkComplete: (state) => Boolean(state.gravesPurified >= 1)
    }
  },
  {
    id: 6,
    title: 'Death Echo',
    category: 'Ghosts',
    entity: 'Vengeful Spirit',
    zone: 'Main Street Diner',
    spawnPosition: new THREE.Vector3(24, 0, 34),
    journalLore: 'A spirit trapped in an endless temporal loop of its final fatal night at Biggerson’s Diner until forced to confront the truth of its death.',
    requiredClues: [
      { id: 'c6_1', zone: 'Main Street Diner', type: 'EMF-5', text: 'Looping EMF-5 signature at the diner counter stool.' },
      { id: 'c6_2', zone: 'Main Street Diner', type: 'Spirit Box', text: 'Repeating last words recorded on Spirit Box.' },
      { id: 'c6_3', zone: 'Salvage Yard', type: 'UV', text: 'Bloodstained steering wheel inside wrecked sedan at Bobby’s yard.' }
    ],
    aiBehavior: {
      type: 'teleporting',
      speed: 4.7,
      detectionRadius: 22,
      aggroRadius: 10,
      attackDamage: 24,
      specialMechanic: 'Resets position back to the diner counter every 12 seconds in a violent flash.'
    },
    killRitual: {
      requiredItems: ['Iron Crowbar', 'Rock Salt'],
      steps: [
        'Retrieve the victim’s watch from the wrecked sedan in Bobby’s Salvage Yard.',
        'Present the personal token and salt & burn the bones in the Cemetery [E].'
      ],
      checkComplete: (state) => Boolean(state.gravesPurified >= 1)
    }
  },
  {
    id: 7,
    title: 'Banshee',
    category: 'Ghosts',
    entity: 'Banshee',
    zone: 'Pierpont Inn',
    spawnPosition: new THREE.Vector3(-29, 0, 62),
    journalLore: 'A predatory spirit that feeds on vulnerable minds with an ear-splitting psychic wail capable of shattering glass and eardrums.',
    requiredClues: [
      { id: 'c7_1', zone: 'Pierpont Inn', type: 'Spirit Box', text: 'High-frequency ultrasonic wail spike on Spirit Box in Room 103.' },
      { id: 'c7_2', zone: 'Lore Library', type: 'Lore', text: 'Celtic lore tome noting Banshees can only be slain with a gold blade.' },
      { id: 'c7_3', zone: 'Pierpont Inn', type: 'UV', text: 'Blood-drawn Celtic binding sigil under Room 103 bed.' }
    ],
    aiBehavior: {
      type: 'ranged_hexes',
      speed: 5.0,
      detectionRadius: 26,
      aggroRadius: 13,
      attackDamage: 27,
      specialMechanic: 'Emits disorienting sonic scream waves that blur vision and drain stamina.'
    },
    killRitual: {
      requiredItems: ['Gold Blade', 'Blood Sigil'],
      steps: [
        'Collect the consecrated Gold Blade from Bobby’s Panic Room.',
        'Lure the Banshee over the blood sigil and strike with the Gold Blade [LMB].'
      ],
      checkComplete: (state) => Boolean(state.bansheeSlain)
    }
  },
  {
    id: 8,
    title: 'Crossroads Hellhound',
    category: 'Ghosts',
    entity: 'Hellhound',
    zone: 'Main Street Crossroad',
    spawnPosition: new THREE.Vector3(0, 0, 20),
    journalLore: 'Ferocious invisible demonic hounds sent to collect souls when a 10-year crossroads deal expires. Invisible to the naked eye unless viewed through UV or scorched-oil glasses.',
    requiredClues: [
      { id: 'c8_1', zone: 'Main Street Crossroad', type: 'UV', text: 'Massive clawed pawprints glowing under UV light at the crossroads.' },
      { id: 'c8_2', zone: 'Main Street Crossroad', type: 'EMF-5', text: 'Sulfur residue & EMF-5 spike near buried crossroads tin box.' },
      { id: 'c8_3', zone: "Bobby's Panic Room", type: 'Lore', text: 'Bobby’s notes on using scorched-oil spectacles and goofer dust.' }
    ],
    aiBehavior: {
      type: 'invisible_stalker',
      speed: 6.4,
      detectionRadius: 32,
      aggroRadius: 16,
      attackDamage: 32,
      specialMechanic: 'Completely invisible unless player activates Slot 5 UV / Scorched-Oil Glasses or lightning flashes.'
    },
    killRitual: {
      requiredItems: ['UV / Scorched-Oil Glasses', 'Iron Crowbar', 'Goofer Dust'],
      steps: [
        'Equip Slot 5 (UV / Scorched-Oil Glasses) to reveal the invisible Hellhound.',
        'Trap it with Goofer Dust / Rock Salt and strike with Iron or Angel Blade [LMB].'
      ],
      checkComplete: (state) => Boolean(state.hellhoundSlain)
    }
  },

  // ==================== DEMONS & WITCHES (9–16) ====================
  {
    id: 9,
    title: 'Crossroads Demon',
    category: 'Demons & Witches',
    entity: 'Demonic Spirit',
    zone: 'Main Street Crossroad',
    spawnPosition: new THREE.Vector3(0, 0, 20),
    journalLore: 'A deal-making demon possessing a wandering Lebanon resident. Must be lured inside a painted Devil’s Trap and banished via Latin exorcism.',
    requiredClues: [
      { id: 'c9_1', zone: 'Main Street Crossroad', type: 'EMF-5', text: 'Heavy sulfur trace & EMF-5 buried beneath the central crossroads.' },
      { id: 'c9_2', zone: 'Main Street Diner', type: 'Spirit Box', text: 'Latin demonic whisper intercepted on Spirit Box.' },
      { id: 'c9_3', zone: 'Lore Library', type: 'Lore', text: 'Rituale Romanum exorcism incantation page bookmarked on desk.' }
    ],
    aiBehavior: {
      type: 'npc_possession',
      speed: 4.5,
      detectionRadius: 26,
      aggroRadius: 12,
      attackDamage: 26,
      specialMechanic: 'Possesses a wandering town NPC; immobilizes completely when lured onto a floor Devil’s Trap.'
    },
    killRitual: {
      requiredItems: ["Devil's Trap Chalk", 'Exorcism Journal'],
      steps: [
        'Draw a floor Devil’s Trap [E] and lure the possessed town NPC inside.',
        'Recite the Latin Exorcism from John’s Journal [E] to cast the demon back to Hell.'
      ],
      checkComplete: (state) => Boolean(state.demonExorcised)
    }
  },
  {
    id: 10,
    title: 'Black-Eyed Demon',
    category: 'Demons & Witches',
    entity: 'Demonic Spirit',
    zone: 'Main Street',
    spawnPosition: new THREE.Vector3(8, 0, 12),
    journalLore: 'A ruthless foot-soldier demon possessing a local host, wielding telekinesis and superhuman strength.',
    requiredClues: [
      { id: 'c10_1', zone: 'Main Street', type: 'EMF-5', text: 'Sulfur scorch marks & EMF-5 outside Biggerson’s Diner.' },
      { id: 'c10_2', zone: 'Pierpont Inn', type: 'UV', text: 'Black demonic smoke residue on Room 101 doorframe.' },
      { id: 'c10_3', zone: "Bobby's Panic Room", type: 'Lore', text: 'Demon-killing knife & exorcism cassette logged in Bobby’s panic room.' }
    ],
    aiBehavior: {
      type: 'npc_possession',
      speed: 5.0,
      detectionRadius: 28,
      aggroRadius: 14,
      attackDamage: 28,
      specialMechanic: 'Stalks Main Street in a possessed host and hurls telekinetic blasts.'
    },
    killRitual: {
      requiredItems: ["Devil's Trap", 'Ruby’s Knife / Exorcism'],
      steps: [
        'Trap the Black-Eyed Demon in a Devil’s Trap or stun with Holy Water.',
        'Perform the Latin Exorcism [E] or strike with the Demon-Killing Blade.'
      ],
      checkComplete: (state) => Boolean(state.demonExorcised)
    }
  },
  {
    id: 11,
    title: 'White-Eyed Demon',
    category: 'Demons & Witches',
    entity: 'Demonic Spirit',
    zone: "St. Jude's Church",
    spawnPosition: new THREE.Vector3(-96, 0, 38),
    journalLore: 'One of Lucifer’s oldest generals, capable of projecting searing white-light blasts. Immune to standard traps until 3 Enochian ward sigils are carved.',
    requiredClues: [
      { id: 'c11_1', zone: "St. Jude's Church", type: 'EMF-5', text: 'Blinding ozone & EMF-5 scorch pattern on St. Jude’s altar.' },
      { id: 'c11_2', zone: 'Lore Library', type: 'Lore', text: 'Men of Letters codex detailing 3 Enochian demon-suppression sigils.' },
      { id: 'c11_3', zone: "Bobby's Panic Room", type: 'UV', text: 'Enochian rib-cage ward template illuminated under UV.' }
    ],
    aiBehavior: {
      type: 'ranged_hexes',
      speed: 5.2,
      detectionRadius: 30,
      aggroRadius: 15,
      attackDamage: 35,
      specialMechanic: 'Fires white-hot demonic energy bolts; shielded until 3 Enochian sigils are activated.'
    },
    killRitual: {
      requiredItems: ['3 Enochian Sigils', 'Demon-Killing Blade'],
      steps: [
        'Activate all 3 Enochian Ward Sigils around St. Jude’s Church [E].',
        'Pierce the weakened White-Eyed Demon with the Demon-Killing Blade [LMB].'
      ],
      checkComplete: (state) => Boolean(state.enochianSigils >= 3 && state.bossSlain)
    }
  },
  {
    id: 12,
    title: 'Knight of Hell',
    category: 'Demons & Witches',
    entity: 'Knight of Hell',
    zone: "Bobby's Salvage Yard",
    spawnPosition: new THREE.Vector3(-76, 0, -82),
    journalLore: 'Hand-picked by Lucifer himself. Knights of Hell are immune to Ruby’s knife and exorcisms—only the First Blade can end them permanently.',
    requiredClues: [
      { id: 'c12_1', zone: "Bobby's Salvage Yard", type: 'EMF-5', text: 'Hellfire scorch marks & EMF-5 across wrecked junkyard vehicles.' },
      { id: 'c12_2', zone: "Bobby's Panic Room", type: 'Lore', text: 'Men of Letters dossier confirming the First Blade is locked inside Bobby’s Panic Room.' },
      { id: 'c12_3', zone: 'Old Cemetery', type: 'Spirit Box', text: 'Ancient Enochian war-chant echoing from the mausoleums.' }
    ],
    aiBehavior: {
      type: 'stalking',
      speed: 5.5,
      detectionRadius: 32,
      aggroRadius: 16,
      attackDamage: 38,
      specialMechanic: 'Relentlessly hunts players through the salvage yard; shrugs off standard weapons.'
    },
    killRitual: {
      requiredItems: ['The First Blade (Bobby’s Panic Room)'],
      steps: [
        'Enter Bobby’s Iron-Lined Panic Room and retrieve The First Blade [E].',
        'Strike the Knight of Hell with The First Blade [LMB].'
      ],
      checkComplete: (state) => Boolean(state.firstBladeUsed)
    }
  },
  {
    id: 13,
    title: 'Grand Coven Witch',
    category: 'Demons & Witches',
    entity: 'Grand Coven Witch',
    zone: 'Blackwater Ridge',
    spawnPosition: new THREE.Vector3(124, 0, -24),
    journalLore: 'A centuries-old Grand Coven practitioner drawing immortality from 4 hidden Hex Bags scattered across Lebanon.',
    requiredClues: [
      { id: 'c13_1', zone: 'Blackwater Cabin', type: 'UV', text: 'Glowing green necromantic altar circle inside Blackwater Cabin.' },
      { id: 'c13_2', zone: 'Lore Library', type: 'Lore', text: 'Grand Coven grimoire noting 4 Hex Bags anchor her invulnerability.' },
      { id: 'c13_3', zone: 'Pierpont Inn', type: 'EMF-5', text: 'Curse residue & EMF-5 near Room 103 bedframe.' }
    ],
    aiBehavior: {
      type: 'ranged_hexes',
      speed: 4.4,
      detectionRadius: 28,
      aggroRadius: 14,
      attackDamage: 28,
      specialMechanic: 'Casts green hex bolts and teleports away until all 4 Hex Bags are destroyed.'
    },
    killRitual: {
      requiredItems: ['UV Light', 'Witch-Killing Bullet (Impala Trunk)'],
      steps: [
        'Find and burn all 4 hidden Hex Bags across town [E].',
        'Fire a Witch-Killing Bullet from the Impala trunk [LMB] to finish her.'
      ],
      checkComplete: (state) => Boolean(state.hexBagsDestroyed >= 4 && state.witchSlain)
    }
  },
  {
    id: 14,
    title: 'Cursed Object Witch',
    category: 'Demons & Witches',
    entity: 'Grand Coven Witch',
    zone: 'Lore Library',
    spawnPosition: new THREE.Vector3(24, 0, -18),
    journalLore: 'A rogue hex-caster channeling lethal curses through antique relics hidden inside the Lebanon Lore Library.',
    requiredClues: [
      { id: 'c14_1', zone: 'Lore Library', type: 'EMF-5', text: 'Pulsing EMF-5 radiating from restricted occult shelves.' },
      { id: 'c14_2', zone: 'Lore Library', type: 'UV', text: 'Cursed blood-ink sigils etched onto the oak research desk.' },
      { id: 'c14_3', zone: 'Main Street Diner', type: 'Spirit Box', text: 'Whispered Latin hexes picked up near the diner booth.' }
    ],
    aiBehavior: {
      type: 'ranged_hexes',
      speed: 4.3,
      detectionRadius: 25,
      aggroRadius: 12,
      attackDamage: 25,
      specialMechanic: 'Inflicts slowness hexes when players enter the Lore Library.'
    },
    killRitual: {
      requiredItems: ['Witch-Killing Bullet', 'Lighter'],
      steps: [
        'Destroy the cursed relic inside the Lore Library [E].',
        'Eliminate the witch with a Witch-Killing Bullet [LMB].'
      ],
      checkComplete: (state) => Boolean(state.witchSlain)
    }
  },
  {
    id: 15,
    title: 'Hellhound Familiar',
    category: 'Demons & Witches',
    entity: 'Hellhound',
    zone: 'Old Cemetery',
    spawnPosition: new THREE.Vector3(-86, 0, -4),
    journalLore: 'A demonic beast bound as a witch’s familiar, guarding the Old Cemetery and stalking hunters under cover of invisibility.',
    requiredClues: [
      { id: 'c15_1', zone: 'Old Cemetery', type: 'UV', text: 'Glowing canine tracks & witch-sigil collar found near Plot #41.' },
      { id: 'c15_2', zone: 'Old Cemetery', type: 'EMF-5', text: 'Sulfurous mist & EMF-5 spike outside the South Mausoleum.' },
      { id: 'c15_3', zone: "Bobby's Panic Room", type: 'Lore', text: 'Scorched-oil glasses recipe for spotting bound familiars.' }
    ],
    aiBehavior: {
      type: 'invisible_stalker',
      speed: 6.1,
      detectionRadius: 30,
      aggroRadius: 15,
      attackDamage: 30,
      specialMechanic: 'Invisible unless Slot 5 UV / Scorched-Oil Glasses are active.'
    },
    killRitual: {
      requiredItems: ['UV / Scorched-Oil Glasses', 'Iron Crowbar'],
      steps: [
        'Reveal the Hellhound Familiar with Slot 5 UV / Scorched-Oil Glasses.',
        'Destroy its binding hex bag and strike with Iron or Angel Blade [LMB].'
      ],
      checkComplete: (state) => Boolean(state.hellhoundSlain)
    }
  },
  {
    id: 16,
    title: 'Acheri Demon',
    category: 'Demons & Witches',
    entity: 'Demonic Spirit',
    zone: 'Main Street Diner',
    spawnPosition: new THREE.Vector3(24, 0, 34),
    journalLore: 'A mountain-shadow demon that spreads feverish hallucinations and lures victims into dark alleys.',
    requiredClues: [
      { id: 'c16_1', zone: 'Main Street Diner', type: 'EMF-5', text: 'Cold shadow distortion & EMF-5 by the diner kitchen.' },
      { id: 'c16_2', zone: 'Main Street', type: 'UV', text: 'Small ash footprints leading from Main Street toward the creek.' },
      { id: 'c16_3', zone: 'Lore Library', type: 'Lore', text: 'Folklore entry noting Acheri demons recoil from pure iron and exorcisms.' }
    ],
    aiBehavior: {
      type: 'teleporting',
      speed: 4.9,
      detectionRadius: 26,
      aggroRadius: 12,
      attackDamage: 25,
      specialMechanic: 'Vanishes into shadows when hit with flashlight beam and flanks from behind.'
    },
    killRitual: {
      requiredItems: ['Iron Crowbar', 'Exorcism Journal'],
      steps: [
        'Disrupt its shadow form with Iron strikes [LMB].',
        'Complete the Latin Exorcism in John’s Journal [E].'
      ],
      checkComplete: (state) => Boolean(state.demonExorcised)
    }
  },

  // ==================== MONSTERS (17–24) ====================
  {
    id: 17,
    title: 'The Wendigo',
    category: 'Monsters',
    entity: 'Wendigo',
    zone: 'Blackwater Ridge',
    spawnPosition: new THREE.Vector3(128, 0, 12),
    journalLore: 'Once human, transformed by cannibalism in the freezing woods into a hyper-fast apex predator. Mimics human voices to lure prey and is completely bulletproof—only fire can kill it.',
    requiredClues: [
      { id: 'c17_1', zone: 'Blackwater Ridge', type: 'Spirit Box', text: 'Mimicked distress call ("Help me! Over here!") echoing through the pines.' },
      { id: 'c17_2', zone: 'Blackwater Cabin', type: 'UV', text: 'Deep 4-talon claw gashes & UV saliva traces on the cabin door.' },
      { id: 'c17_3', zone: 'Blackwater Bridge', type: 'EMF-5', text: 'Sudden 20-degree thermal drop & erratic reading near the creek.' }
    ],
    aiBehavior: {
      type: 'mimicry',
      speed: 6.8,
      detectionRadius: 36,
      aggroRadius: 18,
      attackDamage: 36,
      specialMechanic: 'Projects fake teammate/victim voice lures in the forest; completely immune to standard bullets.'
    },
    killRitual: {
      requiredItems: ['Flare Gun (Impala Trunk)'],
      steps: [
        'Retrieve the Flare Gun from the 1967 Impala trunk [E].',
        'Track the Wendigo in Blackwater Ridge and incinerate it with a Flare Gun shot [LMB].'
      ],
      checkComplete: (state) => Boolean(state.wendigoBurned)
    }
  },
  {
    id: 18,
    title: 'Nest Vampire',
    category: 'Monsters',
    entity: 'Vampire',
    zone: "Bobby's Salvage Yard",
    spawnPosition: new THREE.Vector3(-72, 0, -78),
    journalLore: 'Nocturnal blood-feeders nesting inside wrecked vehicles at Bobby’s Salvage Yard. Dead Man’s Blood paralyzes them; only decapitation with a machete ends the hunt.',
    requiredClues: [
      { id: 'c18_1', zone: "Bobby's Salvage Yard", type: 'UV', text: 'UV-reactive blood drops & double-fang puncture marks near wrecked van.' },
      { id: 'c18_2', zone: 'Main Street', type: 'EMF-5', text: 'Abduction struggle marks along the salvage yard spur road.' },
      { id: 'c18_3', zone: "Bobby's Panic Room", type: 'Lore', text: 'Vial of Dead Man’s Blood & tempered steel machete stored in Bobby’s yard.' }
    ],
    aiBehavior: {
      type: 'stalking',
      speed: 6.2,
      detectionRadius: 30,
      aggroRadius: 15,
      attackDamage: 30,
      specialMechanic: 'Sprints in rapid bursts between junkyard wrecks.'
    },
    killRitual: {
      requiredItems: ["Dead Man's Blood Syringe", 'Machete'],
      steps: [
        'Inject or splash the Vampire with Dead Man’s Blood to paralyze it.',
        'Execute a decapitating strike with the Machete [LMB].'
      ],
      checkComplete: (state) => Boolean(state.vampireDecapitated)
    }
  },
  {
    id: 19,
    title: 'Werewolf',
    category: 'Monsters',
    entity: 'Skinwalker',
    zone: 'Blackwater Ridge',
    spawnPosition: new THREE.Vector3(116, 0, 44),
    journalLore: 'Lunar lycanthropes that transform under the full moon and tear out the hearts of victims. Pure silver bullets to the heart are fatal.',
    requiredClues: [
      { id: 'c19_1', zone: 'Blackwater Ridge', type: 'UV', text: 'Bipedal wolf tracks & silver-allergy burn marks on pine bark.' },
      { id: 'c19_2', zone: 'Old Cemetery', type: 'EMF-5', text: 'Mangled remains found behind the West Mausoleum.' },
      { id: 'c19_3', zone: 'Lore Library', type: 'Lore', text: 'Lunar cycle chart linking attacks to tonight’s full moon.' }
    ],
    aiBehavior: {
      type: 'stalking',
      speed: 6.5,
      detectionRadius: 34,
      aggroRadius: 17,
      attackDamage: 34,
      specialMechanic: 'Howls before charging at high speed through the forest.'
    },
    killRitual: {
      requiredItems: ['Silver Bullets (Impala Trunk)'],
      steps: [
        'Load Silver Bullets from the 1967 Impala trunk [E].',
        'Shoot the Werewolf in the heart with Silver Rounds [LMB].'
      ],
      checkComplete: (state) => Boolean(state.silverKill)
    }
  },
  {
    id: 20,
    title: 'Shapeshifter',
    category: 'Monsters',
    entity: 'Shapeshifter',
    zone: 'Main Street',
    spawnPosition: new THREE.Vector3(12, 0, 22),
    journalLore: 'A biological mimic that sheds its skin to assume the exact appearance, voice, and gear of a co-op teammate. Watch for retinal flare under UV light!',
    requiredClues: [
      { id: 'c20_1', zone: 'Main Street Diner', type: 'UV', text: 'Discarded pile of shed human skin behind Biggerson’s Diner.' },
      { id: 'c20_2', zone: 'Pierpont Inn', type: 'EMF-5', text: 'Retinal camera flare & erratic EMF-5 outside Room 102.' },
      { id: 'c20_3', zone: 'Lore Library', type: 'Lore', text: 'Hunter report warning Shapeshifters impersonate squadmates to ambush.' }
    ],
    aiBehavior: {
      type: 'mimicry',
      speed: 5.4,
      detectionRadius: 32,
      aggroRadius: 8,
      attackDamage: 30,
      specialMechanic: 'Disguises as your co-op teammate (Dean/Sam/Castiel); eyes flare silver-white under UV beam!'
    },
    killRitual: {
      requiredItems: ['UV Light / Camera', 'Silver Knife or Silver Bullets'],
      steps: [
        'Expose the Shapeshifter disguise using Slot 5 UV Light (watch for retinal flare).',
        'Strike its heart with Silver Bullets or a Silver Blade [LMB].'
      ],
      checkComplete: (state) => Boolean(state.silverKill)
    }
  },
  {
    id: 21,
    title: 'Skinwalker',
    category: 'Monsters',
    entity: 'Skinwalker',
    zone: 'Old Cemetery',
    spawnPosition: new THREE.Vector3(-94, 0, -14),
    journalLore: 'Canine cousins of the werewolf capable of shifting at will without a full moon, infiltrating towns as stray black dogs.',
    requiredClues: [
      { id: 'c21_1', zone: 'Old Cemetery', type: 'UV', text: 'Pawprints transitioning mid-stride into human boot prints.' },
      { id: 'c21_2', zone: "Bobby's Salvage Yard", type: 'EMF-5', text: 'Torn collar & sulfur-free biological trace near yard gate.' },
      { id: 'c21_3', zone: 'Lore Library', type: 'Lore', text: 'Men of Letters note: Skinwalkers die to silver just like werewolves.' }
    ],
    aiBehavior: {
      type: 'stalking',
      speed: 6.3,
      detectionRadius: 30,
      aggroRadius: 15,
      attackDamage: 31,
      specialMechanic: 'Circles cemetery headstones before lunging from low cover.'
    },
    killRitual: {
      requiredItems: ['Silver Bullets (Impala Trunk)'],
      steps: [
        'Equip Silver Rounds from the Impala trunk [E].',
        'Eliminate the Skinwalker with Silver Bullets [LMB].'
      ],
      checkComplete: (state) => Boolean(state.silverKill)
    }
  },
  {
    id: 22,
    title: 'Rugaru',
    category: 'Monsters',
    entity: 'Rugaru',
    zone: 'Blackwater Cabin',
    spawnPosition: new THREE.Vector3(134, 0, -36),
    journalLore: 'A cursed bloodline condition where normal humans are overtaken by an insatiable hunger for human flesh, mutating into a monstrous carnivore.',
    requiredClues: [
      { id: 'c22_1', zone: 'Blackwater Cabin', type: 'UV', text: 'Gnawed bones & UV bio-luminescent saliva inside Blackwater Cabin.' },
      { id: 'c22_2', zone: 'Main Street Diner', type: 'EMF-5', text: 'Witness log of a local woodsman devouring raw meat at the diner.' },
      { id: 'c22_3', zone: 'Lore Library', type: 'Lore', text: 'John’s note: "Once a Rugaru feeds on human flesh, only fire stops it."' }
    ],
    aiBehavior: {
      type: 'stalking',
      speed: 5.8,
      detectionRadius: 28,
      aggroRadius: 15,
      attackDamage: 33,
      specialMechanic: 'Guards Blackwater Cabin aggressively and resists blunt melee.'
    },
    killRitual: {
      requiredItems: ['Flare Gun (Impala Trunk)'],
      steps: [
        'Grab the Flare Gun from the 1967 Impala trunk [E].',
        'Burn the Rugaru with a direct Flare Gun shot [LMB].'
      ],
      checkComplete: (state) => Boolean(state.wendigoBurned)
    }
  },
  {
    id: 23,
    title: 'Djinn',
    category: 'Monsters',
    entity: 'Djinn',
    zone: "Bobby's Salvage Yard",
    spawnPosition: new THREE.Vector3(-80, 0, -74),
    journalLore: 'Blue-tattooed predators that poison victims with a hallucinogenic touch, trapping them in vivid blue dream-worlds while slowly draining their blood.',
    requiredClues: [
      { id: 'c23_1', zone: "Bobby's Salvage Yard", type: 'UV', text: 'Glowing cyan dermal pattern imprint on a scrapyard door.' },
      { id: 'c23_2', zone: 'Pierpont Inn', type: 'EMF-5', text: 'Comatose victim pulse & EMF-5 inside Room 103.' },
      { id: 'c23_3', zone: "Bobby's Panic Room", type: 'Lore', text: 'Recipe for dipping a silver knife in lamb’s blood to slay a Djinn.' }
    ],
    aiBehavior: {
      type: 'dream_shader',
      speed: 4.9,
      detectionRadius: 28,
      aggroRadius: 14,
      attackDamage: 26,
      specialMechanic: 'Triggers a hypnotic blue dream-hallucination screen shader & movement drag when nearby!'
    },
    killRitual: {
      requiredItems: ["Silver Knife dipped in Lamb's Blood"],
      steps: [
        'Coat the Silver Knife in Lamb’s Blood inside Bobby’s Panic Room [E].',
        'Fight through the blue dream hallucination and stab the Djinn [LMB].'
      ],
      checkComplete: (state) => Boolean(state.djinnSlain)
    }
  },
  {
    id: 24,
    title: 'Ghoul',
    category: 'Monsters',
    entity: 'Ghoul',
    zone: 'Old Cemetery',
    spawnPosition: new THREE.Vector3(-98, 0, -16),
    journalLore: 'Nocturnal scavengers that tunnel beneath cemeteries, consume corpses, and temporarily take on the memories and face of the dead.',
    requiredClues: [
      { id: 'c24_1', zone: 'Old Cemetery', type: 'UV', text: 'Freshly excavated grave tunnel & UV claw marks at Plot #53.' },
      { id: 'c24_2', zone: 'Old Cemetery', type: 'EMF-5', text: 'Subterranean movement & EMF reading near the South Mausoleum.' },
      { id: 'c24_3', zone: 'Lore Library', type: 'Lore', text: 'Bestiary entry: Destroy or decapitate the head to kill a Ghoul.' }
    ],
    aiBehavior: {
      type: 'stalking',
      speed: 5.6,
      detectionRadius: 26,
      aggroRadius: 14,
      attackDamage: 28,
      specialMechanic: 'Emerges from dug graves in St. Jude’s Cemetery.'
    },
    killRitual: {
      requiredItems: ['Iron Crowbar / Machete'],
      steps: [
        'Locate the Ghoul feeding near the open graves in St. Jude’s Cemetery.',
        'Land a decisive headshot or decapitating strike [LMB].'
      ],
      checkComplete: (state) => Boolean(state.ghoulSlain)
    }
  },

  // ==================== COSMIC & PAGAN (25–30) ====================
  {
    id: 25,
    title: 'Pagan Scarecrow God',
    category: 'Cosmic & Pagan',
    entity: 'Pagan Deity',
    zone: 'Blackwater Ridge',
    spawnPosition: new THREE.Vector3(122, 0, 52),
    journalLore: 'An ancient Norse Vanir harvest deity bound to a sacred evergreen tree in Blackwater Ridge, demanding annual blood sacrifices.',
    requiredClues: [
      { id: 'c25_1', zone: 'Blackwater Ridge', type: 'UV', text: 'Norse Vanir blood runes carved into the Sacred Evergreen Tree.' },
      { id: 'c25_2', zone: 'Blackwater Cabin', type: 'EMF-5', text: 'Woven straw talisman & EMF-5 on the cabin hearth.' },
      { id: 'c25_3', zone: 'Lore Library', type: 'Lore', text: 'Pagan mythology volume: "Burn the sacred tree to sever the Vanir’s power."' }
    ],
    aiBehavior: {
      type: 'stalking',
      speed: 5.1,
      detectionRadius: 30,
      aggroRadius: 15,
      attackDamage: 32,
      specialMechanic: 'Moves rapidly whenever not directly illuminated; wields a curved harvest sickle.'
    },
    killRitual: {
      requiredItems: ['Flare Gun / Lighter'],
      steps: [
        'Locate the Sacred Evergreen Tree in the Blackwater Ridge clearing.',
        'Set the Sacred Tree ablaze [E] to banish the Scarecrow God.'
      ],
      checkComplete: (state) => Boolean(state.sacredTreeBurned)
    }
  },
  {
    id: 26,
    title: 'Trickster / Loki',
    category: 'Cosmic & Pagan',
    entity: 'Trickster',
    zone: 'Pierpont Inn',
    spawnPosition: new THREE.Vector3(-22, 0, 72),
    journalLore: 'A reality-warping demigod who conjures urban legends, sweet treats, and identical decoy clones to toy with hunters.',
    requiredClues: [
      { id: 'c26_1', zone: 'Pierpont Inn', type: 'EMF-5', text: 'Impossible spatial anomaly & EMF-5 outside Room 102.' },
      { id: 'c26_2', zone: 'Main Street Diner', type: 'UV', text: 'Ectoplasmic sugar wrappers & reality distortion traces.' },
      { id: 'c26_3', zone: 'Lore Library', type: 'Lore', text: 'Trickster lore: Only a wooden stake dipped in blood pierces his real form.' }
    ],
    aiBehavior: {
      type: 'mimicry',
      speed: 5.5,
      detectionRadius: 30,
      aggroRadius: 13,
      attackDamage: 26,
      specialMechanic: 'Spawns 3 fake decoy clones around the Pierpont Inn parking lot to confuse hunters!'
    },
    killRitual: {
      requiredItems: ['Wooden Stake Dipped in Blood'],
      steps: [
        'Use EMF Reader (Slot 2) to distinguish the real Trickster from his decoys.',
        'Pierce the true Trickster with the Blood-Dipped Wooden Stake [LMB].'
      ],
      checkComplete: (state) => Boolean(state.tricksterStaked)
    }
  },
  {
    id: 27,
    title: 'Leviathan',
    category: 'Cosmic & Pagan',
    entity: 'Leviathan',
    zone: 'Main Street Diner',
    spawnPosition: new THREE.Vector3(24, 0, 34),
    journalLore: 'Primordial Purgatory apex predators wearing human business suits. Standard weapons fail; Borax burns their flesh, and only the Bone of a Righteous Mortal washed in three bloods can kill them.',
    requiredClues: [
      { id: 'c27_1', zone: 'Main Street Diner', type: 'UV', text: 'Thick black Purgatory ooze dripping behind Biggerson’s Diner counter.' },
      { id: 'c27_2', zone: 'Lore Library', type: 'Lore', text: 'Word of God tablet translation: "Bone of a Righteous Mortal + Borax."' },
      { id: 'c27_3', zone: "Bobby's Panic Room", type: 'EMF-5', text: 'Borax chemical spray & Righteous Bone stored in Bobby’s Panic Room.' }
    ],
    aiBehavior: {
      type: 'stalking',
      speed: 5.6,
      detectionRadius: 32,
      aggroRadius: 15,
      attackDamage: 36,
      specialMechanic: 'Splits head open into a lamprey maw; slowed and burned by Borax.'
    },
    killRitual: {
      requiredItems: ['Borax', 'Bone of a Righteous Mortal'],
      steps: [
        'Douse the Leviathan with Borax from Bobby’s Panic Room.',
        'Strike it with the Bone of a Righteous Mortal [LMB].'
      ],
      checkComplete: (state) => Boolean(state.leviathanSlain)
    }
  },
  {
    id: 28,
    title: 'Shtriga',
    category: 'Cosmic & Pagan',
    entity: 'Grand Coven Witch',
    zone: 'Pierpont Inn',
    spawnPosition: new THREE.Vector3(-29, 0, 82),
    journalLore: 'An inverted-cross spirit-witch that feeds on the life force of sleeping guests at the Pierpont Inn. Invulnerable except while actively feeding, when consecrated iron rounds can kill it.',
    requiredClues: [
      { id: 'c28_1', zone: 'Pierpont Inn', type: 'UV', text: 'Inverted cross burn mark on Room 101 windowsill.' },
      { id: 'c28_2', zone: 'Pierpont Inn', type: 'EMF-5', text: 'Drained vitality signature & EMF-5 in Room 101.' },
      { id: 'c28_3', zone: 'Lore Library', type: 'Lore', text: 'John Winchester’s 1989 Fort Douglas journal entry on consecrated iron rounds.' }
    ],
    aiBehavior: {
      type: 'ranged_hexes',
      speed: 5.0,
      detectionRadius: 26,
      aggroRadius: 12,
      attackDamage: 29,
      specialMechanic: 'Drains player vitality at close range; vulnerable during feeding channel.'
    },
    killRitual: {
      requiredItems: ['Consecrated Iron Rounds (Impala Trunk)'],
      steps: [
        'Load Consecrated Iron Rounds from the Impala trunk [E].',
        'Shoot the Shtriga while it channels its life-drain attack [LMB].'
      ],
      checkComplete: (state) => Boolean(state.shtrigaSlain)
    }
  },
  {
    id: 29,
    title: 'Siren',
    category: 'Cosmic & Pagan',
    entity: 'Siren',
    zone: 'Main Street Diner',
    spawnPosition: new THREE.Vector3(18, 0, 34),
    journalLore: 'A hypnotic creature that secretes oxytocin venom through skin contact, charming hunters into turning against their own teammates.',
    requiredClues: [
      { id: 'c29_1', zone: 'Main Street Diner', type: 'UV', text: 'Iridescent oxytocin residue on a glass at Biggerson’s Diner.' },
      { id: 'c29_2', zone: 'Pierpont Inn', type: 'Spirit Box', text: 'Mesmerizing harmonic hum captured on Spirit Box.' },
      { id: 'c29_3', zone: 'Lore Library', type: 'Lore', text: 'Greek text: "Only a bronze dagger coated in the blood of the charmed breaks the spell."' }
    ],
    aiBehavior: {
      type: 'charm_teammate',
      speed: 5.2,
      detectionRadius: 28,
      aggroRadius: 14,
      attackDamage: 24,
      specialMechanic: 'Charms one co-op teammate to turn hostile until broken or the Siren is stabbed!'
    },
    killRitual: {
      requiredItems: ['Bronze Dagger Coated in Blood'],
      steps: [
        'Coat the Bronze Dagger in blood (from Bobby’s Panic Room or a charmed hunter).',
        'Stab the Siren with the Bronze Dagger [LMB] to break the charm.'
      ],
      checkComplete: (state) => Boolean(state.sirenSlain)
    }
  },
  {
    id: 30,
    title: 'Rogue Angel / Grigori',
    category: 'Cosmic & Pagan',
    entity: 'Knight of Hell',
    zone: "St. Jude's Church",
    spawnPosition: new THREE.Vector3(-96, 0, 38),
    journalLore: 'Tamiel, a fallen Grigori watcher angel hiding in Lebanon and feeding on human souls. Only an Angel Blade can pierce celestial armor.',
    requiredClues: [
      { id: 'c30_1', zone: "St. Jude's Church", type: 'UV', text: 'Burned-in feathered wing shadows scorched onto St. Jude’s stone floor.' },
      { id: 'c30_2', zone: "St. Jude's Church", type: 'EMF-5', text: 'Blinding celestial resonance & EMF-5 at the church altar.' },
      { id: 'c30_3', zone: 'Lore Library', type: 'Lore', text: 'Men of Letters scroll on the Grigori Watchers and Angel Blade vulnerability.' }
    ],
    aiBehavior: {
      type: 'teleporting',
      speed: 5.8,
      detectionRadius: 34,
      aggroRadius: 16,
      attackDamage: 38,
      specialMechanic: 'Smites nearby hunters with blinding celestial shockwaves; only harmed by an Angel Blade.'
    },
    killRitual: {
      requiredItems: ['Angel Blade (Castiel or Bobby’s Panic Room)'],
      steps: [
        'Wield an Angel Blade (Castiel’s sidearm or retrieved from Bobby’s Panic Room).',
        'Strike the Rogue Angel with the Angel Blade [LMB] to banish its grace.'
      ],
      checkComplete: (state) => Boolean(state.angelBladeKill)
    }
  }
];

/**
 * Helper to look up a case by numeric ID (1–30), defaulting to Case #1.
 */
// ============================================================================
// LOBBY-SAFE SERIALIZABLE PROJECTION OF CASES_DATA
// Single source of truth: index.html's lobby UI consumes window.CASES_LOBBY,
// which is derived directly from CASES_DATA below. Never duplicate case data.
// ============================================================================

// Normalize: expose killRitual.steps as top-level `steps` so UI/objective code
// (main.js startMission) always finds a valid array.
CASES_DATA.forEach((c) => {
  if (!Array.isArray(c.steps) && c.killRitual && Array.isArray(c.killRitual.steps)) {
    c.steps = c.killRitual.steps;
  }
});

export const CASES_LOBBY = CASES_DATA.map((c) => ({
  id: c.id,
  title: c.title,
  category: c.category,
  entity: c.entity,
  zone: c.zone,
  brief: (c.journalLore || '').split('. ')[0].trim() + '.',
}));

export function getCaseById(id) {
  return CASES_DATA.find((c) => c.id === Number(id)) || CASES_DATA[0];
}
