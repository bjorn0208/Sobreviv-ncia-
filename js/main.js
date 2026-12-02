import * as THREE from 'three';

// ==========================================
// DEAD ZONE: SURVIVAL - Protótipo jogável
// ==========================================

const TAU = Math.PI * 2;
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (min, max) => Math.random() * (max - min) + min;
const randInt = (min, max) => Math.floor(rand(min, max + 1));
const chance = (p) => Math.random() < p;
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const dist2D = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

const CONFIG = {
  worldSize: 220,
  cameraOffset: new THREE.Vector3(0, 32, 32),
  cameraLookOffset: new THREE.Vector3(0, 0, 0),
  dayLength: 8 * 60, // segundos para ciclo completo
  maxZombies: 28,
  maxNpcs: 5,
  saveKey: 'dead-zone-survival-save-v1',
};

const ITEM_DEFS = {
  knife:        { id:'knife', name:'Faca', type:'weapon', slot:'secondary', weight:0.8, damage:18, range:1.8, cooldown:0.55, noise:2, desc:'Arma silenciosa para combate corpo a corpo.' },
  bat:          { id:'bat', name:'Taco de beisebol', type:'weapon', slot:'secondary', weight:1.6, damage:28, range:2.1, cooldown:0.8, noise:5, desc:'Lento, mas forte. Bom contra zumbis isolados.' },
  pistol:       { id:'pistol', name:'Pistola 9mm', type:'weapon', slot:'primary', weight:1.2, damage:42, range:18, cooldown:0.45, noise:28, ammoType:'9mm', desc:'Arma de fogo confiável. Faz barulho e atrai zumbis.' },
  rifle:        { id:'rifle', name:'Rifle de caça', type:'weapon', slot:'primary', weight:3.8, damage:70, range:30, cooldown:1.2, noise:38, ammoType:'rifle', desc:'Alto dano e longo alcance. Munição rara.' },
  ammo9mm:      { id:'ammo9mm', name:'Munição 9mm', type:'ammo', ammoType:'9mm', amount:12, weight:0.4, desc:'Caixa de munição para pistolas 9mm.' },
  ammoRifle:    { id:'ammoRifle', name:'Munição de rifle', type:'ammo', ammoType:'rifle', amount:6, weight:0.5, desc:'Munição poderosa para rifles.' },
  bandage:      { id:'bandage', name:'Bandagem', type:'consumable', weight:0.2, heal:20, desc:'Recupera 20 de vida.' },
  medkit:       { id:'medkit', name:'Kit médico', type:'consumable', weight:1.0, heal:55, desc:'Recupera 55 de vida. Raro e valioso.' },
  food:         { id:'food', name:'Comida enlatada', type:'consumable', weight:0.6, hunger:35, desc:'Reduz a fome em 35.' },
  water:        { id:'water', name:'Garrafa de água', type:'consumable', weight:0.7, thirst:40, desc:'Reduz a sede em 40.' },
  fuel:         { id:'fuel', name:'Galão de combustível', type:'resource', weight:3.5, fuel:35, desc:'Usado para abastecer veículos.' },
  parts:        { id:'parts', name:'Peças mecânicas', type:'resource', weight:1.8, desc:'Peças para reparar veículos e estruturas.' },
  wood:         { id:'wood', name:'Madeira', type:'material', weight:2.0, desc:'Material de construção para barricadas e abrigos.' },
  cloth:        { id:'cloth', name:'Tecido', type:'material', weight:0.3, desc:'Útil para bandagens improvisadas e crafting.' },
  dirtyWater:   { id:'dirtyWater', name:'Água suja', type:'consumable', weight:0.7, thirst:20, infectionRisk:0.35, desc:'Mata sede, mas pode causar infecção. Ferva/filtre antes.' },
  antibiotics:  { id:'antibiotics', name:'Antibiótico', type:'consumable', weight:0.1, heal:5, curesInfection: true, desc:'Ajuda a combater infecções.' },
  painkiller:   { id:'painkiller', name:'Analgésico', type:'consumable', weight:0.1, heal:8, energy:10, desc:'Alivia dor e recupera um pouco de energia.' },
  splint:       { id:'splint', name:'Tala improvisada', type:'consumable', weight:0.8, curesFracture: true, desc:'Estabiliza fraturas.' },
  cookedMeat:   { id:'cookedMeat', name:'Carne cozida', type:'consumable', weight:0.5, hunger:30, heal:3, desc:'Alimento preparado em fogueira.' },
  rawMeat:      { id:'rawMeat', name:'Carne crua', type:'material', weight:0.6, desc:'Precisa ser cozida antes de consumir.' },
  seeds:        { id:'seeds', name:'Sementes', type:'material', weight:0.2, desc:'Usadas para plantar hortas.' },
  trap:         { id:'trap', name:'Armadilha', type:'material', weight:1.2, desc:'Pode ser colocada para defesa/caça (protótipo).' },
  radio:        { id:'radio', name:'Rádio portátil', type:'tool', weight:0.9, desc:'Recebe transmissões e eventos.' },
  filter:       { id:'filter', name:'Filtro de água', type:'tool', weight:0.5, desc:'Permite purificar água suja.' },
  axe:          { id:'axe', name:'Machado', type:'weapon', slot:'secondary', weight:2.2, damage:36, range:2.0, cooldown:0.9, noise:6, desc:'Arma pesada corpo a corpo, boa para zumbis resistentes.' },
  shotgun:      { id:'shotgun', name:'Escopeta', type:'weapon', slot:'primary', weight:3.6, damage:85, range:10, cooldown:1.1, noise:42, ammoType:'shell', desc:'Devastadora de perto, muito barulhenta.' },
  ammoShell:    { id:'ammoShell', name:'Munição de escopeta', type:'ammo', ammoType:'shell', amount:6, weight:0.6, desc:'Cartuchos para escopeta.' },
  smg:          { id:'smg', name:'Metralhadora', type:'weapon', slot:'primary', weight:3.2, damage:24, range:20, cooldown:0.12, noise:30, ammoType:'9mm', desc:'Alta cadência de tiro, ideal para hordas.' },
  ak47:         { id:'ak47', name:'AK-47', type:'weapon', slot:'primary', weight:4.3, damage:45, range:32, cooldown:0.11, noise:36, ammoType:'762', desc:'Rifle de assalto potente e confiável. Mata com um tiro.' },
  ammo762:      { id:'ammo762', name:'Munição 7.62mm', type:'ammo', ammoType:'762', amount:30, weight:0.7, desc:'Munição para AK-47 e rifles de assalto.' },
};

function createItem(defId, overrides = {}) {
  const def = ITEM_DEFS[defId];
  return {
    uid: Math.random().toString(36).slice(2, 10),
    ...def,
    ...overrides,
  };
}

// ==========================================
// INPUT
// ==========================================
class Input {
  constructor(canvas) {
    this.keys = new Set();
    this.mouse = new THREE.Vector2();
    this.mouseNdc = new THREE.Vector2();
    this.mouseDown = false;
    this.clicked = false;
    this.canvas = canvas;
    this.touch = { moveX: 0, moveZ: 0, aimX: 0, aimZ: 0, aimActive: false, fire: false, run: false, interact: false, vehicle: false, inventory: false };
    this.isTouch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;

    window.addEventListener('keydown', (e) => {
      if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
      this.keys.add(e.code);
      if (e.code === 'Tab') e.preventDefault();
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.code));
    window.addEventListener('mousemove', (e) => {
      this.mouse.set(e.clientX, e.clientY);
      this.mouseNdc.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.mouseNdc.y = -(e.clientY / window.innerHeight) * 2 + 1;
    });
    window.addEventListener('mousedown', (e) => { if (e.button === 0) { this.mouseDown = true; this.clicked = true; } });
    window.addEventListener('mouseup', (e) => { if (e.button === 0) this.mouseDown = false; });
    window.addEventListener('blur', () => { this.keys.clear(); this.mouseDown = false; this.touch.fire = false; });

    this.setupTouchControls();
  }

  setupTouchControls() {
    const root = document.getElementById('touch-controls');
    if (!root) return;
    if (this.isTouch) root.classList.remove('hidden');

    const bindJoy = (id, knobId, onChange, onEnd) => {
      const el = document.getElementById(id);
      const knob = document.getElementById(knobId);
      if (!el || !knob) return;
      let activeId = null;
      const maxR = 38;
      const deadZone = 0.14;
      const update = (touch) => {
        const r = el.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        let dx = touch.clientX - cx;
        let dy = touch.clientY - cy;
        const d = Math.hypot(dx, dy) || 1;
        const clamped = Math.min(maxR, d);
        dx = dx / d * clamped;
        dy = dy / d * clamped;
        knob.style.transform = `translate(${dx}px, ${dy}px)`;
        let nx = dx / maxR, ny = dy / maxR;
        const mag = Math.hypot(nx, ny);
        if (mag < deadZone) { onChange(0, 0); return; }
        const scaled = (mag - deadZone) / (1 - deadZone);
        onChange(nx / mag * scaled, ny / mag * scaled);
      };
      const reset = () => { knob.style.transform = 'translate(0,0)'; onEnd(); };
      el.addEventListener('touchstart', (e) => { e.preventDefault(); const t = e.changedTouches[0]; activeId = t.identifier; update(t); }, { passive: false });
      el.addEventListener('touchmove', (e) => { e.preventDefault(); for (const t of e.changedTouches) if (t.identifier === activeId) update(t); }, { passive: false });
      const end = (e) => { for (const t of e.changedTouches) if (t.identifier === activeId) { activeId = null; reset(); } };
      el.addEventListener('touchend', end); el.addEventListener('touchcancel', end);
    };

    bindJoy('joy-move', 'joy-move-knob', (x, y) => { this.touch.moveX = x; this.touch.moveZ = y; }, () => { this.touch.moveX = 0; this.touch.moveZ = 0; });
    // Free Fire style look: drag on right side of screen
    this.touch.lookDeltaX = 0; this.touch.lookDeltaY = 0;
    const lookState = { id: null, x: 0, y: 0 };
    const startLook = (t) => { lookState.id = t.identifier; lookState.x = t.clientX; lookState.y = t.clientY; };
    const moveLook = (t) => {
      if (lookState.id !== t.identifier) return;
      const dx = t.clientX - lookState.x;
      const dy = t.clientY - lookState.y;
      lookState.x = t.clientX; lookState.y = t.clientY;
      this.touch.lookDeltaX += dx;
      this.touch.lookDeltaY += dy;
    };
    const endLook = (t) => { if (lookState.id === t.identifier) lookState.id = null; };
    window.addEventListener('touchstart', (e) => {
      if (lookState.id !== null) return;
      for (const t of e.changedTouches) {
        if (t.clientX < window.innerWidth * 0.45) continue;
        const el = document.elementFromPoint(t.clientX, t.clientY);
        if (el && el.closest('#joy-move,.touch-actions,button,.hud-topbar,.inventory,.overlay,#shelter-panel')) continue;
        startLook(t); break;
      }
    }, { passive: true });
    window.addEventListener('touchmove', (e) => { for (const t of e.changedTouches) moveLook(t); }, { passive: true });
    window.addEventListener('touchend', (e) => { for (const t of e.changedTouches) endLook(t); }, { passive: true });
    window.addEventListener('touchcancel', (e) => { for (const t of e.changedTouches) endLook(t); }, { passive: true });

    const bindBtn = (id, onDown, onUp) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('touchstart', (e) => { e.preventDefault(); el.classList.add('active'); navigator.vibrate?.(15); onDown(); }, { passive: false });
      const up = (e) => { e.preventDefault(); el.classList.remove('active'); onUp && onUp(); };
      el.addEventListener('touchend', up); el.addEventListener('touchcancel', up);
    };

    bindBtn('btn-fire', () => { this.touch.fire = true; this.clicked = true; this.mouseDown = true; }, () => { this.touch.fire = false; this.mouseDown = false; });
    const tapKey = (code) => { window.dispatchEvent(new KeyboardEvent('keydown', { code })); setTimeout(() => window.dispatchEvent(new KeyboardEvent('keyup', { code })), 50); };
    bindBtn('btn-interact', () => { this.touch.interact = true; tapKey('KeyE'); }, () => { this.touch.interact = false; });
    bindBtn('btn-vehicle', () => { this.touch.vehicle = true; tapKey('KeyF'); }, () => { this.touch.vehicle = false; });
    bindBtn('btn-inventory', () => { this.touch.inventory = true; tapKey('KeyI'); }, () => { this.touch.inventory = false; });
    const runBtn = document.getElementById('btn-run');
    if (runBtn) runBtn.addEventListener('touchstart', (e) => { e.preventDefault(); this.touch.run = !this.touch.run; runBtn.classList.toggle('active', this.touch.run); }, { passive: false });
    const camBtn = document.getElementById('btn-cam');
    if (camBtn) camBtn.addEventListener('touchstart', (e) => { e.preventDefault(); window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyV' })); }, { passive: false });
  }

  down(code) { return this.keys.has(code); }
  consumeClick() { const c = this.clicked; this.clicked = false; return c; }
}

// ==========================================
// UI
// ==========================================
class UI {
  constructor(game) {
    this.game = game;
    this.el = {
      hud: document.getElementById('hud'),
      overlay: document.getElementById('overlay'),
      death: document.getElementById('death-screen'),
      deathReason: document.getElementById('death-reason'),
      prompt: document.getElementById('prompt'),
      inventory: document.getElementById('inventory'),
      inventoryItems: document.getElementById('inventory-items'),
      inventoryDetail: document.getElementById('inventory-detail'),
      inventoryWeight: document.getElementById('inventory-weight'),
      notifications: document.getElementById('notifications'),
      time: document.getElementById('time-panel'),
      zone: document.getElementById('zone-panel'),
      weapon: document.getElementById('weapon-name'),
      ammo: document.getElementById('ammo-name'),
      noise: document.getElementById('noise-name'),
      vehicle: document.getElementById('vehicle-name'),
      slotPrimary: document.getElementById('slot-primary'),
      slotSecondary: document.getElementById('slot-secondary'),
      slotClothes: document.getElementById('slot-clothes'),
      slotBag: document.getElementById('slot-bag'),
    };
    this.selectedItemUid = null;

    document.getElementById('start-game').onclick = () => game.start();
    document.getElementById('resume-game').onclick = () => game.resume();
    document.getElementById('restart-game').onclick = () => game.restart();
    document.getElementById('close-inventory').onclick = () => game.toggleInventory(false);
    document.getElementById('close-shelter').onclick = () => game.exitShelter();
    document.getElementById('btn-lock-door').onclick = () => game.toggleDoorLock();
    document.getElementById('btn-sleep').onclick = () => game.sleepUntilMorning();
    const hudToggle = document.getElementById('toggle-hud');
    if (hudToggle) hudToggle.onclick = () => document.getElementById('hud-topbar')?.classList.toggle('collapsed');
    const controlsToggle = document.getElementById('toggle-controls');
    if (controlsToggle) {
      const modes = ['', 'opacity-60', 'opacity-30', 'hidden-controls'];
      let idx = 0;
      controlsToggle.onclick = () => {
        const tc = document.getElementById('touch-controls');
        if (!tc) return;
        tc.classList.remove('opacity-60','opacity-30','hidden-controls');
        idx = (idx + 1) % modes.length;
        if (modes[idx]) tc.classList.add(modes[idx]);
        this.game.ui.notify(`Controles: ${['100%','60%','30%','ocultos'][idx]}`);
      };
    }
    document.getElementById('btn-use').onclick = () => game.useSelectedItem();
    document.getElementById('btn-equip').onclick = () => game.equipSelectedItem();
    document.getElementById('btn-drop').onclick = () => game.dropSelectedItem();

    window.addEventListener('keydown', (e) => {
      if (e.code === 'Escape') {
        if (!this.el.inventory.classList.contains('hidden')) game.toggleInventory(false);
        else if (game.state === 'shelter') game.exitShelter();
        else if (game.state === 'playing') game.pause();
        else if (game.state === 'paused') game.resume();
      }
      if (e.code === 'KeyI' && (game.state === 'playing' || !this.el.inventory.classList.contains('hidden'))) {
        game.toggleInventory();
      }
    });
  }

  showHUD(show) {
    this.el.hud.classList.toggle('hidden', !show);
    const tc = document.getElementById('touch-controls');
    if (tc) tc.classList.toggle('hidden', !show);
  }
  showOverlay(show) { this.el.overlay.classList.toggle('hidden', !show); }
  showDeath(show, reason) {
    this.el.death.classList.toggle('hidden', !show);
    if (reason) this.el.deathReason.textContent = reason;
  }

  notify(msg, type = '') {
    // notificações desativadas para manter a tela limpa
    return;
  }

  setPrompt(text) {
    if (!text) { this.el.prompt.classList.add('hidden'); this.el.prompt.textContent = ''; return; }
    this.el.prompt.textContent = text;
    this.el.prompt.classList.remove('hidden');
  }

