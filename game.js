(() => {
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');

  // HUD elements
  const levelNameEl = document.getElementById('level-name');
  const targetAreaEl = document.getElementById('target-area');
  const currentAreaEl = document.getElementById('current-area');
  const accuracyEl = document.getElementById('accuracy-display');
  const timerEl = document.getElementById('timer-display');
  const objectivesEl = document.getElementById('objectives-display');
  const progressFillEl = document.getElementById('progress-fill');
  const scoreEl = document.getElementById('score-display');
  const toastEl = document.getElementById('toast');
  const overlayEl = document.getElementById('overlay');
  const modalTitleEl = document.getElementById('modal-title');
  const modalDescEl = document.getElementById('modal-desc');
  const modalStatsEl = document.getElementById('modal-stats');
  const levelSelectEl = document.getElementById('level-select');
  const levelListEl = document.getElementById('level-list');

  const btnMute = document.getElementById('btn-mute');
  const btnReset = document.getElementById('btn-reset');
  const btnLevels = document.getElementById('btn-levels');
  const btnMainMenu = document.getElementById('btn-main-menu');
  const btnStartGame = document.getElementById('btn-start-game');
  const btnMenuLevels = document.getElementById('btn-menu-levels');
  const btnRetry = document.getElementById('btn-retry');
  const btnModalMenu = document.getElementById('btn-modal-menu');
  const btnNext = document.getElementById('btn-next');
  const btnCloseLevels = document.getElementById('btn-close-levels');
  const mainMenuEl = document.getElementById('main-menu');

  // Conversion: 200 px^2 = 1.0 u^2
  const PX_PER_UNIT = 200;
  const EXACT_TOLERANCE = 0.03; // ±3%
  const PASS_TOLERANCE = 0.10;  // ±10%

  // Audio Synthesizer
  let audioCtx = null;
  let muted = false;

  function playTone(freq, type = 'sine', duration = 0.15, vol = 0.08) {
    if (muted) return;
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(vol, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
    // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }

  function playCaptureSound(isExact) {
    if (isExact) {
      playTone(523.25, 'triangle', 0.18, 0.1);
      setTimeout(() => playTone(659.25, 'triangle', 0.18, 0.1), 90);
      setTimeout(() => playTone(783.99, 'triangle', 0.3, 0.12), 180);
      // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  } else {
      playTone(440, 'sine', 0.2, 0.09);
      setTimeout(() => playTone(554.37, 'sine', 0.25, 0.09), 100);
      // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }
    // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }

  function playShatterSound() {
    playTone(130, 'sawtooth', 0.22, 0.1);
    setTimeout(() => playTone(95, 'sawtooth', 0.25, 0.08), 70);
    // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }

  // Quarry Sectors (normalized coordinates 0..1 relative to canvas)
  const SECTORS = [
    {
      name: 'Sector I: Guided Training',
      targets: [100.0, 60.0],
      timeLimit: 90,
      isTraining: true,
      vents: [],
      cleavagePlanes: [],
      crystals: [{ x: 0.5, y: 0.5 }]
      // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  },
    {
      name: 'Sector II: Dual Targets',
      targets: [125.0, 75.0],
      timeLimit: 45,
      splitLane: true,
      vents: [
        { x: 0.38, y: 0.5, r: 42 },
        { x: 0.62, y: 0.5, r: 42 }
      ],
      cleavagePlanes: [
        { x1: 0.5, y1: 0.15, x2: 0.5, y2: 0.38 }
      ],
      crystals: [
        { x: 0.5, y: 0.32 },
        { x: 0.5, y: 0.68 }
      ]
      // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  },
    {
      name: 'Sector III: Shattered Quarry',
      targets: [136.0, 68.0],
      timeLimit: 40,
      splitLane: true,
      vents: [
        { x: 0.5, y: 0.5, r: 58 },
        { x: 0.25, y: 0.3, r: 30 },
        { x: 0.75, y: 0.7, r: 30 }
      ],
      cleavagePlanes: [
        { x1: 0.5, y1: 0.05, x2: 0.5, y2: 0.95 },
        { x1: 0.12, y1: 0.48, x2: 0.36, y2: 0.48 },
        { x1: 0.64, y1: 0.52, x2: 0.88, y2: 0.52 }
      ],
      crystals: [
        { x: 0.32, y: 0.65 },
        { x: 0.68, y: 0.35 }
      ]
      // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  },
    {
      name: 'Sector IV: Foggy Territory',
      targets: [92.0, 58.0],
      timeLimit: 35,
      heavyFog: true,
      vents: [
        { x: 0.35, y: 0.35, r: 36, dx: 0.08, dy: 0, speed: 1.4 },
        { x: 0.65, y: 0.65, r: 36, dx: -0.08, dy: 0, speed: 1.4 }
      ],
      crystals: [
        { x: 0.5, y: 0.5 },
        { x: 0.25, y: 0.7 }
      ]
      // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  },
    {
      name: 'Sector V: Final Planimeter Challenge',
      targets: [164.0, 88.0],
      timeLimit: 35,
      splitLane: true,
      heavyFog: true,
      vents: [
        { x: 0.5, y: 0.32, r: 40 },
        { x: 0.34, y: 0.62, r: 40 },
        { x: 0.66, y: 0.62, r: 40 }
      ],
      cleavagePlanes: [
        { x1: 0.5, y1: 0.05, x2: 0.5, y2: 0.95 },
        { x1: 0.14, y1: 0.46, x2: 0.38, y2: 0.46 },
        { x1: 0.62, y1: 0.46, x2: 0.86, y2: 0.46 }
      ],
      crystals: [
        { x: 0.5, y: 0.52 },
        { x: 0.22, y: 0.28 },
        { x: 0.78, y: 0.28 }
      ]
      // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }
  ];

  let currentSectorIdx = 0;
  let completedTargets = [false, false];
  let score = 0;
  let isDrawing = false;
  let isKeyboardTracing = false;
  let wheelAngle = 0;
  let tracePoints = [];
  let capturedPolygons = [];
  let embers = [];
  let shatterParticles = [];
  let fogClouds = [];
  let sectorTimeLeft = 60;
  let fogDensity = 0.15;
  let quarryPlatforms = [];
  let lavaFissures = [];
  let rockyPaths = [];
  let time = 0;
  let toastTimeout = null;

  // Playable Fantasy Explorer
  const player = {
    x: 0,
    y: 0,
    speed: 220,
    facing: 1, // 1 = right, -1 = left
    moving: false
    // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  };
  const keys = {};

  function showToast(msg, status = 'neutral') {
    toastEl.textContent = msg;
    toastEl.classList.remove('hidden', 'success', 'error');
    if (status === 'success' || status === 'error') {
      toastEl.classList.add(status);
      // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => toastEl.classList.add('hidden'), 2400);
    // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }

  function resizeCanvas() {
    const rect = canvas.parentElement.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }

  function initEmbers() {
    embers = Array.from({ length: 45 }, () => ({
      x: Math.random() * canvas.clientWidth,
      y: Math.random() * canvas.clientHeight,
      r: 1 + Math.random() * 2.2,
      vy: -0.2 - Math.random() * 0.5,
      vx: (Math.random() - 0.5) * 0.3,
      alpha: 0.2 + Math.random() * 0.5
      // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }));
    // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }

  function initQuarryEnvironment() {
    const w = canvas.clientWidth || 1000;
    const h = canvas.clientHeight || 700;

    // Glowing lava fissures snaking across the deep quarry floor
    lavaFissures = [
      [
        { x: 0, y: h * 0.22 },
        { x: w * 0.22, y: h * 0.28 },
        { x: w * 0.45, y: h * 0.18 },
        { x: w * 0.72, y: h * 0.32 },
        { x: w, y: h * 0.24 }
      ],
      [
        { x: 0, y: h * 0.78 },
        { x: w * 0.28, y: h * 0.72 },
        { x: w * 0.55, y: h * 0.84 },
        { x: w * 0.8, y: h * 0.74 },
        { x: w, y: h * 0.82 }
      ]
    ];

    // Dark obsidian platforms (faceted volcanic glass slabs)
    quarryPlatforms = [
      { cx: w * 0.2, cy: h * 0.26, rx: 95, ry: 60, sides: 6, rot: 0.2 },
      { cx: w * 0.8, cy: h * 0.28, rx: 105, ry: 65, sides: 7, rot: -0.3 },
      { cx: w * 0.5, cy: h * 0.5, rx: 160, ry: 110, sides: 8, rot: 0.1 },
      { cx: w * 0.22, cy: h * 0.74, rx: 100, ry: 62, sides: 6, rot: 0.4 },
      { cx: w * 0.78, cy: h * 0.75, rx: 110, ry: 68, sides: 7, rot: -0.15 }
    ].map(p => {
      const pts = [];
      for (let i = 0; i < p.sides; i++) {
        const angle = p.rot + (i / p.sides) * Math.PI * 2;
        const jitter = 0.88 + ((i * 37) % 10) * 0.02;
        pts.push({
          x: p.cx + Math.cos(angle) * p.rx * jitter,
          y: p.cy + Math.sin(angle) * p.ry * jitter
          // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  });
        // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }
      return { cx: p.cx, cy: p.cy, pts };
      // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  });

    // Rocky basalt stepping paths connecting platforms to the central caldera
    rockyPaths = [];
    const center = { x: w * 0.5, y: h * 0.5 };
    const outerNodes = [
      { x: w * 0.2, y: h * 0.26 },
      { x: w * 0.8, y: h * 0.28 },
      { x: w * 0.22, y: h * 0.74 },
      { x: w * 0.78, y: h * 0.75 }
    ];
    for (const node of outerNodes) {
      const steps = 6;
      for (let i = 1; i < steps; i++) {
        const t = i / steps;
        rockyPaths.push({
          x: node.x + (center.x - node.x) * t + Math.sin(i * 2.1) * 10,
          y: node.y + (center.y - node.y) * t + Math.cos(i * 1.7) * 8,
          r: 8 + (i % 3) * 4,
          rot: i * 0.7
          // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  });
        // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }
      // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }
    // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }

  function loadSector(idx) {
    currentSectorIdx = idx;
    const sector = SECTORS[idx];
    completedTargets = sector.targets.map(() => false);
    levelNameEl.textContent = sector.name;
    targetAreaEl.textContent = `A:${sector.targets[0].toFixed(0)} ○ · B:${sector.targets[1].toFixed(0)} ○`;
    currentAreaEl.textContent = '0.0 u²';
    accuracyEl.textContent = '—';
    accuracyEl.style.color = '';
    tracePoints = [];
    capturedPolygons = [];
    isDrawing = false;
    isKeyboardTracing = false;
    sectorTimeLeft = sector.timeLimit || 60;
    fogDensity = 0.12;
    timerEl.textContent = `${sectorTimeLeft}s`;
    timerEl.style.color = '';
    objectivesEl.textContent = `0 / ${sector.targets.length}`;
    progressFillEl.style.width = '0%';
    player.x = (canvas.clientWidth || 1000) * 0.5;
    player.y = (canvas.clientHeight || 700) * 0.5;
    overlayEl.classList.add('hidden');
    levelSelectEl.classList.add('hidden');
    // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }

  // Shoelace formula for polygon area in px^2
  function computePolygonArea(pts) {
    if (pts.length < 3) return 0;
    let sum = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      sum += a.x * b.y - b.x * a.y;
      // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }
    return Math.abs(sum) * 0.5;
    // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }

  function pointInPolygon(pt, vs) {
    let inside = false;
    for (let i = 0, j = vs.length - 1; i < vs.length; j = i++) {
      const xi = vs[i].x, yi = vs[i].y;
      const xj = vs[j].x, yj = vs[j].y;
      const intersect = ((yi > pt.y) !== (yj > pt.y)) &&
        (pt.x < (xj - xi) * (pt.y - yi) / (yj - yi + 1e-9) + xi);
      if (intersect) inside = !inside;
      // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }
    return inside;
    // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }

  function getActiveVents() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    return SECTORS[currentSectorIdx].vents.map(v => {
      const ox = v.dx ? Math.sin(time * v.speed) * v.dx * w : 0;
      const oy = v.dy ? Math.cos(time * v.speed) * v.dy * h : 0;
      return {
        x: v.x * w + ox,
        y: v.y * h + oy,
        r: v.r
        // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  };
      // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  });
    // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }

  function checkVentCollision(pt, vents) {
    return vents.some(v => Math.hypot(pt.x - v.x, pt.y - v.y) <= v.r + 4);
    // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }

  function getActiveCleavagePlanes() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const planes = SECTORS[currentSectorIdx].cleavagePlanes || [];
    return planes.map(p => ({
      x1: p.x1 * w,
      y1: p.y1 * h,
      x2: p.x2 * w,
      y2: p.y2 * h
      // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }));
    // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }

  function segmentsIntersect(a, b, c, d) {
    const ccw = (p1, p2, p3) => (p3.y - p1.y) * (p2.x - p1.x) > (p2.y - p1.y) * (p3.x - p1.x);
    return ccw(a, c, d) !== ccw(b, c, d) && ccw(a, b, c) !== ccw(a, b, d);
    // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }

  function checkCleavageCollision(p1, p2) {
    const planes = getActiveCleavagePlanes();
    for (const pl of planes) {
      if (segmentsIntersect(p1, p2, { x: pl.x1, y: pl.y1 }, { x: pl.x2, y: pl.y2 })) {
        return true;
        // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }
      // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }
    return false;
    // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }

  function spawnShatterEffect(x, y) {
    for (let i = 0; i < 18; i++) {
      const angle = (Math.PI * 2 * i) / 18 + (Math.random() - 0.5) * 0.4;
      const speed = 1.5 + Math.random() * 3.5;
      shatterParticles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 3 + Math.random() * 4,
        life: 1.0,
        color: i % 2 === 0 ? '#f87171' : '#c084fc'
        // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  });
      // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }
    // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }

  function getPointerPos(e) {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return { x: clientX - rect.left, y: clientY - rect.top };
    // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }

  function startTrace(e) {
    if (!overlayEl.classList.contains('hidden') || !levelSelectEl.classList.contains('hidden')) return;
    if (e.button === 2) {
      tracePoints = [];
      isDrawing = false;
      return;
      // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }
    const pos = getPointerPos(e);
    const vents = getActiveVents();
    if (checkVentCollision(pos, vents)) {
      playShatterSound();
      showToast('Cannot start inside a Magma Vent!');
      return;
      // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }
    isDrawing = true;
    tracePoints = [pos];
    playTone(280, 'sine', 0.08, 0.05);
    // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }

  function moveTrace(e) {
    if (!isDrawing) return;
    const pos = getPointerPos(e);
    const last = tracePoints[tracePoints.length - 1];
    if (Math.hypot(pos.x - last.x, pos.y - last.y) < 6) return;

    const vents = getActiveVents();
    if (checkVentCollision(pos, vents)) {
      isDrawing = false;
      tracePoints = [];
      currentAreaEl.textContent = '0.0 u²';
      spawnShatterEffect(pos.x, pos.y);
      playShatterSound();
      showToast('Trace shattered on Magma Vent!', 'error');
      return;
      // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }

    if (checkCleavageCollision(last, pos)) {
      isDrawing = false;
      tracePoints = [];
      currentAreaEl.textContent = '0.0 u²';
      spawnShatterEffect(pos.x, pos.y);
      playShatterSound();
      showToast('Path blocked by Shattering Cleavage Plane!', 'error');
      return;
      // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }

    tracePoints.push(pos);
    wheelAngle += 0.35;

    // Check if closed back to start node
    if (tracePoints.length > 14) {
      const start = tracePoints[0];
      if (Math.hypot(pos.x - start.x, pos.y - start.y) < 22) {
        finishTrace();
        // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }
      // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }
    // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }

  function finishTrace() {
    if (!isDrawing) return;
    isDrawing = false;

    if (tracePoints.length < 10) {
      tracePoints = [];
      currentAreaEl.textContent = '0.0 u²';
      playShatterSound();
      showToast('Incomplete boundary! Trace a larger closed loop.', 'error');
      return;
      // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }

    const vents = getActiveVents();
    // Ensure no vent is enclosed inside the polygon
    for (const v of vents) {
      if (pointInPolygon({ x: v.x, y: v.y }, tracePoints)) {
        tracePoints = [];
        currentAreaEl.textContent = '0.0 u²';
        playShatterSound();
        showToast('Incorrect: Magma Vent enclosed! Territory unstable.', 'error');
        return;
        // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }
      // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }

    const areaPx = computePolygonArea(tracePoints);
    const areaU = areaPx / PX_PER_UNIT;
    const target = SECTORS[currentSectorIdx].targetArea;
    const errorRatio = Math.abs(areaU - target) / target;
    const accuracyPct = Math.max(0, (1 - errorRatio) * 100);

    currentAreaEl.textContent = `${areaU.toFixed(1)} u²`;
    accuracyEl.textContent = `${accuracyPct.toFixed(1)}%`;

    if (errorRatio <= EXACT_TOLERANCE) {
      const isExact = true;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      let crystalsCaught = 0;
      for (const c of SECTORS[currentSectorIdx].crystals) {
        if (pointInPolygon({ x: c.x * w, y: c.y * h }, tracePoints)) {
          crystalsCaught++;
          // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }
        // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }

      const basePts = isExact ? 1000 : 500;
      const crystalPts = crystalsCaught * 250;
      const earned = basePts + crystalPts;
      score += earned;
      scoreEl.textContent = score;

      capturedPolygons.push({
        points: [...tracePoints],
        exact: isExact
        // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  });
      tracePoints = [];
      playCaptureSound(isExact);
      showToast('Correct! Exact territory captured.', 'success');

      modalTitleEl.textContent = 'Exact Obsidian Capture!';
      modalTitleEl.style.color = '#4ade80';
      modalDescEl.textContent = isExact
        ? 'Masterful planimetry. The volcanic glass sealed with near-zero variance.'
        : 'Territory secured within acceptable quarry tolerances.';
      modalStatsEl.innerHTML = `
        <div><strong>Target:</strong> ${target.toFixed(1)} u²</div>
        <div><strong>Captured:</strong> ${areaU.toFixed(1)} u²</div>
        <div><strong>Accuracy:</strong> ${accuracyPct.toFixed(1)}%</div>
        <div><strong>Crystals:</strong> +${crystalsCaught} (${earned} pts)</div>
      `;
      btnNext.style.display = currentSectorIdx < SECTORS.length - 1 ? 'inline-block' : 'none';
      overlayEl.classList.remove('hidden');
      // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  } else {
      playShatterSound();
      const diff = areaU > target ? 'too large' : 'too small';
      showToast(`Incorrect area: ${diff} (${areaU.toFixed(1)} u² vs ${target.toFixed(1)} u²).`, 'error');
      tracePoints = [];
      currentAreaEl.textContent = '0.0 u²';
      // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }
    // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }

  function drawQuarryEnvironment(w, h) {
    // 1. Glowing Lava Fissures
    const lavaPulse = 0.75 + Math.sin(time * 2.2) * 0.25;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const fissure of lavaFissures) {
      // Outer magma glow
      ctx.beginPath();
      fissure.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.strokeStyle = `rgba(255, 72, 20, ${0.18 * lavaPulse})`;
      ctx.lineWidth = 26;
      ctx.stroke();

      // Inner molten core
      ctx.strokeStyle = `rgba(255, 165, 50, ${0.45 * lavaPulse})`;
      ctx.lineWidth = 7;
      ctx.stroke();
      // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }
    ctx.restore();

    // 2. Rocky Basalt Paths
    for (const stone of rockyPaths) {
      ctx.save();
      ctx.translate(stone.x, stone.y);
      ctx.rotate(stone.rot);
      ctx.fillStyle = '#1d1a29';
      ctx.strokeStyle = '#332d47';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(0, 0, stone.r * 1.2, stone.r * 0.85, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }

    // 3. Dark Obsidian Platforms
    for (const plat of quarryPlatforms) {
      ctx.save();
      ctx.beginPath();
      plat.pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.closePath();

      // Volcanic glass gradient
      const grad = ctx.createLinearGradient(plat.cx - 80, plat.cy - 60, plat.cx + 80, plat.cy + 60);
      grad.addColorStop(0, 'rgba(26, 22, 38, 0.92)');
      grad.addColorStop(0.5, 'rgba(14, 12, 22, 0.95)');
      grad.addColorStop(1, 'rgba(34, 26, 52, 0.9)');
      ctx.fillStyle = grad;
      ctx.fill();

      // Sharp obsidian rim highlight
      ctx.strokeStyle = 'rgba(157, 107, 255, 0.28)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Subtle inner glass facet line
      ctx.beginPath();
      ctx.moveTo(plat.pts[0].x, plat.pts[0].y);
      ctx.lineTo(plat.cx, plat.cy);
      ctx.lineTo(plat.pts[Math.floor(plat.pts.length / 2)].x, plat.pts[Math.floor(plat.pts.length / 2)].y);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
      // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }

    // 4. Mysterious Fantasy Mist Vignette
    const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.25, w * 0.5, h * 0.5, Math.max(w, h) * 0.75);
    vig.addColorStop(0, 'rgba(15, 12, 25, 0)');
    vig.addColorStop(1, 'rgba(5, 4, 9, 0.65)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
    // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }

  function drawGrid(w, h) {
    const step = 40;

    // Highlight grid cells inside active trace or captured polygons
    if (tracePoints.length >= 3 || capturedPolygons.length > 0) {
      for (let x = 0; x < w; x += step) {
        for (let y = 0; y < h; y += step) {
          const center = { x: x + step * 0.5, y: y + step * 0.5 };
          let isSelected = tracePoints.length >= 3 && pointInPolygon(center, tracePoints);
          let isCaptured = !isSelected && capturedPolygons.some(p => pointInPolygon(center, p.points));

          if (isSelected) {
            ctx.fillStyle = 'rgba(255, 184, 77, 0.22)';
            ctx.fillRect(x + 1, y + 1, step - 2, step - 2);
            ctx.strokeStyle = 'rgba(255, 184, 77, 0.55)';
            ctx.lineWidth = 1;
            ctx.strokeRect(x + 1, y + 1, step - 2, step - 2);
            // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  } else if (isCaptured) {
            ctx.fillStyle = 'rgba(77, 238, 234, 0.14)';
            ctx.fillRect(x + 1, y + 1, step - 2, step - 2);
            // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }
          // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }
        // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }
      // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }

    // Clear square grid lines across the quarry
    ctx.strokeStyle = 'rgba(157, 107, 255, 0.18)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
      // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }
    for (let y = 0; y < h; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
      // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }
    // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }

  function distToSegment(p, v, w) {
    const l2 = (w.x - v.x) ** 2 + (w.y - v.y) ** 2;
    if (l2 === 0) return Math.hypot(p.x - v.x, p.y - v.y);
    let t = ((p.x - v.x) * (w.x - v.x) + (p.y - v.y) * (w.y - v.y)) / l2;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(p.x - (v.x + t * (w.x - v.x)), p.y - (v.y + t * (w.y - v.y)));
  }

  function isPlayerBlocked(nx, ny) {
    const playerRadius = 12;
    const vents = getActiveVents();
    for (const v of vents) {
      if (Math.hypot(nx - v.x, ny - v.y) < v.r + playerRadius) return true;
    }
    const planes = getActiveCleavagePlanes();
    for (const pl of planes) {
      if (distToSegment({ x: nx, y: ny }, { x: pl.x1, y: pl.y1 }, { x: pl.x2, y: pl.y2 }) < playerRadius + 4) {
        return true;
      }
    }
    return false;
  }

  function updatePlayer(dt, w, h) {
    let dx = 0;
    let dy = 0;
    if (keys['ArrowUp'] || keys['KeyW']) dy -= 1;
    if (keys['ArrowDown'] || keys['KeyS']) dy += 1;
    if (keys['ArrowLeft'] || keys['KeyA']) dx -= 1;
    if (keys['ArrowRight'] || keys['KeyD']) dx += 1;

    player.moving = dx !== 0 || dy !== 0;
    if (player.moving) {
      const len = Math.hypot(dx, dy);
      dx /= len;
      dy /= len;
      if (dx !== 0) player.facing = dx > 0 ? 1 : -1;
      const nextX = player.x + dx * player.speed * dt;
      const nextY = player.y + dy * player.speed * dt;
      if (!isPlayerBlocked(nextX, player.y)) player.x = nextX;
      if (!isPlayerBlocked(player.x, nextY)) player.y = nextY;
      wheelAngle += 0.25;
      // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }

    // Keep character visible inside the quarry bounds
    const margin = 20;
    player.x = Math.max(margin, Math.min(w - margin, player.x));
    player.y = Math.max(margin, Math.min(h - margin, player.y));

    // Keyboard vitric-edge planimeter tracing
    if (isKeyboardTracing && player.moving) {
      const pos = { x: player.x, y: player.y };
      const last = tracePoints[tracePoints.length - 1];
      if (!last || Math.hypot(pos.x - last.x, pos.y - last.y) >= 8) {
        const vents = getActiveVents();
        if (checkVentCollision(pos, vents)) {
          isKeyboardTracing = false;
          isDrawing = false;
          tracePoints = [];
          currentAreaEl.textContent = '0.0 u²';
          spawnShatterEffect(pos.x, pos.y);
          playShatterSound();
          showToast('Planimeter wheel shattered on Magma Vent!', 'error');
          return;
          // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }
        if (last && checkCleavageCollision(last, pos)) {
          isKeyboardTracing = false;
          isDrawing = false;
          tracePoints = [];
          currentAreaEl.textContent = '0.0 u²';
          spawnShatterEffect(pos.x, pos.y);
          playShatterSound();
          showToast('Path blocked by Shattering Cleavage Plane!', 'error');
          return;
          // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }
        tracePoints.push(pos);
        if (tracePoints.length > 14) {
          const start = tracePoints[0];
          if (Math.hypot(pos.x - start.x, pos.y - start.y) < 22) {
            isKeyboardTracing = false;
            finishTrace();
            // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }
          // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }
        // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }
      // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }
    // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }

  function drawPlayer() {
    const bob = player.moving ? Math.sin(time * 14) * 2.5 : Math.sin(time * 3) * 1;
    const px = player.x;
    const py = player.y + bob;

    ctx.save();
    ctx.translate(px, py);

    // Ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.beginPath();
    ctx.ellipse(0, 14 - bob, 11, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Arcane lantern aura
    const aura = ctx.createRadialGradient(player.facing * 11, -2, 2, player.facing * 11, -2, 22);
    aura.addColorStop(0, 'rgba(77, 238, 234, 0.55)');
    aura.addColorStop(1, 'rgba(77, 238, 234, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(player.facing * 11, -2, 22, 0, Math.PI * 2);
    ctx.fill();

    // Explorer cloak
    ctx.fillStyle = '#2a2245';
    ctx.strokeStyle = '#9d6bff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(10, 11);
    ctx.lineTo(-10, 11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Hood / Head
    ctx.fillStyle = '#3b2f63';
    ctx.beginPath();
    ctx.arc(0, -10, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Glowing eyes
    ctx.fillStyle = '#4deeea';
    ctx.beginPath();
    ctx.arc(player.facing * 2.5, -10, 1.4, 0, Math.PI * 2);
    ctx.fill();

    // Planimeter staff & crystal tip
    ctx.strokeStyle = '#ffb84d';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(player.facing * 8, 11);
    ctx.lineTo(player.facing * 11, -8);
    ctx.stroke();

    ctx.fillStyle = '#4deeea';
    ctx.beginPath();
    ctx.arc(player.facing * 11, -9, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }

  function render() {
    const dt = 0.016;
    time += dt;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    ctx.clearRect(0, 0, w, h);

    const isPlaying = overlayEl.classList.contains('hidden') && levelSelectEl.classList.contains('hidden');
    if (isPlaying) {
      const limit = SECTORS[currentSectorIdx].timeLimit || 60;
      const baseFog = SECTORS[currentSectorIdx].heavyFog ? 0.28 : 0.12;
      sectorTimeLeft = Math.max(0, sectorTimeLeft - dt);
      fogDensity = Math.min(0.9, baseFog + (1 - sectorTimeLeft / limit) * 0.65);
      timerEl.textContent = `${Math.ceil(sectorTimeLeft)}s`;
      timerEl.style.color = sectorTimeLeft <= 15 ? '#f87171' : sectorTimeLeft <= 30 ? '#ffb84d' : '';

      if (sectorTimeLeft <= 0) {
        isDrawing = false;
        isKeyboardTracing = false;
        tracePoints = [];
        playShatterSound();
        modalTitleEl.textContent = 'Game Over — Engulfed by Fog!';
        modalTitleEl.style.color = '#f87171';
        modalDescEl.textContent = 'Time expired before all obsidian territories could be sealed.';
        const doneCount = completedTargets.filter(Boolean).length;
        modalStatsEl.innerHTML = `
          <div><strong>Final Score:</strong> ${score}</div>
          <div><strong>Level Progress:</strong> Sector ${currentSectorIdx + 1} / ${SECTORS.length}</div>
          <div><strong>Targets:</strong> ${doneCount} / ${SECTORS[currentSectorIdx].targets.length}</div>
          <div><strong>Status:</strong> Time Expired</div>
        `;
        btnNext.style.display = 'none';
        overlayEl.classList.remove('hidden');
      }
    }

    updatePlayer(dt, w, h);
    drawQuarryEnvironment(w, h);
    drawGrid(w, h);

    // Split-Lane System indicator for advanced sectors
    if (SECTORS[currentSectorIdx].splitLane) {
      ctx.save();
      ctx.font = '700 11px "Segoe UI", sans-serif';
      ctx.fillStyle = 'rgba(157, 107, 255, 0.55)';
      ctx.textAlign = 'center';
      ctx.fillText('LEFT QUARRY LANE', w * 0.25, 22);
      ctx.fillText('RIGHT QUARRY LANE', w * 0.75, 22);
      ctx.restore();
    }

    // Update & draw embers
    for (const e of embers) {
      e.y += e.vy;
      e.x += e.vx;
      if (e.y < -10) {
        e.y = h + 10;
        e.x = Math.random() * w;
        // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }
      ctx.fillStyle = `rgba(255, 140, 66, ${e.alpha})`;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
      ctx.fill();
      // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }

    // Draw captured polygons
    for (const poly of capturedPolygons) {
      ctx.beginPath();
      poly.points.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.closePath();
      ctx.fillStyle = poly.exact ? 'rgba(77, 238, 234, 0.16)' : 'rgba(157, 107, 255, 0.16)';
      ctx.fill();
      ctx.strokeStyle = poly.exact ? '#4deeea' : '#9d6bff';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }

    // Draw Magma Vents
    const vents = getActiveVents();
    for (const v of vents) {
      const grad = ctx.createRadialGradient(v.x, v.y, v.r * 0.2, v.x, v.y, v.r);
      grad.addColorStop(0, '#ffdf6b');
      grad.addColorStop(0.55, '#ff5722');
      grad.addColorStop(1, 'rgba(120, 20, 10, 0.2)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(v.x, v.y, v.r, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(255, 107, 43, 0.7)';
      ctx.lineWidth = 2;
      ctx.stroke();
      // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }

    // Draw Shattering Cleavage Planes
    const planes = getActiveCleavagePlanes();
    for (const pl of planes) {
      ctx.save();
      // Outer fracture glow
      ctx.beginPath();
      ctx.moveTo(pl.x1, pl.y1);
      ctx.lineTo(pl.x2, pl.y2);
      ctx.strokeStyle = 'rgba(248, 113, 113, 0.28)';
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Jagged crystalline core
      ctx.setLineDash([10, 6]);
      ctx.lineDashOffset = -time * 18;
      ctx.strokeStyle = '#f87171';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Endpoint anchors
      ctx.setLineDash([]);
      ctx.fillStyle = '#c084fc';
      ctx.beginPath();
      ctx.arc(pl.x1, pl.y1, 5, 0, Math.PI * 2);
      ctx.arc(pl.x2, pl.y2, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }

    // Draw Obsidian Crystals & Grid Target Indicators
    const targets = SECTORS[currentSectorIdx].targets;
    SECTORS[currentSectorIdx].crystals.forEach((c, idx) => {
      const cx = c.x * w;
      const cy = c.y * h;
      const pulse = Math.sin(time * 3 + idx) * 2;
      const distToPlayer = Math.hypot(cx - player.x, cy - player.y);
      const fadeStart = SECTORS[currentSectorIdx].heavyFog ? 110 : 160;
      const visibility = Math.max(0.08, 1 - Math.max(0, distToPlayer - fadeStart) / 300 * fogDensity * 1.5);
      const isDone = idx < targets.length && completedTargets[idx];

      // Target beacon ring on the grid
      ctx.save();
      ctx.globalAlpha = visibility;
      ctx.beginPath();
      ctx.arc(cx, cy, 24 + pulse * 1.5, 0, Math.PI * 2);
      ctx.strokeStyle = isDone ? 'rgba(74, 222, 128, 0.7)' : 'rgba(255, 184, 77, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Target area label badge
      const label = idx < targets.length
        ? `${idx === 0 ? 'A' : 'B'}: ${targets[idx].toFixed(0)} u² ${isDone ? '✓' : ''}`
        : `VEIN ${idx + 1}`;
      ctx.font = '600 11px "Segoe UI", sans-serif';
      const textW = ctx.measureText(label).width + 12;
      ctx.fillStyle = 'rgba(19, 17, 28, 0.85)';
      ctx.strokeStyle = 'rgba(255, 184, 77, 0.6)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(cx - textW * 0.5, cy - 38, textW, 18, 4);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffb84d';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, cx, cy - 29);
      ctx.restore();

      // Crystal diamond
      ctx.save();
      ctx.translate(cx, cy);
      ctx.beginPath();
      ctx.moveTo(0, -14 - pulse);
      ctx.lineTo(10 + pulse * 0.5, 0);
      ctx.lineTo(0, 14 + pulse);
      ctx.lineTo(-10 - pulse * 0.5, 0);
      ctx.closePath();
      ctx.fillStyle = 'rgba(157, 107, 255, 0.85)';
      ctx.fill();
      ctx.strokeStyle = '#e0ccff';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
      // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  });

    // Draw active trace
    if (tracePoints.length > 0) {
      const areaU = computePolygonArea(tracePoints) / PX_PER_UNIT;
      const activeTargets = SECTORS[currentSectorIdx].targets;
      let target = activeTargets[0];
      let err = Infinity;
      activeTargets.forEach((t, i) => {
        if (!completedTargets[i]) {
          const e = Math.abs(areaU - t) / t;
          if (e < err) {
            err = e;
            target = t;
          }
        }
      });

      currentAreaEl.textContent = `${areaU.toFixed(1)} u²`;
      if (tracePoints.length > 5) {
        const acc = Math.max(0, (1 - err) * 100);
        accuracyEl.textContent = `${acc.toFixed(1)}%`;
        accuracyEl.style.color = err <= EXACT_TOLERANCE ? '#4deeea' : err <= PASS_TOLERANCE ? '#4ade80' : '#ffb84d';
        // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }

      let strokeColor = '#ffb84d';
      if (err <= EXACT_TOLERANCE) strokeColor = '#4deeea';
      else if (areaU > target * (1 + PASS_TOLERANCE)) strokeColor = '#f87171';

      ctx.beginPath();
      tracePoints.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();

      // Dashed closing guide line connecting ending point back to starting point
      if (tracePoints.length > 2) {
        const startPt = tracePoints[0];
        const endPt = tracePoints[tracePoints.length - 1];
        ctx.save();
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(endPt.x, endPt.y);
        ctx.lineTo(startPt.x, startPt.y);
        ctx.strokeStyle = 'rgba(255, 184, 77, 0.45)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();
        // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }

      // Start node indicator
      const start = tracePoints[0];
      ctx.beginPath();
      ctx.arc(start.x, start.y, 8, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 184, 77, 0.35)';
      ctx.fill();
      ctx.strokeStyle = '#ffb84d';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Vitric-edge planimeter boundary wheel at active tip
      const tip = tracePoints[tracePoints.length - 1];
      ctx.save();
      ctx.translate(tip.x, tip.y);
      ctx.rotate(wheelAngle);
      ctx.beginPath();
      ctx.arc(0, 0, 11, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(77, 238, 234, 0.18)';
      ctx.fill();
      ctx.strokeStyle = '#4deeea';
      ctx.lineWidth = 2;
      ctx.stroke();
      for (let s = 0; s < 4; s++) {
        const a = (s * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * -10, Math.sin(a) * -10);
        ctx.lineTo(Math.cos(a) * 10, Math.sin(a) * 10);
        ctx.strokeStyle = 'rgba(224, 204, 255, 0.7)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }
      ctx.restore();
      // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }

    // Guided Training instructions for Level 1
    if (SECTORS[currentSectorIdx].isTraining) {
      ctx.save();
      ctx.fillStyle = 'rgba(19, 17, 28, 0.86)';
      ctx.strokeStyle = 'rgba(157, 107, 255, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(16, 16, 330, 82, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffb84d';
      ctx.font = '700 12px "Segoe UI", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('GUIDED TRAINING — CALM QUARRY', 28, 36);

      ctx.fillStyle = '#f0ecf9';
      ctx.font = '12px "Segoe UI", sans-serif';
      ctx.fillText('1. Move: Use WASD / Arrows to explore the grid.', 28, 55);
      ctx.fillText('2. Trace: Click & drag (or Space) around grid cells.', 28, 72);
      ctx.fillText('3. Seal: Return to the start node to match Target A & B.', 28, 89);
      ctx.restore();
    }

    drawPlayer();

    // Draw Drifting Fog across the quarry
    ctx.save();
    for (const f of fogClouds) {
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      if (f.x - f.r > w) f.x = -f.r;
      if (f.y < -f.r) f.y = h + f.r;
      if (f.y > h + f.r) f.y = -f.r;

      const grad = ctx.createRadialGradient(f.x, f.y, f.r * 0.1, f.x, f.y, f.r);
      grad.addColorStop(0, `rgba(18, 15, 28, ${fogDensity * 0.75})`);
      grad.addColorStop(1, 'rgba(18, 15, 28, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Update & draw shatter shard particles
    for (let i = shatterParticles.length - 1; i >= 0; i--) {
      const sp = shatterParticles[i];
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.life -= 0.03;
      if (sp.life <= 0) {
        shatterParticles.splice(i, 1);
        continue;
        // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }
      ctx.save();
      ctx.globalAlpha = sp.life;
      ctx.fillStyle = sp.color;
      ctx.translate(sp.x, sp.y);
      ctx.rotate(sp.life * 6);
      ctx.fillRect(-sp.size * 0.5, -sp.size * 0.5, sp.size, sp.size);
      ctx.restore();
      // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }

    requestAnimationFrame(render);
    // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }

  // Event Listeners
  canvas.addEventListener('mousedown', startTrace);
  window.addEventListener('mousemove', moveTrace);
  window.addEventListener('mouseup', finishTrace);
  canvas.addEventListener('contextmenu', e => e.preventDefault());

  canvas.addEventListener('touchstart', e => { e.preventDefault(); startTrace(e); }, { passive: false });
  window.addEventListener('touchmove', e => { moveTrace(e); }, { passive: false });
  window.addEventListener('touchend', finishTrace);

  btnMute.addEventListener('click', () => {
    muted = !muted;
    btnMute.textContent = muted ? '🔇' : '🔊';
    // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  });

  btnReset.addEventListener('click', () => loadSector(currentSectorIdx));
  btnRetry.addEventListener('click', () => loadSector(currentSectorIdx));
  btnStartGame.addEventListener('click', () => {
    mainMenuEl.classList.add('hidden');
    loadSector(0);
  });
  btnMainMenu.addEventListener('click', () => {
    overlayEl.classList.add('hidden');
    levelSelectEl.classList.add('hidden');
    mainMenuEl.classList.remove('hidden');
  });
  btnModalMenu.addEventListener('click', () => {
    overlayEl.classList.add('hidden');
    mainMenuEl.classList.remove('hidden');
  });
  btnMenuLevels.addEventListener('click', () => {
    mainMenuEl.classList.add('hidden');
    btnLevels.click();
  });
  btnNext.addEventListener('click', () => {
    if (currentSectorIdx < SECTORS.length - 1) {
      loadSector(currentSectorIdx + 1);
      // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }
    // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  });

  btnLevels.addEventListener('click', () => {
    levelListEl.innerHTML = '';
    SECTORS.forEach((s, idx) => {
      const item = document.createElement('div');
      item.className = `level-item ${idx === currentSectorIdx ? 'active' : ''}`;
      item.innerHTML = `<span>${s.name}</span><span>${s.targets[0].toFixed(0)} &amp; ${s.targets[1].toFixed(0)} u²</span>`;
      item.addEventListener('click', () => loadSector(idx));
      levelListEl.appendChild(item);
      // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  });
    levelSelectEl.classList.remove('hidden');
    // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  });

  btnCloseLevels.addEventListener('click', () => levelSelectEl.classList.add('hidden'));

  window.addEventListener('keydown', e => {
    keys[e.code] = true;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
      // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }
    if ((e.code === 'Space' || e.code === 'Enter') && overlayEl.classList.contains('hidden') && levelSelectEl.classList.contains('hidden')) {
      if (!isKeyboardTracing) {
        const pos = { x: player.x, y: player.y };
        if (checkVentCollision(pos, getActiveVents())) {
          playShatterSound();
          showToast('Cannot start planimeter inside a Magma Vent!');
          return;
          // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }
        isKeyboardTracing = true;
        isDrawing = true;
        tracePoints = [pos];
        playTone(320, 'sine', 0.08, 0.06);
        showToast('Vitric-Edge Planimeter engaged! Move to trace.');
        // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  } else {
        isKeyboardTracing = false;
        finishTrace();
        // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }
      // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  }
    // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  });
  window.addEventListener('keyup', e => {
    keys[e.code] = false;
    // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  });

  window.addEventListener('resize', () => {
    resizeCanvas();
    initEmbers();
    initQuarryEnvironment();
    // Drifting volcanic fog banks
    fogClouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: Math.random() * h,
      r: 140 + Math.random() * 120,
      vx: 12 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 6
    }));
  });

  // Init
  resizeCanvas();
  initEmbers();
  initQuarryEnvironment();
  loadSector(0);
  requestAnimationFrame(render);
})();
