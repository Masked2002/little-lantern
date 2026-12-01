/* Little Lantern — YouTube Playable
   Saves: inside YouTube, only ytgame.game.saveData (the player's YouTube account).
   YouTube does not allow a second save. Outside YouTube, localStorage in this browser.
   Ads: a rewarded ad pays 50 Glow. The last 4 lanterns and the last 4 skies are bought with that Glow.
   One interstitial when a run ends, inside YouTube only. The pass skips every ad.
*/
(function () {
  "use strict";

  const KEY = "little-lantern-save";
  const WORLD_H = 1200;
  const WORLD_LEN = 1600;
  const AD_GLOW = 50;
  const AD_SKIES = ["lavender", "festival", "candy", "space"];
  const SKY_COST = { lavender: 200, festival: 250, candy: 300, space: 400 };
  const CREATURES = [
    { name: "Gloom Moth", img: "enemy_01_moth" },
    { name: "Ink Jelly", img: "enemy_04_jelly" },
    { name: "Lantern Eel", img: "enemy_12_serpent" },
    { name: "Storm Bat", img: "enemy_08_hawk" },
    { name: "Shade Owl", img: "enemy_17_owl" }
  ];
  const LOOK = {
    sunset: { pillar: "pillar_crystal", saw: "saw_ember", islands: ["a", "b", "c"] },
    dawn: { pillar: "pillar_crystal", saw: "saw_thorn", islands: ["b", "c", "a"] },
    blossom: { pillar: "pillar_bloom", saw: "saw_thorn", islands: ["d", "a", "c"] },
    rain: { pillar: "pillar_crystal", saw: "saw_thorn", islands: ["b", "c"] },
    desert: { pillar: "pillar_sand", saw: "saw_ember", islands: ["e", "c"] },
    maple: { pillar: "pillar_sand", saw: "saw_ember", islands: ["a", "c"] },
    aurora: { pillar: "pillar_night", saw: "saw_thorn", islands: ["f", "b"] },
    snow: { pillar: "pillar_ice", saw: "saw_thorn", islands: ["f", "b"] },
    cloud: { pillar: "pillar_crystal", saw: "saw_thorn", islands: ["a", "c", "d"] },
    lagoon: { pillar: "pillar_coral", saw: "saw_thorn", islands: ["e", "c"] },
    lavender: { pillar: "pillar_bloom", saw: "saw_ember", islands: ["c", "a", "d"] },
    festival: { pillar: "pillar_festival", saw: "saw_ember", islands: ["a", "c"] },
    candy: { pillar: "pillar_candy", saw: "saw_ember", islands: ["d", "c"] },
    space: { pillar: "pillar_space", saw: "saw_ember", islands: ["e"] }
  };
  const IMG = {};
  const PENDING = {};

  const WORLDS = [
    { id: "sunset", name: "Golden Sunset", unlock: 0, top: "#5a4a9c", mid: "#f28a8a", bot: "#ffc58a", land: "#6b4a8a", rock: "#3c2c63", tree: "#2f8a4a", parts: ["Lantern Hills", "Rose Meadow", "Amber Cliffs", "Twilight Lake", "Festival Gate"] },
    { id: "dawn", name: "Misty Dawn", unlock: 0, top: "#6f93c2", mid: "#d9bfcc", bot: "#efd2c0", land: "#8899c0", rock: "#56638c", tree: "#2f6b45", parts: ["Dewy Fields", "Pine Hollow", "Fog Bridge", "Sunrise Ridge", "Morning Bells"] },
    { id: "blossom", name: "Blossom Valley", unlock: 400, top: "#86bdea", mid: "#f5cfe2", bot: "#ffeef2", land: "#d39cc0", rock: "#a17aa6", tree: "#e070a0", parts: ["Petal Path", "Cherry Grove", "Pink Falls", "Breeze Garden", "Blossom Crown"] },
    { id: "rain", name: "Rain Veil", unlock: 700, top: "#3e5c76", mid: "#6f8faf", bot: "#b9d3e6", land: "#48637e", rock: "#2f4258", tree: "#245c40", parts: ["Drizzle Lane", "Puddle Sky", "Thunder Hush", "Silver Stream", "Rainbow Edge"] },
    { id: "desert", name: "Desert Mirage", unlock: 1000, top: "#6b4a8c", mid: "#f0956a", bot: "#ffd59a", land: "#c97a5e", rock: "#7a4060", tree: "#3d8a45", parts: ["Dune Steps", "Cactus Garden", "Mirage Pools", "Sandstone Arch", "Sunset Oasis"] },
    { id: "maple", name: "Maple Hollow", unlock: 1400, top: "#4e2a5e", mid: "#e8703c", bot: "#ffc67a", land: "#a8453a", rock: "#4a2347", tree: "#c44820", parts: ["Acorn Path", "Red Leaf Lane", "Pumpkin Fields", "Woodsmoke Rise", "Golden Canopy"] },
    { id: "aurora", name: "Aurora Night", unlock: 1800, top: "#070b2a", mid: "#17205e", bot: "#3b2f7d", land: "#141a50", rock: "#262470", tree: "#1f6b55", parts: ["Ice Lanterns", "Green Veil", "Polar Hush", "Northern Spires", "Dancing Lights"] },
    { id: "snow", name: "Snowfall Peaks", unlock: 2200, top: "#7aa0d0", mid: "#bccfe8", bot: "#e2eaf7", land: "#d3e0f4", rock: "#6d7fab", tree: "#1d5a38", parts: ["Frost Fields", "Snowy Pines", "Crystal Cave", "Sleepy Village", "Starlit Slope"] },
    { id: "cloud", name: "Cloud Sea", unlock: 2600, top: "#5fa6e4", mid: "#a9cff0", bot: "#dcebf9", land: "#9bb8e0", rock: "#6a88b8", tree: "#2f8a4a", parts: ["Cotton Steps", "Sky Harbor", "Puff Towers", "Wind Bridge", "Cloud Castle"] },
    { id: "lagoon", name: "Glow Lagoon", unlock: 3000, top: "#04122b", mid: "#0b3a5c", bot: "#127a8a", land: "#0a3d55", rock: "#082a40", tree: "#1f8a6a", parts: ["Glow Shallows", "Coral Rings", "Moon Tide", "Shell Hollow", "Deep Lights"] },
    { id: "lavender", name: "Lavender Dusk", unlock: 3400, top: "#3d2f7a", mid: "#b77fd0", bot: "#ffc6c6", land: "#7a5aa8", rock: "#4a2e72", tree: "#6a3a88", parts: ["Purple Rows", "Honey Hill", "Dusky Mill", "Sweet Breeze", "Velvet Sky"] },
    { id: "festival", name: "Festival Home", unlock: 3800, top: "#2b1b4a", mid: "#c9566b", bot: "#ffd27a", land: "#4a2a5e", rock: "#3a2050", tree: "#c44820", parts: ["Paper Lanes", "Lantern Market", "Music Square", "Fireworks Bay", "Home Light"] },
    { id: "candy", name: "Candy Cloudland", unlock: 4400, top: "#ff9fd0", mid: "#ffd3ea", bot: "#c9f6e8", land: "#f7a8d2", rock: "#c85c9a", tree: "#ff5fa2", parts: ["Sugar Steps", "Lollipop Woods", "Donut Clouds", "Gumdrop Bay", "Cotton Castle"] },
    { id: "space", name: "Starship Sea", unlock: 5000, top: "#02030c", mid: "#140b3e", bot: "#33166a", land: "#140b3e", rock: "#0b0a26", tree: "#3a6ad4", parts: ["Launch Rings", "Moon Docks", "Alien Gardens", "Comet Trail", "Nebula Gate"] }
  ];

  const LANTERNS = {
    classic: { name: "Classic", glow: 0, base: "classic", a: "#ffb45a", b: "#e86a2a" },
    peach: { name: "Peach Moon", glow: 0, base: "peach", a: "#ffd0b0", b: "#ff7a6a" },
    lotus: { name: "Lotus", glow: 100, base: "lotus", a: "#ffb0d0", b: "#c04080" },
    mint: { name: "Mint Breeze", glow: 150, base: "classic", hue: 95, a: "#b6ffd8", b: "#2fbf86" },
    royal: { name: "Royal Sun", glow: 200, base: "royal", ad: true, a: "#ffe08a", b: "#e09000" },
    crystal: { name: "Crystal", glow: 250, base: "classic", hue: 175, ad: true, a: "#d4f4ff", b: "#3aa0e0" },
    eclipse: { name: "Eclipse", glow: 300, base: "lotus", hue: 40, ad: true, a: "#ffe9a8", b: "#ffcf70" },
    voidrift: { name: "Void Rift", glow: 400, base: "classic", hue: 250, ad: true, a: "#d0b0ff", b: "#6a3ad0" }
  };

  const SKILLS = [
    { id: "ember", name: "Ember", cost: 0, cd: 0.38, dmg: 1, speed: 980, desc: "Fast and straight. Hits for 1." },
    { id: "arc", name: "Arc", cost: 0, cd: 0.5, dmg: 1, speed: 640, amp: 78, freq: 6.5, color: "#ffe08a", desc: "A curving spark. Hits for 1." },
    { id: "dart", name: "Needle", cost: 150, cd: 0.3, dmg: 2, speed: 1400, r: 10, color: "#fff6d0", desc: "Very fast. Hits for 2." },
    { id: "twin", name: "Twin Sparks", cost: 200, cd: 0.65, dmg: 1, speed: 900, color: "#ffe08a", desc: "Two fast shots. Each hits for 1.", shots: [{ dy: -34 }, { dy: 34 }] },
    { id: "lob", name: "Slow Lantern", cost: 250, cd: 1.2, dmg: 4, speed: 280, r: 28, color: "#ff8a3d", desc: "Slow and heavy. Hits for 4." },
    { id: "wave", name: "Ribbon", cost: 250, cd: 0.55, dmg: 1, speed: 720, amp: 110, freq: 9, color: "#ff9ec8", desc: "A wide wave. Hits for 1." },
    { id: "spiral", name: "Spiral", cost: 300, cd: 0.75, dmg: 2, speed: 540, amp: 44, freq: 16, color: "#d0a6ff", desc: "A tight curl. Hits for 2." },
    { id: "scatter", name: "Scatter", cost: 350, cd: 0.9, dmg: 1, speed: 820, color: "#ffd27a", desc: "Three shots at once. Each hits for 1.", shots: [{ dy: -52 }, { dy: 0 }, { dy: 52 }] },
    { id: "heal", name: "Mend", cost: 300, cd: 6, heal: true, desc: "Mends one heart." },
    { id: "frost", name: "Frost", cost: 350, cd: 4.2, dmg: 2, speed: 500, slow: 3, r: 18, color: "#c8f4ff", desc: "A slow chill. Hits for 2 and slows the creature." },
    { id: "comet", name: "Comet", cost: 400, cd: 1.55, dmg: 5, speed: 240, r: 34, color: "#fff1a8", desc: "Very slow. Hits for 5." },
    { id: "beam", name: "Beam", cost: 450, cd: 2.6, dmg: 3, speed: 1240, r: 22, color: "#fff6d0", beam: true, desc: "A fast heavy line. Hits for 3." },
    { id: "fan", name: "Storm Fan", cost: 500, cd: 1.05, dmg: 1, speed: 1120, color: "#b7d0ff", desc: "Five quick needles. Each hits for 1.", shots: [{ dy: -68 }, { dy: -34 }, { dy: 0 }, { dy: 34 }, { dy: 68 }] }
  ];

  const $ = (id) => document.getElementById(id);
  const canvas = $("view");
  const ctx = canvas.getContext("2d");

  let W = 360, H = 640, worldW = 640, dpr = 1;
  let save = defaultSave();
  let saveReady = false;
  let bootSnap = null;
  let dirty = false;
  let saveQueue = Promise.resolve();
  let interact = false;
  let ytPaused = false;
  let booted = false;
  let rafId = 0;
  let last = 0;
  let audioOn = true;
  let actx = null;
  let screen = "menu";
  let hold = false;
  let menuT = 0;
  let breathT = 0;
  let breathCb = null;
  let rewardLock = false;
  let toastT = 0;
  let selectedSlot = 1;
  let settingsFrom = "menu";
  let run = null;

  function defaultSave() {
    return {
      v: 1, best: 0, glow: 0, crystals: 3, coins: 0, pass: false,
      items: { revive: 1, shield: 0, magnet: 0 },
      lightLv: 0, magnetLv: 0,
      lantern: "classic", owned: ["classic", "peach"], ownedSkills: ["ember", "arc"], ownedSkies: [],
      slots: ["ember", "arc"], startSky: "sunset",
      adDay: "", adCrys: 0, adGlow: 0, runs: 0, skinAds: {},
      settings: { music: 1, sfx: 1, amb: 1, quality: 2, motion: false, autofire: false }
    };
  }

  function normalize(d) {
    const s = defaultSave();
    if (!d || typeof d !== "object") return s;
    ["best", "glow", "crystals", "coins", "lightLv", "magnetLv", "runs", "adCrys", "adGlow"].forEach((k) => {
      if (typeof d[k] === "number" && isFinite(d[k])) s[k] = Math.max(0, Math.floor(d[k]));
    });
    s.lightLv = Math.min(3, s.lightLv);
    s.magnetLv = Math.min(3, s.magnetLv);
    s.pass = !!d.pass;
    if (typeof d.lantern === "string" && LANTERNS[d.lantern]) s.lantern = d.lantern;
    if (typeof d.startSky === "string" && WORLDS.some((w) => w.id === d.startSky)) s.startSky = d.startSky;
    if (typeof d.adDay === "string") s.adDay = d.adDay;
    if (Array.isArray(d.owned)) s.owned = d.owned.filter((x) => typeof x === "string" && LANTERNS[x]);
    ["classic", "peach"].forEach((id) => { if (!s.owned.includes(id)) s.owned.push(id); });
    s.ownedSkies = Array.isArray(d.ownedSkies) ? d.ownedSkies.filter((id) => AD_SKIES.indexOf(id) >= 0) : [];
    if (Array.isArray(d.ownedSkills)) s.ownedSkills = d.ownedSkills.filter((x) => SKILLS.some((sk) => sk.id === x));
    if (!s.ownedSkills.includes("ember")) s.ownedSkills.unshift("ember");
    if (!s.ownedSkills.includes("arc")) s.ownedSkills.push("arc");
    if (Array.isArray(d.slots) && d.slots.length >= 2) {
      s.slots = [String(d.slots[0] || "ember"), String(d.slots[1] || "")];
    }
    if (d.items && typeof d.items === "object") {
      ["revive", "shield", "magnet"].forEach((k) => {
        if (typeof d.items[k] === "number" && isFinite(d.items[k])) s.items[k] = Math.max(0, Math.floor(d.items[k]));
      });
    }
    s.skinAds = {};
    if (d.skinAds && typeof d.skinAds === "object") {
      Object.keys(LANTERNS).forEach((id) => {
        const n = d.skinAds[id];
        if (typeof n === "number" && isFinite(n)) s.skinAds[id] = Math.max(0, Math.floor(n));
      });
    }
    if (!s.owned.includes(s.lantern)) s.lantern = "classic";
    if (AD_SKIES.indexOf(s.startSky) >= 0 && s.ownedSkies.indexOf(s.startSky) < 0) s.startSky = "sunset";
    s.slots[0] = s.ownedSkills.includes(s.slots[0]) ? s.slots[0] : "ember";
    if (!s.slots[1] || !s.ownedSkills.includes(s.slots[1]) || s.slots[1] === s.slots[0]) s.slots[1] = "arc";
    if (d.settings && typeof d.settings === "object") {
      ["music", "sfx", "amb"].forEach((k) => {
        if (typeof d.settings[k] === "number" && isFinite(d.settings[k])) s.settings[k] = Math.max(0, Math.min(1, d.settings[k]));
      });
      if (d.settings.quality === 0 || d.settings.quality === 1 || d.settings.quality === 2) s.settings.quality = d.settings.quality;
      s.settings.motion = !!d.settings.motion;
      s.settings.autofire = !!d.settings.autofire;
    }
    return s;
  }

  function inPlayables() {
    return typeof ytgame !== "undefined" && !!ytgame.IN_PLAYABLES_ENV;
  }

  function mark() { dirty = true; }

  function persist() {
    if (!saveReady || !dirty) return;
    dirty = false;
    let text = "";
    try { text = JSON.stringify(save); } catch (e) { return; }
    if (text.length > 400000) return;
    saveQueue = saveQueue.then(async () => {
      try {
        if (inPlayables()) await ytgame.game.saveData(text);
        else localStorage.setItem(KEY, text);
      } catch (e) { /* keep playing; the next save tries again */ }
    });
  }

  function applyCloud(raw) {
    let cloud = defaultSave();
    if (raw && String(raw).trim()) {
      try { cloud = normalize(JSON.parse(raw)); } catch (e) { cloud = defaultSave(); }
    }
    if (!bootSnap) {
      save = cloud;
      return;
    }
    const base = bootSnap;
    const now = save;
    const out = cloud;
    out.coins += Math.max(0, now.coins - base.coins);
    out.glow += Math.max(0, now.glow - base.glow);
    out.crystals += Math.max(0, now.crystals - base.crystals);
    out.best = Math.max(out.best, now.best, base.best);
    out.runs += Math.max(0, now.runs - base.runs);
    out.pass = out.pass || now.pass;
    ["revive", "shield", "magnet"].forEach((k) => {
      out.items[k] = Math.max(0, out.items[k] + (now.items[k] - base.items[k]));
    });
    out.lightLv = Math.max(out.lightLv, now.lightLv);
    out.magnetLv = Math.max(out.magnetLv, now.magnetLv);
    const skinAds = {};
    Object.keys(LANTERNS).forEach((id) => {
      skinAds[id] = Math.max(out.skinAds[id] || 0, now.skinAds[id] || 0, base.skinAds[id] || 0);
    });
    out.skinAds = skinAds;
    out.ownedSkies = Array.from(new Set((out.ownedSkies || []).concat(now.ownedSkies || [])));
    out.owned = Array.from(new Set(out.owned.concat(now.owned)));
    out.ownedSkills = Array.from(new Set(out.ownedSkills.concat(now.ownedSkills)));
    if (now.lantern !== base.lantern) out.lantern = now.lantern;
    if (now.startSky !== base.startSky) out.startSky = now.startSky;
    save = normalize(out);
  }

  async function loadSave() {
    bootSnap = normalize(save);
    if (!inPlayables()) {
      try {
        const raw = localStorage.getItem(KEY);
        if (raw) save = normalize(JSON.parse(raw));
      } catch (e) { /* new player */ }
      saveReady = true;
      bootSnap = null;
      return;
    }
    for (let i = 0; i < 4; i++) {
      try {
        applyCloud(await ytgame.game.loadData());
        saveReady = true;
        bootSnap = null;
        return;
      } catch (e) {
        await new Promise((r) => setTimeout(r, 300 * (i + 1)));
      }
    }
  }

  async function retryCloud() {
    if (saveReady || !inPlayables()) return;
    try {
      applyCloud(await ytgame.game.loadData());
      saveReady = true;
      mark();
      persist();
      refreshChrome();
    } catch (e) { /* try again later */ }
  }

  function noteBest(m) {
    const n = Math.max(0, Math.floor(m));
    if (n <= save.best) return;
    save.best = n;
    mark();
    try {
      if (inPlayables() && ytgame.engagement && ytgame.engagement.sendScore) {
        ytgame.engagement.sendScore({ value: n }).catch(() => {});
      }
    } catch (e) { /* score is still in the save */ }
  }

  function today() {
    const d = new Date();
    return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
  }

  function rollDay() {
    const t = today();
    if (save.adDay !== t) {
      save.adDay = t;
      save.adCrys = 0;
      save.adGlow = 0;
      mark();
    }
  }

  function fmt(n) { return Math.floor(n).toLocaleString("en-US"); }

  function toast(msg) {
    const el = $("toast");
    el.textContent = msg;
    el.classList.add("show");
    toastT = 2.2;
  }

  const MUSIC_LAYERS = ["pad", "keys", "beat", "air"];
  const LAYER_BASE = { pad: 0.62, keys: 0.56, beat: 0.52, air: 0.54 };
  const MUSIC_FOR = { maple: "blossom" };
  let musicSky = "";
  let musicEls = [];
  let windEl = null;
  const liveSfx = new Set();

  function layerLevel(layer) {
    let v = LAYER_BASE[layer];
    if (screen !== "play") v *= layer === "beat" ? 0.4 : 0.75;
    if (screen === "pause" || screen === "over" || screen === "breath" || screen === "settings") v *= 0.45;
    return Math.max(0, Math.min(1, v * (save.settings ? save.settings.music : 1)));
  }

  function tryPlay(el) {
    if (!el || !audioOn) return;
    const p = el.play();
    if (p && p.catch) p.catch(() => {});
  }

  function sfx(name) {
    if (!audioOn || !name) return;
    const vol = Math.max(0, Math.min(1, save.settings ? save.settings.sfx : 1));
    if (vol <= 0) return;
    const el = new Audio("assets/audio/sfx/" + name + ".ogg");
    el.preload = "auto";
    el.volume = vol;
    liveSfx.add(el);
    el.addEventListener("ended", () => liveSfx.delete(el));
    tryPlay(el);
  }

  function mixMusic() {
    musicEls.forEach((n) => { n.el.volume = layerLevel(n.layer); });
    if (windEl) windEl.volume = (screen === "play" ? 0.24 : 0.1) * (save.settings ? save.settings.amb : 1);
  }

  function playMusic(id) {
    const sky = MUSIC_FOR[id] || id || "sunset";
    if (musicSky === sky && musicEls.length) {
      mixMusic();
      musicEls.forEach((n) => tryPlay(n.el));
      return;
    }
    musicSky = sky;
    musicEls.forEach((n) => {
      n.el.pause();
      n.el.removeAttribute("src");
      n.el.load();
    });
    musicEls = MUSIC_LAYERS.map((layer) => {
      const el = new Audio("assets/audio/bgm/" + sky + "_" + layer + ".ogg");
      el.loop = true;
      el.preload = "auto";
      el.volume = layerLevel(layer);
      tryPlay(el);
      return { el: el, layer: layer };
    });
  }

  function startWind() {
    if (!windEl) {
      windEl = new Audio("assets/audio/sfx/amb_wind_loop.ogg");
      windEl.loop = true;
      windEl.preload = "auto";
    }
    windEl.volume = (screen === "play" ? 0.24 : 0.1) * (save.settings ? save.settings.amb : 1);
    tryPlay(windEl);
  }

  function armAudio(sky) {
    if (!audioOn) return;
    startWind();
    playMusic(sky || (screen === "play" && run ? worldAt(meters()).id : (save.startSky || "sunset")));
    mixMusic();
  }

  function hush() {
    musicEls.forEach((n) => n.el.pause());
    if (windEl) windEl.pause();
    liveSfx.forEach((el) => el.pause());
  }

  function warmAudio() {
    ["sunset_pad", "sunset_keys", "ui_tap", "rise", "pickup"].forEach((name) => {
      const el = new Audio("assets/audio/" + (name.indexOf("_") > 0 && name.indexOf("sunset") === 0 ? "bgm/" : "sfx/") + name + ".ogg");
      el.preload = "auto";
    });
  }

  function skyOpen(w) {
    if (AD_SKIES.indexOf(w.id) >= 0) return save.ownedSkies.indexOf(w.id) >= 0;
    return save.best >= w.unlock;
  }

  function route() {
    const open = WORLDS.filter((w) => skyOpen(w));
    const list = open.length ? open : [WORLDS[0]];
    let i = list.findIndex((w) => w.id === save.startSky);
    if (i < 0) i = 0;
    return list.slice(i).concat(list.slice(0, i));
  }

  function worldAt(m) {
    const r = route();
    return r[Math.floor(Math.max(0, m) / WORLD_LEN) % r.length];
  }

  function metersOf(x) { return x / 16; }

  function meters() { return run ? metersOf(run.x) : 0; }

  function partLabel(m) {
    const w = worldAt(m);
    const into = ((m % WORLD_LEN) + WORLD_LEN) % WORLD_LEN;
    const i = Math.min(4, Math.floor(into / (WORLD_LEN / 5)));
    return w.name + " · " + w.parts[i];
  }

  function show(name) {
    screen = name;
    document.querySelectorAll(".screen").forEach((el) => el.classList.toggle("show", el.id === name));
    $("hud").classList.toggle("show", name === "play");
    document.body.classList.toggle("playing", name === "play");
    canvas.style.pointerEvents = name === "play" ? "auto" : "none";
    mixMusic();
    if (name !== "play") hold = false;
    refreshChrome();
  }

  function refreshChrome() {
    $("c-coins").textContent = fmt(save.coins) + (save.coins === 1 ? " coin" : " coins");
    $("c-glow").textContent = fmt(save.glow) + " glow";
    $("c-crys").textContent = fmt(save.crystals) + " crystals";
    $("best").textContent = "Best " + fmt(save.best) + " m";
    $("menu-note").textContent = inPlayables()
      ? "Progress is kept on your YouTube account, on every device you play from."
      : "Progress is kept in this browser. On YouTube it is kept on your YouTube account.";
    if (run && screen === "play") {
      $("dist").textContent = fmt(meters()) + " m";
      $("worldname").textContent = partLabel(meters());
      $("lightfill").style.width = Math.round(run.light * 100) + "%";
      const hearts = $("hearts");
      hearts.classList.toggle("show", run.phase === "fight");
      hearts.innerHTML = "";
      if (run.phase === "fight") {
        for (let i = 0; i < 3; i++) {
          const dot = document.createElement("i");
          if (i < run.hearts) dot.className = "on";
          hearts.appendChild(dot);
        }
        $("fightbar").classList.add("show");
        $("ename").textContent = run.enemy ? run.enemy.name : "";
        $("ehpfill").style.width = run.enemy ? Math.max(0, run.enemy.hp / run.enemy.max) * 100 + "%" : "0%";
        const a = skillById(save.slots[0]);
        const b = skillById(save.slots[1]);
        $("btn-fire").textContent = a ? a.name : "Fire";
        $("btn-fire").disabled = !!(a && (run.cd[a.id] || 0) > 0);
        $("btn-skill").hidden = !b;
        if (b) {
          $("btn-skill").textContent = b.name;
          $("btn-skill").disabled = (run.cd[b.id] || 0) > 0;
        }
      } else {
        $("fightbar").classList.remove("show");
      }
      $("hint").textContent = run.age < 3.2 && run.phase === "fly" ? "Tap and hold to rise" : "";
    }
  }

  function skillById(id) { return SKILLS.find((s) => s.id === id) || null; }

  function fit() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = Math.max(1, window.innerWidth);
    H = Math.max(1, window.innerHeight);
    const pw = Math.round(W * dpr);
    const ph = Math.round(H * dpr);
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    worldW = WORLD_H * (W / H);
  }

  const MOVER = 0.5;
  const LANTERN = 1.8;
  const BLADE = 1.3;
  function sx(x, cam) { return (x - cam) * (H / WORLD_H); }
  function sy(y) { return y * (H / WORLD_H); }
  function playCam() { return run.x - worldW * 0.5; }

  function roundRect(x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function loadImg(key, src) {
    if (IMG[key]) return Promise.resolve(IMG[key]);
    if (PENDING[key]) return PENDING[key];
    PENDING[key] = new Promise((resolve) => {
      const im = new Image();
      im.onload = () => { IMG[key] = im; resolve(im); };
      im.onerror = () => resolve(null);
      im.src = src;
    });
    return PENDING[key];
  }

  function needWorld(id) {
    loadImg("plate_" + id, "assets/world/plate_" + id + ".webp");
    loadImg("near_" + id, "assets/world/" + id + "_near.webp");
  }

  function preloadArt() {
    WORLDS.forEach((w) => needWorld(w.id));
    ["classic", "peach", "lotus", "royal"].forEach((id) => loadImg("lantern_" + id, "assets/lantern/lantern_" + id + ".webp"));
    "abcdef".split("").forEach((letter) => {
      loadImg("island_" + letter, "assets/props/island_" + letter + ".webp");
      loadImg("cloud_" + letter, "assets/props/cloud_" + letter + ".webp");
    });
    "abcd".split("").forEach((letter) => loadImg("sky_" + letter, "assets/props/skylantern_" + letter + ".webp"));
    Object.keys(LOOK).forEach((id) => {
      loadImg(LOOK[id].pillar, "assets/obstacles/" + LOOK[id].pillar + ".webp");
      loadImg(LOOK[id].saw, "assets/obstacles/" + LOOK[id].saw + ".webp");
    });
    loadImg("firefly", "assets/obstacles/firefly_glow.webp");
    loadImg("spark", "assets/props/spark_star.webp");
    CREATURES.forEach((c) => loadImg(c.img, "assets/enemies/" + c.img + ".webp"));
    Object.keys(SHEETS).forEach((id) => loadImg(id, "assets/" + SHEETS[id].dir + "/" + id + "_anim.webp"));
  }

  const SHEETS = {
    bird_songbird: { dir: "critters", fw: 128, fh: 126, cols: 4, n: 12, fps: 16, r: [-0.0683, 0.0241, 0.7897, 0.7953] },
    bird_swallow: { dir: "critters", fw: 128, fh: 125, cols: 4, n: 10, fps: 16, r: [-0.1509, 0.0857, 0.9201, 0.8682] },
    bird_dove: { dir: "critters", fw: 117, fh: 128, cols: 4, n: 12, fps: 16, r: [-0.1204, 0.0018, 0.8980, 0.7843] },
    bird_finch: { dir: "critters", fw: 128, fh: 126, cols: 4, n: 12, fps: 16, r: [-0.1646, -0.0142, 0.9109, 0.9257] },
    butterfly_blue: { dir: "critters", fw: 71, fh: 75, cols: 4, n: 13, fps: 14, r: [-0.2865, -0.0099, 1.2597, 0.9963] },
    butterfly_peach: { dir: "critters", fw: 74, fh: 75, cols: 4, n: 14, fps: 14, r: [-0.2349, -0.0155, 1.2218, 1.0115] },
    butterfly_violet: { dir: "critters", fw: 74, fh: 71, cols: 4, n: 14, fps: 14, r: [-0.2033, 0.0134, 1.2105, 1.0028] },
    bee: { dir: "critters", fw: 70, fh: 75, cols: 4, n: 12, fps: 20, r: [-0.2862, 0.0108, 1.2858, 1.0138] },
    dragonfly: { dir: "critters", fw: 91, fh: 82, cols: 4, n: 16, fps: 20, r: [-0.2151, -0.0084, 1.1382, 1.0874] },
    realm_jelly_a: { dir: "realm", fw: 153, fh: 256, cols: 6, n: 20, fps: 12, r: [0.0037, 0.0355, 0.9994, 0.9782] },
    realm_jelly_b: { dir: "realm", fw: 151, fh: 256, cols: 6, n: 20, fps: 12, r: [0.0703, 0.0235, 0.8644, 0.9724] },
    animal_rabbit: { dir: "critters", fw: 95, fh: 112, cols: 4, n: 13, fps: 14, r: [-0.3505, 0.1762, 1.5774, 0.8396] },
    animal_fox: { dir: "critters", fw: 143, fh: 67, cols: 3, n: 10, fps: 12, r: [-0.0194, 0.0028, 1.0516, 1.0273] },
    animal_deer: { dir: "critters", fw: 133, fh: 138, cols: 4, n: 12, fps: 12, r: [-0.1164, -0.002, 1.1291, 1.004] }
  };
  const ENEMY_ANIM = {
    enemy_01_moth: { fw: 360, fh: 327, cols: 9, u: 0.37109, ox: 5.63, oy: 39.21, sh: 640, idle: [0, 26, 24, 1] },
    enemy_04_jelly: { fw: 420, fh: 295, cols: 9, u: 0.51431, ox: 9.92, oy: 1.9, sh: 460, idle: [0, 49, 24, 1] },
    enemy_08_hawk: { fw: 403, fh: 440, cols: 9, u: 0.44531, ox: -1.78, oy: 13.35, sh: 640, idle: [0, 21, 24, 0] },
    enemy_12_serpent: { fw: 416, fh: 266, cols: 9, u: 0.4111, ox: -8.59, oy: -11.93, sh: 591, idle: [0, 49, 24, 1] },
    enemy_17_owl: { fw: 502, fh: 399, cols: 8, u: 0.5148, ox: -28.08, oy: 2.1, sh: 640, idle: [0, 25, 24, 0] }
  };
  const BIRD_ART = ["bird_songbird", "bird_swallow", "bird_dove", "bird_finch"];
  const FLY_ART = ["butterfly_blue", "butterfly_peach", "butterfly_violet", "bee", "dragonfly"];
  const FLY_W = { butterfly_blue: 44, butterfly_peach: 44, butterfly_violet: 44, bee: 34, dragonfly: 58 };
  let life = [];
  let jellyShots = [];
  let nextGroup = 0.2;

  function drawSheet(id, x, y, w, h, t, flip) {
    const d = SHEETS[id];
    const img = IMG[id];
    if (!d || !img || !img.naturalWidth) return false;
    const n = d.n;
    let f = Math.floor(t * d.fps) % n;
    if (f < 0) f += n;
    const tk = img.naturalWidth / (d.fw * d.cols);
    const fw = d.fw * tk;
    const fh = d.fh * tk;
    const r = d.r;
    const cw = w / r[2];
    const ch = h / r[3];
    ctx.save();
    ctx.translate(x, y);
    if (flip) ctx.scale(-1, 1);
    ctx.drawImage(img, (f % d.cols) * fw, Math.floor(f / d.cols) * fh, fw, fh, -w / 2 - r[0] * cw, -h / 2 - r[1] * ch, cw, ch);
    ctx.restore();
    return true;
  }

  function drawEnemyAnim(id, x, y, screenH, t, flip) {
    const d = ENEMY_ANIM[id];
    const img = IMG[id + "_anim"];
    if (!d || !img || !img.naturalWidth) return false;
    const a = d.idle[0];
    const n = d.idle[1];
    const fps = d.idle[2] * 1.35;
    const ping = d.idle[3] === 1;
    let pos = a;
    if (n > 1) {
      const travelled = t * fps;
      if (ping) {
        const period = 2 * (n - 1);
        let m = travelled % period;
        if (m < 0) m += period;
        if (m > n - 1) m = period - m;
        pos = a + m;
      } else pos = a + (travelled % n);
    }
    const idx = a + ((Math.round(pos) - a) % n + n) % n;
    const tk = img.naturalWidth / (d.fw * d.cols);
    const fw = d.fw * tk;
    const fh = d.fh * tk;
    const k = screenH / (d.sh * d.u);
    ctx.save();
    if (flip) {
      ctx.translate(x, y);
      ctx.scale(-1, 1);
      ctx.translate(-x, -y);
    }
    ctx.drawImage(
      img,
      (idx % d.cols) * fw, Math.floor(idx / d.cols) * fh, fw, fh,
      x + d.ox * d.u * k - d.fw * k / 2, y + d.oy * d.u * k - d.fh * k / 2, d.fw * k, d.fh * k
    );
    ctx.restore();
    return true;
  }

  function spawnGroup(worldId, onScreen) {
    if (worldId === "space") return;
    const snow = worldId === "snow" || worldId === "aurora";
    const n = 4 + Math.floor(Math.random() * 3);
    for (let k = 0; k < n; k++) {
      const bird = snow || Math.random() < 0.42;
      const art = bird ? BIRD_ART[k % BIRD_ART.length] : FLY_ART[k % FLY_ART.length];
      const sp = bird ? 150 + Math.random() * 50 : 75 + Math.random() * 40;
      let x = onScreen ? W * (0.12 + Math.random() * 0.76) : -90 - k * 48;
      let y = H * (0.16 + Math.random() * 0.5);
      let vx = sp;
      let vy = (Math.random() - 0.5) * 24;
      if (!onScreen && Math.random() < 0.5) {
        x = W + 90 + k * 48;
        vx = -sp;
      }
      life.push({
        art: art, kind: bird ? "bird" : "fly", x: x, y: y, vx: vx, vy: vy,
        ph: Math.random() * 6.28, face: vx >= 0 ? 1 : -1,
        w: bird ? 30 + Math.random() * 8 : (FLY_W[art] || 44), life: 28, age: 0
      });
    }
    const jelly = Math.random() < 0.5 ? "realm_jelly_a" : "realm_jelly_b";
    const fromLeft = Math.random() < 0.5;
    life.push({
      art: jelly, kind: "jelly",
      x: onScreen ? W * (0.55 + Math.random() * 0.3) : (fromLeft ? -70 : W + 70),
      y: H * (0.18 + Math.random() * 0.38),
      vx: (fromLeft || onScreen ? 1 : -1) * (26 + Math.random() * 16),
      vy: (Math.random() - 0.5) * 10,
      ph: Math.random() * 6.28, face: 1, w: 112, life: 42, age: 0
    });
    const inFlight = screen === "play" && run && run.phase === "fly";
    if (inFlight && !life.some((c) => c.chase)) {
      const hunters = CREATURES.filter((c) => c.img !== "enemy_04_jelly");
      const pick = hunters[Math.floor(Math.random() * hunters.length)];
      const L = lanternScreen();
      life.push({
        art: pick.img, name: pick.name, kind: "hunter", chase: true,
        x: 8, y: L.y,
        vx: 0, vy: 0,
        ph: 0, face: 1, w: 150,
        chaseFor: 7 + Math.random() * 3, shot: 0.7, age: 0
      });
    }
  }

  function lanternScreen() {
    if (screen === "play" && run) return { x: sx(run.x, playCam()), y: sy(run.y) };
    return { x: W * 0.5, y: H * 0.46 };
  }

  function updateLife(dt) {
    const worldId = screen === "play" && run ? worldAt(meters()).id : "sunset";
    if (worldId === "space") {
      life = [];
      jellyShots = [];
      return;
    }
    nextGroup -= dt;
    if (nextGroup <= 0) {
      spawnGroup(worldId, life.length === 0);
      nextGroup = 14 + Math.random() * 10;
    }
    const flying = screen === "play" && run && run.phase === "fly";
    if (!flying) jellyShots = [];
    const scroll = flying ? 36 * 1.7 : 10;
    life = life.filter((c) => {
      c.age += dt;
      c.ph += dt;
      if (c.chase) {
        if (!flying) return false;
        const L = lanternScreen();
        if (c.age < c.chaseFor) {
          const tx = Math.max(28, W * 0.045);
          c.x += (tx - c.x) * Math.min(1, dt * 3);
          c.y += (L.y - c.y) * Math.min(1, dt * 1.8);
          c.face = 1;
          c.shot -= dt;
          if (c.shot <= 0) {
            c.shot = 1.25 + Math.random() * 0.45;
            const dx = L.x - c.x;
            const dy = L.y - c.y;
            const len = Math.hypot(dx, dy) || 1;
            const tint = enemyTint(c.art);
            jellyShots.push({ x: c.x + 70, y: c.y, vx: dx / len * 260, vy: dy / len * 260, hex: tint.hex, who: c.name });
            sfx("enemy_shoot");
            burst(run.x - 220, run.y, tint.hex, 8, 80, 0.3, 4);
          }
        } else {
          c.x -= 160 * dt;
        }
        return c.x > -240 && c.age < c.chaseFor + 2.5;
      }
      c.x += c.vx * dt;
      c.y += (c.vy + Math.sin(c.ph * (c.kind === "bird" ? 2 : 5)) * (c.kind === "jelly" ? 10 : c.kind === "bird" ? 22 : 48)) * dt;
      c.x -= scroll * dt;
      if (c.kind !== "jelly") c.face = c.vx - scroll >= 0 ? 1 : -1;
      const outside = c.x < -240 || c.x > W + 240 || c.y < -240 || c.y > H + 240;
      return c.age < c.life && !(outside && c.age > 1.4);
    });
    if (!flying || !run) return;
    const L = lanternScreen();
    jellyShots.forEach((s) => {
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      const dx = s.x - L.x;
      const dy = s.y - L.y;
      if (dx * dx + dy * dy < 40 * 40) {
        s.hit = true;
        hurt(false, (s.who || "A monster") + " struck the light");
      }
    });
    jellyShots = jellyShots.filter((s) => !s.hit && s.x > -80 && s.x < W + 80 && s.y > -80 && s.y < H + 80);
  }

  function drawLife() {
    life.forEach((c) => {
      if (c.chase) {
        const hw = c.w * MOVER;
        if (!drawEnemyAnim(c.art, c.x, c.y, hw, c.age, true) && IMG[c.art] && IMG[c.art].naturalWidth) {
          drawSprite(IMG[c.art], c.x, c.y, hw);
        }
        return;
      }
      const d = SHEETS[c.art];
      if (!d) return;
      const bob = Math.sin(c.ph * 3) * (c.kind === "jelly" ? 6 : 3);
      const w = c.w * MOVER;
      const h = w * d.fh / d.fw;
      drawSheet(c.art, c.x, c.y + bob, w, h, c.ph, c.face < 0);
    });
    jellyShots.forEach((s) => {
      ctx.fillStyle = s.hex || "#ff8a6a";
      ctx.beginPath();
      ctx.arc(s.x, s.y, 11, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function drawSprite(img, x, y, w) {
    if (!img) return;
    const h = w * img.naturalHeight / img.naturalWidth;
    ctx.drawImage(img, x - w / 2, y - h / 2, w, h);
  }

  function drawCover(img, shift) {
    const scale = Math.max(W / img.naturalWidth, H / img.naturalHeight);
    const dw = img.naturalWidth * scale;
    const dh = img.naturalHeight * scale;
    const travel = Math.max(0, dw - W);
    const x = (W - dw) / 2 - ((shift % (travel + 1)) / (travel + 1)) * travel * 0.35;
    ctx.drawImage(img, x, (H - dh) / 2, dw, dh);
  }

  function drawStrip(img, cam) {
    const dh = H * 0.34;
    const dw = dh * img.naturalWidth / img.naturalHeight;
    const y = H - dh * 0.92;
    const span = dw;
    let x = -((cam * 0.22) % span);
    if (x > 0) x -= span;
    for (; x < W + span; x += span) ctx.drawImage(img, x, y, dw, dh);
  }

  function rgba(hex, a) {
    const n = parseInt(String(hex).slice(1), 16);
    return "rgba(" + ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a + ")";
  }

  function drawLantern(px, py, scale, skin, tilt, squash, glowOn) {
    const id = LANTERNS[skin] ? skin : "classic";
    const L = LANTERNS[id];
    const img = IMG["lantern_" + (L.base || id)];
    const h = 148 * scale;
    const w = img ? h * img.naturalWidth / img.naturalHeight : 36 * scale;
    const lean = tilt || 0;
    const sq = squash || 1;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(lean);
    ctx.scale(1 / Math.sqrt(sq), sq);
    if (glowOn) {
      const glow = ctx.createRadialGradient(0, 4, h * 0.12, 0, 4, h * 0.95);
      glow.addColorStop(0, rgba(L.a, 0.55));
      glow.addColorStop(0.4, rgba(L.b, 0.16));
      glow.addColorStop(1, rgba(L.b, 0));
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 4, h * 0.95, 0, Math.PI * 2);
      ctx.fill();
    }
    if (img) {
      if (L.hue) ctx.filter = "hue-rotate(" + L.hue + "deg) saturate(1.4)";
      ctx.drawImage(img, -w / 2, -h / 2, w, h);
      ctx.filter = "none";
    }
    else {
      ctx.fillStyle = "#ffb45a";
      ctx.beginPath();
      ctx.ellipse(0, 0, 16 * scale, 22 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawWorld(cam, m) {
    const w = worldAt(m);
    const next = worldAt(m + WORLD_LEN);
    needWorld(w.id);
    needWorld(next.id);
    const plate = IMG["plate_" + w.id];
    if (plate) drawCover(plate, cam * 0.04);
    else {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, w.top);
      g.addColorStop(0.55, w.mid);
      g.addColorStop(1, w.bot);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }
    const look = LOOK[w.id] || LOOK.sunset;
    if (w.id !== "space") {
      "abcdef".split("").forEach((letter, i) => {
        const img = IMG["cloud_" + letter];
        if (!img) return;
        const span = W + 260;
        const px = ((i * 240 - cam * 0.06) % span + span) % span - 70;
        drawSprite(img, px, H * (0.1 + (i % 3) * 0.07), 150 + (i % 2) * 40);
      });
    }
    look.islands.forEach((letter, i) => {
      const img = IMG["island_" + letter];
      if (!img) return;
      const span = W + 320;
      const px = ((i * 380 + 120 - cam * 0.18) % span + span) % span - 80;
      drawSprite(img, px, H * (0.2 + (i % 3) * 0.13), 168);
    });
    "abcd".split("").forEach((letter, i) => {
      const img = IMG["sky_" + letter];
      if (!img) return;
      const span = W + 180;
      const px = ((i * 210 + 40 - cam * 0.1) % span + span) % span - 20;
      drawSprite(img, px, H * (0.55 + (i % 2) * 0.12), 42);
    });
    const near = IMG["near_" + w.id];
    if (near) drawStrip(near, cam);
    if (w.id !== "space" && !(screen === "play" && run && run.phase === "fight")) drawAnimals();
  }

  let animals = [];
  let animalsW = 0;
  let animalCam = 0;

  function updateAnimals(dt) {
    const worldId = screen === "play" && run ? worldAt(meters()).id : "sunset";
    if (worldId === "space") return;
    if (animals.length !== 6 || animalsW !== W) {
      const kinds = [
        ["animal_rabbit", 64, -1],
        ["animal_fox", 80, 1],
        ["animal_deer", 88, -1],
        ["animal_rabbit", 58, 1],
        ["animal_fox", 86, -1],
        ["animal_deer", 76, 1]
      ];
      animals = kinds.map((a, i) => ({
        art: a[0], w: a[1], dir: a[2],
        speed: 90 + (i % 3) * 40,
        x: ((i + 0.45) / kinds.length) * W,
        ph: i * 1.3
      }));
      animalsW = W;
    }
    const cam = screen === "play" && run ? playCam() : menuT * 80;
    let dcam = cam - animalCam;
    if (Math.abs(dcam) > 900) dcam = 0;
    animalCam = cam;
    animals.forEach((a) => {
      a.ph += dt;
      a.x += a.dir * a.speed * dt - dcam * 0.22;
      if (a.x < -140) a.x = W + 90;
      if (a.x > W + 140) a.x = -90;
    });
  }

  function drawAnimals() {
    animals.forEach((a) => {
      const d = SHEETS[a.art];
      if (!d || !IMG[a.art]) return;
      const aw = a.w * MOVER;
      const ah = aw * d.fh / d.fw;
      drawSheet(a.art, a.x, H * 0.9 - ah / 2, aw, ah, a.ph, a.dir < 0);
    });
  }

  function blitPillar(img, x, y, w, h, tipDown) {
    if (!img || h < 4) return;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    const dh = w * img.naturalHeight / img.naturalWidth;
    ctx.translate(x + w / 2, tipDown ? y + h : y);
    ctx.scale(1, tipDown ? 1 : -1);
    ctx.drawImage(img, -w / 2, -dh, w, dh);
    ctx.restore();
  }

  let motes = [];
  let waves = [];
  let flash = 0;
  let flashRgb = "255,214,140";

  function clearFx() {
    motes = [];
    waves = [];
    flash = 0;
  }

  function fxCount(n) {
    const s = save.settings || { quality: 2, motion: false };
    let k = s.quality === 0 ? 0.35 : s.quality === 1 ? 0.65 : 1;
    if (s.motion) k *= 0.3;
    return Math.max(0, Math.round(n * k));
  }

  function mote(x, y, vx, vy, life, color, size, grav) {
    const cap = !save.settings || save.settings.quality === 2 ? 280 : save.settings.quality === 1 ? 140 : 50;
    motes.push({ x: x, y: y, vx: vx, vy: vy, life: life, max: life, color: color, size: size, grav: grav || 0 });
    if (motes.length > cap) motes.splice(0, motes.length - cap);
  }

  function burst(x, y, color, n, speed, life, size) {
    n = fxCount(n);
    if (n <= 0) return;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = speed * (0.35 + Math.random() * 0.85);
      mote(x, y, Math.cos(a) * s, Math.sin(a) * s, life * (0.55 + Math.random() * 0.7), color, size * (0.55 + Math.random()), 30);
    }
  }

  function ring(x, y, color, n, speed, size) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      mote(x, y, Math.cos(a) * speed, Math.sin(a) * speed, 0.5, color, size || 6, 0);
    }
    if (!(save.settings && save.settings.motion)) waves.push({ x: x, y: y, r: 12, color: color, life: 0.42, max: 0.42 });
  }

  function updateFx(dt) {
    for (let i = motes.length - 1; i >= 0; i--) {
      const p = motes[i];
      p.life -= dt;
      p.vy += p.grav * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.life <= 0) motes.splice(i, 1);
    }
    for (let i = waves.length - 1; i >= 0; i--) {
      waves[i].life -= dt;
      waves[i].r += 420 * dt;
      if (waves[i].life <= 0) waves.splice(i, 1);
    }
    if (flash > 0) flash = Math.max(0, flash - dt * 1.6);
  }

  function glowDot(x, y, r, inner, outer) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, inner);
    g.addColorStop(1, outer);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawFx(cam) {
    const spark = IMG.spark;
    const animT = screen === "play" && run ? run.age : menuT;
    const stars = !save.settings || save.settings.quality === 2 ? 16 : save.settings.quality === 1 ? 8 : 0;
    if (spark && stars) {
      for (let i = 0; i < stars; i++) {
        const span = W + 80;
        const px = ((i * 170 - cam * 0.03) % span + span) % span - 20;
        const py = H * (0.05 + (i % 6) * 0.08);
        const tw = 0.35 + 0.65 * Math.abs(Math.sin(animT * 1.6 + i));
        const sz = 26 + (i % 4) * 10;
        ctx.globalAlpha = tw;
        glowDot(px, py, sz * 0.9, "rgba(255,244,200,0.85)", "rgba(255,220,120,0)");
        drawSprite(spark, px, py, sz);
      }
      ctx.globalAlpha = 1;
    }
    motes.forEach((p) => {
      const a = Math.max(0, p.life / p.max);
      const px = sx(p.x, cam);
      const py = sy(p.y);
      const rad = Math.max(2, p.size * (H / 900) * (0.5 + a));
      ctx.globalAlpha = a;
      glowDot(px, py, rad * 2.4, p.color, "rgba(255,255,255,0)");
      if (spark && p.size > 5) {
        ctx.globalAlpha = a;
        drawSprite(spark, px, py, rad * 2.2);
      }
    });
    waves.forEach((w) => {
      ctx.globalAlpha = Math.max(0, w.life / w.max) * 0.8;
      ctx.strokeStyle = w.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(sx(w.x, cam), sy(w.y), w.r * (H / WORLD_H), 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.globalAlpha = 1;
    if (flash > 0 && !(save.settings && save.settings.motion)) {
      ctx.fillStyle = "rgba(" + flashRgb + "," + (flash * 0.4).toFixed(3) + ")";
      ctx.fillRect(0, 0, W, H);
    }
  }

  const GATE_SKINS = ["classic", "peach", "lotus", "royal", "classic", "peach"];

  function gateSpot(i, t) {
    return {
      ox: Math.sin(i * 1.05 + t * 0.8) * 86,
      y: 200 + i * 96 + Math.sin(t * 1.3 + i) * 12,
      lean: Math.sin(t * 1.1 + i * 0.9) * 0.18
    };
  }

  function drawRun() {
    if (!run) return;
    const cam = playCam();
    const mNow = meters();
    drawWorld(cam, mNow);
    const sc = H / WORLD_H;
    const look = LOOK[worldAt(mNow).id] || LOOK.sunset;
    const pillar = IMG[look.pillar];
    const saw = IMG[look.saw];
    run.gates.forEach((gate) => {
      if (gate.used) return;
      const px = sx(gate.x, cam);
      if (px < -160 || px > W + 160) return;
      const spark = IMG.spark;
      GATE_SKINS.forEach((skin, i) => {
        const s = gateSpot(i, run.age);
        const lx = px + s.ox * sc;
        const ly = sy(s.y);
        glowDot(lx, ly, 28 * sc, "rgba(255,214,140,0.55)", "rgba(255,160,50,0)");
        if (spark) {
          const tw = 0.45 + 0.55 * Math.abs(Math.sin(run.age * 3.2 + i));
          ctx.globalAlpha = tw;
          drawSprite(spark, lx + Math.sin(run.age * 2.4 + i * 1.7) * 16, ly - 18, 11 + (i % 2) * 4);
          ctx.globalAlpha = 1;
        }
        drawLantern(lx, ly, 0.34 * MOVER * LANTERN, skin, s.lean, 1, true);
      });
    });
    run.obs.forEach((o) => {
      if (o.type === "pillar") {
        const top = o.gapY - o.gapH / 2;
        const bot = o.gapY + o.gapH / 2;
        const hit = o.w * sc;
        const pw = Math.max(72, hit * 1.55);
        const x = sx(o.x, cam) - (pw - hit) / 2;
        if (pillar) {
          blitPillar(pillar, x, 0, pw, sy(top), true);
          blitPillar(pillar, x, sy(bot), pw, H - sy(bot), false);
        } else {
          ctx.fillStyle = worldAt(mNow).rock;
          ctx.fillRect(x, 0, pw, sy(top));
          ctx.fillRect(x, sy(bot), pw, H - sy(bot));
        }
      } else {
        const y = o.y + Math.sin(run.age * 1.4 + o.ph) * 150;
        const size = o.r * 2.1 * sc * MOVER * BLADE;
        if (saw) {
          const sxw = sx(o.x, cam);
          const syw = sy(y);
          glowDot(sxw, syw, size * 0.7, "rgba(255,80,70,0.45)", "rgba(255,40,40,0)");
          ctx.save();
          ctx.translate(sxw, syw);
          ctx.rotate(run.age * 2.2);
          ctx.drawImage(saw, -size / 2, -size / 2, size, size);
          ctx.restore();
        } else {
          ctx.fillStyle = "#e23b4a";
          ctx.beginPath();
          ctx.arc(sx(o.x, cam), sy(y), o.r * sc * MOVER * BLADE, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    });
    run.flies.forEach((f) => {
      if (f.taken) return;
      const img = IMG.firefly;
      const fx = sx(f.x, cam);
      const fy = sy(f.y);
      const pulse = 0.65 + 0.35 * Math.sin(run.age * 7 + f.x);
      glowDot(fx, fy, 26 * sc * pulse, "rgba(255,236,150,0.95)", "rgba(255,190,40,0)");
      if (IMG.spark) {
        for (let k = 0; k < 3; k++) {
          const a = run.age * 2.4 + k * 2.1 + f.x;
          ctx.globalAlpha = 0.55 + 0.45 * Math.abs(Math.sin(a));
          drawSprite(IMG.spark, fx + Math.cos(a) * 14, fy + Math.sin(a * 1.4) * 12, 9);
        }
        ctx.globalAlpha = 1;
      }
      if (img) drawSprite(img, fx, fy, 34 * sc * MOVER);
      else {
        ctx.fillStyle = "#ffe56a";
        ctx.beginPath();
        ctx.arc(sx(f.x, cam), sy(f.y), 10 * sc, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    drawLantern(sx(run.x, cam), sy(run.y), Math.max(0.68, H / 980) * MOVER * LANTERN, save.lantern, run.tilt, run.squash, true);
    if (run.shade > cam - 100) {
      ctx.fillStyle = "#1a0c30";
      ctx.fillRect(0, 0, Math.max(0, sx(run.shade, cam)), H);
    }
    if (run.phase === "fight" && run.enemy) {
      const ex = sx(run.enemy.x, cam);
      const ey = sy(run.enemy.y);
      if (!drawEnemyAnim(run.enemy.img, ex, ey, 168 * MOVER, run.enemy.t)) {
      const face = IMG[run.enemy.img];
      if (face) drawSprite(face, ex, ey, 150 * MOVER);
      else {
        ctx.fillStyle = "#6a3ad4";
        ctx.beginPath();
        ctx.ellipse(ex, ey, 54, 40, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      }
      run.shots.forEach((s) => {
        const g = s.glow || "rgba(255,90,120,0.95)";
        glowDot(sx(s.x, cam), sy(s.y), 20, g, "rgba(255,255,255,0)");
        if (IMG.spark) drawSprite(IMG.spark, sx(s.x, cam), sy(s.y), 16);
      });
      run.bolts.forEach((b) => {
        const look = boltLook(b);
        glowDot(sx(b.x, cam), sy(b.y), look.r, look.core, "rgba(255,255,255,0)");
        if (IMG.spark) drawSprite(IMG.spark, sx(b.x, cam), sy(b.y), Math.max(12, look.r * 0.7));
      });
      drawEnemyHp(ex, ey);
      drawCasts(cam);
    }
  }

  function enemyTint(img) {
    return ({
      enemy_01_moth: { hex: "#d9a6ff", glow: "rgba(210,150,255,0.95)" },
      enemy_04_jelly: { hex: "#7ef0e0", glow: "rgba(126,240,224,0.95)" },
      enemy_12_serpent: { hex: "#ffd27a", glow: "rgba(255,210,122,0.95)" },
      enemy_08_hawk: { hex: "#ff8a6a", glow: "rgba(255,138,106,0.95)" },
      enemy_17_owl: { hex: "#b7c6ff", glow: "rgba(183,198,255,0.95)" }
    })[img] || { hex: "#ff8aa0", glow: "rgba(255,120,150,0.95)" };
  }

  function boltLook(b) {
    return { r: b.r || 16, core: b.color || "#ffb050" };
  }

  function drawEnemyHp(ex, ey) {
    const e = run.enemy;
    if (!e) return;
    const bw = 132;
    const bh = 12;
    const top = ey - 78;
    const x = ex - bw / 2;
    const frac = Math.max(0, Math.min(1, e.hp / e.max));
    ctx.save();
    ctx.textAlign = "center";
    ctx.font = "700 15px Nunito, sans-serif";
    ctx.fillStyle = "rgba(18, 8, 36, 0.82)";
    roundRect(x - 8, top - 22, bw + 16, 20, 8);
    ctx.fill();
    ctx.fillStyle = "#fff6e8";
    ctx.fillText(e.name, ex, top - 7);
    ctx.fillStyle = "#2a1848";
    roundRect(x, top, bw, bh, 6);
    ctx.fill();
    ctx.strokeStyle = "#ffd27a";
    ctx.lineWidth = 2;
    ctx.stroke();
    if (frac > 0) {
      ctx.fillStyle = frac > 0.34 ? "#ff4d6d" : "#ffb703";
      roundRect(x, top, Math.max(bh, bw * frac), bh, 6);
      ctx.fill();
    }
    ctx.fillStyle = "#fffaf2";
    ctx.font = "700 11px Nunito, sans-serif";
    ctx.fillText(Math.max(0, Math.ceil(e.hp)) + " / " + e.max, ex, top + bh + 14);
    ctx.restore();
  }

  function drawCasts(cam) {
    (run.casts || []).forEach((c) => {
      const a = Math.max(0, 1 - c.t / c.life);
      const px = sx(c.x, cam);
      const py = sy(c.y);
      ctx.save();
      ctx.globalAlpha = a;
      if (c.kind === "beam") {
        ctx.lineCap = "round";
        ctx.strokeStyle = "rgba(255, 214, 130, " + a + ")";
        ctx.lineWidth = 22;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(sx(c.x2, cam), sy(c.y2));
        ctx.stroke();
        ctx.strokeStyle = "rgba(255, 252, 230, " + a + ")";
        ctx.lineWidth = 7;
        ctx.stroke();
      } else if (c.kind === "heal") {
        glowDot(px, py - c.t * 50, 36 + c.t * 70, "rgba(190,255,214,0.9)", "rgba(120,255,180,0)");
      } else if (c.kind === "nova") {
        ctx.strokeStyle = c.color || "#ffe7a8";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(px, py, 18 + c.t * 220, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    });
  }

  function draw() {
    fit();
    if (screen === "play" && run) drawRun();
    else {
      menuT += 0.016;
      const x = menuT * 80;
      drawWorld(x, save.best);
      drawLantern(W * 0.5, H * 0.46 + Math.sin(menuT) * 16, Math.max(0.72, H / 880) * MOVER * LANTERN, save.lantern, Math.sin(menuT * 1.4) * 0.06, 1, true);
    }
    drawLife();
    const camNow = screen === "play" && run ? playCam() : menuT * 80;
    drawFx(camNow);
  }

  function magnetR() {
    return 56 + save.magnetLv * 22 + (run && run.magnetItem ? 50 : 0);
  }

  function spawnAhead() {
    const ahead = run.x + worldW + 180;
    while (run.nextX < ahead) {
      if (Math.random() < 0.72) {
        const gapH = Math.max(340, 560 - meters() * 0.03);
        const aim = run.y + (Math.random() * 2 - 1) * 90;
        const gapY = Math.max(gapH / 2 + 30, Math.min(WORLD_H - gapH / 2 - 30, aim));
        run.obs.push({ type: "pillar", x: run.nextX, gapY: gapY, gapH: gapH, w: 90 });
      } else {
        let y = 240 + Math.random() * (WORLD_H - 480);
        if (Math.abs(y - run.y) < 240) y = Math.min(WORLD_H - 160, run.y + 300);
        run.obs.push({ type: "saw", x: run.nextX, y: y, r: 44, ph: Math.random() * 6.28 });
      }
      run.nextX += 560 + Math.random() * 240;
    }
  }

  function safeY() {
    let y = WORLD_H * 0.5;
    let best = 1e9;
    run.obs.forEach((o) => {
      if (o.type !== "pillar") return;
      const d = o.x - run.x;
      if (d > 0 && d < best) { best = d; y = o.gapY; }
    });
    return y;
  }

  function hurt(fromFight, reason) {
    if (run.hurtT > 0) return;
    if (run.shield) {
      run.shield = false;
      run.hurtT = 0.45;
      sfx("shield_break");
      burst(run.x, run.y, "#b7f3ff", 16, 220, 0.45, 6);
      ring(run.x, run.y, "#d8fbff", 12, 160, 5);
      flashRgb = "180,240,255";
      flash = 0.35;
      toast("The bubble broke");
      return;
    }
    run.hurtT = 0.6;
    if (fromFight) {
      run.hearts -= 1;
      if (run.hearts <= 0) endRun("The lantern faded");
      else {
        sfx("player_hurt");
        burst(run.x, run.y, "#ff8aa0", 12, 180, 0.4, 5);
        flashRgb = "255,180,190";
        flash = 0.28;
      }
      return;
    }
    endRun(reason || "The lantern faded");
  }

  function chase(cur, target, rate, dt) {
    return cur + (target - cur) * (1 - Math.exp(-rate * dt));
  }

  function stepLantern(dt) {
    const pressed = !!hold;
    if (pressed && !run.wasHold) {
      run.vy -= 184;
      sfx("rise");
    }
    run.wasHold = pressed;
    run.thrust = chase(run.thrust || 0, pressed ? 1 : 0, 60, dt);
    run.floatT = (run.floatT || 0) + dt * (1 - run.thrust);
    const hung = Math.min(1, Math.max(0, (run.floatT - 0.08) / 0.35));
    const sway = Math.sin(run.floatT * 4.4) * 26 * hung * (1 - run.thrust);
    const target = 500 + (-448 - 500) * run.thrust + sway;
    if (run.thrust > 0.5) run.floatT = 0;
    run.vy = chase(run.vy, target, target > run.vy ? 9 : 32, dt);
    run.y += run.vy * dt;
    if (run.y < 64) {
      run.y = 64;
      run.vy = Math.max(run.vy, 0) * 0.15;
    } else if (run.y > WORLD_H - 64) {
      run.y = WORLD_H - 64;
      run.vy = Math.min(run.vy, 0) * 0.15;
    }
    run.tilt = chase(run.tilt || 0, Math.max(-0.3, Math.min(0.3, run.vy / 2100)), 18, dt);
    run.squash = chase(run.squash || 1, 1 + Math.max(-0.07, Math.min(0.12, -run.vy / 3000)), 24, dt);
  }

  function flightSpeed() {
    return 250 * (1.2 + 0.3 * (meters() / WORLD_LEN)) * 1.7;
  }

  function updateFly(dt) {
    const sp = flightSpeed();
    run.x += sp * dt;
    const skyNow = worldAt(meters()).id;
    if (skyNow !== run.musicSky) {
      run.musicSky = skyNow;
      playMusic(skyNow);
    }
    stepLantern(dt);
    run.light = Math.max(0, run.light - (0.02 - save.lightLv * 0.004) * dt);
    if (run.light < 0.18) run.shade += 110 * 1.7 * dt;
    else run.shade -= 70 * 1.7 * dt;
    if (run.x - run.shade < 80) endRun("The Shade caught the light");
    if (!run) return;
    const step = Math.floor(meters() / 25);
    if (step > run.coinStep) {
      const n = step - run.coinStep;
      run.coinStep = step;
      save.coins += n;
      burst(run.x, run.y - 20, "#ffe08a", 6, 90, 0.35, 4);
      run.gained.coins += n;
      mark();
    }
    run.flyWait -= dt;
    if (run.flyWait <= 0) {
      run.flyWait = 4 + Math.random() * 6;
      run.flies.push({ x: run.x + worldW * 0.95, y: safeY(), taken: false });
    }
    if (meters() >= run.nextGate) {
      run.gates.push({ x: run.x + worldW * 0.9, used: false });
      run.nextGate += 750;
    }
    spawnAhead();
    const R = 28;
    run.obs.forEach((o) => {
      if (o.type === "pillar") {
        if (run.x > o.x && run.x < o.x + o.w && (run.y < o.gapY - o.gapH / 2 || run.y > o.gapY + o.gapH / 2)) hurt(false);
      } else {
        const y = o.y + Math.sin(run.age * 1.4 + o.ph) * 150;
        const dx = run.x - o.x;
        const dy = run.y - y;
        if (dx * dx + dy * dy < (o.r * MOVER * BLADE + R - 10) * (o.r * MOVER * BLADE + R - 10)) hurt(false);
        else if (Math.random() < dt * 5) mote(o.x, y, (Math.random() - 0.5) * 50, (Math.random() - 0.5) * 50, 0.28, "#ff7a72", 3, 0);
      }
    });
    if (!run) return;
    const mr = magnetR();
    run.flies.forEach((f) => {
      if (f.taken) return;
      const dx = f.x - run.x;
      const dy = f.y - run.y;
      if (Math.abs(f.x - run.x) < worldW) {
        f.spark = (f.spark || 0) - dt;
        if (f.spark <= 0) {
          f.spark = 0.09;
          mote(f.x + (Math.random() - 0.5) * 16, f.y, (Math.random() - 0.5) * 20, -32 - Math.random() * 24, 0.6, "#fff4c4", 3.8, -20);
        }
      }
      if (dx * dx + dy * dy < mr * mr) {
        f.taken = true;
        save.glow += 5;
        save.coins += 1;
        run.gained.glow += 5;
        run.gained.coins += 1;
        run.light = Math.min(1, run.light + 0.28);
        mark();
        sfx("firefly_twinkle");
        burst(f.x, f.y, "#fff1a8", 12, 140, 0.45, 5);
      }
    });
    run.gates.forEach((gate) => {
      if (!gate.used && Math.abs(gate.x - run.x) < worldW * 1.2) {
        gate.spark = (gate.spark || 0) - dt;
        if (gate.spark <= 0) {
          gate.spark = 0.06;
          const i = Math.floor(Math.random() * GATE_SKINS.length);
          const s = gateSpot(i, run.age);
          mote(gate.x + s.ox, s.y, (Math.random() - 0.5) * 22, -30 - Math.random() * 26, 0.7, "#ffe6b0", 4.2, -16);
        }
      }
      if (gate.used || run.x < gate.x) return;
      gate.used = true;
      run.light = Math.min(1, run.light + 0.34);
      run.gateHits += 1;
      if (run.gateHits % 2 === 0) {
        save.crystals += 1;
        run.gained.crystals += 1;
        mark();
      }
      sfx("pickup");
      ring(gate.x, run.y, "#ffe7a8", 14, 130, 5);
    });
    run.obs = run.obs.filter((o) => o.x > run.x - 500);
    run.flies = run.flies.filter((f) => !f.taken && f.x > run.x - 400);
    run.gates = run.gates.filter((g) => !g.used || g.x > run.x - 200);
    run.flight += dt;
    if (run.flight >= run.nextFight) startFight();
  }

  function startFight() {
    if (!run || run.phase !== "fly") return;
    run.phase = "fight";
    const max = 6 + Math.floor(meters() / 900);
    const creature = CREATURES[Math.floor(meters() / 900) % CREATURES.length];
    loadImg(creature.img + "_anim", "assets/enemies/" + creature.img + "_anim.webp");
    run.enemy = {
      name: creature.name, img: creature.img,
      hp: max, max: max, y: WORLD_H * 0.48, t: 0, slow: 0, x: 0
    };
    run.shots = [];
    run.bolts = [];
    sfx("enemy_appear");
    ring(run.x + worldW * 0.28, WORLD_H * 0.48, "#d9b6ff", 16, 150, 6);
    flashRgb = "190,160,255";
    flash = 0.25;
  }

  function hitEnemy(dmg) {
    if (!run || !run.enemy) return;
    run.enemy.hp -= dmg;
    sfx(run.enemy.hp <= 0 ? "enemy_die" : "enemy_hit");
    burst(run.enemy.x, run.enemy.y, run.enemy.hp <= 0 ? "#ffe08a" : "#ffb0d0", run.enemy.hp <= 0 ? 24 : 8, run.enemy.hp <= 0 ? 260 : 140, 0.5, 6);
    if (run.enemy.hp <= 0) {
      save.coins += 15;
      save.crystals += 1;
      run.gained.coins += 15;
      run.gained.crystals += 1;
      run.light = Math.min(1, run.light + 0.4);
      run.flight = 0;
      run.nextFight = 48 + Math.random() * 12;
      run.phase = "fly";
      run.enemy = null;
      run.shots = [];
      run.bolts = [];
      mark();
      sfx("victory");
      toast("It drifts away");
    }
  }

  function launchBolt(sk, shot) {
    const y = run.y + (shot.dy || 0);
    run.bolts.push({
      x: run.x + 48,
      y: y,
      y0: y,
      dmg: sk.dmg || 1,
      speed: shot.speed || sk.speed || 640,
      amp: shot.amp != null ? shot.amp : (sk.amp || 0),
      freq: shot.freq || sk.freq || 0,
      phase: shot.phase || 0,
      age: 0,
      r: sk.r || 16,
      color: sk.color || "#ffb050"
    });
  }

  function useSkill(id) {
    if (!run || run.phase !== "fight" || !id) return;
    const sk = skillById(id);
    if (!sk || (run.cd[id] || 0) > 0) return;
    if (sk.heal && run.hearts >= 3) return;
    run.cd[id] = sk.cd;
    if (sk.heal) {
      run.hearts = Math.min(3, run.hearts + 1);
      sfx("reward");
      burst(run.x, run.y, "#b8ffd0", 18, 150, 0.6, 6);
      ring(run.x, run.y, "#d8ffe8", 14, 120, 5);
      addCast("heal", run.x, run.y, { life: 0.7 });
      flashRgb = "190,255,210";
      flash = 0.4;
      return;
    }
    sfx("fire_shoot");
    if (sk.slow && run.enemy) run.enemy.slow = sk.slow;
    (sk.shots || [{ dy: 0 }]).forEach((shot) => launchBolt(sk, shot));
    const tint = sk.color || "#ffb15a";
    burst(run.x + 28, run.y, tint, sk.r > 24 ? 18 : 12, sk.speed < 400 ? 90 : 170, 0.4, 5);
    if (sk.amp) ring(run.x, run.y, tint, 10, 100, 4);
    if (sk.slow) addCast("nova", run.x, run.y, { life: 0.5, color: tint });
    if (sk.beam) {
      addCast("beam", run.x, run.y, {
        life: 0.28,
        x2: run.enemy ? run.enemy.x : run.x + 520,
        y2: run.enemy ? run.enemy.y : run.y
      });
      flashRgb = "255,230,170";
      flash = 0.28;
    }
  }

  function addCast(kind, x, y, extra) {
    if (!run) return;
    run.casts = run.casts || [];
    run.casts.push(Object.assign({ kind: kind, x: x, y: y, t: 0, life: 0.45 }, extra || {}));
  }

  function updateCasts(dt) {
    if (!run || !run.casts) return;
    run.casts.forEach((c) => { c.t += dt; });
    run.casts = run.casts.filter((c) => c.t < c.life);
  }

  function updateFight(dt) {
    const e = run.enemy;
    if (!e) return;
    e.x = run.x + worldW * 0.28;
    e.t += dt;
    e.y = WORLD_H * 0.48 + Math.sin(e.t * 0.8) * 180;
    e.slow = Math.max(0, e.slow - dt);
    if (save.settings && save.settings.autofire) save.slots.forEach((id) => { if (id) useSkill(id); });
    const rate = (e.slow > 0 ? 2.3 : 1.25);
    if (e.t % rate < dt) {
      const tint = enemyTint(e.img);
      run.shots.push({ x: e.x - 20, y: e.y, vx: -320, glow: tint.glow, hex: tint.hex });
      sfx("enemy_shoot");
      burst(e.x, e.y, tint.hex, 12, 140, 0.4, 5);
      addCast("nova", e.x, e.y, { life: 0.42, color: tint.hex });
    }
    stepLantern(dt);
    run.shots.forEach((s) => {
      s.x += s.vx * dt;
      mote(s.x, s.y, 30, (Math.random() - 0.5) * 24, 0.22, s.hex || "#ffb0c4", 3, 0);
    });
    run.bolts.forEach((b) => {
      b.age = (b.age || 0) + dt;
      b.x += (b.speed || 640) * dt;
      if (b.amp && e) b.y0 += (e.y - b.y0) * Math.min(1, dt * 1.6);
      if (b.amp) b.y = b.y0 + Math.sin(b.age * (b.freq || 6) + (b.phase || 0)) * b.amp;
      mote(b.x, b.y, -20, (Math.random() - 0.5) * (b.amp ? 36 : 16), 0.22, b.color || "#ffb15a", (b.r || 16) > 24 ? 6 : 3, 0);
    });
    run.shots.forEach((s) => {
      const dx = s.x - run.x;
      const dy = s.y - run.y;
      if (dx * dx + dy * dy < 46 * 46) hurt(true);
    });
    if (!run || run.phase !== "fight") return;
    run.bolts.forEach((b) => {
      if (!b.hit && Math.abs(b.x - e.x) < 50 && Math.abs(b.y - e.y) < 70) {
        b.hit = true;
        hitEnemy(b.dmg);
      }
    });
    if (!run || run.phase !== "fight") return;
    run.shots = run.shots.filter((s) => s.x > run.x - 200);
    run.bolts = run.bolts.filter((b) => !b.hit && b.x < e.x + 80);
  }

  function startRun() {
    rollDay();
    run = {
      x: 0, y: WORLD_H * 0.5, vy: 0, thrust: 0, floatT: 0, tilt: 0, squash: 1, wasHold: false, age: 0,
      light: Math.min(1, 0.62 + save.lightLv * 0.1),
      shade: -2200, flight: 0, nextFight: 48 + Math.random() * 12,
      flyWait: 3, nextGate: 750, gateHits: 0, nextX: 780,
      coinStep: 0, revives: 0, adRevive: false, hearts: 3,
      shield: save.items.shield > 0, magnetItem: save.items.magnet > 0,
      gained: { coins: 0, glow: 0, crystals: 0 },
      phase: "fly", obs: [], flies: [], gates: [], shots: [], bolts: [], casts: [],
      cd: {}, hurtT: 0, enemy: null
    };
    if (run.shield) save.items.shield -= 1;
    if (run.magnetItem) save.items.magnet -= 1;
    save.runs += 1;
    mark();
    persist();
    show("play");
    clearFx();
    run.musicSky = worldAt(0).id;
    armAudio(run.musicSky);
  }

  function crystalCost() { return [2, 4, 8][Math.min(2, run ? run.revives : 0)]; }

  function endRun(reason) {
    if (!run || run.phase === "over") return;
    run.phase = "over";
    run.reason = reason;
    noteBest(meters());
    persist();
    sfx(reason.indexOf("Shade") >= 0 ? "fade" : "hazard_touch");
    burst(run.x, run.y, "#ffe1a8", 32, 320, 0.8, 8);
    ring(run.x, run.y, "#fff4d2", 16, 220, 6);
    flashRgb = "255,220,170";
    flash = 0.7;
    $("over-title").textContent = "The light rests";
    $("over-reason").textContent = reason;
    $("over-score").textContent = fmt(meters()) + " m   +" + run.gained.coins + " coins   +" + run.gained.glow + " glow   +" + run.gained.crystals + " crystals";
    const box = $("over-actions");
    box.innerHTML = "";
    const add = (label, act, primary) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = label;
      b.dataset.act = act;
      if (primary) b.className = "primary";
      box.appendChild(b);
    };
    if (save.items.revive > 0) add("Second Wind", "revive-item", true);
    else if (save.crystals >= crystalCost()) add("Use " + crystalCost() + " crystals", "revive-crys", true);
    if (!run.adRevive) add(rewardLabel(), "revive-ad");
    add("Home", "home");
    show("over");
    maybeInterstitial();
  }

  async function maybeInterstitial() {
    if (save.pass || rewardLock) return;
    if (!inPlayables() || !ytgame.ads || !ytgame.ads.requestInterstitialAd) return;
    rewardLock = true;
    let timer = 0;
    try {
      await Promise.race([
        ytgame.ads.requestInterstitialAd(),
        new Promise((resolve) => { timer = setTimeout(resolve, 45000); })
      ]);
    } catch (e) { /* the rest screen is already up */ }
    clearTimeout(timer);
    rewardLock = false;
  }

  function rewardLabel() {
    if (save.pass) return "Get";
    return inPlayables() ? "Watch" : "Breathe";
  }

  function revive() {
    if (!run) return;
    run.phase = "fly";
    run.hearts = 3;
    run.light = Math.max(run.light, 0.75);
    run.shade = run.x - 1600;
    run.hurtT = 1;
    run.enemy = null;
    run.shots = [];
    run.bolts = [];
    sfx("revive");
    burst(run.x, run.y, "#fff6d0", 20, 200, 0.55, 6);
    flashRgb = "255,236,190";
    flash = 0.55;
    show("play");
  }

  function goHome() {
    run = null;
    hold = false;
    persist();
    show("menu");
    armAudio(save.startSky || "sunset");
  }

  async function claimReward(id, grant) {
    if (rewardLock) return;
    rewardLock = true;
    const finish = () => { rewardLock = false; refreshChrome(); };
    if (save.pass) { sfx("reward"); grant(); finish(); return; }
    if (inPlayables() && ytgame.ads && ytgame.ads.requestRewardedAd) {
      try {
        const ok = await ytgame.ads.requestRewardedAd(id);
        if (ok) { sfx("reward"); grant(); }
        else toast("No reward this time");
        finish();
        return;
      } catch (e) { /* ad unavailable: the same quiet gift */ }
    }
    breathT = 0;
    breathCb = () => { grant(); finish(); };
    show("breath");
  }

  function openShop() {
    rollDay();
    const list = $("shop-list");
    list.innerHTML = "";
    const card = (title, desc, label, act, id, disabled) => {
      const el = document.createElement("div");
      el.className = "card";
      const b = document.createElement("b");
      b.textContent = title;
      const p = document.createElement("span");
      p.className = "fine";
      p.textContent = desc;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = label;
      btn.dataset.act = act;
      if (id) btn.dataset.id = id;
      btn.disabled = !!disabled;
      if (!disabled && (act === "buy-pass" || act === "buy-item" || act === "buy-up" || act === "buy-glow")) btn.className = "primary";
      el.append(b, p, btn);
      list.appendChild(el);
    };
    const head = (text) => {
      const h = document.createElement("p");
      h.className = "set-head";
      h.textContent = text;
      list.appendChild(h);
    };
    head("Glow");
    card("Watch an ad", "One ad adds " + AD_GLOW + " Glow. Spend it on the last 4 lanterns and the last 4 skies.", rewardLabel(), "daily", "glow", false);
    card("+3 Crystals", "Optional, up to 3 a day. " + save.adCrys + " of 3 used.", save.adCrys >= 3 ? "Done" : rewardLabel(), "daily", "crystals", save.adCrys >= 3);
    head("Lantern skins");
    Object.keys(LANTERNS).forEach((id) => {
      const L = LANTERNS[id];
      const owned = save.owned.includes(id);
      const el = document.createElement("div");
      el.className = "card skin-card";
      const row = document.createElement("div");
      row.className = "skin-row";
      const img = document.createElement("img");
      img.src = "assets/lantern/lantern_" + L.base + ".webp";
      img.alt = "";
      if (L.hue) img.style.filter = "hue-rotate(" + L.hue + "deg) saturate(1.4)";
      const copy = document.createElement("div");
      const b = document.createElement("b");
      b.textContent = L.name;
      const p = document.createElement("span");
      p.className = "fine";
      p.textContent = owned ? "Tap Use to fly with it." : (L.ad ? "Bought with Glow. One ad adds " + AD_GLOW + "." : "Spend Glow you earn while flying.");
      copy.append(b, p);
      row.append(img, copy);
      const actions = document.createElement("div");
      actions.className = "actions";
      const addBtn = (label, act, disabled, primary) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.textContent = label;
        btn.dataset.act = act;
        btn.dataset.id = id;
        btn.disabled = !!disabled;
        if (primary && !disabled) btn.className = "primary";
        actions.appendChild(btn);
      };
      if (owned) addBtn(save.lantern === id ? "In use" : "Use", "equip-skin", save.lantern === id, save.lantern !== id);
      else {
        if (L.glow > 0) addBtn(L.glow + " glow", "buy-glow", save.glow < L.glow, save.glow >= L.glow);
      }
      el.append(row, actions);
      list.appendChild(el);
    });
    card("Second Wind", "A free revive, used before crystals. You have " + save.items.revive + ".", "40 coins", "buy-item", "revive", save.coins < 40);
    card("Guardian Bubble", "Stops the next hit. You have " + save.items.shield + ".", "50 coins", "buy-item", "shield", save.coins < 50);
    card("Firefly Magnet", "Pulls the next run's fireflies in. You have " + save.items.magnet + ".", "60 coins", "buy-item", "magnet", save.coins < 60);
    const lightCost = [80, 200, 400][save.lightLv] || 0;
    card("Brighter wick", "Light fades slower. Level " + save.lightLv + " of 3.", save.lightLv >= 3 ? "Max" : lightCost + " glow", "buy-up", "light", save.lightLv >= 3 || save.glow < lightCost);
    const magCost = [100, 250, 500][save.magnetLv] || 0;
    card("Longer reach", "Collect fireflies from farther away. Level " + save.magnetLv + " of 3.", save.magnetLv >= 3 ? "Max" : magCost + " glow", "buy-up", "magnet", save.magnetLv >= 3 || save.glow < magCost);
    show("shop");
  }

  function openSkies() {
    const list = $("sky-list");
    list.innerHTML = "";
    WORLDS.forEach((w) => {
      const open = skyOpen(w);
      const ad = AD_SKIES.indexOf(w.id) >= 0;
      const el = document.createElement("div");
      el.className = "card";
      const top = document.createElement("div");
      top.className = "sky-top";
      const chip = document.createElement("i");
      chip.className = "sky-chip";
      chip.style.background = "linear-gradient(180deg," + w.top + "," + w.mid + " 55%," + w.bot + ")";
      const b = document.createElement("b");
      b.textContent = w.name;
      top.append(chip, b);
      const p = document.createElement("span");
      p.className = "fine";
      p.textContent = open ? (save.startSky === w.id ? "You start here." : "Tap to start here.") : (ad ? SKY_COST[w.id] + " Glow. One ad adds " + AD_GLOW + "." : "Reach " + fmt(w.unlock) + " m to open.");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.dataset.id = w.id;
      if (open) {
        btn.textContent = save.startSky === w.id ? "Selected" : "Start here";
        btn.disabled = save.startSky === w.id;
        btn.dataset.act = "sky";
        if (save.startSky !== w.id) btn.className = "primary";
      } else if (ad) {
        btn.textContent = SKY_COST[w.id] + " glow";
        btn.dataset.act = "buy-sky";
        btn.disabled = save.glow < SKY_COST[w.id];
        if (save.glow >= SKY_COST[w.id]) btn.className = "primary";
      } else {
        btn.textContent = "Locked";
        btn.disabled = true;
        btn.dataset.act = "sky";
      }
      el.append(top, p, btn);
      list.appendChild(el);
    });
    show("skies");
  }

  function openSkills() {
    const slots = $("skill-slots");
    slots.innerHTML = "";
    ["Fire button", "Skill 2"].forEach((label, i) => {
      const b = document.createElement("button");
      b.type = "button";
      const id = save.slots[i];
      const sk = skillById(id);
      b.textContent = label + ": " + (sk ? sk.name : "Empty");
      b.dataset.act = "slot";
      b.dataset.id = String(i);
      if (selectedSlot === i) b.className = "primary";
      slots.appendChild(b);
    });
    const list = $("skill-list");
    list.innerHTML = "";
    SKILLS.forEach((sk) => {
      const owned = save.ownedSkills.includes(sk.id);
      const el = document.createElement("div");
      el.className = "card";
      const b = document.createElement("b");
      b.textContent = sk.name;
      const p = document.createElement("span");
      p.className = "fine";
      p.textContent = sk.desc;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.dataset.act = "pick-skill";
      btn.dataset.id = sk.id;
      if (!owned) {
        btn.textContent = sk.cost + " glow";
        btn.disabled = save.glow < sk.cost;
      } else if (save.slots[selectedSlot] === sk.id) {
        btn.textContent = "In this slot";
        btn.disabled = true;
      } else {
        btn.textContent = "Use here";
        btn.className = "primary";
      }
      el.append(b, p, btn);
      list.appendChild(el);
    });
    show("skills");
  }

  function openSettings() {
    const box = $("settings-list");
    box.innerHTML = "";
    const head = (text) => {
      const p = document.createElement("p");
      p.className = "set-head";
      p.textContent = text;
      box.appendChild(p);
    };
    const slider = (label, key) => {
      const card = document.createElement("div");
      card.className = "card";
      const top = document.createElement("div");
      top.className = "set-top";
      const b = document.createElement("b");
      b.textContent = label;
      const val = document.createElement("span");
      const pct = Math.round((save.settings[key] || 0) * 100);
      val.textContent = pct + "%";
      top.append(b, val);
      const input = document.createElement("input");
      input.type = "range";
      input.min = "0";
      input.max = "100";
      input.value = String(pct);
      input.setAttribute("aria-label", label);
      input.addEventListener("input", () => {
        save.settings[key] = Number(input.value) / 100;
        val.textContent = input.value + "%";
        mark();
        persist();
        mixMusic();
      });
      card.append(top, input);
      box.appendChild(card);
    };
    const toggle = (label, key, desc) => {
      const card = document.createElement("div");
      card.className = "card";
      const top = document.createElement("div");
      top.className = "set-top";
      const b = document.createElement("b");
      b.textContent = label;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = save.settings[key] ? "On" : "Off";
      btn.dataset.act = "set-toggle";
      btn.dataset.id = key;
      if (save.settings[key]) btn.className = "on";
      top.append(b, btn);
      card.appendChild(top);
      if (desc) {
        const p = document.createElement("p");
        p.className = "set-note";
        p.textContent = desc;
        card.appendChild(p);
      }
      box.appendChild(card);
    };
    head("Sound");
    slider("Music", "music");
    slider("Effects", "sfx");
    slider("Wind", "amb");
    head("Graphics");
    const qual = document.createElement("div");
    qual.className = "card";
    const qt = document.createElement("div");
    qt.className = "set-top";
    const qb = document.createElement("b");
    qb.textContent = "Quality";
    qt.appendChild(qb);
    const seg = document.createElement("div");
    seg.className = "seg";
    ["Low", "Mid", "High"].forEach((label, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = label;
      btn.dataset.act = "set-quality";
      btn.dataset.id = String(i);
      if (save.settings.quality === i) btn.className = "on";
      seg.appendChild(btn);
    });
    const qn = document.createElement("p");
    qn.className = "set-note";
    qn.textContent = "Low hides sky sparkles and uses fewer effects. High keeps the full glow.";
    qual.append(qt, seg, qn);
    box.appendChild(qual);
    toggle("Calmer flashes", "motion", "Softens big flashes and bursts.");
    head("Play");
    toggle("Auto-fire", "autofire", "In a fight, your skills fire themselves when they are ready.");
    show("settings");
  }

  function act(name, id) {
    if (name === "drift") startRun();
    else if (name === "shop") openShop();
    else if (name === "skies") openSkies();
    else if (name === "skills") openSkills();
    else if (name === "settings") { settingsFrom = screen === "pause" ? "pause" : "menu"; openSettings(); }
    else if (name === "set-quality") { save.settings.quality = Math.max(0, Math.min(2, Number(id) || 0)); mark(); persist(); openSettings(); }
    else if (name === "set-toggle") { save.settings[id] = !save.settings[id]; mark(); persist(); openSettings(); }
    else if (name === "back") show(screen === "settings" ? settingsFrom : "menu");
    else if (name === "pause") show("pause");
    else if (name === "resume") show("play");
    else if (name === "home") goHome();
    else if (name === "fire") useSkill(save.slots[0]);
    else if (name === "skill") useSkill(save.slots[1]);
    else if (name === "revive-item" && run && save.items.revive > 0) {
      save.items.revive -= 1;
      run.revives += 1;
      mark();
      persist();
      revive();
    } else if (name === "revive-crys" && run && save.crystals >= crystalCost()) {
      save.crystals -= crystalCost();
      run.revives += 1;
      mark();
      persist();
      revive();
    } else if (name === "revive-ad" && run && !run.adRevive) {
      claimReward("revive-second-wind", () => {
        if (!run) return;
        run.adRevive = true;
        revive();
      });
    } else if (name === "buy-glow" && LANTERNS[id] && !save.owned.includes(id) && save.glow >= LANTERNS[id].glow && LANTERNS[id].glow > 0) {
      save.glow -= LANTERNS[id].glow;
      save.owned.push(id);
      save.lantern = id;
      mark();
      persist();
      sfx("unlock");
      toast(LANTERNS[id].name + " is yours");
      openShop();
    } else if (name === "equip-skin" && LANTERNS[id] && save.owned.includes(id)) {
      save.lantern = id;
      mark();
      persist();
      openShop();
    } else if (name === "buy-sky" && SKY_COST[id] && save.ownedSkies.indexOf(id) < 0 && save.glow >= SKY_COST[id]) {
      save.glow -= SKY_COST[id];
      save.ownedSkies.push(id);
      save.startSky = id;
      mark();
      persist();
      sfx("unlock");
      toast(WORLDS.filter((w) => w.id === id)[0].name + " is open");
      openSkies();
    } else if (name === "buy-item") {
      const cost = { revive: 40, shield: 50, magnet: 60 }[id];
      if (cost && save.coins >= cost) {
        save.coins -= cost;
        save.items[id] += 1;
        mark();
        persist();
        sfx("unlock");
        openShop();
      }
    } else if (name === "buy-up") {
      if (id === "light" && save.lightLv < 3) {
        const c = [80, 200, 400][save.lightLv];
        if (save.glow >= c) { save.glow -= c; save.lightLv += 1; mark(); persist(); openShop(); }
      }
      if (id === "magnet" && save.magnetLv < 3) {
        const c = [100, 250, 500][save.magnetLv];
        if (save.glow >= c) { save.glow -= c; save.magnetLv += 1; mark(); persist(); openShop(); }
      }
    } else if (name === "sky" && WORLDS.some((w) => w.id === id && skyOpen(w))) {
      save.startSky = id;
      mark();
      persist();
      openSkies();
    } else if (name === "slot") {
      selectedSlot = Number(id) === 1 ? 1 : 0;
      openSkills();
    } else if (name === "pick-skill") {
      const sk = skillById(id);
      if (!sk) return;
      if (!save.ownedSkills.includes(id)) {
        if (save.glow >= sk.cost) {
          save.glow -= sk.cost;
          save.ownedSkills.push(id);
          mark();
          persist();
        }
      } else {
        save.slots[selectedSlot] = id;
        if (save.slots[0] === save.slots[1]) save.slots[selectedSlot === 0 ? 1 : 0] = "";
        mark();
        persist();
      }
      openSkills();
    } else if (name === "daily" && id === "glow") {
      claimReward("glow-50", () => {
        save.glow += AD_GLOW;
        mark();
        persist();
        toast("+" + AD_GLOW + " Glow");
        if (screen === "shop" || screen === "breath") openShop();
      });
    } else if (name === "daily" && id === "crystals") {
      if (save.adCrys >= 3) return;
      claimReward("daily-crystals", () => {
        save.adCrys += 1;
        save.crystals += 3;
        mark();
        persist();
        toast("+3 Crystals");
        if (screen === "shop" || screen === "breath") openShop();
      });
    }
  }

  function loop(t) {
    rafId = requestAnimationFrame(loop);
    if (ytPaused) return;
    const dt = Math.min(0.033, Math.max(0, (t - last) / 1000) || 0.016);
    last = t;
    if (run) {
      run.age += dt;
      run.hurtT = Math.max(0, run.hurtT - dt);
      Object.keys(run.cd).forEach((k) => { run.cd[k] = Math.max(0, run.cd[k] - dt); });
      if (screen === "play" && run.phase === "fly") updateFly(dt);
      else if (screen === "play" && run.phase === "fight") updateFight(dt);
    }
    if (screen === "breath") {
      breathT += dt;
      const orb = $("orb");
      const k = 0.85 + 0.2 * Math.sin(breathT * 1.6);
      orb.style.transform = "scale(" + k.toFixed(3) + ")";
      if (breathT >= 3.1 && breathCb) {
        sfx("reward");
        const cb = breathCb;
        breathCb = null;
        cb();
      }
    }
    if (toastT > 0) {
      toastT -= dt;
      if (toastT <= 0) $("toast").classList.remove("show");
    }
    updateLife(dt);
    updateAnimals(dt);
    updateFx(dt);
    updateCasts(dt);
    if (screen === "play") refreshChrome();
    draw();
    if (dirty && run && Math.floor(run.age) % 8 === 0 && Math.floor((run.age - dt)) % 8 !== 0) persist();
  }

  document.body.addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]");
    if (!b || !interact || ytPaused || b.disabled) return;
    armAudio();
    sfx(b.dataset.act === "back" || b.dataset.act === "home" ? "ui_back" : "ui_tap");
    act(b.dataset.act, b.dataset.id || "");
  });

  canvas.addEventListener("pointerdown", (e) => {
    if (!interact || ytPaused || screen !== "play") return;
    armAudio(worldAt(meters()).id);
    hold = true;
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
  });
  canvas.addEventListener("pointerup", () => { hold = false; });
  canvas.addEventListener("pointercancel", () => { hold = false; });
  window.addEventListener("keydown", (e) => {
    if (e.code === "Space") { e.preventDefault(); if (interact && !ytPaused && screen === "play") hold = true; }
  });
  window.addEventListener("keyup", (e) => { if (e.code === "Space") hold = false; });
  window.addEventListener("resize", () => { fit(); draw(); });

  function bindYT() {
    if (!inPlayables() || !ytgame.system) return;
    try {
      audioOn = !!ytgame.system.isAudioEnabled();
      ytgame.system.onAudioEnabledChange((on) => {
        audioOn = !!on;
        if (!audioOn) hush();
        else armAudio();
      });
      ytgame.system.onPause(() => {
        ytPaused = true;
        hold = false;
        cancelAnimationFrame(rafId);
        hush();
        persist();
      });
      ytgame.system.onResume(() => {
        ytPaused = false;
        last = performance.now();
        if (audioOn) armAudio();
        if (booted) {
          cancelAnimationFrame(rafId);
          rafId = requestAnimationFrame(loop);
        }
      });
    } catch (e) { /* SDK is a no-op outside YouTube */ }
  }

  function ytCall(name) {
    try {
      if (typeof ytgame !== "undefined" && ytgame.game && typeof ytgame.game[name] === "function") ytgame.game[name]();
    } catch (e) { /* ignore */ }
  }

  bindYT();
  fit();
  show("menu");
  draw();
  ytCall("firstFrameReady");
  preloadArt();
  const readyArt = Promise.all([
    loadImg("plate_sunset", "assets/world/plate_sunset.webp"),
    loadImg("near_sunset", "assets/world/sunset_near.webp"),
    loadImg("lantern_classic", "assets/lantern/lantern_classic.webp"),
    loadImg("island_a", "assets/props/island_a.webp"),
    loadImg("cloud_a", "assets/props/cloud_a.webp"),
    loadImg("pillar_crystal", "assets/obstacles/pillar_crystal.webp"),
    loadImg("saw_ember", "assets/obstacles/saw_ember.webp"),
    loadImg("firefly", "assets/obstacles/firefly_glow.webp"),
    loadImg("butterfly_blue", "assets/critters/butterfly_blue_anim.webp"),
    loadImg("bird_songbird", "assets/critters/bird_songbird_anim.webp"),
    loadImg("realm_jelly_a", "assets/realm/realm_jelly_a_anim.webp")
  ]);
  Promise.all([loadSave(), readyArt]).then(() => {
    refreshChrome();
    draw();
    interact = true;
    booted = true;
    ytCall("gameReady");
    warmAudio();
    CREATURES.forEach((c) => loadImg(c.img + "_anim", "assets/enemies/" + c.img + "_anim.webp"));
    if (!ytPaused) {
      last = performance.now();
      rafId = requestAnimationFrame(loop);
    }
    if (!saveReady) {
      const again = () => retryCloud().then(() => { if (!saveReady) setTimeout(again, 4000); });
      setTimeout(again, 2000);
    }
  });
  if (!inPlayables()) window.addEventListener("pagehide", () => persist());
})();