  updateStats(player) {
    const set = (id, val, label) => {
      const v = clamp(Math.round(val), 0, 100);
      const bar = document.getElementById(`bar-${id}`);
      const txt = document.getElementById(`val-${id}`);
      if (bar) bar.style.width = v + '%';
      if (txt) txt.textContent = label ?? v;
    };
    set('health', player.health);
    set('hunger', player.hunger);
    set('thirst', player.thirst);
    set('energy', player.energy);
    const tempPct = clamp((player.temperature - 34) / (41 - 34) * 100, 0, 100);
    set('temp', tempPct, `${player.temperature.toFixed(1)}°`);
    this.updateEffects(player);
  }

  updateEffects(player) {
    const el = document.getElementById('status-effects');
    if (!el) return;
    const effects = [];
    if (player.bleeding > 5) effects.push(['Sangramento', 'bad']);
    if (player.infection > 20) effects.push(['Infecção', 'bad']);
    if (player.fracture > 20) effects.push(['Fratura', 'bad']);
    if (player.temperature < 35.5) effects.push(['Hipotermia', 'bad']);
    if (player.temperature > 38.5) effects.push(['Febre/Calor', 'warn']);
    if (player.wetness > 60) effects.push(['Molhado', 'warn']);
    if (player.hygiene < 25) effects.push(['Sujo', 'warn']);
    if (player.sleep < 20) effects.push(['Exausto', 'warn']);
    if (this.game.weather?.type === 'rain') effects.push(['Chuva', 'warn']);
    el.innerHTML = effects.map(([t,c]) => `<span class="effect-chip ${c}">${t}</span>`).join('');
  }

  updateTop(game) {
    const t = game.getTimeInfo();
    this.el.time.textContent = `Dia ${t.day} • ${t.clock} • ${t.weather}`;
    this.el.zone.textContent = `Zona: ${game.getZoneName(game.player.pos)}`;
    const obj = document.getElementById('objective-panel');
    if (obj && game.mission) obj.textContent = game.mission.done ? 'Objetivo: Concluído - continue sobrevivendo' : `Objetivo: ${game.mission.text} (${game.mission.progress}/${game.mission.target})`;
  }

  updateStatus(player, game) {
    const weapon = player.equipped;
    this.el.weapon.textContent = weapon ? weapon.name : 'Desarmado';
    if (weapon && weapon.ammoType) {
      this.el.ammo.textContent = `${player.ammo[weapon.ammoType] || 0} ${weapon.ammoType}`;
    } else {
      this.el.ammo.textContent = weapon ? 'Corpo a corpo' : '—';
    }
    const noise = player.noiseLevel;
    this.el.noise.textContent = noise > 20 ? 'Alto' : noise > 8 ? 'Médio' : 'Baixo';
    this.el.noise.style.color = noise > 20 ? '#ff8a80' : noise > 8 ? '#ffd27a' : '#d5dde3';
    this.el.vehicle.textContent = player.vehicle ? `${player.vehicle.name} (${Math.round(player.vehicle.fuel)}%)` : 'A pé';
  }

  renderInventory(player) {
    const items = player.inventory;
    this.el.inventoryWeight.textContent = `Peso: ${player.getWeight().toFixed(1)} / ${player.maxWeight.toFixed(1)} kg`;
    this.el.inventoryItems.innerHTML = '';
    if (items.length === 0) {
      this.el.inventoryItems.innerHTML = '<div class="item-detail">Mochila vazia. Explore construções para encontrar recursos.</div>';
    }
    for (const item of items) {
      const div = document.createElement('div');
      div.className = 'item' + (item.uid === this.selectedItemUid ? ' selected' : '');
      const meta = [];
      meta.push(`${item.weight.toFixed(1)}kg`);
      if (item.type === 'weapon') meta.push(`${item.damage} dmg`);
      if (item.type === 'ammo') meta.push(`x${item.amount}`);
      if (item.type === 'consumable') meta.push('uso');
      div.innerHTML = `<div><div class="item-name">${item.name}</div><div class="item-meta">${item.type}</div></div><div class="item-meta">${meta.join(' • ')}</div>`;
      div.onclick = () => { this.selectedItemUid = item.uid; this.renderInventory(player); };
      this.el.inventoryItems.appendChild(div);
    }
    const selected = items.find(i => i.uid === this.selectedItemUid);
    if (selected) {
      const extra = [];
      if (selected.damage) extra.push(`Dano: ${selected.damage}`);
      if (selected.heal) extra.push(`Cura: +${selected.heal}`);
      if (selected.hunger) extra.push(`Fome: +${selected.hunger}`);
      if (selected.thirst) extra.push(`Sede: +${selected.thirst}`);
      if (selected.fuel) extra.push(`Combustível: +${selected.fuel}%`);
      if (selected.ammoType) extra.push(`Tipo: ${selected.ammoType}`);
      if (selected.amount) extra.push(`Quantidade: ${selected.amount}`);
      this.el.inventoryDetail.innerHTML = `<strong style="color:#fff;font-size:16px">${selected.name}</strong><br><span style="color:#97a3ad">${selected.type}</span><p style="margin:10px 0">${selected.desc || ''}</p><div style="color:#d6b06a">${extra.join(' • ')}</div>`;
    } else {
      this.el.inventoryDetail.textContent = 'Selecione um item para ver detalhes.';
    }
    this.el.slotPrimary.textContent = player.equippedPrimary?.name || '—';
    this.el.slotSecondary.textContent = player.equippedSecondary?.name || '—';
    this.el.slotClothes.textContent = player.clothes;
    this.el.slotBag.textContent = player.bag;
  }
}
// ==========================================
// WORLD
// ==========================================
class World {
  constructor(game) {
    this.game = game;
    this.scene = game.scene;
    this.colliders = [];
    this.interactables = [];
    this.lootContainers = [];
    this.vehicles = [];
    this.roads = [];
    this.streetLights = [];
    this.spawns = { zombies: [], npcs: [], player: new THREE.Vector3(0, 0, 8) };
    this.buildings = [];
    this.groundY = 0;
    this.build();
  }

  build() {
    this.regions = [
      { id: 'city', name: 'Cidade de Ashfall', x: 0, z: 0, r: 42, color: 0x555a60 },
      { id: 'north', name: 'Bairro Vila Norte', x: -55, z: -55, r: 28, color: 0x5a6455 },
      { id: 'south', name: 'Bairro Lago Sul', x: -50, z: 60, r: 28, color: 0x5a6455 },
      { id: 'forest_e', name: 'Floresta Negra', x: 65, z: -55, r: 32, color: 0x3e5238 },
      { id: 'forest_w', name: 'Floresta do Oeste', x: -75, z: 5, r: 30, color: 0x3f5339 },
      { id: 'base', name: 'Base Militar Echo', x: 70, z: 55, r: 30, color: 0x5a5a52 },
    ];

    // Ground base
    const groundMat = new THREE.MeshStandardMaterial({ color: 0x4a4f45, roughness: 1, metalness: 0.05 });
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(CONFIG.worldSize, CONFIG.worldSize), groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.scene.add(ground);

    // Region ground patches
    for (const r of this.regions) {
      const c = r.id.startsWith('forest') ? 0x354a30 : r.id === 'city' ? 0x4a4d52 : r.id === 'base' ? 0x52544a : 0x4f5648;
      for (let i = 0; i < 18; i++) {
        const s = rand(4, r.r * 0.7);
        const a = rand(0, TAU);
        const d = rand(0, r.r * 0.8);
        const patch = new THREE.Mesh(new THREE.CircleGeometry(s, 10), new THREE.MeshStandardMaterial({ color: c, roughness: 1 }));
        patch.rotation.x = -Math.PI / 2;
        patch.position.set(r.x + Math.cos(a) * d, 0.01 + i * 0.0005, r.z + Math.sin(a) * d);
        patch.receiveShadow = true;
        this.scene.add(patch);
      }
    }

    // Roads connecting regions
    this.addRoad(0, 0, 190, 10, 0);          // main east-west highway
    this.addRoad(0, 0, 10, 190, 0);          // main north-south
    this.addRoad(-55, -25, 8, 70, 0);        // to Vila Norte
    this.addRoad(-27, -55, 64, 8, 0);        // Vila Norte connector
    this.addRoad(-50, 30, 8, 70, 0);         // to Lago Sul
    this.addRoad(-25, 60, 58, 8, 0);         // Lago Sul connector
    this.addRoad(35, -55, 70, 8, 0);         // to Floresta Negra
    this.addRoad(65, -28, 8, 62, 0);         // Floresta Negra connector
    this.addRoad(-38, 5, 82, 8, 0);          // to Floresta Oeste
    this.addRoad(35, 55, 78, 8, 0);          // to Base Militar
    this.addRoad(70, 28, 8, 62, 0);          // Base Militar connector

    // Postes ao longo das ruas
    for (const r of this.roads) {
      const len = Math.max(r.w, r.d);
      const steps = Math.floor(len / 18);
      for (let i = 0; i <= steps; i++) {
        const t = (i / Math.max(1, steps) - 0.5) * (len - 8);
        const alongX = r.w > r.d;
        const px = r.x + (alongX ? t : (r.w/2 + 1.8) * (i % 2 === 0 ? 1 : -1));
        const pz = r.z + (alongX ? (r.d/2 + 1.8) * (i % 2 === 0 ? 1 : -1) : t);
        if (!this.isBlocked(px, pz, 1.5)) this.addLightPole(px, pz);
      }
    }

    // ---- Cidade de Ashfall ----
    this.addBuilding({ x: -12, z: -14, w: 11, d: 9, h: 5.2, color: 0x6e6a63, roof: 0x45423d, name: 'Mercado Central', type: 'market' });
    this.addBuilding({ x: 14, z: -12, w: 14, d: 11, h: 5.5, color: 0x59656f, roof: 0x39434b, name: 'Delegacia de Ashfall', type: 'police' });
    this.addBuilding({ x: -16, z: 16, w: 20, d: 14, h: 7.2, color: 0x7a7670, roof: 0x4e4b46, name: 'Hospital de Ashfall', type: 'hospital' });
    this.addBuilding({ x: 18, z: 16, w: 12, d: 10, h: 5.8, color: 0x6b6f66, roof: 0x434740, name: 'Apartamentos', type: 'house' });
    this.addBuilding({ x: 0, z: 28, w: 15, d: 10, h: 4.8, color: 0x64706b, roof: 0x414a46, name: 'Posto Central', type: 'gas' });
    this.addBuilding({ x: 28, z: 2, w: 10, d: 8, h: 4.5, color: 0x75695b, roof: 0x50453b, name: 'Farmácia', type: 'hospital' });

    // ---- Bairro Vila Norte ----
    this.addBuilding({ x: -62, z: -62, w: 10, d: 8, h: 4.5, color: 0x6b6157, roof: 0x4a4038, name: 'Casa Vila Norte 1', type: 'house' });
    this.addBuilding({ x: -48, z: -64, w: 9, d: 8, h: 4.2, color: 0x75695b, roof: 0x50453b, name: 'Casa Vila Norte 2', type: 'house' });
    this.addBuilding({ x: -56, z: -48, w: 11, d: 9, h: 4.5, color: 0x5f6a62, roof: 0x3f4741, name: 'Casa Vila Norte 3', type: 'house' });
    this.addBuilding({ x: -42, z: -48, w: 10, d: 8, h: 4.3, color: 0x6d6658, roof: 0x4a443c, name: 'Mercearia do Bairro', type: 'market' });

    // ---- Bairro Lago Sul ----
    this.addBuilding({ x: -58, z: 54, w: 10, d: 8, h: 4.5, color: 0x6b6157, roof: 0x4a4038, name: 'Casa Lago Sul 1', type: 'house' });
    this.addBuilding({ x: -44, z: 56, w: 9, d: 8, h: 4.2, color: 0x75695b, roof: 0x50453b, name: 'Casa Lago Sul 2', type: 'house' });
    this.addBuilding({ x: -52, z: 68, w: 11, d: 9, h: 4.4, color: 0x5f6a62, roof: 0x3f4741, name: 'Casa Lago Sul 3', type: 'house' });
    this.addBuilding({ x: -38, z: 68, w: 12, d: 9, h: 4.8, color: 0x64706b, roof: 0x414a46, name: 'Posto Lago Sul', type: 'gas' });

    // ---- Floresta Negra ----
    this.addBuilding({ x: 58, z: -62, w: 12, d: 10, h: 4.8, color: 0x6a6458, roof: 0x443f37, name: 'Oficina da Floresta', type: 'workshop' });
    this.addBuilding({ x: 74, z: -48, w: 10, d: 8, h: 4.0, color: 0x5e5a52, roof: 0x3f3c37, name: 'Cabana Abandonada', type: 'house' });

    // ---- Base Militar Echo ----
    this.addBuilding({ x: 62, z: 48, w: 18, d: 14, h: 5.5, color: 0x5f5f56, roof: 0x3e3e38, name: 'Bunker Principal', type: 'bunker' });
    this.addBuilding({ x: 78, z: 62, w: 12, d: 10, h: 4.8, color: 0x59656f, roof: 0x39434b, name: 'Posto de Guarda', type: 'police' });
    this.addBuilding({ x: 56, z: 66, w: 14, d: 10, h: 5.0, color: 0x666a60, roof: 0x42463f, name: 'Armazém Militar', type: 'bunker' });

    // Trees - dense in forests, sparse elsewhere
    for (let i = 0; i < 220; i++) {
      const x = rand(-100, 100), z = rand(-100, 100);
      const inForest = this.regions.some(r => r.id.startsWith('forest') && Math.hypot(x-r.x, z-r.z) < r.r);
      const inCity = Math.hypot(x, z) < 30;
      if (inCity) { if (chance(0.08)) this.addTree(x, z); }
      else if (inForest) { this.addTree(x, z); }
      else if (chance(0.25)) this.addTree(x, z);
    }

    // Debris and abandoned cars
    for (let i = 0; i < 55; i++) this.addDebris(rand(-95, 95), rand(-95, 95));
    for (let i = 0; i < 22; i++) this.addAbandonedCar(rand(-85, 85), rand(-85, 85), rand(0, TAU));
    // Street details by region identity
    for (const r of this.regions) {
      const count = r.id === 'city' ? 28 : r.id.startsWith('forest') ? 10 : 18;
      for (let i = 0; i < count; i++) {
        const a = rand(0, TAU), d = rand(2, r.r * 0.9);
        this.addStreetDetails(r.x + Math.cos(a)*d, r.z + Math.sin(a)*d);
      }
    }
    // Roadside details
    for (let i = 0; i < 30; i++) this.addStreetDetails(rand(-90,90), rand(-90,90));

    // Interactable vehicles by region
    this.addVehicle({ x: 10, z: 12, rot: 0.2, name: 'Sedan Funcionando', type: 'car', fuel: 65, condition: 'ok', color: 0x5d6b75 });
    this.addVehicle({ x: -52, z: -44, rot: -1.2, name: 'Caminhonete da Vila', type: 'truck', fuel: rand(10, 60), condition: pick(['ok','nofuel','damaged']), color: 0x6a4a3a });
    this.addVehicle({ x: 22, z: -6, rot: 1.5, name: 'Viatura Policial', type: 'police', fuel: rand(0, 25), condition: pick(['nofuel','damaged','locked']), color: 0x2e3e52 });
    this.addVehicle({ x: -10, z: 22, rot: 0.7, name: 'Ambulância', type: 'ambulance', fuel: rand(5, 40), condition: pick(['nofuel','ok','damaged']), color: 0xc9ced3 });
    this.addVehicle({ x: 66, z: -44, rot: -0.4, name: 'SUV da Floresta', type: 'suv', fuel: rand(15, 70), condition: pick(['ok','nofuel']), color: 0x3d4a3d });
    this.addVehicle({ x: 74, z: 44, rot: 0.9, name: 'Caminhão Militar', type: 'truck', fuel: rand(20, 60), condition: pick(['ok','nofuel','damaged']), color: 0x4a5242 });

    // Loot containers
    this.addLootContainer({ x: -12, z: -10, type: 'market', name: 'Prateleira do mercado' });
    this.addLootContainer({ x: 14, z: -8, type: 'police', name: 'Armário da delegacia' });
    this.addLootContainer({ x: -16, z: 20, type: 'hospital', name: 'Armário médico' });
    this.addLootContainer({ x: 0, z: 32, type: 'gas', name: 'Depósito do posto' });
    this.addLootContainer({ x: -62, z: -58, type: 'house', name: 'Armário de cozinha' });
    this.addLootContainer({ x: -44, z: 60, type: 'house', name: 'Gaveta saqueada' });
    this.addLootContainer({ x: 58, z: -58, type: 'workshop', name: 'Caixa de ferramentas' });
    this.addLootContainer({ x: 62, z: 52, type: 'bunker', name: 'Estoque do bunker' });
    this.addLootContainer({ x: 78, z: 66, type: 'police', name: 'Armário do posto de guarda' });
    this.addLootContainer({ x: -75, z: 8, type: 'street', name: 'Mochila abandonada na floresta' });
    this.addLootContainer({ x: 30, z: 20, type: 'street', name: 'Caixa de suprimentos' });

    // Spawn points distributed by regions
    this.spawns.player = new THREE.Vector3(5, 0, 5); // cidade, próximo à estrada principal
    for (const r of this.regions) {
      for (let i = 0; i < 8; i++) {
        const a = rand(0, TAU), d = rand(5, r.r);
        const p = new THREE.Vector3(r.x + Math.cos(a)*d, 0, r.z + Math.sin(a)*d);
        if (p.distanceTo(this.spawns.player) > 20) this.spawns.zombies.push(p);
      }
    }
    for (let i = 0; i < 6; i++) {
      const r = pick(this.regions);
      const a = rand(0, TAU), d = rand(3, r.r * 0.7);
      const p = new THREE.Vector3(r.x + Math.cos(a)*d, 0, r.z + Math.sin(a)*d);
      if (p.distanceTo(this.spawns.player) > 15) this.spawns.npcs.push(p);
    }
  }

