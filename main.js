import * as THREE from 'three';
import { WorldBuilder, colliders, zoneLocations } from './world.js';
import { HunterRig } from './characters.js';
import { CASES_DATA, createMonsterMesh, getCaseById } from './cases.js';

// ============================================================================
// 1. PROCEDURAL WEBAUDIO HORROR & FOLEY ENGINE (Zero External Audio Files)
// ============================================================================
class HorrorAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.noiseBuffer = null;
    this.droneOscA = null;
    this.droneOscB = null;
    this.droneFilter = null;
    this.droneGain = null;
    this.isInitialized = false;
  }

  init() {
    if (this.isInitialized) {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.72;
    this.masterGain.connect(this.ctx.destination);

    // Pre-generate 2 seconds of white noise for footsteps, static, thunder & blasts
    const sampleRate = this.ctx.sampleRate;
    const length = sampleRate * 2;
    this.noiseBuffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = this.noiseBuffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    this._startHorrorDrone();
    this.isInitialized = true;
  }

  _startHorrorDrone() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    this.droneOscA = this.ctx.createOscillator();
    this.droneOscB = this.ctx.createOscillator();
    this.droneOscA.type = 'sawtooth';
    this.droneOscB.type = 'triangle';
    this.droneOscA.frequency.setValueAtTime(41.2, now); // Low E1
    this.droneOscB.frequency.setValueAtTime(43.65, now); // Dissonant beating

    this.droneFilter = this.ctx.createBiquadFilter();
    this.droneFilter.type = 'lowpass';
    this.droneFilter.frequency.setValueAtTime(95, now);
    this.droneFilter.Q.value = 3.5;

    this.droneGain = this.ctx.createGain();
    this.droneGain.gain.setValueAtTime(0.055, now);

    this.droneOscA.connect(this.droneFilter);
    this.droneOscB.connect(this.droneFilter);
    this.droneFilter.connect(this.droneGain);
    this.droneGain.connect(this.masterGain);

    this.droneOscA.start(now);
    this.droneOscB.start(now);
  }

  updateAmbience(dangerRatio = 0) {
    if (!this.isInitialized || !this.ctx) return;
    const now = this.ctx.currentTime;
    const clamped = Math.max(0, Math.min(1, dangerRatio));
    this.droneFilter.frequency.setTargetAtTime(90 + clamped * 210, now, 0.25);
    this.droneGain.gain.setTargetAtTime(0.05 + clamped * 0.14, now, 0.25);
  }

  playFootstep(surface = 'grass', isSprinting = false, isCrouching = false) {
    if (!this.isInitialized || !this.ctx) return;
    const now = this.ctx.currentTime;
    const volScale = isCrouching ? 0.28 : isSprinting ? 1.0 : 0.62;

    if (surface === 'wood') {
      // Hollow wooden porch / bridge / cabin plank knock
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      const baseFreq = 128 + Math.random() * 24;
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(58, now + 0.09);

      gain.gain.setValueAtTime(0.24 * volScale, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.12);
    } else if (surface === 'gravel') {
      // Crunchy gravel stones
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1400 + Math.random() * 500, now);
      filter.Q.value = 1.4;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.22 * volScale, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      src.start(now, Math.random() * 1.2, 0.14);
    } else if (surface === 'asphalt') {
      // Heavy boot heel tap on cracked road
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(165 + Math.random() * 20, now);
      osc.frequency.exponentialRampToValueAtTime(48, now + 0.065);

      gain.gain.setValueAtTime(0.22 * volScale, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.08);
    } else {
      // Damp nocturnal grass / forest floor rustle
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(2200 + Math.random() * 600, now);
      filter.Q.value = 0.9;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.15 * volScale, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      src.start(now, Math.random() * 1.4, 0.13);
    }
  }

  playEMFClick(level = 2) {
    if (!this.isInitialized || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(1800 + level * 260, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.024);

    gain.gain.setValueAtTime(0.08 + level * 0.018, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.028);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.03);
  }

  playRadioStatic(duration = 0.45, hasSpiritVoice = false) {
    if (!this.isInitialized || !this.ctx) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1350, now);
    filter.Q.value = 1.6;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start(now, Math.random(), duration);

    if (hasSpiritVoice) {
      // Eerie EVP formant whisper
      const vOsc = this.ctx.createOscillator();
      const vGain = this.ctx.createGain();
      vOsc.type = 'sawtooth';
      vOsc.frequency.setValueAtTime(145, now + 0.06);
      vOsc.frequency.linearRampToValueAtTime(98, now + duration * 0.85);
      vGain.gain.setValueAtTime(0.09, now + 0.06);
      vGain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      vOsc.connect(vGain);
      vGain.connect(this.masterGain);
      vOsc.start(now + 0.06);
      vOsc.stop(now + duration);
    }
  }

  playJumpScareStinger() {
    if (!this.isInitialized || !this.ctx) return;
    const now = this.ctx.currentTime;
    // Dissonant psycho-horror violin cluster
    const freqs = [466.16, 493.88, 659.25, 932.33];
    freqs.forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = idx % 2 === 0 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(f * 1.04, now);
      osc.frequency.exponentialRampToValueAtTime(f * 0.94, now + 0.85);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.11, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.95);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 1.0);
    });
  }

  playThunder() {
    if (!this.isInitialized || !this.ctx) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, now);
    filter.frequency.exponentialRampToValueAtTime(65, now + 1.8);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.38, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.95);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start(now, 0, 2.0);
  }

  playShotgunBlast(isFlare = false) {
    if (!this.isInitialized || !this.ctx) return;
    const now = this.ctx.currentTime;

    // Punchy low-end concussion
    const osc = this.ctx.createOscillator();
    const oGain = this.ctx.createGain();
    osc.type = isFlare ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(isFlare ? 320 : 135, now);
    osc.frequency.exponentialRampToValueAtTime(28, now + 0.28);
    oGain.gain.setValueAtTime(0.5, now);
    oGain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc.connect(oGain);
    oGain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.32);

    // Wide-band blast tail
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = isFlare ? 'bandpass' : 'lowpass';
    filter.frequency.setValueAtTime(isFlare ? 1600 : 1900, now);
    filter.frequency.exponentialRampToValueAtTime(180, now + 0.55);

    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(0.48, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

    src.connect(filter);
    filter.connect(nGain);
    nGain.connect(this.masterGain);
    src.start(now, 0, 0.62);
  }

  playMeleeSwing() {
    if (!this.isInitialized || !this.ctx) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(550, now);
    filter.frequency.exponentialRampToValueAtTime(180, now + 0.16);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start(now, 0.2, 0.19);
  }

  playSaltDraw() {
    if (!this.isInitialized || !this.ctx) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(3200, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start(now, 0.1, 0.25);
  }
}

// ============================================================================
// 2. FLOATING 3D NAMEPLATE SPRITE HELPER FOR CO-OP TEAMMATES
// ============================================================================
function createNameplateSprite(nameText, subtitle = '') {
  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 84;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = 'rgba(8, 11, 18, 0.72)';
  ctx.strokeStyle = 'rgba(217, 138, 43, 0.75)';
  ctx.lineWidth = 3;
  ctx.fillRect(10, 10, 300, 64);
  ctx.strokeRect(10, 10, 300, 64);

  ctx.font = 'bold 26px Courier New';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f5efe4';
  ctx.fillText(nameText, 160, subtitle ? 40 : 50);

  if (subtitle) {
    ctx.font = 'bold 17px Courier New';
    ctx.fillStyle = subtitle.includes('DOWNED') ? '#ef4444' : '#d98a2b';
    ctx.fillText(subtitle, 160, 64);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: true });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(1.6, 0.42, 1);
  return sprite;
}

// ============================================================================
// 3. PEERJS REAL-TIME CO-OP NETWORK MANAGER
// ============================================================================
class CoOpNetworkManager {
  constructor(game) {
    this.game = game;
    this.peer = null;
    this.isHost = false;
    this.roomCode = '';
    this.connections = new Map(); // peerId -> DataConnection
    this.remotePlayers = new Map(); // peerId -> { rig, nameplate, targetPos, targetYaw, targetPitch, state }
    this.syncTimer = 0;
  }

  hostRoom(roomCode) {
    this.cleanup();
    this.isHost = true;
    this.roomCode = roomCode;

    if (typeof window.Peer === 'undefined') {
      window.GameUI?.setNetStatus('PeerJS unavailable offline — running in Solo mode.');
      return;
    }

    const peerId = `SPN-${roomCode}`;
    window.GameUI?.setNetStatus(`Initializing Co-Op room ${roomCode}...`);
    this.peer = new window.Peer(peerId);

    this.peer.on('open', () => {
      window.GameUI?.setNetStatus(`Room ${roomCode} LIVE! Share code with friends.`);
    });

    this.peer.on('connection', (conn) => {
      this._setupConnection(conn);
    });

    this.peer.on('error', (err) => {
      window.GameUI?.setNetStatus(`Network note: ${err.type || err.message}`);
    });
  }

  joinRoom(roomCode) {
    this.cleanup();
    this.isHost = false;
    this.roomCode = roomCode;

    if (typeof window.Peer === 'undefined') {
      window.GameUI?.setNetStatus('PeerJS unavailable offline.');
      return;
    }

    window.GameUI?.setNetStatus(`Connecting to Impala squad ${roomCode}...`);
    this.peer = new window.Peer();

    this.peer.on('open', () => {
      const hostId = `SPN-${roomCode}`;
      const conn = this.peer.connect(hostId, { reliable: true });
      this._setupConnection(conn);
    });

    this.peer.on('error', (err) => {
      window.GameUI?.setNetStatus(`Could not join ${roomCode}: ${err.type || err.message}`);
    });
  }