  addRoad(x, z, w, d, rot) {
    this.roads.push({x,z,w,d,rot});
    const road = new THREE.Mesh(
      new THREE.PlaneGeometry(w, d),
      new THREE.MeshStandardMaterial({ color: 0x2e3135, roughness: 0.95 })
    );
    road.rotation.x = -Math.PI / 2;
    road.rotation.z = rot;
    road.position.set(x, 0.02, z);
    road.receiveShadow = true;
    this.scene.add(road);
    // dashed line
    const count = Math.floor(Math.max(w, d) / 8);
    for (let i = 0; i < count; i++) {
      const dash = new THREE.Mesh(new THREE.PlaneGeometry(w > d ? 3 : 0.4, w > d ? 0.4 : 3), new THREE.MeshBasicMaterial({ color: 0x8b8672 }));
      dash.rotation.x = -Math.PI / 2;
      const t = (i / count - 0.5) * (Math.max(w, d) - 6);
      dash.position.set(x + (w > d ? t : 0), 0.03, z + (w > d ? 0 : t));
      this.scene.add(dash);
    }
  }

  isOnRoad(x, z, margin = 2) {
    for (const r of this.roads) {
      if (Math.abs(x - r.x) < r.w / 2 + margin && Math.abs(z - r.z) < r.d / 2 + margin) return true;
    }
    return false;
  }

  addBuilding({ x, z, w, d, h, color, roof, name, type }) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);

    const bodyMat = new THREE.MeshStandardMaterial({ color, roughness: 0.95, metalness: 0.02, transparent: true, opacity: 1 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bodyMat);
    body.position.y = h / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    const roofMesh = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.6, 0.5, d + 0.6),
      new THREE.MeshStandardMaterial({ color: roof, roughness: 0.9 })
    );
    roofMesh.position.y = h + 0.25;
    roofMesh.castShadow = true;
    roofMesh.receiveShadow = true;
    group.add(roofMesh);

    // door
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.4, 0.2), new THREE.MeshStandardMaterial({ color: 0x2a211a }));
    door.position.set(0, 1.2, d / 2 + 0.1);
    group.add(door);

    // interior (visible when roof hidden)
    const interior = new THREE.Group();
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.6, d - 0.6), new THREE.MeshStandardMaterial({ color: 0x5a4a3a, roughness: 0.95 }));
    floor.rotation.x = -Math.PI / 2; floor.position.y = 0.05; floor.receiveShadow = true; interior.add(floor);
    const rug = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(3,w-2), Math.min(2,d-2)), new THREE.MeshStandardMaterial({ color: 0x6a3b32, roughness: 1 }));
    rug.rotation.x = -Math.PI / 2; rug.position.y = 0.06; interior.add(rug);
    const bed = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.5, 1.2), new THREE.MeshStandardMaterial({ color: 0x6b4b3b, roughness: 0.9 }));
    bed.position.set(-w/2 + 1.8, 0.25, -d/2 + 1.2); bed.castShadow = true; interior.add(bed);
    const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.15, 0.8), new THREE.MeshStandardMaterial({ color: 0xcfc7b8, roughness: 1 }));
    pillow.position.set(-w/2 + 1.0, 0.55, -d/2 + 1.2); interior.add(pillow);
    const table = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.7, 0.9), new THREE.MeshStandardMaterial({ color: 0x5b4632, roughness: 0.95 }));
    table.position.set(w/2 - 1.6, 0.35, 0); table.castShadow = true; interior.add(table);
    const cabinet = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.6, 0.6), new THREE.MeshStandardMaterial({ color: 0x4a4038, roughness: 0.9 }));
    cabinet.position.set(w/2 - 1.2, 0.8, -d/2 + 1.0); cabinet.castShadow = true; interior.add(cabinet);
    const crate = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.6, 0.8), new THREE.MeshStandardMaterial({ color: 0x7a6248, roughness: 1 }));
    crate.position.set(-w/2 + 1.4, 0.3, d/2 - 1.4); crate.castShadow = true; interior.add(crate);
    interior.visible = false;
    group.add(interior);

    // windows
    const windows = [];
    const cols = Math.max(2, Math.floor(w / 3.2));
    const rows = Math.max(1, Math.floor(h / 2.6));
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (chance(0.2)) continue;
        const wx = -w/2 + 1.2 + c * ((w - 2.4) / Math.max(1, cols - 1));
        const wy = 1.8 + r * 2.1;
        if (wy > h - 0.8) continue;
        const mat = new THREE.MeshStandardMaterial({ color: 0x7fa0b5, emissive: 0xffcc88, emissiveIntensity: 0.05, roughness: 0.2, metalness: 0.1 });
        const win = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.9), mat);
        win.position.set(wx, wy, d / 2 + 0.11);
        group.add(win);
        windows.push(mat);
      }
    }

    this.scene.add(group);
    this.colliders.push({ x, z, w: w + 0.2, d: d + 0.2, isBuilding: true, doorW: 2.0, doorH: 2.6 });
    this.buildings.push({ x, z, w, d, h, name, type, group, windows, roofMesh, interior, bodyMat });
    // loot inside building
    if (['house','market','police','hospital','gas','bunker','workshop'].includes(type)) {
      this.addLootContainer({ x: x + w*0.2, z: z, type, name: `Suprimentos: ${name}` });
      if (type === 'house') this.addLootContainer({ x: x - w*0.15, z: z + d*0.1, type: 'house', name: `Munição: ${name}` });
    }
  }

  addTree(x, z) {
    if (this.isBlocked(x, z, 2)) return;
    if (this.isOnRoad(x, z, 1)) return;
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.35, 2.2, 6), new THREE.MeshStandardMaterial({ color: 0x4a3728, roughness: 1 }));
    trunk.position.y = 1.1;
    trunk.castShadow = true;
    group.add(trunk);
    const leaves = new THREE.Mesh(new THREE.ConeGeometry(1.6, 3.8, 7), new THREE.MeshStandardMaterial({ color: pick([0x3f5236, 0x4a5e3f, 0x354730]), roughness: 1 }));
    leaves.position.y = 3.5;
    leaves.castShadow = true;
    group.add(leaves);
    this.scene.add(group);
    this.colliders.push({ x, z, w: 0.8, d: 0.8 });
  }

  addDebris(x, z) {
    if (this.isBlocked(x, z, 1.5)) return;
    const geo = pick([new THREE.BoxGeometry(1, 0.4, 0.7), new THREE.BoxGeometry(0.6, 0.2, 0.6), new THREE.CylinderGeometry(0.3, 0.3, 0.5, 6)]);
    const mat = new THREE.MeshStandardMaterial({ color: pick([0x5a554d, 0x444038, 0x6a6458, 0x3b3b3b]), roughness: 1 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, 0.2, z);
    mesh.rotation.y = rand(0, TAU);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    this.scene.add(mesh);
  }

  addAbandonedCar(x, z, rot) {
    if (this.isBlocked(x, z, 4)) return;
    if (this.isOnRoad(x, z, 0)) return;
    const color = pick([0x5b646c, 0x6b4a3d, 0x485a48, 0x6d6658, 0x3f4b5a]);
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    group.rotation.y = rot;
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.8, 4.2), new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0.15 }));
    body.position.y = 0.65;
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.7, 1.8), new THREE.MeshStandardMaterial({ color: 0x222831, roughness: 0.3, metalness: 0.2 }));
    cabin.position.set(0, 1.25, -0.2);
    cabin.castShadow = true;
    group.add(cabin);
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x171717, roughness: 1 });
    for (const [wx, wz] of [[-1.1, 1.3], [1.1, 1.3], [-1.1, -1.3], [1.1, -1.3]]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.3, 10), wheelMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wx, 0.38, wz);
      wheel.castShadow = true;
      group.add(wheel);
    }
    this.scene.add(group);
    this.colliders.push({ x, z, w: 2.6, d: 4.6, rot });
  }

  addVehicle({ x, z, rot, name, type, fuel, condition, color }) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    group.rotation.y = rot;
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.9, 4.6), new THREE.MeshStandardMaterial({ color, roughness: 0.7, metalness: 0.25 }));
    body.position.y = 0.7;
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);
    const cabinMat = new THREE.MeshStandardMaterial({ color: 0x1e2630, roughness: 0.25, metalness: 0.3, side: THREE.DoubleSide, transparent: true, opacity: 1 });
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.8, 2.0), cabinMat);
    cabin.position.set(0, 1.35, -0.2);
    cabin.castShadow = true;
    group.add(cabin);

    // Cockpit interior (visible in first-person vehicle view)
    const cockpit = new THREE.Group();
    cockpit.visible = false;
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.8, metalness: 0.2 });
    const dashMat = new THREE.MeshStandardMaterial({ color: 0x2a2a2a, roughness: 0.7, metalness: 0.15 });
    // Dashboard
    const dash = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.45, 0.5), dashMat);
    dash.position.set(0, 1.05, 0.75);
    cockpit.add(dash);
    // Dashboard top
    const dashTop = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.08, 0.6), darkMat);
    dashTop.position.set(0, 1.3, 0.7);
    cockpit.add(dashTop);
    // Instrument cluster
    const cluster = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.25, 0.05), new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.5 }));
    cluster.position.set(-0.2, 1.12, 1.01);
    cockpit.add(cluster);
    // Gauges
    const gaugeMat = new THREE.MeshStandardMaterial({ color: 0x33ff88, emissive: 0x115533, emissiveIntensity: 0.8 });
    for (let i = 0; i < 3; i++) {
      const g = new THREE.Mesh(new THREE.CircleGeometry(0.07, 16), gaugeMat.clone());
      g.position.set(-0.38 + i * 0.18, 1.12, 1.04);
      cockpit.add(g);
    }
    // Center screen
    const screen = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.18, 0.02), new THREE.MeshStandardMaterial({ color: 0x1a3a4a, emissive: 0x0a2030, emissiveIntensity: 0.6 }));
    screen.position.set(0.25, 1.14, 1.02);
    cockpit.add(screen);
    // Steering column
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.5, 8), darkMat);
    col.position.set(-0.35, 1.0, 0.55);
    col.rotation.x = -0.5;
    cockpit.add(col);
    // Steering wheel
    const wheelRing = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.025, 12, 24), new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.6, metalness: 0.2 }));
    wheelRing.position.set(-0.35, 1.22, 0.72);
    wheelRing.rotation.x = -0.5;
    cockpit.add(wheelRing);
    const wheelSpoke1 = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.03, 0.02), darkMat);
    wheelSpoke1.position.set(-0.35, 1.22, 0.72);
    wheelSpoke1.rotation.x = -0.5;
    cockpit.add(wheelSpoke1);
    const wheelSpoke2 = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.18, 0.02), darkMat);
    wheelSpoke2.position.set(-0.35, 1.15, 0.75);
    wheelSpoke2.rotation.x = -0.5;
    cockpit.add(wheelSpoke2);
    // Windshield frame hint
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.8 });
    const frameTop = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.05, 0.05), frameMat);
    frameTop.position.set(0, 1.72, 0.95);
    cockpit.add(frameTop);
    const frameL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.5, 0.05), frameMat);
    frameL.position.set(-0.83, 1.5, 0.95);
    cockpit.add(frameL);
    const frameR = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.5, 0.05), frameMat);
    frameR.position.set(0.83, 1.5, 0.95);
    cockpit.add(frameR);
    // Gauge needles
    const needleMat = new THREE.MeshStandardMaterial({ color: 0xff4444, emissive: 0x331111, emissiveIntensity: 0.5 });
    for (let i = 0; i < 3; i++) {
      const needle = new THREE.Mesh(new THREE.BoxGeometry(0.005, 0.06, 0.01), needleMat);
      needle.position.set(-0.38 + i * 0.18, 1.14, 1.045);
      needle.rotation.z = -0.5 + i * 0.4;
      cockpit.add(needle);
    }
    // Wheel center cap
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.02, 12), darkMat);
    cap.position.set(-0.35, 1.22, 0.73);
    cap.rotation.x = Math.PI/2 - 0.5;
    cockpit.add(cap);
    // Dashboard vents
    for (let i = 0; i < 4; i++) {
      const vent = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.015, 0.02), new THREE.MeshStandardMaterial({ color: 0x111111 }));
      vent.position.set(-0.45 + i * 0.3, 1.28, 0.98);
      cockpit.add(vent);
    }
    // Hands on steering wheel
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xc89a7a, roughness: 0.85 });
    const sleeveMat = new THREE.MeshStandardMaterial({ color: 0x3a4a3a, roughness: 0.9 });
    // Left arm
    const lSleeve = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.35), sleeveMat);
    lSleeve.position.set(-0.52, 1.08, 0.48);
    lSleeve.rotation.x = -0.6;
    cockpit.add(lSleeve);
    const lHand = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.05, 0.12), skinMat);
    lHand.position.set(-0.50, 1.22, 0.68);
    lHand.rotation.x = -0.5;
    lHand.rotation.z = 0.2;
    cockpit.add(lHand);
    // Right arm
    const rSleeve = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.35), sleeveMat);
    rSleeve.position.set(-0.18, 1.08, 0.48);
    rSleeve.rotation.x = -0.6;
    cockpit.add(rSleeve);
    const rHand = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.05, 0.12), skinMat);
    rHand.position.set(-0.20, 1.22, 0.68);
    rHand.rotation.x = -0.5;
    rHand.rotation.z = -0.2;
    cockpit.add(rHand);
    group.add(cockpit);
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 1 });
    for (const [wx, wz] of [[-1.15, 1.45], [1.15, 1.45], [-1.15, -1.45], [1.15, -1.45]]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.34, 12), wheelMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wx, 0.4, wz);
      group.add(wheel);
    }
    // headlights
    for (const sx of [-0.6, 0.6]) {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.18, 0.05), new THREE.MeshStandardMaterial({ color: 0xfff2c2, emissive: 0x665533, emissiveIntensity: 0.3 }));
      hl.position.set(sx, 0.75, 2.32);
      group.add(hl);
    }
    this.scene.add(group);

    const vehicle = {
      id: Math.random().toString(36).slice(2),
      name, type, fuel: clamp(fuel, 0, 100), maxFuel: 100,
      condition, // ok, nofuel, damaged, locked
      pos: new THREE.Vector3(x, 0, z),
      rot,
      group,
      cockpit,
      cabinMat,
      speed: 0,
      maxSpeed: type === 'truck' ? 11 : type === 'suv' ? 13 : 12,
      radius: 2.8,
      occupied: false,
      hp: condition === 'damaged' ? 45 : 100,
    };
    this.vehicles.push(vehicle);
    this.interactables.push({ kind: 'vehicle', ref: vehicle, pos: vehicle.pos, radius: 3.2, label: () => this.getVehicleLabel(vehicle) });
    this.colliders.push({ ref: vehicle, vehicle: true, x, z, w: 2.8, d: 5.0, rot });
  }

  getVehicleLabel(v) {
    const status = [];
    if (v.condition === 'locked') status.push('trancado');
    if (v.condition === 'damaged') status.push('danificado');
    if (v.fuel <= 0) status.push('sem gasolina');
    return `[F] ${v.name} (${status.join(', ') || 'funcional'}, ${Math.round(v.fuel)}% combustível)`;
  }

  addLootContainer({ x, z, type, name }) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    const box = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.8, 1.0), new THREE.MeshStandardMaterial({ color: 0x6a5a45, roughness: 0.95 }));
    box.position.y = 0.4;
    box.castShadow = true;
    box.receiveShadow = true;
    group.add(box);
    const lid = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.1, 1.05), new THREE.MeshStandardMaterial({ color: 0x7b6850, roughness: 0.9 }));
    lid.position.y = 0.85;
    lid.castShadow = true;
    group.add(lid);
    this.scene.add(group);

    const items = this.generateLoot(type);
    const container = { id: Math.random().toString(36).slice(2), name, type, pos: new THREE.Vector3(x, 0, z), items, looted: items.length === 0, group };
    this.lootContainers.push(container);
    this.interactables.push({ kind: 'loot', ref: container, pos: container.pos, radius: 2.0, label: () => container.looted ? `${container.name} (vazio)` : `[E] Saquear: ${container.name}` });
  }

  generateLoot(type) {
    const table = {
      house: ['food','water','dirtyWater','bandage','cloth','bat','parts','seeds','painkiller','ammo9mm','ammo9mm'],
      market: ['food','food','water','water','bandage','cloth','dirtyWater','seeds'],
      police: ['pistol','ammo9mm','ammo9mm','bandage','shotgun','ammoShell'],
      hospital: ['medkit','bandage','bandage','water','antibiotics','painkiller','splint'],
      workshop: ['parts','parts','fuel','bat','axe','filter','trap'],
      gas: ['fuel','fuel','parts','water','dirtyWater'],
      bunker: ['rifle','ammoRifle','medkit','food','water','antibiotics','ammoShell','shotgun'],
      street: ['food','water','bandage','ammo9mm','cloth','dirtyWater'],
    };
    const pool = table[type] || table.street;
    const count = randInt(2, 5);
    const items = [];
    for (let i = 0; i < count; i++) {
      if (!chance(0.82)) continue;
      items.push(createItem(pick(pool)));
    }
    if (type === 'police' && chance(0.25)) items.push(createItem('pistol'));
    if (type === 'hospital' && chance(0.35)) items.push(createItem('medkit'));
    if (type === 'bunker' && chance(0.25)) items.push(createItem('shotgun'));
    return items;
  }

  addStreetDetails(x, z) {
    if (this.isBlocked(x, z, 1.2)) return;
    const onRoad = this.isOnRoad(x, z, 2.5);
    const r = Math.random();
    if (onRoad) {
      // keep roads clear for movement
      if (r < 0.08) this.addPropBox(x, z, 0.5, 0.2, 0.5, 0x5a564f);
      return;
    }
    if (r < 0.18) this.addPropBox(x, z, 0.5, 0.5, 0.5, 0x5a564f);
    else if (r < 0.30) this.addPropBox(x, z, 0.8, 0.4, 0.6, 0x6b6257);
    else if (r < 0.40) this.addLightPole(x, z);
    else if (r < 0.48) this.addBarricade(x, z);
    else if (r < 0.56) this.addDumpster(x, z);
    else if (r < 0.62) this.addBench(x, z);
    else if (r < 0.68) this.addPropBox(x, z, 1.2, 0.2, 0.8, 0x3a3a3a);
  }

  addPropBox(x, z, w, h, d, color) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color, roughness: 0.95, metalness: 0.05 }));
    m.position.set(x, h/2, z); m.rotation.y = rand(0, TAU); m.castShadow = false; m.receiveShadow = true; this.scene.add(m);
  }
  addLightPole(x, z) {
    const g = new THREE.Group(); g.position.set(x,0,z);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07,0.09,4.2,6), new THREE.MeshStandardMaterial({color:0x4a4a4a, roughness:0.7, metalness:0.6}));
    pole.position.y=2.1; pole.castShadow=false; g.add(pole);
    const lampMat = new THREE.MeshStandardMaterial({color:0x888888, emissive:0xffcc66, emissiveIntensity:0.15});
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.5,0.12,0.25), lampMat);
    lamp.position.set(0.18,4.15,0); g.add(lamp);
    this.scene.add(g); this.colliders.push({x,z,w:0.3,d:0.3});
    this.streetLights.push({ mat: lampMat, x, z });
  }
  addBarricade(x, z) {
    const g = new THREE.Group(); g.position.set(x,0,z); g.rotation.y = rand(0,TAU);
    for (let i=0;i<3;i++){ const plank=new THREE.Mesh(new THREE.BoxGeometry(1.8,0.15,0.12), new THREE.MeshStandardMaterial({color:pick([0x6a5138,0x5b4632,0x735a40]), roughness:1})); plank.position.set(0,0.5+i*0.45,0); plank.rotation.z=rand(-0.2,0.2); plank.castShadow=false; g.add(plank); }
    this.scene.add(g); this.colliders.push({x,z,w:1.6,d:0.8});
  }
  addDumpster(x, z) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(1.6,1.1,1.0), new THREE.MeshStandardMaterial({color:0x445a46, roughness:0.9, metalness:0.2}));
    m.position.set(x,0.55,z); m.rotation.y=rand(0,TAU); m.castShadow=false; m.receiveShadow=true; this.scene.add(m); this.colliders.push({x,z,w:1.7,d:1.1});
  }
  addBench(x, z) {
    const g=new THREE.Group(); g.position.set(x,0,z); g.rotation.y=rand(0,TAU);
    const seat=new THREE.Mesh(new THREE.BoxGeometry(1.6,0.12,0.5), new THREE.MeshStandardMaterial({color:0x5a4632, roughness:1})); seat.position.y=0.5; seat.castShadow=false; g.add(seat);
    const back=new THREE.Mesh(new THREE.BoxGeometry(1.6,0.6,0.1), new THREE.MeshStandardMaterial({color:0x5a4632, roughness:1})); back.position.set(0,0.85,-0.2); g.add(back);
    this.scene.add(g);
  }

  isBlocked(x, z, radius = 1) {
    const p = { x, z };
    for (const c of this.colliders) {
      if (c.vehicle) continue;
      const dx = Math.abs(x - c.x);
      const dz = Math.abs(z - c.z);
      if (dx < c.w / 2 + radius && dz < c.d / 2 + radius) return true;
    }
    for (const b of this.buildings) {
      if (Math.abs(x - b.x) < b.w / 2 + radius && Math.abs(z - b.z) < b.d / 2 + radius) return true;
    }
    return false;
  }

  collides(x, z, radius) {
    for (const c of this.colliders) {
      const cx = c.vehicle ? c.ref.pos.x : c.x;
      const cz = c.vehicle ? c.ref.pos.z : c.z;
      const hw = c.w / 2 + radius;
      const hd = c.d / 2 + radius;
      if (Math.abs(x - cx) < hw && Math.abs(z - cz) < hd) {
        if (c.isBuilding) {
          const innerW = c.w/2 - 0.35;
          const innerD = c.d/2 - 0.35;
          const insideInterior = Math.abs(x - cx) < innerW && Math.abs(z - cz) < innerD;
          const doorHalf = (c.doorW || 2) / 2 + 0.1;
          const frontZ = cz + (c.d / 2);
          const atDoor = Math.abs(x - cx) < doorHalf && Math.abs(z - frontZ) < 1.2;
          if (insideInterior || atDoor) continue;
        }
        return c;
      }
    }
    return null;
  }
}

// ==========================================
// ENTITY HELPERS
// ==========================================
function makeCharacter({ bodyColor = 0x556b2f, skin = 0xc9a07a, shirt = 0x445566, pants = 0x333333 }) {
  const group = new THREE.Group();
  const matBody = new THREE.MeshStandardMaterial({ color: shirt, roughness: 0.9 });
  const matPants = new THREE.MeshStandardMaterial({ color: pants, roughness: 0.95 });
  const matSkin = new THREE.MeshStandardMaterial({ color: skin, roughness: 0.8 });
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.0, 0.45), matBody);
  torso.position.y = 1.4;
  torso.castShadow = true;
  group.add(torso);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 0.45), matSkin);
  head.position.y = 2.15;
  head.castShadow = true;
  group.add(head);
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x222222 });
  const eye1 = new THREE.Mesh(new THREE.BoxGeometry(0.06,0.05,0.02), eyeMat);
  const eye2 = eye1.clone();
  eye1.position.set(-0.09,0.04,0.23); eye2.position.set(0.09,0.04,0.23);
  head.add(eye1); head.add(eye2);
  const legGeo = new THREE.BoxGeometry(0.24, 0.9, 0.24);
  const lLeg = new THREE.Mesh(legGeo, matPants); lLeg.position.set(-0.18, 0.45, 0); lLeg.castShadow = true; group.add(lLeg);
  const rLeg = new THREE.Mesh(legGeo, matPants); rLeg.position.set(0.18, 0.45, 0); rLeg.castShadow = true; group.add(rLeg);
  const armGeo = new THREE.BoxGeometry(0.18, 0.85, 0.18);
  const lArm = new THREE.Mesh(armGeo, matBody); lArm.position.set(-0.52, 1.35, 0); lArm.castShadow = true; group.add(lArm);
  const rArm = new THREE.Mesh(armGeo, matBody); rArm.position.set(0.52, 1.35, 0); rArm.castShadow = true; group.add(rArm);
  const backpack = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.65, 0.25), new THREE.MeshStandardMaterial({ color: 0x4b3f2f, roughness: 1 }));
  backpack.position.set(0, 1.35, -0.35);
  backpack.castShadow = true;
  group.add(backpack);
  group.userData.parts = { lLeg, rLeg, lArm, rArm, head };
  return group;
}

function makeZombie() {
  const g = makeCharacter({ shirt: pick([0x5a6b52, 0x6b5a5a, 0x5c5f66, 0x4a3f3f]), pants: pick([0x2f3338, 0x3d3a32, 0x2a2f2a]), skin: pick([0x7f9470, 0x8a9a78, 0x6f8565]) });
  const p = g.userData.parts;
  if (p.lArm) p.lArm.rotation.x = -1.2;
  if (p.rArm) p.rArm.rotation.x = -1.2;
  if (p.head) {
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0xff3333, emissive: 0x551111, emissiveIntensity: 0.6 });
    const e1 = new THREE.Mesh(new THREE.BoxGeometry(0.06,0.06,0.02), eyeMat);
    const e2 = e1.clone();
    e1.position.set(-0.1, 0.05, 0.23); e2.position.set(0.1, 0.05, 0.23);
    p.head.add(e1); p.head.add(e2);
  }
  // blood stains
  const blood = new THREE.MeshStandardMaterial({ color: 0x5a1a1a, roughness: 1 });
  const stain = new THREE.Mesh(new THREE.BoxGeometry(0.3,0.2,0.05), blood);
  stain.position.set(0, 1.5, 0.24);
  g.add(stain);
  return g;
}

// ==========================================
// PLAYER
// ==========================================
class Player {
  constructor(game, pos) {
    this.game = game;
    this.pos = pos.clone();
    this.vel = new THREE.Vector3();
    this.dir = 0;
    this.speed = 5.2;
    this.radius = 0.55;
    this.health = 100;
    this.hunger = 100;
    this.thirst = 100;
    this.energy = 100;
    this.temperature = 37; // C
    this.sleep = 100;
    this.hygiene = 80;
    this.wetness = 0;
    this.bleeding = 0; // 0-100
    this.infection = 0; // 0-100
    this.fracture = 0; // 0-100
    this.maxWeight = 25;
    this.bag = 'Mochila pequena';
    this.clothes = 'Jaqueta rasgada';
    this.inventory = [
      createItem('bandage'),
      createItem('food'),
      createItem('water'),
      createItem('radio'),
    ];
    this.ammo = { '9mm': 120, rifle: 0, shell: 0, '762': 120 };
    this.equippedSecondary = createItem('knife');
    this.equippedPrimary = createItem('ak47');
    this.equipped = this.equippedPrimary;
    this.attackCooldown = 0;
    this.noiseLevel = 0;
    this.noiseTimer = 0;
    this.vehicle = null;
    this.dead = false;
    this.skills = { medicina: 1, mecanica: 1, combate: 1, furtividade: 1, construcao: 1, agricultura: 1, sobrevivencia: 1, exploracao: 1, negociacao: 1 };
    this.xp = { medicina: 0, mecanica: 0, combate: 0, furtividade: 0, construcao: 0, agricultura: 0, sobrevivencia: 0, exploracao: 0, negociacao: 0 };

    this.group = makeCharacter({ shirt: 0x4b5f73, pants: 0x2f343b, skin: 0xc9a07a });
    this.group.position.copy(this.pos);
    this.game.scene.add(this.group);

    this.muzzleLight = new THREE.PointLight(0xffcc66, 0, 8);
    this.muzzleLight.position.set(0, 1.6, 0);
    this.group.add(this.muzzleLight);
    this.muzzleTimer = 0;
    this.weaponMesh = null;
    this.updateWeaponMesh();
  }