  _setupConnection(conn) {
    conn.on('open', () => {
      this.connections.set(conn.peer, conn);
      window.GameUI?.setNetStatus(`Connected to ${conn.peer}!`);
      window.GameUI?.showToast('HUNTER JOINED THE SQUAD');

      // Send initial handshake with character & active case
      conn.send({
        type: 'hello',
        character: this.game.localCharacter,
        caseId: this.game.activeCase.id,
        difficulty: this.game.difficulty
      });

      if (this.isHost) {
        // Sync existing drawn rings/traps and discovered clues to late joiner
        conn.send({
          type: 'world_snapshot',
          caseId: this.game.activeCase.id,
          difficulty: this.game.difficulty,
          discoveredClues: [...this.game.discoveredClueIds],
          wards: this.game.wards.map((w) => ({
            id: w.id,
            kind: w.kind,
            x: w.position.x,
            y: w.position.y,
            z: w.position.z
          })),
          ritualState: this.game.ritualState
        });
      }
      this._refreshSquadHUD();
    });

    conn.on('data', (msg) => {
      this._handleMessage(conn.peer, msg);
    });

    conn.on('close', () => {
      this.connections.delete(conn.peer);
      const remote = this.remotePlayers.get(conn.peer);
      if (remote) {
        this.game.scene.remove(remote.rig.root);
        this.remotePlayers.delete(conn.peer);
      }
      this._refreshSquadHUD();
      window.GameUI?.showToast('A hunter disconnected from the hunt.');
    });
  }

  _handleMessage(peerId, msg) {
    if (!msg || typeof msg !== 'object') return;

    if (msg.type === 'hello') {
      this._ensureRemoteAvatar(peerId, msg.character || 'sam');
      if (!this.isHost && msg.caseId && !this.game.isRunning) {
        const joinedCase = getCaseById(msg.caseId);
        this.game.startMission({
          character: this.game.localCharacter,
          difficulty: msg.difficulty || 'hunter',
          caseData: joinedCase,
          fromNetworkJoin: true
        });
      }
      this._refreshSquadHUD();
    } else if (msg.type === 'player_state') {
      const remote = this._ensureRemoteAvatar(peerId, msg.character || 'sam');
      remote.targetPos.set(msg.x, msg.y, msg.z);
      remote.targetYaw = msg.yaw;
      remote.targetPitch = msg.pitch;
      remote.state = msg;

      if (remote.wasDowned !== Boolean(msg.isDowned)) {
        remote.wasDowned = Boolean(msg.isDowned);
        this._updateRemoteNameplate(remote, msg.character, remote.wasDowned);
      }

      // If host, relay to other connected peers
      if (this.isHost) {
        this.broadcast({ ...msg, relayPeer: peerId }, peerId);
      }
    } else if (msg.type === 'draw_ward') {
      this.game.spawnWard(msg.kind, new THREE.Vector3(msg.x, msg.y, msg.z), msg.id, false);
      if (this.isHost) this.broadcast(msg, peerId);
    } else if (msg.type === 'clue_found') {
      this.game.recordClueById(msg.clueId, false);
      if (this.isHost) this.broadcast(msg, peerId);
    } else if (msg.type === 'ritual_update') {
      Object.assign(this.game.ritualState, msg.ritualState);
      if (msg.entityHp !== undefined) this.game.entityHp = msg.entityHp;
      if (msg.caseCompleted && !this.game.caseCompleted) {
        this.game.completeCase(false);
      }
      if (this.isHost) this.broadcast(msg, peerId);
    } else if (msg.type === 'monster_sync' && !this.isHost) {
      if (this.game.entityMesh) {
        this.game.entityMesh.position.set(msg.x, msg.y, msg.z);
        this.game.entityMesh.rotation.y = msg.yaw;
      }
      this.game.entityHp = msg.hp;
      this.game.entityState = msg.aiState;
    } else if (msg.type === 'revive_player') {
      if (msg.targetPeer === 'local' || (this.peer && msg.targetPeer === this.peer.id)) {
        this.game.reviveLocalPlayer();
      }
    } else if (msg.type === 'callout') {
      this.game.audio.playRadioStatic(0.45, false);
      window.GameUI?.showToast(`[WALKIE] ${msg.senderName}: "${msg.text}"`, 3800);
      if (this.isHost) this.broadcast(msg, peerId);
    } else if (msg.type === 'world_snapshot' && !this.isHost) {
      msg.discoveredClues?.forEach((cid) => this.game.recordClueById(cid, false));
      msg.wards?.forEach((w) => this.game.spawnWard(w.kind, new THREE.Vector3(w.x, w.y, w.z), w.id, false));
      if (msg.ritualState) Object.assign(this.game.ritualState, msg.ritualState);
    }
  }

  _ensureRemoteAvatar(peerId, characterId) {
    if (this.remotePlayers.has(peerId)) {
      return this.remotePlayers.get(peerId);
    }
    const rig = new HunterRig(characterId, { isLocalPlayer: false });
    rig.root.position.copy(zoneLocations.playerSpawns[1]);
    this.game.scene.add(rig.root);

    const displayName = characterId === 'dean' ? 'Dean Winchester' : characterId === 'sam' ? 'Sam Winchester' : 'Castiel';
    const nameplate = createNameplateSprite(displayName, 'HUNTER');
    nameplate.position.set(0, 2.18, 0);
    rig.root.add(nameplate);

    const record = {
      peerId,
      character: characterId,
      rig,
      nameplate,
      targetPos: rig.root.position.clone(),
      targetYaw: 0,
      targetPitch: 0,
      wasDowned: false,
      state: {}
    };
    this.remotePlayers.set(peerId, record);
    return record;
  }

  _updateRemoteNameplate(remote, characterId, isDowned) {
    const displayName = characterId === 'dean' ? 'Dean Winchester' : characterId === 'sam' ? 'Sam Winchester' : 'Castiel';
    remote.rig.root.remove(remote.nameplate);
    const nextSprite = createNameplateSprite(displayName, isDowned ? 'DOWNED [HOLD E]' : 'HUNTER');
    nextSprite.position.set(0, isDowned ? 1.25 : 2.18, 0);
    remote.rig.root.add(nextSprite);
    remote.nameplate = nextSprite;
  }

  _refreshSquadHUD() {
    const lobbyList = document.getElementById('lobby-squad-list');
    const hudSquad = document.getElementById('hud-squad-status');
    const labelMap = { dean: 'Dean Winchester', sam: 'Sam Winchester', castiel: 'Castiel' };

    const entries = [
      { name: `You (${this.isHost ? 'Host' : 'Hunter'})`, role: labelMap[this.game.localCharacter] || 'Dean' }
    ];
    this.remotePlayers.forEach((rp) => {
      entries.push({ name: `Co-Op Ally`, role: labelMap[rp.character] || 'Hunter' });
    });

    if (lobbyList) {
      lobbyList.innerHTML = entries.map((e) => `<li><span>${e.name}</span><span>${e.role}</span></li>`).join('');
    }
    if (hudSquad) {
      hudSquad.innerHTML = entries.map((e) => `<div>&bull; ${e.role}</div>`).join('');
    }
  }

  broadcast(payload, excludePeerId = null) {
    this.connections.forEach((conn, pid) => {
      if (pid !== excludePeerId && conn.open) {
        conn.send(payload);
      }
    });
  }

  update(delta) {
    // Interpolate remote player rigs smoothly every frame
    this.remotePlayers.forEach((rp) => {
      const prevPos = rp.rig.root.position.clone();
      rp.rig.root.position.lerp(rp.targetPos, Math.min(1, delta * 14));
      const frameVel = rp.rig.root.position.clone().sub(prevPos).divideScalar(Math.max(0.001, delta));

      rp.rig.update(delta, {
        velocity: frameVel,
        isSprinting: Boolean(rp.state.isSprinting),
        yaw: rp.targetYaw,
        aimPitch: rp.targetPitch,
        flashlightOn: rp.state.flashlightOn !== false,
        emfLevel: rp.state.emfLevel || 1
      });

      if (rp.wasDowned) {
        rp.rig.pelvisPivot.position.y = 0.36;
      }
    });

    // Broadcast local player & host monster state at 20Hz
    this.syncTimer += delta;
    if (this.syncTimer >= 0.05 && this.connections.size > 0) {
      this.syncTimer = 0;
      const p = this.game.playerPos;
      this.broadcast({
        type: 'player_state',
        character: this.game.localCharacter,
        x: p.x,
        y: p.y,
        z: p.z,
        yaw: this.game.yaw,
        pitch: this.game.pitch,
        isSprinting: this.game.isSprinting,
        flashlightOn: this.game.flashlightOn,
        emfLevel: this.game.currentEmfLevel,
        isDowned: this.game.isDowned
      });

      if (this.isHost && this.game.entityMesh) {
        this.broadcast({
          type: 'monster_sync',
          x: this.game.entityMesh.position.x,
          y: this.game.entityMesh.position.y,
          z: this.game.entityMesh.position.z,
          yaw: this.game.entityMesh.rotation.y,
          hp: this.game.entityHp,
          aiState: this.game.entityState
        });
      }
    }
  }