  updateWeaponMesh() {
    if (this.weaponMesh) { this.group.remove(this.weaponMesh); this.weaponMesh = null; }
    const w = this.equipped;
    if (!w) return;
    const g = new THREE.Group();
    if (w.ammoType) {
      // gun
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.18, 0.9), new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.5, metalness: 0.7 }));
      body.position.set(0.35, 1.25, 0.55);
      g.add(body);
      const barrel = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 0.5), new THREE.MeshStandardMaterial({ color: 0x444444, roughness: 0.4, metalness: 0.8 }));
      barrel.position.set(0.35, 1.28, 1.05);
      g.add(barrel);
      const grip = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.28, 0.12), new THREE.MeshStandardMaterial({ color: 0x3a2a1a, roughness: 0.9 }));
      grip.position.set(0.35, 1.05, 0.35);
      g.add(grip);
    } else {
      // melee
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.04,0.04,0.5,6), new THREE.MeshStandardMaterial({ color: 0x5a3a1a, roughness: 1 }));
      handle.position.set(0.45, 1.2, 0.45); handle.rotation.x = Math.PI/2; g.add(handle);
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.02, 0.5), new THREE.MeshStandardMaterial({ color: 0xaaaaaa, roughness: 0.3, metalness: 0.9 }));
      blade.position.set(0.45, 1.2, 0.85); g.add(blade);
    }
    this.weaponMesh = g;
    this.group.add(g);
  }

  getWeight() {
    let w = 0;
    for (const it of this.inventory) w += it.weight || 0;
    if (this.equippedPrimary) w += this.equippedPrimary.weight || 0;
    if (this.equippedSecondary) w += this.equippedSecondary.weight || 0;
    return w;
  }

  addItem(item) {
    if (item.type === 'ammo') {
      this.ammo[item.ammoType] = (this.ammo[item.ammoType] || 0) + (item.amount || 0);
      return true;
    }
    const newWeight = this.getWeight() + (item.weight || 0);
    if (newWeight > this.maxWeight) return false;
    this.inventory.push(item);
    return true;
  }

  update(dt, input, aimPoint) {
    if (this.dead) return;
    this.attackCooldown = Math.max(0, this.attackCooldown - dt);
    this.muzzleTimer = Math.max(0, this.muzzleTimer - dt);
    this.muzzleLight.intensity = this.muzzleTimer > 0 ? 2.5 : 0;
    this.noiseTimer = Math.max(0, this.noiseTimer - dt);
    if (this.noiseTimer <= 0) this.noiseLevel = Math.max(0, this.noiseLevel - dt * 8);

    this.updateStats(dt);

    if (this.vehicle) {
      this.updateVehicle(dt, input);
      return;
    }

    let mx = 0, mz = 0;
    if (input.down('KeyW')) mz -= 1;
    if (input.down('KeyS')) mz += 1;
    if (input.down('KeyA')) mx -= 1;
    if (input.down('KeyD')) mx += 1;
    // Touch: forward/back relative to facing direction
    if (Math.abs(input.touch.moveZ) > 0.01) {
      const fwd = -input.touch.moveZ; // up on joystick = forward
      mx += Math.sin(this.dir) * fwd;
      mz += Math.cos(this.dir) * fwd;
    }
    const len = Math.hypot(mx, mz) || 1;
    if (len > 1) { mx /= len; mz /= len; }

    const running = input.down('ShiftLeft') || input.down('ShiftRight') || input.touch.run;
    const crouching = input.down('ControlLeft') || input.down('ControlRight');
    let speed = this.speed;
    if (running && this.energy > 5) speed *= 1.65;
    if (crouching) speed *= 0.55;
    if (this.getWeight() > this.maxWeight) speed *= 0.6;

    const moveX = mx * speed * dt;
    const moveZ = mz * speed * dt;
    this.tryMove(moveX, moveZ);

    if (mx || mz) {
      const moving = running && this.energy > 5 ? 12 : crouching ? 1.5 : 5;
      this.makeNoise(moving * dt * 2.2);
      if (running && this.energy > 5) this.energy = Math.max(0, this.energy - dt * 8);
      // walk animation
      const t = performance.now() * 0.005 * (running ? 2 : 1);
      const p = this.group.userData.parts;
      p.lLeg.rotation.x = Math.sin(t) * 0.6;
      p.rLeg.rotation.x = Math.sin(t + Math.PI) * 0.6;
      p.lArm.rotation.x = Math.sin(t + Math.PI) * 0.4;
      p.rArm.rotation.x = Math.sin(t) * 0.4;
    } else {
      const p = this.group.userData.parts;
      p.lLeg.rotation.x *= 0.8; p.rLeg.rotation.x *= 0.8; p.lArm.rotation.x *= 0.8; p.rArm.rotation.x *= 0.8;
    }

    if (aimPoint && !input.isTouch) {
      this.dir = Math.atan2(aimPoint.x - this.pos.x, aimPoint.z - this.pos.z);
    }
    this.group.position.copy(this.pos);
    this.group.rotation.y = this.dir;
  }

  updateVehicle(dt, input) {
    const v = this.vehicle;
    let accel = 0;
    if (input.down('KeyW')) accel += 1;
    if (input.down('KeyS')) accel -= 0.7;
    let turn = (input.down('KeyA') ? 1 : 0) - (input.down('KeyD') ? 1 : 0);
    // Touch joystick support
    if (Math.abs(input.touch.moveX) > 0.05 || Math.abs(input.touch.moveZ) > 0.05) {
      accel += clamp(-input.touch.moveZ, -0.8, 1);
      turn += clamp(-input.touch.moveX, -1, 1);
    }
    accel = clamp(accel, -1, 1);
    turn = clamp(turn, -1, 1);

    if (v.fuel <= 0 || v.condition === 'damaged') accel = 0;
    v.speed += accel * dt * 8;
    v.speed *= accel === 0 ? 0.92 : 0.98;
    v.speed = clamp(v.speed, -4, v.maxSpeed);
    if (Math.abs(v.speed) > 0.2) v.rot += turn * dt * 1.8 * Math.sign(v.speed);

    const nx = v.pos.x + Math.sin(v.rot) * v.speed * dt;
    const nz = v.pos.z + Math.cos(v.rot) * v.speed * dt;
    const hit = this.game.world.collides(nx, nz, 1.8);
    if (!hit || hit.ref === v) {
      v.pos.x = clamp(nx, -CONFIG.worldSize/2+3, CONFIG.worldSize/2-3);
      v.pos.z = clamp(nz, -CONFIG.worldSize/2+3, CONFIG.worldSize/2-3);
    } else {
      v.speed *= -0.2;
    }
    v.group.position.copy(v.pos);
    v.group.rotation.y = v.rot;
    this.pos.copy(v.pos).add(new THREE.Vector3(0, 0, 0));
    this.group.position.copy(this.pos);
    this.group.visible = false;

    if (Math.abs(v.speed) > 0.5) {
      v.fuel = Math.max(0, v.fuel - dt * (0.35 + Math.abs(v.speed) * 0.03));
      this.makeNoise(18 + Math.abs(v.speed));
    }
  }

  tryMove(dx, dz) {
    let nx = this.pos.x + dx;
    let nz = this.pos.z + dz;
    nx = clamp(nx, -CONFIG.worldSize/2 + 2, CONFIG.worldSize/2 - 2);
    nz = clamp(nz, -CONFIG.worldSize/2 + 2, CONFIG.worldSize/2 - 2);

    if (!this.game.world.collides(nx, this.pos.z, this.radius)) this.pos.x = nx;
    if (!this.game.world.collides(this.pos.x, nz, this.radius)) this.pos.z = nz;
  }

  updateStats(dt) {
    const weather = this.game.weather?.type || 'clear';
    this.hunger = Math.max(0, this.hunger - dt * 0.05);
    this.thirst = Math.max(0, this.thirst - dt * (weather === 'rain' ? 0.06 : 0.08));
    this.sleep = Math.max(0, this.sleep - dt * 0.03);
    this.hygiene = Math.max(0, this.hygiene - dt * 0.005);
    this.wetness = weather === 'rain' ? Math.min(100, this.wetness + dt * 2.0) : Math.max(0, this.wetness - dt * 1.0);

    // temperature
    let targetTemp = 37;
    const t = this.game.getTimeInfo();
    if (t.isNight) targetTemp -= 0.8;
    if (weather === 'rain') targetTemp -= 0.8;
    if (weather === 'fog') targetTemp -= 0.3;
    if (this.wetness > 60) targetTemp -= 0.6;
    this.temperature += (targetTemp - this.temperature) * dt * 0.015;
    this.temperature = clamp(this.temperature, 34, 40);

    if (this.bleeding > 0) { this.health -= dt * this.bleeding * 0.008; this.bleeding = Math.max(0, this.bleeding - dt * 0.5); }
    if (this.infection > 0) { this.health -= dt * this.infection * 0.004; this.infection = Math.min(100, this.infection + dt * 0.08); }
    if (this.fracture > 0) { this.speed = 3.8; } else { this.speed = 5.2; }

    if (this.hunger < 15 || this.thirst < 15 || this.sleep < 10) this.energy = Math.max(0, this.energy - dt * 0.5);
    else this.energy = Math.min(100, this.energy + dt * 0.45);
    if (this.temperature < 35) this.health -= dt * 0.25;
    if (this.temperature > 39.5) this.health -= dt * 0.2;
    if (this.hunger <= 0) this.health -= dt * 0.4;
    if (this.thirst <= 0) this.health -= dt * 0.6;
    if (this.sleep <= 0) this.energy = Math.max(0, this.energy - dt * 1.0);
    if (this.health <= 0) { this.health = 0; this.die('Você sucumbiu às condições da zona morta.'); }
  }

  makeNoise(amount) {
    this.noiseLevel = Math.max(this.noiseLevel, amount);
    this.noiseTimer = 1.5;
    this.game.alertZombies(this.pos, amount);
  }

  attack(aimPoint) {
    if (this.dead || this.vehicle) return;
    const w = this.equipped;
    if (!w || this.attackCooldown > 0) return;

    let originB = null, dirB = null;
    if (w.ammoType) {
      if ((this.ammo[w.ammoType] || 0) <= 0) {
        this.game.ui.notify('Sem munição!', 'warn');
        return;
      }
      this.ammo[w.ammoType]--;
      this.muzzleTimer = 0.06;
      this.makeNoise(w.noise);
      if (this.game.cameraMode === 'fp' && !this.vehicle) {
        const cam = this.game.camera;
        const fwd = new THREE.Vector3(); cam.getWorldDirection(fwd);
        const right = new THREE.Vector3().crossVectors(fwd, cam.up).normalize();
        const up = new THREE.Vector3().crossVectors(right, fwd).normalize();
        originB = cam.position.clone().add(fwd.clone().multiplyScalar(0.9)).add(right.clone().multiplyScalar(0.18)).add(up.clone().multiplyScalar(-0.12));
        dirB = fwd.clone().normalize();
      } else {
        originB = this.pos.clone().add(new THREE.Vector3(0, 1.3, 0));
        dirB = aimPoint ? new THREE.Vector3(aimPoint.x - originB.x, 0, aimPoint.z - originB.z).normalize() : new THREE.Vector3(Math.sin(this.dir), 0, Math.cos(this.dir));
      }
      this.game.spawnBullet(originB, dirB, w.range);
    } else {
      this.makeNoise(w.noise || 2);
    }

    this.attackCooldown = w.cooldown;
    this.energy = Math.max(0, this.energy - (w.ammoType ? 0.5 : 2));

    // hit detection
    const origin = originB ? originB.clone() : this.pos.clone();
    const dir = (typeof dirB !== 'undefined' && dirB) ? dirB.clone().setY(0).normalize() : (aimPoint ? new THREE.Vector3(aimPoint.x - origin.x, 0, aimPoint.z - origin.z).normalize() : new THREE.Vector3(Math.sin(this.dir), 0, Math.cos(this.dir)));
    let best = null;
    let bestDist = w.range + 0.8;
    for (const z of this.game.zombies) {
      if (z.dead) continue;
      const to = z.pos.clone().sub(origin);
      const d = to.length();
      if (d > bestDist) continue;
      const dot = to.normalize().dot(dir);
      const angleThreshold = w.ammoType ? 0.92 : 0.65;
      if (dot < angleThreshold) continue;
      if (!best || d < bestDist) { best = z; bestDist = d; }
    }
    if (best) {
      best.takeDamage(9999, origin);
      this.game.ui.notify(`${w.name} abateu ${best.name}!`, 'good');
    } else if (w.ammoType) {
      this.game.ui.notify('Disparo perdido. O som pode atrair zumbis.', 'warn');
    }

    // melee swing animation
    const p = this.group.userData.parts;
    p.rArm.rotation.x = -1.2;
    setTimeout(() => { if (p.rArm) p.rArm.rotation.x = 0; }, 120);
  }

  takeDamage(amount, reason) {
    if (this.dead || this.game.shelter || this.vehicle) return;
    this.health -= amount;
    this.game.ui.notify(`-${Math.round(amount)} vida${reason ? ': ' + reason : ''}`, 'warn');
    if (this.health <= 0) {
      this.health = 0;
      this.die(reason || 'Você foi morto na zona morta.');
    }
  }

  die(reason) {
    this.dead = true;
    this.game.onPlayerDead(reason);
  }
}

// ==========================================
// ZOMBIE
// ==========================================
class Zombie {
  constructor(game, pos, variant = 'common') {
    this.game = game;
    this.pos = pos.clone();
    this.variant = variant;
    this.name = variant === 'runner' ? 'Zumbi corredor' : variant === 'tank' ? 'Zumbi resistente' : 'Zumbi';
    this.radius = variant === 'tank' ? 0.75 : 0.55;
    this.health = variant === 'tank' ? 160 : variant === 'runner' ? 70 : 100;
    this.maxHealth = this.health;
    this.speed = variant === 'runner' ? 4.6 : variant === 'tank' ? 1.8 : 2.2;
    this.damage = variant === 'tank' ? 22 : variant === 'runner' ? 12 : 14;
    this.attackCooldown = 0;
    this.state = 'wander'; // wander, chase, idle
    this.targetPos = this.pickWanderTarget();
    this.alertTimer = 0;
    this.dead = false;
    this.group = makeZombie();
    if (variant === 'tank') this.group.scale.setScalar(1.25);
    if (variant === 'runner') this.group.scale.setScalar(0.95);
    this.group.position.copy(this.pos);
    this.game.scene.add(this.group);
  }

  pickWanderTarget() {
    return new THREE.Vector3(this.pos.x + rand(-10, 10), 0, this.pos.z + rand(-10, 10));
  }

  alert(pos, strength) {
    if (this.dead) return;
    const d = this.pos.distanceTo(pos);
    if (d < strength * 3) {
      this.state = 'chase';
      this.alertTimer = 8;
      this.targetPos.copy(pos);
    }
  }

  takeDamage(amount, fromPos) {
    if (this.dead) return;
    this.health -= amount;
    this.state = 'chase';
    this.alertTimer = 10;
    if (fromPos) this.targetPos.copy(fromPos);
    // knockback
    if (fromPos) {
      const dir = this.pos.clone().sub(fromPos).setY(0).normalize();
      this.pos.add(dir.multiplyScalar(0.4));
    }
    if (this.health <= 0) this.die();
  }

  die() {
    this.dead = true;
    this.group.rotation.x = -Math.PI / 2;
    this.group.position.y = 0.2;
    this.game.ui.notify(`${this.name} abatido.`, 'good');
    // loot chance
    if (chance(0.25)) {
      const loot = createItem(pick(['bandage', 'food', 'water', 'cloth', 'ammo9mm']));
      this.game.world.lootContainers.push({ id: Math.random().toString(36).slice(2), name: 'Restos de zumbi', type: 'corpse', pos: this.pos.clone(), items: [loot], looted: false, group: null });
      this.game.world.interactables.push({ kind: 'loot', ref: this.game.world.lootContainers[this.game.world.lootContainers.length - 1], pos: this.pos, radius: 1.8, label: () => `[E] Vasculhar restos` });
    }
    setTimeout(() => {
      if (this.group.parent) this.group.parent.remove(this.group);
    }, 15000);
  }

  update(dt) {
    if (this.dead) return;
    this.attackCooldown = Math.max(0, this.attackCooldown - dt);
    const player = this.game.player;
    const pPos = player.vehicle ? player.vehicle.pos : player.pos;
    const d = this.pos.distanceTo(pPos);
    const isNight = this.game.getTimeInfo().isNight;

    if (!isNight) {
      // Durante o dia, zumbis ficam inativos/escondidos
      this.state = 'wander';
      this.alertTimer = 0;
      this.group.visible = d < 22; // menos visíveis de longe
      if (this.pos.distanceTo(this.targetPos) < 1.2 || chance(0.01)) this.targetPos = this.pickWanderTarget();
      const dir = this.targetPos.clone().sub(this.pos); dir.y = 0;
      const len = dir.length();
      if (len > 0.3) {
        const speed = this.speed * 0.25;
        const nx = this.pos.x + dir.x / len * speed * dt;
        const nz = this.pos.z + dir.z / len * speed * dt;
        if (!this.game.world.collides(nx, this.pos.z, this.radius)) this.pos.x = nx;
        if (!this.game.world.collides(this.pos.x, nz, this.radius)) this.pos.z = nz;
        this.group.rotation.y = Math.atan2(dir.x, dir.z);
      }
      this.group.position.copy(this.pos);
      return;
    }

    this.group.visible = true;
    if (d < 14) { this.state = 'chase'; this.alertTimer = 5; }
    if (this.alertTimer > 0) this.alertTimer -= dt;
    else if (d > 18) this.state = 'wander';

    let speed = this.speed;
    let target = this.targetPos;
    if (this.state === 'chase') {
      target = pPos;
      speed *= 1.0;
    } else {
      if (this.pos.distanceTo(this.targetPos) < 1.2 || chance(0.005)) this.targetPos = this.pickWanderTarget();
      speed *= 0.55;
    }

    const dir = target.clone().sub(this.pos);
    dir.y = 0;
    const len = dir.length();
    if (len > 0.001) dir.divideScalar(len);

    if (this.state === 'chase' && d < 1.4) {
      // attack
      if (this.attackCooldown <= 0) {
        player.takeDamage(this.damage, this.name);
        this.attackCooldown = 1.2;
      }
    } else if (len > 0.2) {
      const nx = this.pos.x + dir.x * speed * dt;
      const nz = this.pos.z + dir.z * speed * dt;
      if (!this.game.world.collides(nx, this.pos.z, this.radius)) this.pos.x = nx;
      if (!this.game.world.collides(this.pos.x, nz, this.radius)) this.pos.z = nz;
      this.group.rotation.y = Math.atan2(dir.x, dir.z);
      const t = performance.now() * 0.004 * (this.variant === 'runner' ? 2.2 : 1);
      const p = this.group.userData.parts;
      p.lLeg.rotation.x = Math.sin(t) * 0.7;
      p.rLeg.rotation.x = Math.sin(t + Math.PI) * 0.7;
      p.lArm.rotation.x = -0.7 + Math.sin(t) * 0.2;
      p.rArm.rotation.x = -0.7 + Math.sin(t + Math.PI) * 0.2;
    }

    this.pos.x = clamp(this.pos.x, -CONFIG.worldSize/2 + 2, CONFIG.worldSize/2 - 2);
    this.pos.z = clamp(this.pos.z, -CONFIG.worldSize/2 + 2, CONFIG.worldSize/2 - 2);
    this.group.position.copy(this.pos);
  }
}

// ==========================================
// NPC SURVIVOR
// ==========================================
class NPC {
  constructor(game, pos) {
    this.game = game;
    this.pos = pos.clone();
    this.radius = 0.5;
    this.health = 80;
    this.dead = false;
    this.friendly = chance(0.6);
    this.name = this.friendly ? pick(['Sobrevivente', 'Comerciante', 'Médico perdido']) : pick(['Saqueador', 'Bandido', 'Sobrevivente hostil']);
    this.state = 'idle';
    this.targetPos = this.pos.clone();
    this.cooldown = rand(1, 3);
    this.group = makeCharacter({ shirt: this.friendly ? 0x5d7056 : 0x6b4444, pants: 0x3a3a3a, skin: 0xb99570 });
    this.group.position.copy(this.pos);
    this.game.scene.add(this.group);
  }

  update(dt) {
    if (this.dead) return;
    this.cooldown -= dt;
    const player = this.game.player;
    const pPos = player.vehicle ? player.vehicle.pos : player.pos;
    const d = this.pos.distanceTo(pPos);

    if (!this.friendly && d < 16) {
      this.state = 'hostile';
      this.targetPos.copy(pPos);
    } else if (this.friendly && d < 5) {
      this.state = 'idle';
    } else if (this.cooldown <= 0) {
      this.cooldown = rand(2, 5);
      this.targetPos.set(this.pos.x + rand(-8, 8), 0, this.pos.z + rand(-8, 8));
      this.state = 'wander';
    }

    const dir = this.targetPos.clone().sub(this.pos); dir.y = 0;
    const len = dir.length();
    if (len > 0.3 && !(this.friendly && d < 3)) {
      const speed = this.state === 'hostile' ? 3.4 : 1.6;
      const nx = this.pos.x + dir.x / len * speed * dt;
      const nz = this.pos.z + dir.z / len * speed * dt;
      if (!this.game.world.collides(nx, this.pos.z, this.radius)) this.pos.x = nx;
      if (!this.game.world.collides(this.pos.x, nz, this.radius)) this.pos.z = nz;
      this.group.rotation.y = Math.atan2(dir.x, dir.z);
    }

    if (this.state === 'hostile' && d < 8 && this.cooldown <= 0) {
      this.cooldown = 1.8;
      if (chance(0.45)) {
        player.takeDamage(randInt(6, 12), `${this.name} atirou em você`);
        this.game.alertZombies(this.pos, 20);
      }
    }

    this.group.position.copy(this.pos);
  }

  interact() {
    if (this.dead) return;
    if (!this.friendly) {
      this.game.ui.notify(`${this.name}: "Saia daqui!"`, 'warn');
      return;
    }
    const roll = Math.random();
    if (roll < 0.33) {
      const item = createItem(pick(['food', 'water', 'bandage', 'ammo9mm']));
      if (this.game.player.addItem(item)) this.game.ui.notify(`${this.name} trocou com você: +${item.name}`, 'good');
      else this.game.ui.notify('Mochila cheia para receber troca.', 'warn');
    } else if (roll < 0.66) {
      this.game.ui.notify(`${this.name}: "Ouvi tiros perto do hospital. Cuidado."`);
    } else {
      this.game.ui.notify(`${this.name}: "Posso te ajudar, mas preciso de recursos."`);
    }
  }
}