  cleanup() {
    this.connections.forEach((c) => c.close());
    this.connections.clear();
    if (this.peer) {
      this.peer.destroy();
      this.peer = null;
    }
  }
}

// ============================================================================
// 4. MAIN SUPERNATURAL 3D GAME CONTROLLER
// ============================================================================
class SupernaturalGame {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 0.1, 360);

    this.audio = new HorrorAudioEngine();
    this.worldBuilder = new WorldBuilder(this.scene);
    this.worldBuilder.build(this.renderer);

    this.coop = new CoOpNetworkManager(this);

    // Game & Session State
    this.isRunning = false;
    this.isJournalOpen = false;
    this.localCharacter = 'dean';
    this.difficulty = 'hunter';
    this.activeCase = CASES_DATA[0];
    this.caseCompleted = false;

    // Player Movement & Camera State
    this.localRig = null;
    this.playerPos = zoneLocations.playerSpawns[0].clone();
    this.playerVel = new THREE.Vector3();
    this.yaw = Math.PI;
    this.pitch = 0;
    this.cameraMode = 'first'; // 'first' | 'third'
    this.isCrouching = false;
    this.isSprinting = false;
    this.flashlightOn = true;

    // Player Vitals & Gear State
    this.health = 100;
    this.stamina = 100;
    this.isDowned = false;
    this.reviveHoldTimer = 0;
    this.activeSlot = 1; // 1..5

    // Weapon / Ammo / Tool State
    this.gunModes = ['Rock Salt', 'Silver Bullets', 'Consecrated Iron', 'Flare Gun'];
    this.gunModeIndex = 0;
    this.ammoCounts = {
      'Rock Salt': 10,
      'Silver Bullets': 6,
      'Consecrated Iron': 6,
      'Flare Gun': 3
    };
    this.saltCharges = 6;
    this.holyOilCharges = 4;
    this.uvLightActive = false;
    this.uvSpotLight = null;
    this.uvTarget = null;
    this.currentEmfLevel = 1;
    this.emfClickTimer = 0;
    this.spiritBoxCooldown = 0;

    // Case Investigation & Kill Ritual State
    this.discoveredClueIds = new Set();
    this.casePropMeshes = [];
    this.clueNodes = [];
    this.wards = []; // { id, kind: 'salt'|'devils_trap', position, radius, mesh }
    this.ritualState = {
      gravesPurified: 0,
      cursedMirrorShattered: false,
      relicBurned: false,
      bindingDestroyed: false,
      bansheeSlain: false,
      hellhoundSlain: false,
      demonExorcised: false,
      enochianSigils: 0,
      bossSlain: false,
      firstBladeUsed: false,
      hexBagsDestroyed: 0,
      witchSlain: false,
      wendigoBurned: false,
      vampireDecapitated: false,
      silverKill: false,
      djinnSlain: false,
      ghoulSlain: false,
      sacredTreeBurned: false,
      tricksterStaked: false,
      leviathanSlain: false,
      shtrigaSlain: false,
      sirenSlain: false,
      angelBladeKill: false,
      hasFirstBlade: false,
      hasRighteousBone: false,
      hasDeadMansBlood: false
    };

    // Entity / Monster AI State
    this.entityMesh = null;
    this.entityDecoys = [];
    this.entityHp = 100;
    this.entityState = 'patrol'; // 'patrol' | 'stalk' | 'hunt' | 'trapped' | 'stunned'
    this.entityPatrolIdx = 0;
    this.entityTimer = 0;
    this.entityAttackCooldown = 0;
    this.lightningTimer = 18;
    this.lightningFlashTimer = 0;
    this.ambientLightBoost = null;

    // Input Tracking
    this.keys = new Set();
    this.raycaster = new THREE.Raycaster();
    this.clock = new THREE.Clock();

    this._syncHudSlotLabels();
    this._setupLocalRig('dean');
    this._bindEvents();
    this._animate();
  }

  /**
   * Aligns the 5 HUD tool slots in index.html cleanly with the 5 active hunter tools.
   */
  _syncHudSlotLabels() {
    const slots = document.querySelectorAll('#tool-belt .tool-slot');
    if (slots.length < 5) return;

    slots[0].innerHTML = `
      <div class="tool-key">[1] BLADE</div>
      <div class="tool-name">Light &amp; Blade</div>
      <div class="tool-meta" id="slot-1-meta">Light ON</div>
    `;
    slots[1].innerHTML = `
      <div class="tool-key">[2] GUN</div>
      <div class="tool-name" id="slot-2-title">Rock-Salt Gun</div>
      <div class="tool-meta" id="slot-2-meta">10 Shells</div>
    `;
    slots[2].innerHTML = `
      <div class="tool-key">[3] EMF</div>
      <div class="tool-name">EMF Reader</div>
      <div class="emf-leds" id="hud-emf-leds">
        <span class="emf-led"></span>
        <span class="emf-led"></span>
        <span class="emf-led"></span>
        <span class="emf-led"></span>
        <span class="emf-led"></span>
      </div>
    `;
    slots[3].innerHTML = `
      <div class="tool-key">[4] WARD</div>
      <div class="tool-name">Salt &amp; Holy Oil</div>
      <div class="tool-meta" id="slot-4-meta">6 Salt / 4 Oil</div>
    `;
    slots[4].innerHTML = `
      <div class="tool-key">[5] UV</div>
      <div class="tool-name">UV / Spirit Light</div>
      <div class="tool-meta" id="slot-5-meta">Standby</div>
    `;
  }

  _setupLocalRig(characterId) {
    if (this.localRig) {
      this.scene.remove(this.localRig.root);
    }
    this.localCharacter = characterId;
    this.localRig = new HunterRig(characterId, { isLocalPlayer: true });
    this.localRig.root.position.copy(this.playerPos);
    this.scene.add(this.localRig.root);

    // Attach UV / Spirit Light spotlight to camera
    if (!this.uvSpotLight) {
      this.uvSpotLight = new THREE.SpotLight(0x8b5cf6, 0, 26, Math.PI / 5, 0.45, 1.3);
      this.uvTarget = new THREE.Object3D();
      this.uvTarget.position.set(0, 0, -6);
      this.camera.add(this.uvSpotLight);
      this.camera.add(this.uvTarget);
      this.uvSpotLight.target = this.uvTarget;
      this.scene.add(this.camera);
    }

    // Character perks
    if (characterId === 'dean') {
      this.ammoCounts['Rock Salt'] = 14;
    }
    this._refreshToolMeta();
  }

  _bindEvents() {
    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });

    // Lobby / UI Events
    window.addEventListener('game:start-solo', (e) => {
      this.audio.init();
      this.startMission(e.detail);
    });

    window.addEventListener('game:host-coop', (e) => {
      this.audio.init();
      this.coop.hostRoom(e.detail.roomCode);
      this.startMission(e.detail);
    });

    window.addEventListener('game:join-coop', (e) => {
      this.audio.init();
      this.localCharacter = e.detail.character || 'sam';
      this.coop.joinRoom(e.detail.roomCode);
    });

    window.addEventListener('game:select-slot', (e) => {
      this.selectSlot(e.detail.slot);
    });

    window.addEventListener('game:journal-toggle', (e) => {
      this.isJournalOpen = Boolean(e.detail.open);
    });

    window.addEventListener('game:deduce-monster', (e) => {
      const guess = e.detail.guess;
      if (guess === this.activeCase.entity) {
        window.GameUI?.showToast(`CORRECT DEDUCTION: ${guess}! Execute the kill ritual!`);
        const stepEl = document.getElementById('step-identify');
        if (stepEl) stepEl.classList.add('done');
        this.audio.playRadioStatic(0.35, true);
      } else {
        window.GameUI?.showToast(`Check John's Lore again — signs point away from ${guess}.`);
      }
    });

    // Pointer Lock & Mouse Look
    this.canvas.addEventListener('click', () => {
      this.audio.init();
      if (this.isRunning && !this.isJournalOpen && document.pointerLockElement !== this.canvas) {
        this.canvas.requestPointerLock();
      }
    });

    document.addEventListener('pointerlockchange', () => {
      if (!this.isRunning) return;
      const locked = document.pointerLockElement === this.canvas;
      if (!locked && !this.isJournalOpen) {
        window.GameUI?.setPaused(true);
      } else {
        window.GameUI?.setPaused(false);
      }
    });

    document.addEventListener('mousemove', (e) => {
      if (!this.isRunning || this.isJournalOpen || document.pointerLockElement !== this.canvas) return;
      const sensitivity = 0.0022;
      this.yaw -= e.movementX * sensitivity;
      this.pitch = THREE.MathUtils.clamp(this.pitch - e.movementY * sensitivity, -1.25, 1.25);
    });

    // Mouse Clicks (LMB = Use Active Tool, RMB = Toggle Devil's Trap / Secondary)
    window.addEventListener('mousedown', (e) => {
      if (!this.isRunning || this.isJournalOpen || document.pointerLockElement !== this.canvas) return;
      if (this.isDowned) return;
      if (e.button === 0) {
        this.usePrimaryTool();
      } else if (e.button === 2 && this.activeSlot === 4) {
        this.drawWardOnGround('devils_trap');
      }
    });
    window.addEventListener('contextmenu', (e) => e.preventDefault());

    // Keyboard Controls
    window.addEventListener('keydown', (e) => {
      this.keys.add(e.code);
      if (!this.isRunning || this.isJournalOpen) return;

      if (e.code === 'KeyC') {
        this.isCrouching = !this.isCrouching;
        window.GameUI?.showToast(this.isCrouching ? 'Crouching (Stealth)' : 'Standing', 1100);
      } else if (e.code === 'KeyV') {
        this.cameraMode = this.cameraMode === 'first' ? 'third' : 'first';
        this.localRig.setFirstPersonMode(this.cameraMode === 'first');
        window.GameUI?.showToast(
          this.cameraMode === 'first' ? 'First-Person Hunter View' : 'Over-the-Shoulder View',
          1200
        );
      } else if (e.code === 'KeyF') {
        this.flashlightOn = !this.flashlightOn;
        this.localRig.setFlashlight(this.flashlightOn);
        this._refreshToolMeta();
      } else if (e.code === 'KeyE') {
        this.handleInteractTap();
      } else if (e.code === 'KeyZ') {
        this._sendWalkieCallout('EMF spike over here — check this sector!');
      } else if (e.code === 'KeyX') {
        this._sendWalkieCallout("Entity hunting! Get inside a Salt Ring or Devil's Trap!");
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
      if (e.code === 'KeyE') {
        this.reviveHoldTimer = 0;
      }
    });
  }

  _sendWalkieCallout(text) {
    this.audio.playRadioStatic(0.4, false);
    const senderName =
      this.localCharacter === 'dean' ? 'Dean' : this.localCharacter === 'sam' ? 'Sam' : 'Castiel';
    window.GameUI?.showToast(`[WALKIE] ${senderName}: "${text}"`, 3200);
    this.coop.broadcast({ type: 'callout', senderName, text });
  }

  selectSlot(slotNum) {
    this.activeSlot = Number(slotNum);
    window.GameUI?.setActiveSlot(this.activeSlot);

    // Enable UV spotlight when Slot 5 is selected
    this.uvLightActive = this.activeSlot === 5;
    if (this.uvSpotLight) {
      this.uvSpotLight.intensity = this.uvLightActive ? 22 : 0;
    }

    if (this.activeSlot === 5) {
      this.audio.playRadioStatic(0.5, this._distanceToEntity() < 24);
      window.GameUI?.updateSlotMeta(5, 'UV + Spirit ON');
    } else {
      window.GameUI?.updateSlotMeta(5, 'Standby');
    }
    this._refreshToolMeta();
  }

  _refreshToolMeta() {
    window.GameUI?.updateSlotMeta(1, this.flashlightOn ? 'Light ON' : 'Light OFF');
    const currentGun = this.gunModes[this.gunModeIndex];
    const titleEl = document.getElementById('slot-2-title');
    if (titleEl) titleEl.textContent = currentGun;
    window.GameUI?.updateSlotMeta(2, `${this.ammoCounts[currentGun]} Rounds`);
    window.GameUI?.updateSlotMeta(4, `${this.saltCharges} Salt / ${this.holyOilCharges} Oil`);
  }

  // ==========================================================================
  // MISSION SETUP & CASE ENTITY / CLUE SPAWNING
  // ==========================================================================
  startMission({ character, difficulty, caseData }) {
    this.localCharacter = character || 'dean';
    this.difficulty = difficulty || 'hunter';
    this.activeCase = getCaseById(caseData?.id || 1);
    this.caseCompleted = false;
    this.health = 100;
    this.stamina = 100;
    this.isDowned = false;
    this.discoveredClueIds.clear();

    // Reset ritual flags
    Object.keys(this.ritualState).forEach((k) => {
      this.ritualState[k] = typeof this.ritualState[k] === 'number' ? 0 : false;
    });

    // Clear previous case meshes
    this.casePropMeshes.forEach((m) => this.scene.remove(m));
    this.casePropMeshes.length = 0;
    this.clueNodes.length = 0;
    this.wards.forEach((w) => this.scene.remove(w.mesh));
    this.wards.length = 0;
    if (this.entityMesh) {
      this.scene.remove(this.entityMesh);
      this.entityMesh = null;
    }
    this.entityDecoys.forEach((d) => this.scene.remove(d));
    this.entityDecoys.length = 0;

    // Position hunter beside the 1967 Chevy Impala at Pierpont Inn
    const spawnIdx = this.coop.isHost ? 0 : Math.min(3, this.coop.remotePlayers.size + 1);
    this.playerPos.copy(zoneLocations.playerSpawns[spawnIdx]);
    this.yaw = Math.PI;
    this.pitch = 0;
    this._setupLocalRig(this.localCharacter);

    // Spawn the 30-case-specific 3D Entity
    this._spawnCaseEntity();
    // Spawn Physical Clues, UV Decals, Hex Bags & Ritual Relics
    this._spawnCaseCluesAndRituals();

    // Enter Game UI
    window.GameUI?.enterGame(this.activeCase);
    window.GameUI?.setObjective(
      `${this.activeCase.steps ? this.activeCase.steps[0] : this.activeCase.killRitual.steps[0]}`
    );
    window.GameUI?.updateBars(this.health, this.stamina);
    this.selectSlot(1);
    this.isRunning = true;

    if (this.canvas.requestPointerLock) {
      this.canvas.requestPointerLock();
    }
    this.audio.playThunder();
  }

  _spawnCaseEntity() {
    this.entityMesh = createMonsterMesh(this.activeCase.id);
    this.entityMesh.position.copy(this.activeCase.spawnPosition);
    this.scene.add(this.entityMesh);

    const diffMult = this.difficulty === 'apocalypse' ? 1.5 : this.difficulty === 'men_of_letters' ? 1.25 : 1.0;
    this.entityHp = Math.round(100 * diffMult);
    this.entityState = 'patrol';

    // Trickster (Case 26) spawns 3 decoy clones around Pierpont Inn
    if (this.activeCase.id === 26) {
      [
        new THREE.Vector3(-18, 0, 82),
        new THREE.Vector3(-18, 0, 62),
        new THREE.Vector3(-10, 0, 74)
      ].forEach((pos) => {
        const decoy = createMonsterMesh(26);
        decoy.position.copy(pos);
        this.scene.add(decoy);
        this.entityDecoys.push(decoy);
      });
    }
  }

  _spawnCaseCluesAndRituals() {
    const spawns = [...zoneLocations.allClueSpawns];
    // Prioritize spawn points matching the case's primary zone
    spawns.sort((a, b) => {
      const aMatch = a.zone.toLowerCase().includes(this.activeCase.zone.toLowerCase().split(' ')[0]) ? -1 : 1;
      const bMatch = b.zone.toLowerCase().includes(this.activeCase.zone.toLowerCase().split(' ')[0]) ? -1 : 1;
      return aMatch - bMatch;
    });

    // Spawn 3 physical evidence items + UV glowing aura rings
    this.activeCase.requiredClues.forEach((clue, idx) => {
      const spot = spawns[idx % spawns.length];
      const group = new THREE.Group();
      group.position.copy(spot.position);

      const evidenceMesh = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.18, 0),
        new THREE.MeshStandardMaterial({
          color: 0xd98a2b,
          emissive: new THREE.Color(0x8b5cf6),
          emissiveIntensity: 0.35,
          roughness: 0.4
        })
      );
      group.add(evidenceMesh);

      // UV-reactive occult residue ring on ground beneath clue
      const uvDecal = new THREE.Mesh(
        new THREE.RingGeometry(0.25, 0.48, 20),
        new THREE.MeshBasicMaterial({
          color: 0xa855f7,
          transparent: true,
          opacity: 0.14,
          side: THREE.DoubleSide
        })
      );
      uvDecal.rotation.x = -Math.PI / 2;
      uvDecal.position.y = -0.35;
      group.add(uvDecal);

      this.scene.add(group);
      this.casePropMeshes.push(group);

      this.clueNodes.push({
        id: clue.id,
        clue,
        position: spot.position.clone(),
        collected: false,
        mesh: group,
        uvDecal
      });
    });

    // Spawn 4 Destroyable Hex Bags across Lebanon (for Witch cases & exploration)
    zoneLocations.allHexBagSpawns.slice(0, 4).forEach((hb, idx) => {
      const bag = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.22, 0),
        new THREE.MeshStandardMaterial({
          color: 0x3b2618,
          emissive: new THREE.Color(0x16a34a),
          emissiveIntensity: 0.25
        })
      );
      bag.position.copy(hb.position);
      this.scene.add(bag);
      this.casePropMeshes.push(bag);

      this.clueNodes.push({
        id: `hex_bag_${idx}`,
        isHexBag: true,
        clue: { text: `Burned cursed Hex Bag at ${hb.zone}` },
        position: hb.position.clone(),
        collected: false,
        mesh: bag
      });
    });

    // Spawn 3 Enochian Ward Sigils around St. Jude's Church (Case 11 White-Eyed Demon)
    [
      new THREE.Vector3(-87.2, 1.5, 41.5),
      new THREE.Vector3(-87.2, 1.5, 34.5),
      new THREE.Vector3(-103.0, 1.5, 38.0)
    ].forEach((pos, idx) => {
      const sigil = new THREE.Mesh(
        new THREE.RingGeometry(0.32, 0.45, 6),
        new THREE.MeshBasicMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.35,
          side: THREE.DoubleSide
        })
      );
      sigil.position.copy(pos);
      sigil.rotation.y = Math.PI / 2;
      this.scene.add(sigil);
      this.casePropMeshes.push(sigil);

      this.clueNodes.push({
        id: `enochian_sigil_${idx}`,
        isEnochianSigil: true,
        clue: { text: `Activated Enochian suppression sigil #${idx + 1} at St. Jude's Church` },
        position: pos,
        collected: false,
        mesh: sigil
      });
    });

    // Spawn Hunter Armory Relics inside Bobby's Panic Room (-84, 1.05, -90)
    const relicCrate = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.24, 0.38),
      new THREE.MeshStandardMaterial({
        color: 0x7c2d12,
        emissive: new THREE.Color(0xd97706),
        emissiveIntensity: 0.3
      })
    );
    relicCrate.position.set(-84, 1.08, -90);
    this.scene.add(relicCrate);
    this.casePropMeshes.push(relicCrate);

    // Ritual Relic A: Reforged Silver Hook on St. Jude's Church Altar (Case #3)
    const altarRelic = new THREE.Mesh(
      new THREE.TorusGeometry(0.28, 0.055, 8, 20),
      new THREE.MeshStandardMaterial({
        color: 0xb9c4cf,
        metalness: 0.92,
        roughness: 0.24,
        emissive: new THREE.Color(0x67e8f9),
        emissiveIntensity: 0.35
      })
    );
    altarRelic.position.set(-103.5, 0.95, 38.0);
    altarRelic.rotation.x = Math.PI / 2;
    this.scene.add(altarRelic);
    this.casePropMeshes.push(altarRelic);
    this.clueNodes.push({
      id: 'church_altar_silver_relic',
      isSilverRelic: true,
      clue: { text: 'Reforged silver hook relic found on St. Jude\u2019s Church altar \u2014 salt & burn it!' },
      position: new THREE.Vector3(-103.5, 0.95, 38.0),
      collected: false,
      mesh: altarRelic
    });

    // Ritual Relic B: Coptic Binding Cross in North Mausoleum (Case #4)
    const bindingCross = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.62, 0.1),
      new THREE.MeshStandardMaterial({
        color: 0x1b1b22,
        roughness: 0.85,
        emissive: new THREE.Color(0x7f1d1d),
        emissiveIntensity: 0.5
      })
    );
    bindingCross.position.set(-106.0, 1.15, -8.0);
    bindingCross.rotation.z = Math.PI; // inverted cross
    this.scene.add(bindingCross);
    this.casePropMeshes.push(bindingCross);
    this.clueNodes.push({
      id: 'north_mausoleum_binding_cross',
      isBindingCross: true,
      clue: { text: 'Black-magic Coptic binding cross located in the North Mausoleum \u2014 destroy it [E]!' },
      position: new THREE.Vector3(-106.0, 1.15, -8.0),
      collected: false,
      mesh: bindingCross
    });

    this.clueNodes.push({
      id: 'panic_room_arsenal',
      isArmoryRelic: true,
      clue: { text: "Retrieved Men of Letters Relics (First Blade, Righteous Bone & Borax, Dead Man's Blood) from Bobby's Panic Room" },
      position: new THREE.Vector3(-84, 1.08, -90),
      collected: false,
      mesh: relicCrate
    });
  }

  recordClueById(clueId, broadcast = true) {
    if (this.discoveredClueIds.has(clueId)) return;
    this.discoveredClueIds.add(clueId);

    const node = this.clueNodes.find((n) => n.id === clueId);
    if (node) {
      node.collected = true;
      node.mesh.visible = false;
      if (node.isHexBag) {
        this.ritualState.hexBagsDestroyed += 1;
        this.audio.playShotgunBlast(true);
        window.GameUI?.showToast(`HEX BAG #${this.ritualState.hexBagsDestroyed} BURNED! (${Math.max(0, 4 - this.ritualState.hexBagsDestroyed)} remain)`);
      }
      if (node.isSilverRelic) this.ritualState.relicBurned = true;
      if (node.isBindingCross) this.ritualState.bindingDestroyed = true;
      if (node.isEnochianSigil) this.ritualState.enochianSigils += 1;
      if (node.isArmoryRelic) {
        this.ritualState.hasFirstBlade = true;
        this.ritualState.hasRighteousBone = true;
        this.ritualState.hasDeadMansBlood = true;
      }
      window.GameUI?.addClue(node.clue.text);
    }

    if (this.discoveredClueIds.size >= 3) {
      const stepEl = document.getElementById('step-evidence');
      if (stepEl) stepEl.classList.add('done');
    }

    if (broadcast) {
      this.coop.broadcast({ type: 'clue_found', clueId });
    }
  }

  // ==========================================================================
  // INTERACTIVE TOOLS (SLOTS 1-5) & WORLD INTERACTIONS [E]
  // ==========================================================================
  usePrimaryTool() {
    // Slot 1: Blade / Melee Strike
    if (this.activeSlot === 1) {
      this.localRig.triggerToolUse('melee');
      this.audio.playMeleeSwing();
      this._performMeleeAttack();
      return;
    }

    // Slot 2: Rock-Salt / Silver / Consecrated Iron Shotgun or Flare Gun
    if (this.activeSlot === 2) {
      const gunType = this.gunModes[this.gunModeIndex];
      if (this.ammoCounts[gunType] <= 0) {
        window.GameUI?.showToast(`Out of ${gunType}! Restock at the 1967 Impala trunk [E].`);
        return;
      }
      this.ammoCounts[gunType] -= 1;
      this._refreshToolMeta();

      const isFlare = gunType === 'Flare Gun';
      this.localRig.triggerToolUse('fire');
      this.audio.playShotgunBlast(isFlare);
      this._fireProjectileOrHitscan(gunType);
      return;
    }

    // Slot 3: EMF Reader Pulse Scan
    if (this.activeSlot === 3) {
      this.audio.playEMFClick(this.currentEmfLevel);
      window.GameUI?.showToast(`EMF Scanner Reading: Level ${this.currentEmfLevel} / 5`);
      return;
    }

    // Slot 4: Draw Glowing White Salt Ring on Ground Where Aiming
    if (this.activeSlot === 4) {
      this.drawWardOnGround('salt');
      return;
    }

    // Slot 5: Spirit Box / UV Pulse
    if (this.activeSlot === 5) {
      const nearEntity = this._distanceToEntity() < 22;
      this.audio.playRadioStatic(0.65, nearEntity);
      if (nearEntity) {
        window.GameUI?.showToast('EVP RESPONSE DETECTED ON SPIRIT BOX!');
        const uncollectedSpirit = this.clueNodes.find((n) => !n.collected && n.clue.type === 'Spirit Box');
        if (uncollectedSpirit) {
          this.recordClueById(uncollectedSpirit.id, true);
        }
      } else {
        window.GameUI?.showToast('Spirit Box sweeping frequencies... static only.');
      }
    }
  }

  _performMeleeAttack() {
    const forward = new THREE.Vector3(0, 0, -1).applyEuler(new THREE.Euler(this.pitch, this.yaw, 0, 'YXZ'));

    // Check if smashing Pierpont Inn Room 102 Cursed Mirror (Bloody Mary Case #2)
    const mirrorPos = zoneLocations.motel.mirrors[1];
    if (this.playerPos.distanceTo(mirrorPos) < 3.2 && !this.ritualState.cursedMirrorShattered) {
      this.ritualState.cursedMirrorShattered = true;
      this.audio.playJumpScareStinger();
      window.GameUI?.showToast('CURSED MIRROR SHATTERED! Bloody Mary is vulnerable!');
      this._evaluateCaseCompletion();
      return;
    }

    if (!this.entityMesh) return;
    const toEntity = this.entityMesh.position.clone().sub(this.playerPos);
    const dist = toEntity.length();
    toEntity.y = 0;
    toEntity.normalize();
    const flatForward = new THREE.Vector3(forward.x, 0, forward.z).normalize();

    if (dist < 3.4 && flatForward.dot(toEntity) > 0.45) {
      const isCastiel = this.localCharacter === 'castiel';
      const hasFirstBlade = this.ritualState.hasFirstBlade;
      const hasRighteousBone = this.ritualState.hasRighteousBone;

      // Apply character & lore-specific melee damage
      let dmg = isCastiel ? 45 : 30;
      if (this.activeCase.id === 12 && !hasFirstBlade) {
        window.GameUI?.showToast("Knight of Hell is immune! Retrieve The First Blade from Bobby's Panic Room!");
        return;
      }
      if (this.activeCase.id === 27 && !hasRighteousBone) {
        window.GameUI?.showToast("Leviathan shrugs it off! Get Borax & Righteous Bone from Bobby's Panic Room!");
        return;
      }

      this.entityHp = Math.max(0, this.entityHp - dmg);
      this.entityState = 'stunned';
      this.entityTimer = 1.6;
      window.GameUI?.showToast(`Direct Blade Strike! Entity Integrity: ${this.entityHp}%`);

      if (this.entityHp <= 0) {
        if (isCastiel || this.activeCase.id === 30) this.ritualState.angelBladeKill = true;
        if (this.activeCase.id === 7) this.ritualState.bansheeSlain = true;
        if (this.activeCase.id === 8 || this.activeCase.id === 15) this.ritualState.hellhoundSlain = true;
        if (this.activeCase.id === 11) this.ritualState.bossSlain = true;
        if (this.activeCase.id === 12 && hasFirstBlade) this.ritualState.firstBladeUsed = true;
        if (this.activeCase.id === 18) this.ritualState.vampireDecapitated = true;
        if (this.activeCase.id === 23) this.ritualState.djinnSlain = true;
        if (this.activeCase.id === 24) this.ritualState.ghoulSlain = true;
        if (this.activeCase.id === 26) this.ritualState.tricksterStaked = true;
        if (this.activeCase.id === 27 && hasRighteousBone) this.ritualState.leviathanSlain = true;
        if (this.activeCase.id === 29) this.ritualState.sirenSlain = true;
        this._evaluateCaseCompletion();
      }
    }
  }

  _fireProjectileOrHitscan(gunType) {
    const origin = this.camera.position.clone();
    const dir = new THREE.Vector3(0, 0, -1).applyEuler(new THREE.Euler(this.pitch, this.yaw, 0, 'YXZ')).normalize();

    // Visible tracer / flare streak
    const tracerColor = gunType === 'Flare Gun' ? 0xff4500 : gunType === 'Silver Bullets' ? 0xe2e8f0 : 0xfbbf24;
    const endPoint = origin.clone().addScaledVector(dir, 36);
    const tracerGeo = new THREE.BufferGeometry().setFromPoints([origin.clone().addScaledVector(dir, 0.8), endPoint]);
    const tracerMat = new THREE.LineBasicMaterial({ color: tracerColor });
    const tracerLine = new THREE.Line(tracerGeo, tracerMat);
    this.scene.add(tracerLine);
    setTimeout(() => this.scene.remove(tracerLine), gunType === 'Flare Gun' ? 450 : 95);

    if (!this.entityMesh) return;
    const entityCenter = this.entityMesh.position.clone().add(new THREE.Vector3(0, 1.1, 0));
    const toEntity = entityCenter.sub(origin);
    const dist = toEntity.length();
    const angle = dir.angleTo(toEntity.normalize());

    if (dist < 32 && angle < 0.14) {
      // Check Wendigo / Rugaru fire requirement
      if ((this.activeCase.id === 17 || this.activeCase.id === 22) && gunType !== 'Flare Gun') {
        window.GameUI?.showToast('Bullets bounce off! Swap to the FLARE GUN at the Impala trunk!');
        return;
      }

      const deanBonus = this.localCharacter === 'dean' ? 1.25 : 1.0;
      const dmg = Math.round((gunType === 'Flare Gun' ? 65 : 42) * deanBonus);
      this.entityHp = Math.max(0, this.entityHp - dmg);
      this.entityState = 'stunned';
      this.entityTimer = 2.4;

      if (gunType === 'Flare Gun') {
        this.ritualState.wendigoBurned = true;
        this.ritualState.sacredTreeBurned = true;
        window.GameUI?.showToast('DIRECT FLARE HIT! Target engulfed in flames!');
      } else {
        window.GameUI?.showToast(`${gunType} Hit! Entity Integrity: ${this.entityHp}%`);
      }

      if (this.entityHp <= 0) {
        if (gunType === 'Silver Bullets') this.ritualState.silverKill = true;
        if (gunType === 'Consecrated Iron') this.ritualState.shtrigaSlain = true;
        if (this.activeCase.id === 13 || this.activeCase.id === 14) this.ritualState.witchSlain = true;
        this._evaluateCaseCompletion();
      }
    }
  }

  /**
   * Draws a glowing white Rock-Salt Ring or crimson Devil's Trap directly onto the ground where aimed.
   */
  drawWardOnGround(kind = 'salt') {
    if (kind === 'salt' && this.saltCharges <= 0) {
      window.GameUI?.showToast('Out of Rock Salt! Restock at the Impala trunk [E].');
      return;
    }
    if (kind === 'devils_trap' && this.holyOilCharges <= 0) {
      window.GameUI?.showToast('Out of Holy Oil / Chalk! Restock at the Impala trunk [E].');
      return;
    }

    // Raycast forward onto ground level (y = 0.04)
    const dir = new THREE.Vector3(0, 0, -1).applyEuler(new THREE.Euler(this.pitch, this.yaw, 0, 'YXZ'));
    let targetPos = this.playerPos.clone().addScaledVector(new THREE.Vector3(dir.x, 0, dir.z).normalize(), 2.4);
    if (dir.y < -0.08) {
      const t = (this.camera.position.y - 0.04) / -dir.y;
      if (t > 0.5 && t < 8.5) {
        targetPos = this.camera.position.clone().addScaledVector(dir, t);
      }
    }
    targetPos.y = 0.045;

    if (kind === 'salt') this.saltCharges -= 1;
    else this.holyOilCharges -= 1;
    this._refreshToolMeta();
    this.audio.playSaltDraw();

    const wardId = `ward_${Date.now()}_${Math.floor(Math.random() * 999)}`;
    this.spawnWard(kind, targetPos, wardId, true);
  }

  spawnWard(kind, position, wardId, broadcast = true) {
    const group = new THREE.Group();
    group.position.copy(position);

    if (kind === 'salt') {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(1.35, 1.55, 32),
        new THREE.MeshBasicMaterial({
          color: 0xf8fafc,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.9
        })
      );
      ring.rotation.x = -Math.PI / 2;
      group.add(ring);
      window.GameUI?.showToast('Glowing Rock-Salt Ring drawn on ground!');
    } else {
      // Glowing Crimson Devil's Trap (Outer double ring + 5-pointed star lines)
      const outer = new THREE.Mesh(
        new THREE.RingGeometry(1.55, 1.72, 32),
        new THREE.MeshBasicMaterial({ color: 0xef4444, side: THREE.DoubleSide })
      );
      outer.rotation.x = -Math.PI / 2;
      group.add(outer);

      const starPts = [];
      for (let i = 0; i < 5; i++) {
        const a1 = (i * 4 * Math.PI) / 5;
        const a2 = ((i + 1) * 4 * Math.PI) / 5;
        starPts.push(new THREE.Vector3(Math.cos(a1) * 1.55, 0.01, Math.sin(a1) * 1.55));
        starPts.push(new THREE.Vector3(Math.cos(a2) * 1.55, 0.01, Math.sin(a2) * 1.55));
      }
      const starGeo = new THREE.BufferGeometry().setFromPoints(starPts);
      const starLines = new THREE.LineSegments(starGeo, new THREE.LineBasicMaterial({ color: 0xdc2626 }));
      group.add(starLines);
      window.GameUI?.showToast("DEVIL'S TRAP DRAWN! Lure demons inside!");
    }

    this.scene.add(group);
    this.wards.push({ id: wardId, kind, position: position.clone(), radius: 1.65, mesh: group });

    if (broadcast) {
      this.coop.broadcast({
        type: 'draw_ward',
        id: wardId,
        kind,
        x: position.x,
        y: position.y,
        z: position.z
      });
    }
  }

  handleInteractTap() {
    // 1. Check nearby Clue Nodes, Hex Bags, Enochian Sigils, and Armory Relics
    for (const node of this.clueNodes) {
      if (!node.collected && this.playerPos.distanceTo(node.position) < 2.6) {
        this.recordClueById(node.id, true);
        this.audio.playRadioStatic(0.3, false);
        this._evaluateCaseCompletion();
        return;
      }
    }

    // 2. Check World Interactables (Impala Trunk, Panic Room Door, Diggable Graves)
    for (const item of zoneLocations.interactables) {
      if (this.playerPos.distanceTo(item.position) <= item.radius) {
        const res = item.interact();
        if (item.id === 'impala_trunk') {
          if (res) {
            // Cycle weapon loadout & restock ammo/salt/oil when opening trunk
            this.gunModeIndex = (this.gunModeIndex + 1) % this.gunModes.length;
            const activeGun = this.gunModes[this.gunModeIndex];
            this.ammoCounts[activeGun] = activeGun === 'Flare Gun' ? 4 : 12;
            this.saltCharges = 6;
            this.holyOilCharges = 4;
            this._refreshToolMeta();
            window.GameUI?.showToast(`Impala Trunk Open — Equipped ${activeGun} & Restocked Salt/Oil!`);
          } else {
            window.GameUI?.showToast('Closed 1967 Impala Trunk.');
          }
        } else if (item.id.startsWith('grave_')) {
          if (res === 'dug') {
            this.audio.playFootstep('grass', true, false);
            window.GameUI?.showToast('Grave excavated! Press [E] again to Salt & Burn the bones!');
          } else if (res === 'burned') {
            this.ritualState.gravesPurified += 1;
            this.audio.playShotgunBlast(true);
            window.GameUI?.showToast('REMAINS SALTED & BURNED! Ghost tethered severed!');
            this._evaluateCaseCompletion();
          }
        } else if (item.id === 'panic_room_door') {
          window.GameUI?.showToast(res ? 'Iron Panic Room Door Opened.' : 'Iron Panic Room Door Closed.');
        }
        return;
      }
    }

    // 3. Perform Latin Exorcism if Demon is trapped inside a Devil's Trap!
    if (this.entityState === 'trapped' && this._distanceToEntity() < 4.5) {
      this.ritualState.demonExorcised = true;
      this.audio.playJumpScareStinger();
      window.GameUI?.showToast('EXORCISM COMPLETE! Demon cast back to Hell!');
      this._evaluateCaseCompletion();
    }
  }

  _evaluateCaseCompletion() {
    if (this.caseCompleted) return;
    const isDone = this.activeCase.killRitual.checkComplete(this.ritualState);
    if (isDone) {
      this.completeCase(true);
    }
  }

  completeCase(broadcast = true) {
    this.caseCompleted = true;
    const stepBanish = document.getElementById('step-banish');
    if (stepBanish) stepBanish.classList.add('done');

    if (this.entityMesh) {
      this.entityMesh.visible = false;
    }
    this.entityDecoys.forEach((d) => (d.visible = false));

    window.GameUI?.setDangerVignette(false);
    window.GameUI?.setObjective(`CASE CLOSED: ${this.activeCase.title} eliminated! Return to Impala or press ESC.`);
    window.GameUI?.showToast(`SAVING PEOPLE, HUNTING THINGS — CASE #${this.activeCase.id} CLOSED!`, 6000);

    if (broadcast) {
      this.coop.broadcast({
        type: 'ritual_update',
        ritualState: this.ritualState,
        entityHp: 0,
        caseCompleted: true
      });
    }
  }

  // ==========================================================================
  // MOVEMENT, SURFACE DETECTION, COLLISIONS & CAMERA UPDATE
  // ==========================================================================
  _detectGroundSurface(x, z) {
    // Blackwater Bridge or Pierpont Inn Porch/Rooms or Cabin or Diner/Library
    const onBridge = Math.abs(x - 85) < 7.5 && Math.abs(z - 20) < 3.5;
    const inMotel = x > -35 && x < -19.5 && z > 54 && z < 90;
    const inCabin = Math.hypot(x - 134, z + 36) < 5.5;
    if (onBridge || inMotel || inCabin) return 'wood';

    // Gravel parking lot or Bobby's Salvage Yard
    const onMotelLot = x > -23 && x < -4 && z > 52 && z < 92;
    const inSalvageYard = x > -94 && x < -56 && z > -100 && z < -64;
    if (onMotelLot || inSalvageYard) return 'gravel';

    // Main Highway or Crossroad
    const onMainRoad = Math.abs(x) < 5.5 && Math.abs(z) < 160;
    const onCrossRoad = Math.abs(z - 20) < 4.5 && x > -100 && x < 95;
    if (onMainRoad || onCrossRoad) return 'asphalt';

    return 'grass';
  }

  _resolvePlayerCollisions(pos) {
    const radius = 0.42;
    for (let i = 0; i < colliders.length; i++) {
      const c = colliders[i];
      if (c.maxY < 0.2 || c.minY > 2.2) continue;

      const closestX = THREE.MathUtils.clamp(pos.x, c.minX, c.maxX);
      const closestZ = THREE.MathUtils.clamp(pos.z, c.minZ, c.maxZ);
      const dx = pos.x - closestX;
      const dz = pos.z - closestZ;
      const distSq = dx * dx + dz * dz;

      if (distSq < radius * radius) {
        const dist = Math.sqrt(distSq) || 0.0001;
        const overlap = radius - dist;
        pos.x += (dx / dist) * overlap;
        pos.z += (dz / dist) * overlap;
      }
    }

    // Keep within town/forest perimeter
    pos.x = THREE.MathUtils.clamp(pos.x, -172, 172);
    pos.z = THREE.MathUtils.clamp(pos.z, -172, 172);
  }

  _updatePlayerAndCamera(delta) {
    if (this.isDowned) {
      this.playerVel.set(0, 0, 0);
      this.camera.position.set(this.playerPos.x, 0.55, this.playerPos.z);
      this.camera.rotation.set(this.pitch, this.yaw, 0.22, 'YXZ');
      return;
    }

    const forwardInput = (this.keys.has('KeyW') ? 1 : 0) - (this.keys.has('KeyS') ? 1 : 0);
    const strafeInput = (this.keys.has('KeyD') ? 1 : 0) - (this.keys.has('KeyA') ? 1 : 0);
    const wantsSprint = (this.keys.has('ShiftLeft') || this.keys.has('ShiftRight')) && forwardInput > 0 && !this.isCrouching;

    if (wantsSprint && this.stamina > 2) {
      this.isSprinting = true;
      const drainRate = this.localCharacter === 'castiel' ? 11 : 18;
      this.stamina = Math.max(0, this.stamina - drainRate * delta);
    } else {
      this.isSprinting = false;
      const regenRate = this.localCharacter === 'castiel' ? 20 : 14;
      this.stamina = Math.min(100, this.stamina + regenRate * delta);
    }

    const targetSpeed = this.isCrouching ? 2.4 : this.isSprinting ? 7.6 : 4.5;
    const forwardVec = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    const rightVec = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw));

    const wishDir = new THREE.Vector3()
      .addScaledVector(forwardVec, forwardInput)
      .addScaledVector(rightVec, strafeInput);
    if (wishDir.lengthSq() > 0.001) wishDir.normalize();

    const targetVel = wishDir.multiplyScalar(targetSpeed);
    this.playerVel.lerp(targetVel, Math.min(1, delta * 11));

    this.playerPos.addScaledVector(this.playerVel, delta);
    this._resolvePlayerCollisions(this.playerPos);

    // Update articulated HunterRig
    this.localRig.root.position.copy(this.playerPos);
    this.localRig.update(delta, {
      velocity: this.playerVel,
      isSprinting: this.isSprinting,
      yaw: this.yaw + Math.PI, // Rig faces +Z locally
      aimPitch: this.pitch,
      flashlightOn: this.flashlightOn,
      emfLevel: this.currentEmfLevel
    });

    // Surface-accurate footstep audio synced with procedural gait heel-strikes
    if (this.localRig.justStepped) {
      const surface = this._detectGroundSurface(this.playerPos.x, this.playerPos.z);
      this.audio.playFootstep(surface, this.isSprinting, this.isCrouching);
    }

    // Position Camera (First-Person vs Over-the-Shoulder Third-Person)
    const eyeHeight = (this.isCrouching ? 1.05 : 1.66) * this.localRig.scaleFactor;
    const gaitBob = Math.sin(this.localRig.gaitPhase * 2) * (this.playerVel.length() > 0.2 ? 0.025 : 0.003);

    if (this.cameraMode === 'first') {
      this.camera.position.set(this.playerPos.x, eyeHeight + gaitBob, this.playerPos.z);
      this.camera.rotation.set(this.pitch, this.yaw, 0, 'YXZ');
    } else {
      // Over-the-Shoulder Third-Person Camera
      const pivot = new THREE.Vector3(this.playerPos.x, eyeHeight + 0.12, this.playerPos.z);
      const shoulderOffset = rightVec.clone().multiplyScalar(0.58);
      const backOffset = new THREE.Vector3(
        Math.sin(this.yaw) * Math.cos(this.pitch),
        -Math.sin(this.pitch),
        Math.cos(this.yaw) * Math.cos(this.pitch)
      ).multiplyScalar(2.65);

      const desiredCamPos = pivot.clone().add(shoulderOffset).add(backOffset);
      desiredCamPos.y = Math.max(0.35, desiredCamPos.y);
      this.camera.position.copy(desiredCamPos);
      this.camera.rotation.set(this.pitch, this.yaw, 0, 'YXZ');
    }

    window.GameUI?.updateBars(this.health, this.stamina);
  }

  // ==========================================================================
  // ENTITY AI, EMF SCANNER, UV REVEALS & PROMPT CHECKS
  // ==========================================================================
  _distanceToEntity() {
    if (!this.entityMesh || this.caseCompleted) return 999;
    return this.playerPos.distanceTo(this.entityMesh.position);
  }

  _updateEntityAI(elapsed, delta) {
    if (!this.entityMesh || this.caseCompleted) {
      this.audio.updateAmbience(0);
      return;
    }

    const dist = this._distanceToEntity();
    const dangerRatio = Math.max(0, Math.min(1, 1 - (dist - 4) / 26));
    this.audio.updateAmbience(dangerRatio);

    // Flashlight electromagnetic interference flicker when entity is within 15m!
    if (this.flashlightOn && this.localRig?.flashlightSpot) {
      if (dist < 15) {
        const flicker = Math.sin(elapsed * 42) * Math.cos(elapsed * 19);
        this.localRig.flashlightSpot.intensity = flicker > 0.35 ? 3.5 : 26;
      } else {
        this.localRig.flashlightSpot.intensity = 26;
      }
    }

    // Check if entity stepped inside a player-drawn Salt Ring or Devil's Trap
    let trappedByDevilTrap = false;
    for (const ward of this.wards) {
      const wDist = this.entityMesh.position.distanceTo(ward.position);
      if (ward.kind === 'devils_trap' && wDist < ward.radius) {
        this.entityState = 'trapped';
        trappedByDevilTrap = true;
        break;
      } else if (ward.kind === 'salt' && wDist < ward.radius + 0.6) {
        // Push entity back from Salt Ring
        const pushOut = this.entityMesh.position.clone().sub(ward.position).setY(0).normalize();
        this.entityMesh.position.addScaledVector(pushOut, delta * 6.0);
      }
    }

    if (this.entityTimer > 0) {
      this.entityTimer -= delta;
      if (this.entityTimer <= 0 && !trappedByDevilTrap) {
        this.entityState = 'patrol';
      }
    }

    // Host runs authoritative AI movement
    if (this.coop.isHost || this.coop.connections.size === 0) {
      const ai = this.activeCase.aiBehavior;
      const detectRange = this.isCrouching ? ai.detectionRadius * 0.6 : ai.detectionRadius;

      if (!trappedByDevilTrap && this.entityState !== 'stunned') {
        if (dist < detectRange) {
          if (this.entityState !== 'hunt' && dist < ai.aggroRadius) {
            this.entityState = 'hunt';
            this.audio.playJumpScareStinger();
          } else if (this.entityState === 'patrol') {
            this.entityState = 'stalk';
          }

          // Move toward player
          const moveDir = this.playerPos.clone().sub(this.entityMesh.position).setY(0).normalize();
          const speed = this.entityState === 'hunt' ? ai.speed : ai.speed * 0.55;
          this.entityMesh.position.addScaledVector(moveDir, speed * delta);
          this.entityMesh.rotation.y = Math.atan2(moveDir.x, moveDir.z);

          // Special AI Behaviors: Teleporting Ghosts & Wendigo Mimicry
          if (ai.type === 'teleporting' && Math.random() < delta * 0.25 && dist > 6) {
            const flankAngle = this.yaw + (Math.random() - 0.5) * 1.4;
            this.entityMesh.position.set(
              this.playerPos.x + Math.sin(flankAngle) * 5.2,
              0,
              this.playerPos.z + Math.cos(flankAngle) * 5.2
            );
            this.audio.playJumpScareStinger();
          } else if (ai.type === 'mimicry' && Math.random() < delta * 0.14) {
            this.audio.playRadioStatic(0.5, true);
            window.GameUI?.showToast('Distorted voice in the woods: "Sam... Dean... over here..."', 2600);
          }
        } else {
          this.entityState = 'patrol';
          const nodes = zoneLocations.monsterPatrolNodes;
          const targetNode = nodes[this.entityPatrolIdx % nodes.length];
          const toNode = targetNode.clone().sub(this.entityMesh.position).setY(0);
          if (toNode.length() < 1.8) {
            this.entityPatrolIdx = (this.entityPatrolIdx + 1) % nodes.length;
          } else {
            toNode.normalize();
            this.entityMesh.position.addScaledVector(toNode, ai.speed * 0.42 * delta);
            this.entityMesh.rotation.y = Math.atan2(toNode.x, toNode.z);
          }
        }
      }

      // Close-range entity attack
      if (this.entityAttackCooldown > 0) this.entityAttackCooldown -= delta;
      if (dist < 1.85 && !trappedByDevilTrap && this.entityState !== 'stunned' && this.entityAttackCooldown <= 0 && !this.isDowned) {
        this.entityAttackCooldown = 1.8;
        this.health = Math.max(0, this.health - ai.attackDamage);
        this.audio.playJumpScareStinger();
        window.GameUI?.setDangerVignette(true);
        setTimeout(() => window.GameUI?.setDangerVignette(false), 600);

        if (this.health <= 0) {
          this._handlePlayerDowned();
        }
      }
    }

    // Animate entity mesh (floating, stalking, quadruped Hellhound visibility, Leviathan maw)
    if (this.entityMesh.userData.animate) {
      this.entityMesh.userData.animate(elapsed, delta, {
        uvRevealed: this.uvLightActive,
        lightningFlash: this.lightningFlashTimer > 0
      });
    }

    // Djinn (Case #23) Blue Dream Hallucination Tint
    if (this.activeCase.id === 23 && dist < 14) {
      this.scene.fog.color.setHex(0x091e36);
    } else {
      this.scene.fog.color.setHex(0x070b12);
    }
  }

  _handlePlayerDowned() {
    if (this.coop.connections.size === 0) {
      // Solo Hunt recovery back at the 1967 Chevy Impala
      this.health = 55;
      this.playerPos.copy(zoneLocations.playerSpawns[0]);
      this.entityState = 'patrol';
      window.GameUI?.showToast('Knocked back! Regrouped beside the 1967 Impala.', 3500);
    } else {
      // Co-Op Downed state awaiting teammate [E] revive
      this.isDowned = true;
      window.GameUI?.setObjective('YOU ARE DOWNED! Wait for a co-op teammate to hold [E] and revive you!');
      window.GameUI?.showToast('HUNTER DOWNED — CALLING FOR BACKUP!', 4500);
    }
  }

  reviveLocalPlayer() {
    this.isDowned = false;
    this.health = 65;
    window.GameUI?.setObjective(this.activeCase.killRitual.steps[0]);
    window.GameUI?.showToast('REVIVED BY TEAMMATE! Back in the fight!', 3000);
  }

  _updateScannersAndPrompts(delta) {
    // 1. EMF Reader Distance Calculation
    let minSignalDist = this._distanceToEntity();
    if (this.localCharacter === 'sam') minSignalDist *= 0.72; // Sam's +35% scan range perk

    for (const node of this.clueNodes) {
      if (!node.collected) {
        const d = this.playerPos.distanceTo(node.position);
        if (d < minSignalDist) minSignalDist = d;

        // Glow UV decals brightly when Slot 5 UV light is active
        if (node.uvDecal) {
          node.uvDecal.material.opacity = this.uvLightActive ? 0.92 : 0.1;
        }
      }
    }

    let emfLevel = 1;
    if (minSignalDist < 5.5) emfLevel = 5;
    else if (minSignalDist < 10.5) emfLevel = 4;
    else if (minSignalDist < 16.5) emfLevel = 3;
    else if (minSignalDist < 24.0) emfLevel = 2;

    this.currentEmfLevel = emfLevel;
    window.GameUI?.updateEMF(emfLevel);

    if (this.activeSlot === 3 && emfLevel >= 2) {
      this.emfClickTimer -= delta;
      if (this.emfClickTimer <= 0) {
        this.audio.playEMFClick(emfLevel);
        this.emfClickTimer = Math.max(0.11, 0.95 - emfLevel * 0.17);
      }
    }

    // 2. Context-Sensitive Interaction Prompt ([E])
    let prompt = '';

    // Check downed co-op teammates for Hold [E] Revive
    for (const [peerId, rp] of this.coop.remotePlayers.entries()) {
      if (rp.wasDowned && this.playerPos.distanceTo(rp.rig.root.position) < 2.6) {
        if (this.keys.has('KeyE')) {
          this.reviveHoldTimer += delta;
          const pct = Math.min(100, Math.round((this.reviveHoldTimer / 2.2) * 100));
          prompt = `Reviving Hunter... ${pct}%`;
          if (this.reviveHoldTimer >= 2.2) {
            this.reviveHoldTimer = 0;
            this.coop.broadcast({ type: 'revive_player', targetPeer: peerId });
            window.GameUI?.showToast('TEAMMATE REVIVED!');
          }
        } else {
          prompt = '[Hold E] Revive Downed Hunter';
        }
        window.GameUI?.setInteractPrompt(prompt);
        return;
      }
    }

    // Check Clues / Hex Bags / Relics
    for (const node of this.clueNodes) {
      if (!node.collected && this.playerPos.distanceTo(node.position) < 2.6) {
        prompt = node.isHexBag
          ? '[E] Burn Hex Bag'
          : node.isSilverRelic
          ? '[E] Salt & Burn Silver Relic'
          : node.isBindingCross
          ? '[E] Smash Black-Magic Binding Cross'
          : node.isEnochianSigil
          ? '[E] Activate Enochian Sigil'
          : node.isArmoryRelic
          ? '[E] Take Men of Letters Relics'
          : '[E] Investigate Evidence';
        window.GameUI?.setInteractPrompt(prompt);
        return;
      }
    }

    // Check World Interactables (Impala Trunk, Panic Door, Graves)
    for (const item of zoneLocations.interactables) {
      if (this.playerPos.distanceTo(item.position) <= item.radius) {
        window.GameUI?.setInteractPrompt(item.getPrompt());
        return;
      }
    }

    // Check Devil's Trap Exorcism
    if (this.entityState === 'trapped' && this._distanceToEntity() < 4.5) {
      window.GameUI?.setInteractPrompt("[E] Perform Latin Exorcism (Demon Trapped!)");
      return;
    }

    window.GameUI?.setInteractPrompt('');
  }

  _updateWeather(delta) {
    this.lightningTimer -= delta;
    if (this.lightningTimer <= 0) {
      this.lightningTimer = 22 + Math.random() * 25;
      this.lightningFlashTimer = 0.28;
      this.audio.playThunder();
    }

    if (this.lightningFlashTimer > 0) {
      this.lightningFlashTimer -= delta;
      this.scene.background.setHex(0x283852);
    } else if (this.activeCase.id !== 23 || this._distanceToEntity() >= 14) {
      this.scene.background.setHex(0x070b12);
    }
  }

  // ==========================================================================
  // MAIN 60FPS ANIMATION LOOP
  // ==========================================================================
  _animate() {
    requestAnimationFrame(() => this._animate());

    const delta = Math.min(0.05, this.clock.getDelta());
    const elapsed = this.clock.elapsedTime;

    // Always animate the nocturnal town (Pierpont neon sign, Impala trunk hinge, mist)
    this.worldBuilder.update(elapsed, delta);

    if (!this.isRunning) {
      // Atmospheric idle camera pan over the Pierpont Inn & 1967 Chevy Impala on Title Screen
      const camX = -12.5 + Math.sin(elapsed * 0.18) * 14;
      const camZ = 56 + Math.cos(elapsed * 0.18) * 8;
      this.camera.position.set(camX, 4.4, camZ);
      this.camera.lookAt(-18, 1.8, 74);
      this.renderer.render(this.scene, this.camera);
      return;
    }

    this._updateWeather(delta);

    if (!this.isJournalOpen) {
      this._updatePlayerAndCamera(delta);
    }

    this._updateEntityAI(elapsed, delta);
    this._updateScannersAndPrompts(delta);
    this.coop.update(delta);

    this.renderer.render(this.scene, this.camera);
  }
}

// Bootstrap game once DOM is ready
if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', () => {
    window.supernaturalGame = new SupernaturalGame();
  });
} else {
  window.supernaturalGame = new SupernaturalGame();
}