// ==========================================
// GAME
// ==========================================
class Game {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x7b8790);
    this.scene.fog = new THREE.FogExp2(0x7b8790, 0.012);

    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, (navigator.maxTouchPoints>0?1.25:1.8)));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    const isTouchDevice = navigator.maxTouchPoints > 0;
    this.renderer.shadowMap.enabled = !isTouchDevice;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;

    this.camZoom = 28; // world units visible vertically
    this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 250);
    this.camera.position.set(0, 1.7, 5);
    this.fpWeapon = this.createFPWeapon();
    this.scene.add(this.fpWeapon);

    this.clock = new THREE.Clock();
    this.input = new Input(this.canvas);
    this.ui = new UI(this);

    this.state = 'menu'; // menu, playing, paused, dead
    this.timeOfDay = 8 * 60; // minutes
    this.day = 1;
    this.elapsed = 0;
    this.weather = { type: 'clear', timer: 180, intensity: 0 };
    this.rain = null;
    this.events = { nextEvent: 90, active: null };
    this.mission = { id: 'explore', text: 'Explore uma construção e colete suprimentos', target: 1, progress: 0, done: false };
    this.fogMap = new Set();
    this.saveTimer = 30;
    this.minimapTimer = 0;
    this.shelter = null; // { building, locked, hasBed }
    this.bullets = [];
    this.cameraMode = 'fp'; // iso | fp
    this.audio = { ctx: null, master: null, wind: null, windGain: null };

    this.raycaster = new THREE.Raycaster();
    this.groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    this.aimPoint = new THREE.Vector3();

    this.setupLights();
    this.world = new World(this);
    this.player = new Player(this, this.world.spawns.player.clone());
    this.ensureSafeSpawn();
    this.zombies = [];
    this.npcs = [];
    this.spawnInitialEntities();
    this.streetLightPool = [];
    for (let i = 0; i < 14; i++) {
      const pl = new THREE.PointLight(0xffd38a, 0, 22, 2);
      pl.position.set(0, -100, 0);
      this.scene.add(pl);
      this.streetLightPool.push(pl);
    }
    this._streetLightTick = 0;

    window.addEventListener('resize', () => this.onResize());
    window.addEventListener('keydown', (e) => this.onKeyDown(e));
    window.addEventListener('wheel', (e) => {
      if (this.state !== 'playing' && this.state !== 'paused') return;
      this.camZoom = clamp(this.camZoom + e.deltaY * 0.02, 14, 50);
      this.onResize();
    }, { passive: true });

    this.ui.updateStats(this.player);
    this.ui.updateStatus(this.player, this);
    this.ui.renderInventory(this.player);
    this.ui.showHUD(false);
    this.ui.showOverlay(true);

    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);
  }

  ensureSafeSpawn() {
    const p = this.player.pos;
    if (!this.world.collides(p.x, p.z, this.player.radius)) return;
    for (let r = 1; r < 30; r += 1) {
      for (let a = 0; a < Math.PI * 2; a += Math.PI / 8) {
        const x = p.x + Math.cos(a) * r;
        const z = p.z + Math.sin(a) * r;
        if (!this.world.collides(x, z, this.player.radius)) { p.x = x; p.z = z; this.player.group.position.copy(p); return; }
      }
    }
  }

  setupLights() {
    this.hemi = new THREE.HemisphereLight(0xcfe2ff, 0x3a3a2a, 0.65);
    this.scene.add(this.hemi);

    this.sun = new THREE.DirectionalLight(0xfff1d6, 1.2);
    this.sun.position.set(30, 50, 20);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(1024, 1024);
    this.sun.shadow.camera.left = -60;
    this.sun.shadow.camera.right = 60;
    this.sun.shadow.camera.top = 60;
    this.sun.shadow.camera.bottom = -60;
    this.sun.shadow.camera.near = 1;
    this.sun.shadow.camera.far = 160;
    this.scene.add(this.sun);
    this.scene.add(this.sun.target);

    this.moon = new THREE.DirectionalLight(0x7fa7ff, 0.0);
    this.moon.position.set(-20, 40, -20);
    this.scene.add(this.moon);

    // Premium night lighting
    this.flashlight = new THREE.SpotLight(0xfff2d0, 0, 35, Math.PI / 6, 0.35, 1.2);
    this.flashlight.position.set(0, 5, 0);
    this.flashlight.target.position.set(0, 0, 5);
    this.scene.add(this.flashlight);
    this.scene.add(this.flashlight.target);
    this.playerGlow = new THREE.PointLight(0xffe6b0, 0, 10, 2);
    this.playerGlow.position.set(0, 2.5, 0);
    this.scene.add(this.playerGlow);
    this.nightAmbient = new THREE.AmbientLight(0x1a2540, 0);
    this.scene.add(this.nightAmbient);
  }

  spawnInitialEntities() {
    const zTypes = ['common','common','common','runner','common','tank'];
    for (let i = 0; i < 14; i++) {
      const p = this.world.spawns.zombies[i % this.world.spawns.zombies.length].clone();
      p.x += rand(-4, 4); p.z += rand(-4, 4);
      this.zombies.push(new Zombie(this, p, pick(zTypes)));
    }
    for (let i = 0; i < 4; i++) {
      const p = this.world.spawns.npcs[i % this.world.spawns.npcs.length].clone();
      p.x += rand(-2, 2); p.z += rand(-2, 2);
      this.npcs.push(new NPC(this, p));
    }
  }

  start() {
    this.loadGame();
    this.ensureSafeSpawn();
    this.syncWeatherVisuals();
    this.initAudio();
    this.state = 'playing';
    this.ui.showOverlay(false);
    this.ui.showHUD(true);
    document.getElementById('resume-game').classList.remove('hidden');
    this.ui.notify('Bem-vindo à Dead Zone. Sobreviva.', 'good');
  }

  pause() {
    if (this.state !== 'playing') return;
    this.state = 'paused';
    this.ui.showOverlay(true);
  }

  resume() {
    if (this.state !== 'paused' && this.state !== 'menu') return;
    if (this.player.dead) return;
    this.ensureSafeSpawn();
    this.syncWeatherVisuals();
    this.initAudio();
    this.state = 'playing';
    this.ui.showOverlay(false);
    this.ui.showHUD(true);
  }

  restart() {
    window.location.reload();
  }

  onPlayerDead(reason) {
    this.state = 'dead';
    this.ui.showHUD(false);
    this.ui.showDeath(true, reason);
  }

  createFPWeapon() {
    const g = new THREE.Group();
    g.visible = false;
    const gunMat = new THREE.MeshStandardMaterial({ color: 0x2b2b2b, roughness: 0.45, metalness: 0.7 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.7, metalness: 0.3 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xc89a7a, roughness: 0.85 });
    const sleeveMat = new THREE.MeshStandardMaterial({ color: 0x3a4a3a, roughness: 0.9 });

    const woodMat = new THREE.MeshStandardMaterial({ color: 0x7a4e2a, roughness: 0.85, metalness: 0.05 });
    // AK-47 body/receiver
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.13, 0.6), gunMat);
    body.position.set(0, -0.01, -0.32);
    g.add(body);
    // Barrel
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.5, 8), gunMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.03, -0.78);
    g.add(barrel);
    // Gas tube
    const gas = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.32, 8), darkMat);
    gas.rotation.x = Math.PI / 2;
    gas.position.set(0, 0.055, -0.62);
    g.add(gas);
    // Muzzle tip/slant brake
    const muzzle = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.08), darkMat);
    muzzle.position.set(0, 0.03, -1.03);
    g.add(muzzle);
    // Curved magazine (AK style)
    const mag = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.28, 0.13), darkMat);
    mag.position.set(0, -0.19, -0.33);
    mag.rotation.x = 0.32;
    g.add(mag);
    // Grip
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.16, 0.1), woodMat);
    grip.position.set(0, -0.13, -0.12);
    grip.rotation.x = 0.25;
    g.add(grip);
    // Stock (wood)
    const stock = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.12, 0.32), woodMat);
    stock.position.set(0, -0.03, 0.08);
    g.add(stock);
    // Handguard (wood)
    const handguard = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.09, 0.24), woodMat);
    handguard.position.set(0, -0.01, -0.55);
    g.add(handguard);
    // Rear sight
    const sight = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.02), darkMat);
    sight.position.set(0, 0.075, -0.18);
    g.add(sight);
    // Front sight post
    const fsight = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.05, 0.015), darkMat);
    fsight.position.set(0, 0.075, -0.9);
    g.add(fsight);

    // Right arm/hand
    const rSleeve = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.32), sleeveMat);
    rSleeve.position.set(0.08, -0.12, 0.02);
    rSleeve.rotation.x = 0.2;
    rSleeve.rotation.y = -0.15;
    g.add(rSleeve);
    const rHand = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.1), skinMat);
    rHand.position.set(0.03, -0.1, -0.12);
    g.add(rHand);
    // Left arm/hand (supporting barrel)
    const lSleeve = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.3), sleeveMat);
    lSleeve.position.set(-0.1, -0.12, -0.35);
    lSleeve.rotation.x = 0.1;
    lSleeve.rotation.y = 0.3;
    g.add(lSleeve);
    const lHand = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.05, 0.1), skinMat);
    lHand.position.set(-0.04, -0.06, -0.45);
    g.add(lHand);

    // Muzzle flash (hidden by default)
    const flash = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 6), new THREE.MeshBasicMaterial({ color: 0xfff0a0, transparent: true, opacity: 0.9 }));
    flash.position.set(0, 0.02, -1.0);
    flash.visible = false;
    g.add(flash);
    g.userData.flash = flash;

    return g;
  }

  updateFPWeapon(dt) {
    const show = this.cameraMode === 'fp' && !this.player.vehicle && !this.player.dead;
    this.fpWeapon.visible = show;
    if (!show) return;
    // Position weapon relative to camera
    const cam = this.camera;
    const forward = new THREE.Vector3();
    cam.getWorldDirection(forward);
    const right = new THREE.Vector3().crossVectors(forward, cam.up).normalize();
    const up = new THREE.Vector3().crossVectors(right, forward).normalize();
    const base = cam.position.clone()
      .add(forward.clone().multiplyScalar(0.55))
      .add(right.clone().multiplyScalar(0.22))
      .add(up.clone().multiplyScalar(-0.18));
    // recoil/sway
    const recoil = this.player.muzzleTimer > 0 ? 0.04 : 0;
    base.add(forward.clone().multiplyScalar(-recoil));
    this.fpWeapon.position.copy(base);
    // orient to camera
    const lookTarget = cam.position.clone().add(forward.clone().multiplyScalar(10));
    this.fpWeapon.lookAt(lookTarget);
    // Muzzle flash
    const flash = this.fpWeapon.userData.flash;
    if (flash) flash.visible = this.player.muzzleTimer > 0;
  }

  createCamera() {
    const aspect = window.innerWidth / window.innerHeight;
    const h = this.camZoom || 28;
    const w = h * aspect;
    const cam = new THREE.OrthographicCamera(-w/2, w/2, h/2, -h/2, 0.1, 500);
    cam.zoom = 1;
    cam.updateProjectionMatrix();
    return cam;
  }

  onResize() {
    const aspect = window.innerWidth / window.innerHeight;
    if (this.camera.isPerspectiveCamera) {
      this.camera.aspect = aspect;
      this.camera.updateProjectionMatrix();
    } else {
      const h = this.camZoom || 28;
      const w = h * aspect;
      this.camera.left = -w/2; this.camera.right = w/2; this.camera.top = h/2; this.camera.bottom = -h/2;
      this.camera.updateProjectionMatrix();
    }
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  onKeyDown(e) {
    if (e.code === 'KeyE') this.tryInteract();
    if (e.code === 'KeyF') this.toggleVehicle();
    if (e.code === 'KeyV') this.toggleCameraMode();
  }

  toggleCameraMode() {
    this.cameraMode = this.cameraMode === 'iso' ? 'fp' : 'iso';
    if (this.cameraMode === 'fp') {
      this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 250);
    } else {
      this.camera = this.createCamera();
    }
    this._lookAt = null;
    this.onResize();
    this.ui.notify(this.cameraMode === 'fp' ? 'Câmera: 1ª pessoa' : 'Câmera: isométrica');
  }

  toggleInventory(force) {
    const inv = this.ui.el.inventory;
    const show = typeof force === 'boolean' ? force : inv.classList.contains('hidden');
    if (show && this.state !== 'playing' && this.state !== 'paused') return;
    inv.classList.toggle('hidden', !show);
    if (show) {
      this.ui.renderInventory(this.player);
      if (this.state === 'playing') this.state = 'paused';
    } else {
      if (!this.player.dead) { this.state = 'playing'; this.ui.showOverlay(false); }
    }
  }

  getSelectedItem() {
    return this.player.inventory.find(i => i.uid === this.ui.selectedItemUid) || null;
  }

  useSelectedItem() {
    const item = this.getSelectedItem();
    if (!item) return;
    if (item.type === 'consumable') {
      if (item.heal) this.player.health = Math.min(100, this.player.health + item.heal);
      if (item.hunger) this.player.hunger = Math.min(100, this.player.hunger + item.hunger);
      if (item.thirst) this.player.thirst = Math.min(100, this.player.thirst + item.thirst);
      if (item.energy) this.player.energy = Math.min(100, this.player.energy + item.energy);
      if (item.curesInfection) this.player.infection = Math.max(0, this.player.infection - 60);
      if (item.curesFracture) this.player.fracture = 0;
      if (item.infectionRisk && chance(item.infectionRisk)) { this.player.infection = Math.min(100, this.player.infection + 35); this.ui.notify('A água estava contaminada! Infecção aumentou.', 'warn'); }
      this.player.inventory = this.player.inventory.filter(i => i.uid !== item.uid);
      this.ui.selectedItemUid = null;
      this.ui.notify(`${item.name} usado.`, 'good');
    } else if (item.type === 'tool' && item.id === 'radio') {
      const msgs = ['Rádio: "Evitem a rodovia principal, horda em movimento."', 'Rádio: "Abrigo seguro ao sul... sinal fraco."', 'Rádio: "Chuva forte chegando. Procurem cobertura."', 'Rádio: silêncio... apenas estática.'];
      this.ui.notify(pick(msgs), 'warn');
    } else if (item.type === 'resource' && item.fuel) {
      this.ui.notify('Aproxime-se de um veículo e use [F] para interagir/abastecer.', 'warn');
    } else {
      this.ui.notify('Este item não pode ser usado diretamente.', 'warn');
    }
    this.ui.renderInventory(this.player);
  }

  equipSelectedItem() {
    const item = this.getSelectedItem();
    if (!item) return;
    if (item.type !== 'weapon') { this.ui.notify('Apenas armas podem ser equipadas.', 'warn'); return; }
    if (item.slot === 'primary') {
      // swap
      if (this.player.equippedPrimary) this.player.inventory.push(this.player.equippedPrimary);
      this.player.equippedPrimary = item;
      this.player.inventory = this.player.inventory.filter(i => i.uid !== item.uid);
    } else {
      if (this.player.equippedSecondary && this.player.equippedSecondary.id !== 'knife') this.player.inventory.push(this.player.equippedSecondary);
      this.player.equippedSecondary = item;
      this.player.inventory = this.player.inventory.filter(i => i.uid !== item.uid);
    }
    this.player.equipped = item;
    this.player.updateWeaponMesh();
    this.ui.selectedItemUid = null;
    this.ui.notify(`${item.name} equipada.`, 'good');
    this.ui.renderInventory(this.player);
  }

  dropSelectedItem() {
    const item = this.getSelectedItem();
    if (!item) return;
    this.player.inventory = this.player.inventory.filter(i => i.uid !== item.uid);
    this.ui.selectedItemUid = null;
    // drop as loot container at player feet
    const pos = this.player.pos.clone();
    pos.x += rand(-0.8, 0.8); pos.z += rand(-0.8, 0.8);
    const container = { id: Math.random().toString(36).slice(2), name: `Item descartado: ${item.name}`, type: 'drop', pos, items: [item], looted: false, group: null };
    this.world.lootContainers.push(container);
    this.world.interactables.push({ kind: 'loot', ref: container, pos, radius: 1.8, label: () => `[E] Pegar: ${item.name}` });
    this.ui.notify(`${item.name} descartado.`);
    this.ui.renderInventory(this.player);
  }

  getInteractable() {
    const p = this.player.vehicle ? this.player.vehicle.pos : this.player.pos;
    let best = null, bestD = Infinity;
    for (const it of this.world.interactables) {
      if (it.kind === 'loot' && it.ref.looted) continue;
      const d = p.distanceTo(it.pos);
      if (d < it.radius && d < bestD) { best = it; bestD = d; }
    }
    // NPCs
    for (const npc of this.npcs) {
      if (npc.dead) continue;
      const d = p.distanceTo(npc.pos);
      if (d < 2.2 && d < bestD) { best = { kind: 'npc', ref: npc, pos: npc.pos, radius: 2.2, label: () => `[E] Falar com ${npc.name}` }; bestD = d; }
    }
    // Buildings (shelter)
    if (!this.player.vehicle && !this.shelter) {
      for (const b of this.world.buildings) {
        const doorX = b.x, doorZ = b.z + b.d/2 + 1.2;
        const d = Math.hypot(p.x - doorX, p.z - doorZ);
        if (d < 2.5 && d < bestD) { best = { kind: 'shelter', ref: b, pos: new THREE.Vector3(doorX,0,doorZ), radius: 2.5, label: () => `[E] Entrar: ${b.name}` }; bestD = d; }
      }
    }
    return best;
  }

  tryInteract() {
    if (this.state !== 'playing') return;
    const it = this.getInteractable();
    if (!it) return;
    if (it.kind === 'loot') {
      const c = it.ref;
      if (c.looted) return;
      let got = 0;
      const remaining = [];
      for (const item of c.items) {
        if (this.player.addItem(item)) got++;
        else remaining.push(item);
      }
      c.items = remaining;
      c.looted = c.items.length === 0;
      if (got > 0) {
        this.ui.notify(`Você saqueou ${got} item(ns) de ${c.name}.`, 'good');
        if (this.mission && this.mission.id === 'explore' && !this.mission.done) this.mission.progress = Math.min(this.mission.target, this.mission.progress + 1);
        this.player.xp.exploracao += 5;
        if (this.player.xp.exploracao >= 20) { this.player.xp.exploracao = 0; this.player.skills.exploracao = Math.min(10, this.player.skills.exploracao + 1); }
      }
      if (remaining.length > 0) this.ui.notify('Mochila cheia. Alguns itens ficaram no local.', 'warn');
      this.ui.renderInventory(this.player);
    } else if (it.kind === 'npc') {
      it.ref.interact();
    } else if (it.kind === 'vehicle') {
      this.ui.notify('Use [F] para entrar ou gerenciar o veículo.');
    } else if (it.kind === 'shelter') {
      this.enterShelter(it.ref);
    }
  }

  enterShelter(building) {
    this.shelter = { building, locked: false, hasBed: true };
    this.state = 'shelter';
    this.ui.showHUD(false);
    document.getElementById('shelter-panel').classList.remove('hidden');
    document.getElementById('shelter-title').textContent = building.name;
    this.updateShelterUI();
    this.ui.notify(`Você entrou em ${building.name}.`, 'good');
  }

  exitShelter() {
    if (!this.shelter) return;
    const b = this.shelter.building;
    this.shelter = null;
    document.getElementById('shelter-panel').classList.add('hidden');
    this.player.pos.set(b.x, 0, b.z + b.d/2 + 2.5);
    this.player.group.position.copy(this.player.pos);
    this.ensureSafeSpawn();
    this.state = 'playing';
    this.ui.showHUD(true);
    this.ui.notify('Você saiu do abrigo.');
  }

  toggleDoorLock() {
    if (!this.shelter) return;
    this.shelter.locked = !this.shelter.locked;
    this.updateShelterUI();
    this.ui.notify(this.shelter.locked ? 'Porta trancada.' : 'Porta destrancada.', 'good');
  }

  sleepUntilMorning() {
    if (!this.shelter) return;
    if (!this.shelter.hasBed) { this.ui.notify('Não há cama aqui.', 'warn'); return; }
    const info = this.getTimeInfo();
    // advance to 07:00 next morning if night or late, else to next 07:00
    let targetMinutes = 7 * 60;
    if (this.timeOfDay >= targetMinutes) this.day += 1;
    this.timeOfDay = targetMinutes;
    this.player.sleep = 100;
    this.player.energy = Math.min(100, this.player.energy + 35);
    this.player.health = Math.min(100, this.player.health + 5);
    this.weather.type = pick(['clear','clear','fog','rain']);
    this.weather.timer = rand(120, 240);
    this.syncWeatherVisuals();
    this.updateDayNight(0);
    this.updateShelterUI();
    this.ui.notify('Você dormiu até a manhã.', 'good');
  }

  updateShelterUI() {
    if (!this.shelter) return;
    const locked = this.shelter.locked;
    document.getElementById('shelter-status').textContent = locked ? 'Porta trancada • Você está seguro' : 'Porta destrancada';
    document.getElementById('btn-lock-door').textContent = locked ? 'Destrancar porta' : 'Trancar porta';
  }

  toggleVehicle() {
    if (this.state !== 'playing') return;
    const p = this.player;
    if (p.vehicle) {
      // exit
      const v = p.vehicle;
      p.vehicle = null;
      v.occupied = false;
      v.speed = 0;
      p.pos.copy(v.pos).add(new THREE.Vector3(2.5, 0, 0));
      p.group.visible = true;
      p.group.position.copy(p.pos);
      this.ui.notify(`Você saiu de ${v.name}.`);
      return;
    }
    // find nearby vehicle
    let best = null, bestD = 3.5;
    for (const v of this.world.vehicles) {
      const d = p.pos.distanceTo(v.pos);
      if (d < bestD) { best = v; bestD = d; }
    }
    if (!best) return;

    if (best.condition === 'locked') { this.ui.notify(`${best.name} está trancado. Procure a chave (futuro).`, 'warn'); return; }
    if (best.condition === 'damaged') {
      const parts = p.inventory.find(i => i.id === 'parts');
      if (parts) {
        p.inventory = p.inventory.filter(i => i.uid !== parts.uid);
        best.condition = 'ok';
        best.hp = 100;
        this.ui.notify(`${best.name} reparado com peças mecânicas.`, 'good');
      } else {
        this.ui.notify(`${best.name} está danificado. Encontre peças mecânicas.`, 'warn');
        return;
      }
    }
    if (best.fuel <= 0) {
      const fuel = p.inventory.find(i => i.id === 'fuel');
      if (fuel) {
        p.inventory = p.inventory.filter(i => i.uid !== fuel.uid);
        best.fuel = Math.min(best.maxFuel, best.fuel + (fuel.fuel || 35));
        best.condition = 'ok';
        this.ui.notify(`${best.name} abastecido.`, 'good');
      } else {
        this.ui.notify(`${best.name} sem gasolina. Encontre um galão.`, 'warn');
        return;
      }
    }
    p.vehicle = best;
    best.occupied = true;
    this.ui.notify(`Você entrou em ${best.name}.`, 'good');
  }

  alertZombies(pos, strength) {
    for (const z of this.zombies) z.alert(pos, strength);
  }

  getTimeInfo() {
    const mins = Math.floor(this.timeOfDay % (24 * 60));
    const h = Math.floor(mins / 60);
    const m = Math.floor(mins % 60);
    const clock = `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`;
    const isNight = h >= 19 || h < 6;
    const period = isNight ? 'Noite' : h >= 12 && h < 17 ? 'Tarde' : 'Dia';
    const wMap = { clear: 'Céu limpo', rain: 'Chuva', fog: 'Neblina', storm: 'Tempestade' };
    const weather = `${period} • ${wMap[this.weather?.type] || 'Céu limpo'}`;
    return { day: this.day, clock, weather, isNight, h, period };
  }

  getZoneName(pos) {
    for (const b of this.world.buildings) {
      if (Math.abs(pos.x - b.x) < b.w/2 + 4 && Math.abs(pos.z - b.z) < b.d/2 + 4) return b.name;
    }
    for (const r of (this.world.regions || [])) {
      if (Math.hypot(pos.x - r.x, pos.z - r.z) < r.r) return r.name;
    }
    if (Math.abs(pos.x) < 8 || Math.abs(pos.z) < 8) return 'Rodovia Principal';
    return 'Estrada Abandonada';
  }

  updateDayNight(dt) {
    this.timeOfDay += dt * 4.8; // ciclo completo ~5 minutos reais
    if (this.timeOfDay >= 24 * 60) { this.timeOfDay -= 24 * 60; this.day++; this.ui.notify(`Dia ${this.day} começou.`, 'warn'); }
    const t = this.getTimeInfo();
    const h = t.h + (this.timeOfDay % 60) / 60;
    // sun angle
    const sunAngle = ((h - 6) / 12) * Math.PI;
    const sunY = Math.sin(sunAngle) * 60;
    const sunX = Math.cos(sunAngle) * 40;
    this.sun.position.set(sunX, Math.max(5, sunY), 20);
    this.sun.target.position.copy(this.player.pos);
    this.sun.target.updateMatrixWorld();

    let daylight = clamp(Math.sin(sunAngle), 0, 1);
    const nightFactor = 1 - daylight;
    this.sun.intensity = lerp(0.04, 1.25, daylight);
    this.hemi.intensity = lerp(0.22, 0.72, daylight);
    this.moon.intensity = lerp(0.55, 0.0, daylight);
    this.nightAmbient.intensity = lerp(0.35, 0.0, daylight);

    // Flashlight follows player vision/look direction
    const ppos = this.player.vehicle ? this.player.vehicle.pos : this.player.pos;
    const fx = Math.sin(this.player.dir), fz = Math.cos(this.player.dir);
    this.flashlight.position.set(ppos.x, 3.2, ppos.z);
    this.flashlight.target.position.set(ppos.x + fx * 8, 0.5, ppos.z + fz * 8);
    this.flashlight.target.updateMatrixWorld();
    this.flashlight.intensity = nightFactor > 0.45 ? lerp(0, 45, (nightFactor - 0.45) / 0.55) : 0;
    this.playerGlow.position.set(ppos.x, 2.6, ppos.z);
    this.playerGlow.intensity = nightFactor > 0.4 ? 1.1 * nightFactor : 0.08;

    // Dynamic street pole lights (nearest pool)
    if (this.streetLightPool) {
      if (!this._streetLightTick) this._streetLightTick = 0;
      this._streetLightTick -= dt;
      if (this._streetLightTick <= 0) {
        this._streetLightTick = 1.0;
        const poles = (this.world.streetLights || [])
          .map(sl => ({ sl, d: (sl.x-ppos.x)**2 + (sl.z-ppos.z)**2 }))
          .sort((a,b)=>a.d-b.d)
          .slice(0, this.streetLightPool.length);
        for (let i=0;i<this.streetLightPool.length;i++) {
          const pl = this.streetLightPool[i];
          const p = poles[i];
          if (p && nightFactor > 0.35) {
            pl.position.set(p.sl.x, 4.2, p.sl.z);
            pl.intensity = 2.2 * nightFactor;
            pl.distance = 18;
          } else {
            pl.intensity = 0;
            pl.position.set(0, -100, 0);
          }
        }
      } else if (nightFactor <= 0.35) {
        for (const pl of this.streetLightPool) pl.intensity = 0;
      }
    }

    const nightGlow = daylight < 0.35;
    if (!this._windowTick) this._windowTick = 0;
    this._windowTick -= 1/60;
    if (this._windowTick <= 0) {
      this._windowTick = 2.0;
      for (const b of this.world.buildings) {
        if (!b.windows) continue;
        for (const m of b.windows) m.emissiveIntensity = nightGlow ? (chance(0.45) ? rand(0.5, 1.8) : 0.03) : 0.02;
      }
      for (const sl of (this.world.streetLights || [])) {
        sl.mat.emissiveIntensity = nightGlow ? (chance(0.85) ? rand(1.2, 2.2) : 0.1) : 0.1;
      }
    }

    const skyDay = new THREE.Color(0x8ea3b0);
    const skyNight = new THREE.Color(0x101824);
    const skyDusk = new THREE.Color(0x2a3442);
    let sky = skyNight.clone().lerp(skyDusk, clamp(daylight * 2, 0, 1));
    sky = sky.lerp(skyDay, clamp((daylight - 0.5) * 2, 0, 1));
    this.scene.background = sky;
    this.scene.fog.color.copy(sky);
    const weatherDensity = this.weather.type === 'storm' ? 0.022 : this.weather.type === 'rain' ? 0.017 : this.weather.type === 'fog' ? 0.03 : 0.011;
    this.scene.fog.density = lerp(0.018, weatherDensity, daylight * 0.7 + 0.3);
    this.renderer.toneMappingExposure = lerp(1.05, 1.12, daylight);
  }

  updateAim() {
    if (this.input.isTouch) {
      const p = this.player.vehicle ? this.player.vehicle.pos : this.player.pos;
      this.aimPoint.set(p.x + Math.sin(this.player.dir) * 10, 0, p.z + Math.cos(this.player.dir) * 10);
      return;
    }
    this.raycaster.setFromCamera(this.input.mouseNdc, this.camera);
    const hit = new THREE.Vector3();
    if (this.raycaster.ray.intersectPlane(this.groundPlane, hit)) {
      this.aimPoint.copy(hit);
    }
  }

  updateCamera(dt) {
    const target = this.player.vehicle ? this.player.vehicle.pos : this.player.pos;
    const yaw = this.player.dir;

    // Vehicle cockpit view
    if (this.player.vehicle) {
      const v = this.player.vehicle;
      if (!this.camera.isPerspectiveCamera) {
        this.camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.05, 250);
        this.onResize();
        this._lookAt = null;
      }
      if (this._lastVehicle !== v) this._lookAt = null;
      this._lastVehicle = v;
      this.player.group.visible = false;
      v.cockpit.visible = true;
      if (v.cabinMat) v.cabinMat.opacity = 0.12;
      // Driver seat camera
      const ry = v.rot;
      const localEye = new THREE.Vector3(-0.35, 1.42, 0.15);
      const localLook = new THREE.Vector3(-0.35, 1.18, 1.4);
      const cosR = Math.cos(ry), sinR = Math.sin(ry);
      const eye = new THREE.Vector3(
        v.pos.x + localEye.x * cosR + localEye.z * sinR,
        localEye.y,
        v.pos.z - localEye.x * sinR + localEye.z * cosR
      );
      const look = new THREE.Vector3(
        v.pos.x + localLook.x * cosR + localLook.z * sinR,
        localLook.y,
        v.pos.z - localLook.x * sinR + localLook.z * cosR
      );
      this.camera.position.lerp(eye, 1 - Math.exp(-dt * 8));
      if (!this._lookAt) this._lookAt = look.clone();
      this._lookAt.lerp(look, 1 - Math.exp(-dt * 10));
      this.camera.lookAt(this._lookAt);
      return;
    }

    // Restore non-vehicle camera/cockpit state
    if (this._lastVehicle) {
      if (this._lastVehicle.cockpit) this._lastVehicle.cockpit.visible = false;
      if (this._lastVehicle.cabinMat) this._lastVehicle.cabinMat.opacity = 1;
      this._lastVehicle = null;
      this._lookAt = null;
    }
    // hide all cockpits just in case
    for (const vv of this.world.vehicles) { if (vv.cockpit) vv.cockpit.visible = false; if (vv.cabinMat) vv.cabinMat.opacity = 1; }

    if (this.cameraMode === 'fp') {
      if (!this.camera.isPerspectiveCamera) {
        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 250);
        this.onResize();
      }
      this.player.group.visible = false;
      const eye = target.clone().add(new THREE.Vector3(0, 1.7, 0));
      const dir = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
      const look = eye.clone().add(dir.multiplyScalar(10));
      look.y = 1.5;
      this.camera.position.lerp(eye, 1 - Math.exp(-dt * 10));
      if (!this._lookAt) this._lookAt = look.clone();
      this._lookAt.lerp(look, 1 - Math.exp(-dt * 12));
      this.camera.lookAt(this._lookAt);
      return;
    }

    if (this.camera.isPerspectiveCamera) {
      this.camera = this.createCamera();
      this.onResize();
    }
    this.player.group.visible = !this.player.vehicle;
    // 3rd-person/isometric camera that orbits with player direction (Free Fire style)
    const dist = 32;
    const height = 28;
    const ox = Math.sin(yaw) * dist;
    const oz = Math.cos(yaw) * dist;
    const desired = target.clone().add(new THREE.Vector3(ox, height, oz));
    this.camera.position.lerp(desired, 1 - Math.exp(-dt * 5));
    const look = target.clone().add(new THREE.Vector3(0, 0.8, 0));
    if (!this._lookAt) this._lookAt = look.clone();
    this._lookAt.lerp(look, 1 - Math.exp(-dt * 6));
    this.camera.lookAt(this._lookAt);
  }

  updateWeather(dt) {
    this.weather.timer -= dt;
    if (this.weather.timer <= 0) {
      const types = ['clear','clear','rain','fog','storm'];
      this.weather.type = pick(types);
      this.weather.timer = rand(120, 240);
      this.weather.intensity = this.weather.type === 'storm' ? 1 : this.weather.type === 'rain' ? 0.7 : this.weather.type === 'fog' ? 0.5 : 0;
      this.ui.notify(`Clima mudou: ${({clear:'Céu limpo',rain:'Chuva',fog:'Neblina',storm:'Tempestade'})[this.weather.type]}.`, 'warn');
      this.syncWeatherVisuals();
    }
    if (this.rain) {
      const pos = this.rain.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        let y = pos.getY(i) - dt * (this.weather.type === 'storm' ? 35 : 22);
        if (y < 0) y = rand(10, 30);
        pos.setY(i, y);
      }
      pos.needsUpdate = true;
      this.rain.position.set(this.player.pos.x, 0, this.player.pos.z);
    }
  }

  syncWeatherVisuals() {
    if (this.rain) { this.scene.remove(this.rain); this.rain.geometry.dispose(); this.rain.material.dispose(); this.rain = null; }
    if (this.weather.type === 'rain' || this.weather.type === 'storm') {
      const count = this.weather.type === 'storm' ? 1200 : 700;
      const geo = new THREE.BufferGeometry();
      const positions = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        positions[i*3] = rand(-40, 40);
        positions[i*3+1] = rand(0, 30);
        positions[i*3+2] = rand(-40, 40);
      }
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const mat = new THREE.PointsMaterial({ color: 0x9fb6c8, size: 0.08, transparent: true, opacity: this.weather.type === 'storm' ? 0.75 : 0.55 });
      this.rain = new THREE.Points(geo, mat);
      this.scene.add(this.rain);
    }
  }

  updateEvents(dt) {
    this.events.nextEvent -= dt;
    if (this.events.nextEvent > 0) return;
    this.events.nextEvent = rand(120, 220);
    const roll = Math.random();
    if (roll < 0.33) {
      this.ui.notify('Rádio: "Horda avistada se movendo pela região!"', 'warn');
      for (let i = 0; i < 4; i++) {
        const a = rand(0, TAU), r = rand(30, 50);
        const p = new THREE.Vector3(this.player.pos.x + Math.cos(a)*r, 0, this.player.pos.z + Math.sin(a)*r);
        this.zombies.push(new Zombie(this, p, pick(['common','common','runner'])));
      }
    } else if (roll < 0.66) {
      this.ui.notify('Rádio: "Comboio abandonado detectado nas proximidades."', 'good');
      const p = this.player.pos.clone().add(new THREE.Vector3(rand(-20,20),0,rand(-20,20)));
      this.world.addLootContainer({ x: p.x, z: p.z, type: 'street', name: 'Suprimentos do comboio' });
    } else {
      this.ui.notify('Você ouviu tiros distantes. Outros sobreviventes estão próximos.', 'warn');
      const p = this.player.pos.clone().add(new THREE.Vector3(rand(-25,25),0,rand(-25,25)));
      this.npcs.push(new NPC(this, p));
    }
  }

  updateMission(dt) {
    if (!this.mission || this.mission.done) return;
    if (this.mission.id === 'explore') {
      // progress when looting: handled in tryInteract by incrementing; here just check
    }
    if (this.mission.progress >= this.mission.target && !this.mission.done) {
      this.mission.done = true;
      this.ui.notify('Missão concluída: suprimentos coletados!', 'good');
      this.player.addItem(createItem('medkit'));
      this.player.skills.sobrevivencia = Math.min(10, this.player.skills.sobrevivencia + 1);
    }
  }

  updateFogMap() {
    const px = Math.floor(this.player.pos.x / 10);
    const pz = Math.floor(this.player.pos.z / 10);
    for (let dx=-2; dx<=2; dx++) for (let dz=-2; dz<=2; dz++) this.fogMap.add(`${px+dx},${pz+dz}`);
    if (this.fogMap.size > 2500) {
      const keep = new Set();
      for (const key of this.fogMap) {
        const comma = key.indexOf(','); const gx=+key.slice(0,comma), gz=+key.slice(comma+1);
        if (Math.abs(gx-px) <= 12 && Math.abs(gz-pz) <= 12) keep.add(key);
      }
      this.fogMap = keep;
    }
  }

  initAudio() {
    if (this.audio.ctx) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const master = ctx.createGain(); master.gain.value = 0.35; master.connect(ctx.destination);
      const bufferSize = ctx.sampleRate * 2;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
      const wind = ctx.createBufferSource(); wind.buffer = buffer; wind.loop = true;
      const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 700;
      const windGain = ctx.createGain(); windGain.gain.value = 0.03;
      wind.connect(filter); filter.connect(windGain); windGain.connect(master); wind.start();
      this.audio = { ctx, master, wind, windGain, filter, nextGroan: 8 };
    } catch {}
  }

  updateAudio(dt) {
    if (!this.audio.ctx) return;
    if (this.audio.ctx.state === 'suspended') this.audio.ctx.resume().catch(()=>{});
    const windy = this.weather.type === 'storm' ? 0.08 : this.weather.type === 'rain' ? 0.05 : 0.025;
    this.audio.windGain.gain.setTargetAtTime(windy, this.audio.ctx.currentTime, 0.5);
    this.audio.filter.frequency.setTargetAtTime(this.weather.type === 'fog' ? 500 : 900, this.audio.ctx.currentTime, 0.5);
    this.audio.nextGroan -= dt;
    if (this.audio.nextGroan <= 0) {
      this.audio.nextGroan = rand(8, 18);
      const near = this.zombies.some(z => !z.dead && z.pos.distanceTo(this.player.pos) < 25);
      if (near) this.playGroan();
    }
  }

  playGroan() {
    try {
      const ctx = this.audio.ctx; if (!ctx) return;
      const o = ctx.createOscillator(); const g = ctx.createGain();
      o.type = 'sawtooth'; o.frequency.setValueAtTime(rand(70,120), ctx.currentTime);
      o.frequency.exponentialRampToValueAtTime(rand(40,70), ctx.currentTime + 1.2);
      g.gain.setValueAtTime(0.0001, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.03, ctx.currentTime + 0.2);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.3);
      o.connect(g); g.connect(this.audio.master); o.start(); o.stop(ctx.currentTime + 1.35);
    } catch {}
  }

  saveGame() {
    try {
      const data = {
        day: this.day, timeOfDay: this.timeOfDay, weather: this.weather.type,
        player: {
          pos: {x:this.player.pos.x,z:this.player.pos.z}, health:this.player.health, hunger:this.player.hunger, thirst:this.player.thirst, energy:this.player.energy,
          temperature:this.player.temperature, sleep:this.player.sleep, bleeding:this.player.bleeding, infection:this.player.infection, fracture:this.player.fracture,
          inventory: this.player.inventory.map(i => i.id), ammo: this.player.ammo, skills: this.player.skills
        },
        mission: this.mission
      };
      localStorage.setItem(CONFIG.saveKey, JSON.stringify(data));
    } catch {}
  }

  loadGame() {
    try {
      const raw = localStorage.getItem(CONFIG.saveKey); if (!raw) return false;
      const d = JSON.parse(raw);
      this.day = d.day || 1; this.timeOfDay = 8 * 60; this.weather.type = d.weather || 'clear';
      if (d.player) {
        const p = d.player;
        const lx = p.pos?.x ?? 5, lz = p.pos?.z ?? 5;
        // migrate old spawn to city
        if (Math.hypot(lx - (-55), lz - (-55)) < 5) { this.player.pos.set(5,0,5); }
        else { this.player.pos.set(lx,0,lz); }
        this.player.health=Math.max(40, p.health??100); this.player.hunger=Math.max(35, p.hunger??100); this.player.thirst=Math.max(35, p.thirst??100); this.player.energy=Math.max(40, p.energy??100);
        this.player.temperature=clamp(p.temperature??37,35,39); this.player.sleep=Math.max(35, p.sleep??100); this.player.bleeding=Math.min(20, p.bleeding??0); this.player.infection=Math.min(20, p.infection??0); this.player.fracture=p.fracture??0;
        if (Array.isArray(p.inventory)) this.player.inventory = p.inventory.map(id => ITEM_DEFS[id] ? createItem(id) : null).filter(Boolean);
        if (p.ammo) this.player.ammo = { ...this.player.ammo, ...p.ammo };
        if (p.skills) this.player.skills = { ...this.player.skills, ...p.skills };
      }
      if (d.mission) this.mission = d.mission;
      this.syncWeatherVisuals();
      this.ui.notify('Jogo carregado.', 'good');
      return true;
    } catch { return false; }
  }

  updateSpawns(dt) {
    // Zumbis aparecem principalmente à noite
    const isNight = this.getTimeInfo().isNight;
    if (!isNight) return;
    const alive = this.zombies.filter(z => !z.dead).length;
    if (alive < CONFIG.maxZombies && chance(0.02)) {
      const angle = rand(0, TAU);
      const r = rand(25, 55);
      const p = new THREE.Vector3(this.player.pos.x + Math.cos(angle)*r, 0, this.player.pos.z + Math.sin(angle)*r);
      p.x = clamp(p.x, -100, 100); p.z = clamp(p.z, -100, 100);
      this.zombies.push(new Zombie(this, p, pick(['common','common','runner','common','tank'])));
    }
  }

  spawnBullet(origin, dir, range=20) {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 0.06, 1.4),
      new THREE.MeshBasicMaterial({ color: 0xffe066 })
    );
    mesh.position.copy(origin);
    mesh.rotation.y = Math.atan2(dir.x, dir.z);
    this.scene.add(mesh);
    this.bullets.push({ mesh, dir: dir.clone(), life: range / 70, speed: 70 });
  }

  updateBullets(dt) {
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      b.life -= dt;
      b.mesh.position.addScaledVector(b.dir, b.speed * dt);
      if (b.life <= 0) {
        this.scene.remove(b.mesh);
        b.mesh.geometry.dispose?.();
        b.mesh.material.dispose?.();
        this.bullets.splice(i, 1);
      }
    }
  }

  updateBuildingVisibility() {
    const p = this.player.vehicle ? this.player.vehicle.pos : this.player.pos;
    for (const b of this.world.buildings) {
      const inside = Math.abs(p.x - b.x) < b.w/2 - 0.05 && Math.abs(p.z - b.z) < b.d/2 - 0.05;
      if (b.roofMesh) b.roofMesh.visible = !inside;
      if (b.interior) b.interior.visible = inside;
      if (b.bodyMat) { b.bodyMat.opacity = inside ? 0.18 : 1; b.bodyMat.needsUpdate = true; }
    }
  }

  updateMinimap() {
    const canvas = document.getElementById('minimap');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0,0,w,h);
    ctx.fillStyle = 'rgba(20,24,20,0.95)';
    ctx.fillRect(0,0,w,h);

    const scale = 1.6;
    const cx = w/2, cy = h/2;
    const px = this.player.pos.x, pz = this.player.pos.z;
    const toMap = (x, z) => [cx + (x - px) * scale, cy + (z - pz) * scale];

    // regions
    for (const r of (this.world.regions || [])) {
      const [mx, my] = toMap(r.x, r.z);
      ctx.beginPath(); ctx.arc(mx, my, r.r * scale, 0, TAU);
      const col = r.id.startsWith('forest') ? 'rgba(60,90,50,0.22)' : r.id === 'city' ? 'rgba(110,110,120,0.18)' : r.id === 'base' ? 'rgba(120,110,80,0.20)' : 'rgba(90,110,80,0.18)';
      ctx.fillStyle = col; ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.08)'; ctx.stroke();
    }

    // buildings
    ctx.fillStyle = 'rgba(170,160,145,0.85)';
    for (const b of this.world.buildings) {
      const [mx, my] = toMap(b.x, b.z);
      ctx.fillRect(mx - b.w*scale/2, my - b.d*scale/2, b.w*scale, b.d*scale);
    }
    // fog of war
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(0,0,w,h);
    ctx.globalCompositeOperation = 'destination-out';
    const pgx = Math.floor(px/10), pgz = Math.floor(pz/10);
    for (const key of this.fogMap) {
      const comma = key.indexOf(',');
      const gx = +key.slice(0,comma), gz = +key.slice(comma+1);
      if (Math.abs(gx-pgx) > 8 || Math.abs(gz-pgz) > 8) continue;
      const [mx,my] = toMap(gx*10+5, gz*10+5);
      ctx.beginPath(); ctx.arc(mx,my, 18, 0, TAU); ctx.fill();
    }
    ctx.beginPath(); ctx.arc(cx,cy, 28, 0, TAU); ctx.fill();
    ctx.restore();
    // loot
    ctx.fillStyle = '#d6b06a';
    for (const c of this.world.lootContainers) {
      if (c.looted) continue;
      const [mx, my] = toMap(c.pos.x, c.pos.z);
      ctx.fillRect(mx-1.5, my-1.5, 3, 3);
    }
    // vehicles
    ctx.fillStyle = '#7fc0ff';
    for (const v of this.world.vehicles) {
      const [mx, my] = toMap(v.pos.x, v.pos.z);
      ctx.fillRect(mx-2, my-2, 4, 4);
    }
    // npcs
    ctx.fillStyle = '#7ad97a';
    for (const n of this.npcs) {
      if (n.dead) continue;
      const [mx, my] = toMap(n.pos.x, n.pos.z);
      ctx.beginPath(); ctx.arc(mx, my, 2.5, 0, TAU); ctx.fill();
    }
    // zombies
    ctx.fillStyle = '#d35b52';
    for (const z of this.zombies) {
      if (z.dead) continue;
      const [mx, my] = toMap(z.pos.x, z.pos.z);
      ctx.beginPath(); ctx.arc(mx, my, 2.2, 0, TAU); ctx.fill();
    }
    // player
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(cx, cy, 3.5, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.strokeRect(0,0,w,h);
  }

  update(dt) {
    if (this.state !== 'playing') return;
    this.elapsed += dt;
    this.updateDayNight(dt);
    this.updateWeather(dt);
    this.updateEvents(dt);
    this.updateMission(dt);
    this.updateFogMap();
    this.updateAudio(dt);
    // Free Fire style: drag to look (before aim/player update so dir isn't overwritten)
    if (this.input.touch.lookDeltaX) {
      this.player.dir -= this.input.touch.lookDeltaX * 0.006;
      this.input.touch.lookDeltaX = 0;
    }
    this.updateAim();
    this.player.update(dt, this.input, this.aimPoint);
    this.updateBuildingVisibility();
    this.updateBullets(dt);

    const clicked = this.input.consumeClick();
    const wantsFire = clicked || this.input.touch.fire || (this.input.mouseDown && this.input.isTouch);
    if (wantsFire && this.ui.el.inventory.classList.contains('hidden')) {
      this.player.attack(this.aimPoint);
    }

    const pPos = this.player.vehicle ? this.player.vehicle.pos : this.player.pos;
    for (const z of this.zombies) { if (z.dead) { z.update(dt); continue; } if (z.pos.distanceToSquared(pPos) > 90*90 && chance(0.7)) continue; z.update(dt); }
    for (const n of this.npcs) { if (n.dead) continue; if (n.pos.distanceToSquared(pPos) > 90*90 && chance(0.7)) continue; n.update(dt); }
    this.updateSpawns(dt);

    // clean dead zombies occasionally
    if (chance(0.01)) this.zombies = this.zombies.filter(z => !z.dead || z.group.parent);

    // prompt
    const it = this.getInteractable();
    this.ui.setPrompt(it ? it.label() : '');

    this.saveTimer -= dt;
    if (this.saveTimer <= 0) { this.saveTimer = 30; this.saveGame(); }

    this.ui.updateStats(this.player);
    this.ui.updateTop(this);
    this.ui.updateStatus(this.player, this);
    const dbg = document.getElementById('debug-panel');
    if (dbg) {
      const p = this.player.pos; const fps = (1/Math.max(dt,0.001)).toFixed(0);
      const mv = (this.input.down('KeyW')||this.input.down('KeyA')||this.input.down('KeyS')||this.input.down('KeyD')||Math.abs(this.input.touch.moveX)>0.01||Math.abs(this.input.touch.moveZ)>0.01) ? 'MOV' : 'PARADO';
      dbg.textContent = `DBG: ${this.state} | FPS ${fps} | x:${p.x.toFixed(1)} z:${p.z.toFixed(1)} | ${mv}`;
    }
    this.minimapTimer -= dt;
    if (this.minimapTimer <= 0) { this.minimapTimer = 0.1; this.updateMinimap(); }
    this.updateCamera(dt);
    this.updateFPWeapon(dt);
  }

  animate() {
    requestAnimationFrame(this.animate);
    const dt = Math.min(this.clock.getDelta(), 0.05);
    if (this.state === 'playing') this.update(dt);
    else if (this.state === 'paused' || this.state === 'shelter') { this.updateCamera(dt); this.updateFPWeapon(dt); this.updateBuildingVisibility(); }
    this.renderer.render(this.scene, this.camera);
  }
}

// Boot
window.addEventListener('DOMContentLoaded', () => {
  window.addEventListener('error', (e) => {
    const n = document.getElementById('notifications');
    if (n) { const d=document.createElement('div'); d.className='notice warn'; d.textContent='Erro: '+(e.message||'desconhecido'); n.appendChild(d); }
  });
  window.addEventListener('unhandledrejection', (e) => {
    const n = document.getElementById('notifications');
    if (n) { const d=document.createElement('div'); d.className='notice warn'; d.textContent='Erro: '+(e.reason?.message||e.reason||'promise'); n.appendChild(d); }
  });
  try {
    window.game = new Game();
  } catch (err) {
    console.error(err);
    document.body.innerHTML = `<div style="color:#fff;padding:24px;font-family:monospace"><h2>Erro ao iniciar DEAD ZONE</h2><pre>${err.stack || err.message}</pre><p>Rode com um servidor local (ex: <code>python -m http.server</code>) na pasta do projeto.</p></div>`;
  }
});
