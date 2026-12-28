'use client';

import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState
} from 'react';
import { WorkPage } from './WorkPage';

/* ============================================================================
   0. EASY CONFIGURATION — EDIT LINKS, TRACKS & PROJECTS HERE
   ============================================================================ */

// Leave empty ('') to show the built-in frosted placeholder page; add a URL (e.g. '/work.html') when ready.
const PAGE_LINKS = {
  ask: '',
  work: 'work.html',
  about: '',
  updates: ''
};

// 5 Mood Tracks for the Vinyl Record Player. Add an MP3 path to `audioSrc` later; procedural lo-fi audio plays by default!
const MUSIC_TRACKS = [
  {
    id: 'end-of-the-world',
    title: 'End of the world',
    artist: 'Sienna Spiro',
    mood: 'Velvet Soul',
    durationSec: 192,
    audioSrc: '',
    bpm: 74,
    chords: [
      [220.0, 261.63, 329.63, 392.0],
      [174.61, 220.0, 261.63, 329.63],
      [196.0, 246.94, 293.66, 392.0],
      [164.81, 196.0, 246.94, 329.63]
    ],
    coverStyle: 'radial-gradient(circle at 38% 32%, #E4E4E7 0%, #9CA3AF 45%, #3F3F46 100%)',
    accent: '#18181B'
  },
  {
    id: 'midnight-coffee',
    title: 'Midnight Coffee',
    artist: 'Studio Tape 02',
    mood: 'Lo-Fi Focus',
    durationSec: 168,
    audioSrc: '',
    bpm: 82,
    chords: [
      [261.63, 329.63, 392.0, 493.88],
      [220.0, 261.63, 329.63, 392.0],
      [293.66, 349.23, 440.0, 523.25],
      [196.0, 246.94, 329.63, 392.0]
    ],
    coverStyle: 'radial-gradient(circle at 35% 30%, #FDE68A 0%, #D97706 55%, #78350F 100%)',
    accent: '#D97706'
  },
  {
    id: 'monsoon-window',
    title: 'Monsoon Window',
    artist: 'Surat Rain',
    mood: 'Calm Ambient',
    durationSec: 210,
    audioSrc: '',
    bpm: 66,
    chords: [
      [196.0, 246.94, 293.66, 369.99],
      [164.81, 196.0, 246.94, 329.63],
      [146.83, 185.0, 220.0, 293.66],
      [130.81, 164.81, 196.0, 246.94]
    ],
    coverStyle: 'radial-gradient(circle at 35% 30%, #DBEAFE 0%, #6366F1 55%, #1E1B4B 100%)',
    accent: '#6366F1'
  },
  {
    id: 'golden-hour-walk',
    title: 'Golden Hour Walk',
    artist: 'Paper Notes',
    mood: 'Warm Acoustic',
    durationSec: 184,
    audioSrc: '',
    bpm: 78,
    chords: [
      [293.66, 369.99, 440.0, 554.37],
      [246.94, 293.66, 369.99, 440.0],
      [196.0, 246.94, 293.66, 369.99],
      [220.0, 277.18, 329.63, 440.0]
    ],
    coverStyle: 'radial-gradient(circle at 35% 30%, #FED7AA 0%, #EA580C 55%, #7C2D12 100%)',
    accent: '#EA580C'
  },
  {
    id: '8-bit-daydream',
    title: '8-Bit Daydream',
    artist: 'Pixel Room',
    mood: 'Retro Chill',
    durationSec: 156,
    audioSrc: '',
    bpm: 88,
    chords: [
      [261.63, 329.63, 392.0, 523.25],
      [196.0, 246.94, 293.66, 392.0],
      [220.0, 261.63, 329.63, 440.0],
      [174.61, 220.0, 261.63, 349.23]
    ],
    coverStyle: 'radial-gradient(circle at 35% 30%, #D1FAE5 0%, #10B981 55%, #064E3B 100%)',
    accent: '#10B981'
  }
];

const PROJECTS = [
  {
    id: 'mumbai-metro',
    title: 'Mumbai Metro\nConnect 3',
    flatTitle: 'Mumbai Metro Connect 3',
    cardBg: '#FCEAD9',
    year: '2025',
    tag: '0→1 Transit App',
    summary:
      "Designed Mumbai Metro Connect 3 from scratch for MMRC's underground Line 3. Pinned full-brightness QR gate passes to the home screen, cut journey planning time by 50%, grew DAU by 35%, and earned a 4.6★ App Store rating."
  },
  {
    id: 'dmc-sampark',
    title: 'DMC\nSampark',
    flatTitle: 'DMC Sampark',
    cardBg: '#EBE5FF',
    year: '2023',
    tag: 'Civic Tech',
    summary:
      'Built a 3-step photo-and-GPS civic grievance platform deployed across Silvassa and 4+ smart cities. Served 100K+ citizens, sped up issue resolution by 45%, and cut accessibility complaints by 60%.'
  },
  {
    id: 'vista-erp',
    title: 'Vista ERP',
    flatTitle: 'Vista ERP',
    cardBg: '#FCEAD9',
    year: '2024',
    tag: 'Enterprise LIMS',
    summary:
      'Consolidated 14-step legacy lab forms into a keyboard-first split-pane LIMS workbench for IOCL, FSSAI, FDDI, and NIFTEM labs—cutting manual audit errors by 40% and lifting revenue by 15%.'
  },
  {
    id: 'gemxstore',
    title: 'GEMXSTORE',
    flatTitle: 'GEMXSTORE',
    cardBg: '#E5F4EC',
    year: '2023',
    tag: 'B2B Marketplace',
    summary:
      'Created a high-precision 4C faceted search, side-by-side stone comparison tray, and live counter-offer flow for Surat & Mumbai wholesale diamond buyers—making checkout 3x faster and lifting engagement 30%.'
  }
];

const SURFACES = [
  { id: 'light', name: 'Studio Light', bg: '#F8F8F8', dark: false },
  { id: 'paper', name: 'Warm Paper', bg: '#F6F3EC', dark: false },
  { id: 'mist', name: 'Soft Mist', bg: '#F2F5F8', dark: false },
  { id: 'dark', name: 'Cozy Dark', bg: '#121316', dark: true }
];

const ACCENTS = [
  { id: 'gold', name: 'Sunburst Gold', color: '#F2BC1B' },
  { id: 'cobalt', name: 'Cobalt', color: '#3D8BFF' },
  { id: 'sage', name: 'Sage', color: '#4F9A6E' },
  { id: 'coral', name: 'Coral', color: '#EE6A59' }
];

const SUGGESTED_PROMPTS = {
  Personal: [
    { id: 'who', text: 'Who is Palak, really?', icon: 'head' },
    { id: 'story', text: "What's his story?", icon: 'portrait', bold: true },
    { id: 'diff', text: 'What makes him different from other designers?', icon: 'briefcase' }
  ],
  Work: [
    { id: 'key', text: 'What are the key projects of Palak?', icon: 'briefcase', bold: true },
    { id: 'bridge', text: 'How does he bridge design & code?', icon: 'head' },
    { id: 'metro', text: 'Tell me about Mumbai Metro Connect 3', icon: 'portrait' }
  ],
  Fun: [
    { id: 'pets', text: 'Tell me about the cat & beagle', icon: 'portrait' },
    { id: 'coffee', text: 'Brew a coffee in the studio', icon: 'head', bold: true },
    { id: 'vinyl', text: 'Play some music on the vinyl', icon: 'briefcase' }
  ]
};

const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const clamp01 = v => clamp(v, 0, 1);
const smoothstep = (from, to, v) => {
  const t = clamp01((v - from) / (to - from));
  return t * t * (3 - 2 * t);
};

/* ============================================================================
   1. ZERO-DEPENDENCY <FadeContent /> (React Bits API — Mist / Focus / Fade)
   ============================================================================ */

const SVG_NS = 'http://www.w3.org/2000/svg';
const NOISE_EFFECTS = ['dissolve', 'mist', 'pixel'];
const FADE_LEVELS = Array.from({ length: 33 }, (_, i) => 1 / (1 + Math.exp(-10.8 * (i / 32 - 0.5))));
let fadeMaskCounter = 0;

const FADE_EASINGS = {
  none: t => t,
  'power2.out': t => 1 - Math.pow(1 - t, 3),
  'power3.out': t => 1 - Math.pow(1 - t, 4),
  'expo.out': t => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t))
};

function createNoiseMask(target, kind, floor, extraBlur) {
  const box = target.getBoundingClientRect();
  const size = Math.sqrt(Math.max(box.width * box.height, 1));
  const cfg =
    kind === 'mist'
      ? { frequency: clamp(4 / size, 0.004, 0.02), octaves: 3, edge: 0.35, blur: 8, block: 0 }
      : kind === 'pixel'
        ? { frequency: 0.5 / (2 * Math.round(clamp(size / 32, 6, 24) / 2)), octaves: 1, edge: 0.06, blur: 0, block: 12 }
        : { frequency: 0.6, octaves: 1, edge: 0.15, blur: 0, block: 0 };

  const node = (name, attrs, parent) => {
    const child = document.createElementNS(SVG_NS, name);
    Object.entries(attrs).forEach(([k, v]) => child.setAttribute(k, String(v)));
    parent.appendChild(child);
    return child;
  };

  const svg = node('svg', { width: 0, height: 0, 'aria-hidden': 'true' }, document.body);
  svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
  const id = `fade-mask-${(fadeMaskCounter += 1)}`;
  const filter = node('filter', { id, x: '-10%', y: '-10%', width: '120%', height: '120%', 'color-interpolation-filters': 'sRGB' }, svg);
  node('feTurbulence', {
    type: 'fractalNoise',
    baseFrequency: cfg.frequency,
    numOctaves: cfg.octaves,
    seed: Math.floor(Math.random() * 1000),
    result: 'noise'
  }, filter);
  node('feColorMatrix', { in: 'noise', type: 'matrix', values: '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1.43 0 0 0 -0.21' }, filter);
  const curve = node('feFuncA', { type: 'table' }, node('feComponentTransfer', { result: 'mask' }, filter));
  node('feComposite', { in: 'SourceGraphic', in2: 'mask', operator: 'in' }, filter);

  const url = `url(#${id})`;
  const blurFrom = cfg.blur + extraBlur;

  const render = progress => {
    if (progress >= 1) {
      target.style.filter = '';
      target.style.visibility = 'visible';
      return;
    }
    const front = progress * (1 + 2 * cfg.edge) - cfg.edge;
    curve.setAttribute(
      'tableValues',
      FADE_LEVELS.map(lvl => (floor + (1 - floor) * (1 - smoothstep(front - cfg.edge, front + cfg.edge, lvl))).toFixed(3)).join(' ')
    );
    target.style.filter = blurFrom > 0 ? `${url} blur(${(blurFrom * (1 - progress)).toFixed(2)}px)` : url;
    target.style.visibility = progress <= 0 && floor <= 0 ? 'hidden' : 'visible';
  };

  render(0);
  return {
    render,
    remove: () => {
      svg.remove();
      target.style.filter = '';
      target.style.visibility = 'visible';
    }
  };
}

const FadeContent = ({
  children,
  effect = 'fade',
  blur = false,
  duration = 0.85,
  ease = 'power2.out',
  delay = 0,
  initialOpacity = 0,
  stagger = 0,
  trigger = 'mount',
  className = '',
  style
}) => {
  const ref = useRef(null);

  useIsomorphicLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const targets = stagger > 0 && el.children.length ? Array.from(el.children) : [el];

    if (reduce) {
      targets.forEach(t => {
        t.style.opacity = '1';
        t.style.filter = '';
        t.style.transform = '';
        t.style.visibility = 'visible';
      });
      return undefined;
    }

    const durMs = (duration > 10 ? duration : duration * 1000) || 800;
    const delayMs = (delay > 10 ? delay : delay * 1000) || 0;
    const staggerMs = (stagger > 10 ? stagger : stagger * 1000) || 0;
    const blurPx = blur === true ? 10 : Math.max(0, Number(blur) || 0);
    const easeFn = FADE_EASINGS[ease] || FADE_EASINGS['power2.out'];
    const isNoisy = NOISE_EFFECTS.includes(effect);
    const masks = isNoisy ? targets.map(t => createNoiseMask(t, effect, initialOpacity, blurPx)) : [];

    const applyLook = (t, p) => {
      if (p >= 1) {
        t.style.opacity = '1';
        t.style.filter = '';
        t.style.transform = '';
        t.style.visibility = 'visible';
        return;
      }
      const op = initialOpacity + (1 - initialOpacity) * Math.min(1, p * 1.4);
      t.style.opacity = op.toFixed(3);
      t.style.visibility = op <= 0 ? 'hidden' : 'visible';
      if (effect === 'focus') {
        t.style.filter = `blur(${((10 + blurPx) * (1 - p)).toFixed(2)}px)`;
        t.style.transform = `scale(${(0.97 + 0.03 * p).toFixed(4)})`;
      } else {
        t.style.filter = blurPx > 0 ? `blur(${(blurPx * (1 - p)).toFixed(2)}px)` : '';
        t.style.transform = `translateY(${((1 - p) * 10).toFixed(2)}px)`;
      }
    };

    if (!isNoisy) targets.forEach(t => applyLook(t, 0));

    let rafId = 0;
    let played = false;
    const play = () => {
      if (played) return;
      played = true;
      const start = performance.now() + delayMs;
      const tick = now => {
        let done = true;
        targets.forEach((t, idx) => {
          const p = clamp01((now - (start + idx * staggerMs)) / Math.max(16, durMs));
          if (p < 1) done = false;
          const ep = easeFn(p);
          if (isNoisy) {
            masks[idx].render(ep);
            if (p >= 1) masks[idx].remove();
          } else {
            applyLook(t, ep);
          }
        });
        if (!done) rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    };

    let io = null;
    if (trigger === 'mount' || typeof IntersectionObserver === 'undefined') {
      play();
    } else {
      io = new IntersectionObserver(
        entries => {
          if (entries.some(e => e.isIntersecting)) {
            io?.disconnect();
            play();
          }
        },
        { threshold: 0.1 }
      );
      io.observe(el);
    }

    return () => {
      cancelAnimationFrame(rafId);
      io?.disconnect();
      masks.forEach(m => m.remove());
    };
  }, [effect, blur, duration, ease, delay, initialOpacity, stagger, trigger]);

  return (
    <div ref={ref} className={className} style={style}>
      {children}
    </div>
  );
};

/* ============================================================================
   2. ZERO-DEPENDENCY <ScrambledText /> (React Bits API — Decode + Hover + Burst)
   ============================================================================ */

const ScrambledText = ({
  children,
  radius = 85,
  duration = 0.95,
  speed = 0.5,
  scrambleChars = '.:',
  clickBurst = true,
  intro = true,
  className = '',
  style = {}
}) => {
  const text = typeof children === 'string' ? children : String(children ?? '');
  const rootRef = useRef(null);
  const spanRefs = useRef([]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const chars = Array.from(text);
    const pool = scrambleChars.length ? scrambleChars : '.:';
    const state = chars.map(ch => ({
      orig: ch,
      until: 0,
      lastSwap: 0
    }));

    const now0 = performance.now();
    if (intro && !reduce) {
      const durMs = duration * 1000;
      state.forEach((item, i) => {
        if (item.orig === ' ' || item.orig === '\n') return;
        const frac = i / Math.max(1, chars.length);
        item.until = now0 + 90 + durMs * (0.72 * frac + 0.28 * Math.random());
      });
    }

    let rafId = 0;
    const swapInterval = Math.max(24, Math.round(70 / Math.max(0.2, speed)));

    const tick = now => {
      rafId = 0;
      let active = false;
      for (let i = 0; i < state.length; i++) {
        const item = state[i];
        const node = spanRefs.current[i];
        if (!node || item.orig === ' ' || item.orig === '\n') continue;
        if (now < item.until) {
          active = true;
          if (now - item.lastSwap >= swapInterval) {
            item.lastSwap = now;
            node.textContent = pool[Math.floor(Math.random() * pool.length)];
          }
        } else if (node.textContent !== item.orig) {
          node.textContent = item.orig;
        }
      }
      if (active) rafId = requestAnimationFrame(tick);
    };

    const wake = () => {
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    const scrambleAt = (clientX, clientY, reach, durScale) => {
      if (reduce) return;
      const now = performance.now();
      for (let i = 0; i < state.length; i++) {
        const item = state[i];
        const node = spanRefs.current[i];
        if (!node || item.orig === ' ' || item.orig === '\n') continue;
        const rect = node.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dist = Math.hypot(clientX - cx, clientY - cy);
        if (dist < reach) {
          const end = now + duration * 1000 * durScale * (1 - dist / reach);
          if (end > item.until) item.until = end;
        }
      }
      wake();
    };

    const onMove = e => {
      if (e.pointerType === 'touch') return;
      scrambleAt(e.clientX, e.clientY, radius, 0.35);
    };
    const onDown = e => {
      if (!clickBurst) return;
      scrambleAt(e.clientX, e.clientY, radius * 1.9, 0.55);
    };

    root.addEventListener('pointermove', onMove);
    root.addEventListener('pointerdown', onDown);
    if (intro && !reduce) wake();

    return () => {
      cancelAnimationFrame(rafId);
      root.removeEventListener('pointermove', onMove);
      root.removeEventListener('pointerdown', onDown);
    };
  }, [text, radius, duration, speed, scrambleChars, clickBurst, intro]);

  return (
    <span ref={rootRef} className={className} style={style}>
      {Array.from(text).map((ch, i) => (
        <span
          key={i}
          ref={el => {
            spanRefs.current[i] = el;
          }}
        >
          {ch}
        </span>
      ))}
    </span>
  );
};

/* ============================================================================
   3. PROCEDURAL WEB AUDIO ENGINE (STUDIO SFX + 5-TRACK MOOD MUSIC PLAYER)
   ============================================================================ */

class StudioAudioEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.musicTimer = null;
    this.musicStep = 0;
    this.audioEl = null;
    this.currentTrack = null;
    this.isPlayingMusic = false;
  }
  ensure(force = false) {
    if ((!this.enabled && !force) || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }
  playClick() {
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(620, t);
    osc.frequency.exponentialRampToValueAtTime(220, t + 0.04);
    g.gain.setValueAtTime(0.045, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
    osc.connect(g).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.05);
  }
  playStep() {
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140 + Math.random() * 25, t);
    osc.frequency.exponentialRampToValueAtTime(60, t + 0.035);
    g.gain.setValueAtTime(0.02, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
    osc.connect(g).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.045);
  }
  playCoffee() {
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * 0.45);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * 0.35;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1900, t);
    filter.Q.value = 1.2;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.05, t + 0.1);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
    src.connect(filter).connect(g).connect(ctx.destination);
    src.start(t);
  }
  playMeow() {
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, t);
    osc.frequency.exponentialRampToValueAtTime(860, t + 0.14);
    osc.frequency.exponentialRampToValueAtTime(490, t + 0.38);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.07, t + 0.06);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
    osc.connect(g).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.42);
  }
  playBark() {
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime;
    [0, 0.14].forEach(offset => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(280, t + offset);
      osc.frequency.exponentialRampToValueAtTime(135, t + offset + 0.09);
      g.gain.setValueAtTime(0.001, t + offset);
      g.gain.linearRampToValueAtTime(0.05, t + offset + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t + offset + 0.1);
      osc.connect(g).connect(ctx.destination);
      osc.start(t + offset);
      osc.stop(t + offset + 0.11);
    });
  }
  playGameBlip() {
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime;
    [440, 554.37, 659.25].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, t + i * 0.055);
      g.gain.setValueAtTime(0.022, t + i * 0.055);
      g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.055 + 0.05);
      osc.connect(g).connect(ctx.destination);
      osc.start(t + i * 0.055);
      osc.stop(t + i * 0.055 + 0.055);
    });
  }
  stopMusic() {
    this.isPlayingMusic = false;
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    if (this.audioEl) {
      this.audioEl.pause();
    }
  }
  startTrack(track) {
    this.stopMusic();
    this.currentTrack = track;
    this.isPlayingMusic = true;
    this.musicStep = 0;

    if (track.audioSrc && typeof Audio !== 'undefined') {
      if (!this.audioEl) this.audioEl = new Audio();
      this.audioEl.src = track.audioSrc;
      this.audioEl.loop = true;
      this.audioEl.volume = 0.55;
      this.audioEl.play().catch(() => {});
      return;
    }

    const playChord = () => {
      if (!this.isPlayingMusic) return;
      const ctx = this.ensure(true);
      if (!ctx) return;
      const t = ctx.currentTime;
      const chord = track.chords[this.musicStep % track.chords.length];
      this.musicStep += 1;

      chord.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        osc.type = idx === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, t + idx * 0.025);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1150, t);
        gain.gain.setValueAtTime(0.0008, t + idx * 0.025);
        gain.gain.linearRampToValueAtTime(idx === 0 ? 0.03 : 0.018, t + idx * 0.025 + 0.14);
        gain.gain.exponentialRampToValueAtTime(0.0008, t + 2.05);
        osc.connect(filter).connect(gain).connect(ctx.destination);
        osc.start(t + idx * 0.025);
        osc.stop(t + 2.15);
      });
    };

    playChord();
    const beatMs = Math.round((60 / (track.bpm || 76)) * 2000);
    this.musicTimer = setInterval(playChord, beatMs);
  }
}

const studioAudio = new StudioAudioEngine();

/* ============================================================================
   4. EXACT PROJECT HIGHLIGHTS CARD COMPONENT (FIGMA MATCH)
   ============================================================================ */

const ProjectLogoSVG = ({ id }) => {
  if (id === 'mumbai-metro') {
    return (
      <div className="flex flex-col items-start">
        <svg width="24" height="24" viewBox="0 0 32 32" fill="none">
          <path d="M16 4v24" stroke="#22C55E" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M4 16h24" stroke="#3B82F6" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M7.5 7.5l17 17" stroke="#A855F7" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M24.5 7.5l-17 17" stroke="#F97316" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M11 6l10 20" stroke="#EF4444" strokeWidth="1.8" strokeLinecap="round" opacity="0.85" />
          <circle cx="16" cy="16" r="2.2" fill="#FFFFFF" />
        </svg>
        <span className="text-[6.5px] font-bold tracking-[0.06em] text-[#3F3F46] mt-0.5 leading-none">MMRC</span>
      </div>
    );
  }
  if (id === 'dmc-sampark') {
    return (
      <svg width="26" height="26" viewBox="0 0 32 32" fill="none">
        <circle cx="11" cy="7.5" r="3.2" fill="#09090B" />
        <circle cx="20.5" cy="7.5" r="3.2" fill="#09090B" />
        <path d="M7.8 12.5h6.4v10.2c-3.5 0-6.4-2.8-6.4-6.4v-3.8Z" fill="#09090B" />
        <path d="M17.3 12.5h6.4v14.2c-3.5 0-6.4-2.8-6.4-6.4v-7.8Z" fill="#09090B" />
      </svg>
    );
  }
  if (id === 'vista-erp') {
    return (
      <svg width="26" height="26" viewBox="0 0 32 32" fill="none">
        <rect x="6" y="6" width="9.5" height="9.5" rx="3.5" stroke="#0EA5E9" strokeWidth="2.1" />
        <rect x="16.5" y="6" width="9.5" height="9.5" rx="3.5" stroke="#EAB308" strokeWidth="2.1" />
        <rect x="6" y="16.5" width="9.5" height="9.5" rx="3.5" stroke="#3B82F6" strokeWidth="2.1" />
        <rect x="16.5" y="16.5" width="9.5" height="9.5" rx="3.5" stroke="#EF4444" strokeWidth="2.1" />
        <circle cx="16" cy="16" r="3.8" fill="#1E3A8A" />
      </svg>
    );
  }
  return (
    <svg width="26" height="26" viewBox="0 0 32 32" fill="none">
      <polygon points="16,4 27,12 16,28 5,12" fill="#10B981" fillOpacity="0.16" stroke="#059669" strokeWidth="2" strokeLinejoin="round" />
      <path d="M5 12h22M11 12l5-8 5 8-5 16-5-16Z" stroke="#059669" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
};

const ProjectHighlightCard = ({ project, onClick, compact = false, className = '' }) => (
  <button
    type="button"
    onClick={onClick}
    className={`group text-left flex flex-col justify-between transition-transform duration-200 hover:-translate-y-1 active:scale-[0.98] cursor-pointer select-none ${
      compact ? 'w-[104px] h-[116px] p-1.5 rounded-[14px]' : 'w-[114px] sm:w-[122px] h-[126px] sm:h-[132px] p-2 rounded-[16px]'
    } ${className}`}
    style={{
      backgroundColor: project.cardBg,
      boxShadow: '0 4px 14px -4px rgba(0,0,0,0.08), inset 0 0 0 1px rgba(0,0,0,0.04)'
    }}
  >
    <div
      className={`w-full bg-white flex items-center pl-2.5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] ${
        compact ? 'h-[54px] rounded-[10px]' : 'h-[60px] rounded-[11px]'
      }`}
    >
      <ProjectLogoSVG id={project.id} />
    </div>
    <div
      className={`font-semibold text-[#18181B] tracking-[-0.02em] leading-[1.2] whitespace-pre-line px-0.5 pb-0.5 ${
        compact ? 'text-[10.5px]' : 'text-[11.5px]'
      }`}
    >
      {project.title}
    </div>
  </button>
);

/* ============================================================================
   5. BOUNDED PROJECT HIGHLIGHTS FOLDER (NEVER OVERLAPS FIXED HEADER)
   ============================================================================ */

const ProjectFolder = ({ color = '#F2BC1B', open, onOpenChange, onSelectProject, isDark }) => {
  const rootRef = useRef(null);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = e => {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        onOpenChange(false);
      }
    };
    const onKey = e => {
      if (e.key === 'Escape') onOpenChange(false);
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, onOpenChange]);

  const toggle = () => {
    studioAudio.playClick();
    onOpenChange(!open);
  };

  // Strictly bounded arc positions so cards NEVER overlap the 64px fixed header
  const openPos = [
    { x: -168, y: -74, r: -9 },
    { x: -64, y: -88, r: -3 },
    { x: 42, y: -86, r: 3 },
    { x: 146, y: -72, r: 9 }
  ];

  const restPos = [
    { x: -18, y: 8, r: -4 },
    { x: -6, y: 4, r: -1 },
    { x: 8, y: 6, r: 2 },
    { x: 18, y: 10, r: 5 }
  ];

  return (
    <div
      ref={rootRef}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="relative w-[156px] h-[126px] select-none"
    >
      {/* Back Plate (zIndex 8 — behind liquid glass z-20) */}
      <div
        onClick={toggle}
        role="button"
        tabIndex={0}
        aria-expanded={open}
        aria-label="Toggle Project Highlights folder"
        onKeyDown={e => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggle();
          }
        }}
        className="absolute inset-0 cursor-pointer"
        style={{ zIndex: 8 }}
      >
        <svg viewBox="0 0 156 126" className="w-full h-full drop-shadow-[0_6px_14px_rgba(0,0,0,0.12)]">
          <path
            d="M0 24 Q0 14 10 14 L14 14 C20 14 21 2 29 2 L68 2 C76 2 77 14 83 14 L146 14 Q156 14 156 24 L156 116 Q156 126 146 126 L10 126 Q0 126 0 116 Z"
            fill={color}
            style={{ filter: 'brightness(0.88)' }}
          />
        </svg>
      </div>

      {/* 4 Project Cards: zIndex 10 when closed (inside pocket), zIndex 32 when open (cleanly above liquid glass z-20, below header z-50!) */}
      {PROJECTS.map((project, idx) => {
        const target = open ? openPos[idx] : restPos[idx];
        const hoverLift = !open && hovered ? -8 - idx * 2 : 0;
        return (
          <div
            key={project.id}
            className="absolute left-1/2 top-[16px] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
              zIndex: open ? 32 + idx : 10,
              transform: `translate3d(calc(-50% + ${target.x}px), ${target.y + hoverLift}px, 0) rotate(${target.r}deg) scale(${open ? 1 : 0.72})`,
              pointerEvents: open ? 'auto' : 'none'
            }}
          >
            <ProjectHighlightCard
              project={project}
              compact
              onClick={() => {
                onOpenChange(false);
                onSelectProject(project);
              }}
            />
          </div>
        );
      })}

      {/* Yellow Front Flap: ALWAYS zIndex 12 (stays behind liquid-glass z-20!) */}
      <div
        onClick={toggle}
        className="absolute left-0 right-0 bottom-0 h-[92px] rounded-[13px] cursor-pointer transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] origin-bottom"
        style={{
          zIndex: 12,
          background: `linear-gradient(160deg, ${color} 0%, ${color} 60%, rgba(0,0,0,0.08) 100%)`,
          boxShadow: 'inset 0 1.5px 0 rgba(255,255,255,0.4), inset 0 0 0 1px rgba(0,0,0,0.05)',
          transform: open
            ? 'perspective(700px) rotateX(-24deg)'
            : hovered
              ? 'perspective(700px) rotateX(-10deg)'
              : 'perspective(700px) rotateX(0deg)'
        }}
      >
        <div className="px-3.5 pt-3 text-left pointer-events-none">
          <div className="text-[11px] font-semibold text-[#1F1907] tracking-[-0.015em] leading-tight">
            Project Highlights
          </div>
          <div className="text-[9.5px] font-normal text-[#5A490B] leading-tight mt-0.5">
            {open ? 'Click any card' : '4 Projects'}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   6. VINYL RECORD PLAYER (DESKTOP FLOATING CARD + MOBILE BOTTOM SHEET)
   ============================================================================ */

const VinylRecordPlayer = ({
  track,
  isPlaying,
  progress,
  onTogglePlay,
  onPrev,
  onNext,
  onClose,
  isDark,
  variant = 'desktop'
}) => {
  const isMobile = variant === 'mobile';
  const bars = [0.35, 0.72, 0.48, 0.95, 0.62, 0.84, 0.42, 0.68, 0.36];

  return (
    <div
      className={`overflow-hidden select-none transition-all duration-300 ${
        isMobile
          ? 'w-full rounded-t-[32px] rounded-b-[26px]'
          : 'w-[248px] rounded-[30px]'
      }`}
      style={{
        background: isDark ? 'rgba(24, 24, 28, 0.92)' : 'rgba(255, 255, 255, 0.92)',
        backdropFilter: 'blur(24px) saturate(180%)',
        WebkitBackdropFilter: 'blur(24px) saturate(180%)',
        border: isDark ? '1px solid rgba(255,255,255,0.12)' : '1px solid rgba(0,0,0,0.08)',
        boxShadow: isDark
          ? '0 24px 48px -12px rgba(0,0,0,0.65)'
          : '0 24px 48px -12px rgba(0,0,0,0.16), 0 0 0 1px rgba(255,255,255,0.8) inset'
      }}
    >
      {/* Top Half: Cropped Spinning Black Vinyl + Album Art + Close Button */}
      <div className={`relative w-full overflow-hidden ${isMobile ? 'h-[190px]' : 'h-[146px]'}`}>
        <button
          type="button"
          onClick={onTogglePlay}
          title={isPlaying ? 'Pause music' : 'Play music'}
          aria-label={isPlaying ? 'Pause music' : 'Play music'}
          className={`absolute left-1/2 -translate-x-1/2 rounded-full cursor-pointer transition-transform active:scale-[0.98] ${
            isMobile ? '-top-[128px] w-[308px] h-[308px]' : '-top-[110px] w-[248px] h-[248px]'
          } ${isPlaying ? 'vinyl-spin' : ''}`}
          style={{
            background:
              'repeating-radial-gradient(circle at center, #09090B 0px, #09090B 3px, #1D1D22 3.8px, #09090B 5px)',
            boxShadow: '0 10px 24px rgba(0,0,0,0.35)'
          }}
        >
          {/* Specular vinyl sheen */}
          <span
            className="pointer-events-none absolute inset-0 rounded-full opacity-35"
            style={{
              background:
                'conic-gradient(from 40deg, transparent 0deg, rgba(255,255,255,0.38) 28deg, transparent 65deg, transparent 210deg, rgba(255,255,255,0.28) 240deg, transparent 280deg)'
            }}
          />
          {/* Centered circular album cover */}
          <span
            className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full flex items-center justify-center shadow-inner ${
              isMobile ? 'w-[126px] h-[126px]' : 'w-[96px] h-[96px]'
            }`}
            style={{ background: track.coverStyle }}
          >
            <span className="w-[10px] h-[10px] rounded-full bg-white/90 shadow" />
          </span>
        </button>

        {/* Top-Right Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close record player"
          className="absolute top-3.5 right-3.5 w-7 h-7 rounded-full bg-[#18181B]/75 hover:bg-[#18181B] text-white flex items-center justify-center transition cursor-pointer backdrop-blur-sm z-10"
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      {/* Bottom Half: Equalizer + Artist/Title + Progress + Prev/Next */}
      <div className={`relative ${isMobile ? 'px-5 pt-2 pb-5' : 'px-4 pt-1 pb-4'}`}>
        {/* Animated Waveform Equalizer */}
        <div className="flex items-center justify-center gap-[3px] h-5 mb-2">
          {bars.map((h, i) => (
            <span
              key={i}
              className={`w-[2.5px] rounded-full transition-all duration-300 ${
                isDark ? 'bg-zinc-400' : 'bg-[#D4D4D8]'
              } ${isPlaying ? 'eq-bar' : ''}`}
              style={{
                height: isPlaying ? `${Math.round(h * 18)}px` : '4px',
                animationDelay: `${i * 90}ms`
              }}
            />
          ))}
        </div>

        {/* Artist & Title */}
        <div className="text-center px-8">
          <div className={`text-[11px] font-medium truncate ${isDark ? 'text-zinc-400' : 'text-[#8E8E93]'}`}>
            {track.artist}
          </div>
          <div className="text-[14.5px] font-semibold tracking-[-0.02em] truncate mt-0.5">
            {track.title}
          </div>
        </div>

        {/* Thin Progress Bar */}
        <div className="mt-3 mx-auto w-[68px] h-[3.5px] rounded-full bg-black/10 dark:bg-white/15 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${isDark ? 'bg-white' : 'bg-[#18181B]'}`}
            style={{ width: `${Math.max(8, Math.min(100, progress * 100))}%` }}
          />
        </div>

        {/* Bottom-Left Prev & Bottom-Right Next Buttons */}
        <button
          type="button"
          onClick={onPrev}
          aria-label="Previous track"
          className={`absolute bottom-0 left-0 flex items-center justify-center rounded-tr-[20px] transition cursor-pointer ${
            isMobile ? 'w-[54px] h-[54px]' : 'w-[46px] h-[46px]'
          } ${isDark ? 'bg-white/5 hover:bg-white/10 text-zinc-200' : 'bg-[#F4F4F5] hover:bg-[#EAEAEF] text-[#18181B]'}`}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="11 17 6 12 11 7" />
            <polyline points="18 17 13 12 18 7" />
          </svg>
        </button>

        <button
          type="button"
          onClick={onNext}
          aria-label="Next track"
          className={`absolute bottom-0 right-0 flex items-center justify-center rounded-tl-[20px] transition cursor-pointer ${
            isMobile ? 'w-[54px] h-[54px]' : 'w-[46px] h-[46px]'
          } ${isDark ? 'bg-white/5 hover:bg-white/10 text-zinc-200' : 'bg-[#F4F4F5] hover:bg-[#EAEAEF] text-[#18181B]'}`}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="13 17 18 12 13 7" />
            <polyline points="6 17 11 12 6 7" />
          </svg>
        </button>
      </div>
    </div>
  );
};

/* ============================================================================
   7. 448×124 UINT32ARRAY PIXEL-ART STUDIO ENGINE (DESKTOP + MOBILE SWIPE)
   ============================================================================ */

const PW = 448;
const PH = 124;
const FLOOR_Y = 114;

const packRGBA = (r, g, b, a = 255) => ((a & 255) << 24) | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255);
const hexToU32 = hex => {
  const n = parseInt(hex.slice(1), 16);
  return packRGBA((n >> 16) & 255, (n >> 8) & 255, n & 255, 255);
};

const PAL = {
  OUTLINE: hexToU32('#26242C'),
  SHADOW: hexToU32('#D8D8DC'),
  SHADOW_NIGHT: hexToU32('#1D1D24'),
  CREAM: hexToU32('#F4F1EA'),
  CREAM_SH: hexToU32('#DDD6C8'),
  WOOD: hexToU32('#B67A4B'),
  WOOD_HI: hexToU32('#D19665'),
  WOOD_SH: hexToU32('#895632'),
  SAGE: hexToU32('#568567'),
  SAGE_HI: hexToU32('#71A382'),
  SAGE_SH: hexToU32('#3D644B'),
  STEEL: hexToU32('#B8C6D6'),
  STEEL_HI: hexToU32('#D8E2EE'),
  STEEL_SH: hexToU32('#8D9EB3'),
  DARK: hexToU32('#363844'),
  DARK_HI: hexToU32('#4E5161'),
  DARK_SH: hexToU32('#23252E'),
  NAVY: hexToU32('#3A4358'),
  NAVY_HI: hexToU32('#525E78'),
  NAVY_SH: hexToU32('#282F40'),
  LEAF: hexToU32('#5D9B51'),
  LEAF_HI: hexToU32('#82BE6D'),
  LEAF_SH: hexToU32('#3D6E37'),
  POT: hexToU32('#C77A4A'),
  POT_SH: hexToU32('#965531'),
  SCREEN_OFF: hexToU32('#14161D'),
  SCREEN_SHEEN: hexToU32('#262B38'),
  CYAN: hexToU32('#53D3F0'),
  YELLOW: hexToU32('#F6C945'),
  ORANGE: hexToU32('#E88C43'),
  ORANGE_SH: hexToU32('#B86228'),
  RED: hexToU32('#E05656'),
  PURPLE: hexToU32('#8C6AE0'),
  WHITE: hexToU32('#FFFFFF'),
  SKIN: hexToU32('#F2C29B'),
  HAIR: hexToU32('#4B3224'),
  HAIR_HI: hexToU32('#6B4A37'),
  HOODIE: hexToU32('#F2EFE8'),
  HOODIE_SH: hexToU32('#CFC9BC'),
  PANTS: hexToU32('#333642'),
  PANTS_HI: hexToU32('#4C5061'),
  RUG: hexToU32('#C2C7BC'),
  RUG_BORDER: hexToU32('#929C8A'),
  SKY_TOP: hexToU32('#5FA9F2'),
  SKY_BOT: hexToU32('#A7D6FC'),
  NIGHT_TOP: hexToU32('#182038'),
  NIGHT_BOT: hexToU32('#2A3557'),
  GRASS: hexToU32('#65B04E'),
  GRASS_HI: hexToU32('#85CE67')
};

const BAYER2 = [
  [0, 2],
  [3, 1]
];

const PIXEL_FONT = {
  '0': ['111', '101', '101', '101', '111'],
  '1': ['010', '110', '010', '010', '111'],
  '2': ['111', '001', '111', '100', '111'],
  '3': ['111', '001', '111', '001', '111'],
  '4': ['101', '101', '111', '001', '001'],
  '5': ['111', '100', '111', '001', '111'],
  '6': ['111', '100', '111', '101', '111'],
  '7': ['111', '001', '001', '010', '010'],
  '8': ['111', '101', '111', '101', '111'],
  '9': ['111', '101', '111', '001', '111'],
  ':': ['0', '1', '0', '1', '0'],
  'G': ['111', '100', '101', '101', '111'],
  '!': ['1', '1', '1', '0', '1'],
  'm': ['10101', '11111', '10101', '10001'],
  'e': ['111', '101', '110', '111'],
  'w': ['10001', '10101', '11111', '01010'],
  'a': ['011', '101', '111', '101'],
  'r': ['111', '100', '100', '100'],
  'f': ['011', '010', '111', '010'],
  'z': ['111', '001', '010', '111']
};

const PixelStudio = ({
  nightMode,
  onToggleNight,
  sfxOn,
  onToggleSfx,
  externalCommand,
  isDarkSurface,
  mobileMode = false
}) => {
  const canvasRef = useRef(null);
  const viewportRef = useRef(null);
  const trackRef = useRef(null);

  const [activeZone, setActiveZone] = useState('workstation');
  const [statusText, setStatusText] = useState('Coding at workstation');
  const [hoverPill, setHoverPill] = useState(null);

  const stateRef = useRef({
    charX: 222,
    targetX: 222,
    zone: 'workstation',
    facing: 1,
    action: 'work',
    actionTimer: 0,
    stepAccum: 0,
    catState: 'sleep',
    catTimer: 0,
    dogState: 'sleep',
    dogTimer: 0,
    sideboardLamp: true,
    bookshelfLamp: true,
    floorLamp: true,
    monitorFlash: 0,
    tvFlash: 0,
    steam: [],
    night: nightMode,
    darkBg: isDarkSurface,
    camX: 222,
    camVel: 0,
    followMode: true,
    dragging: false,
    dragStartX: 0,
    dragStartCam: 222,
    dragLastX: 0,
    dragLastT: 0,
    dragMoved: false
  });

  useEffect(() => {
    stateRef.current.night = nightMode;
  }, [nightMode]);

  useEffect(() => {
    stateRef.current.darkBg = isDarkSurface;
  }, [isDarkSurface]);

  useEffect(() => {
    studioAudio.enabled = sfxOn;
  }, [sfxOn]);

  const triggerZone = useCallback(zone => {
    const s = stateRef.current;
    studioAudio.playClick();
    s.followMode = true;
    s.camVel = 0;

    if (zone === 'cat') {
      s.catState = 'meow';
      s.catTimer = 3.2;
      studioAudio.playMeow();
      setActiveZone('cat');
      setStatusText('Petting the tabby cat');
      return;
    }
    if (zone === 'dog') {
      s.dogState = 'stretch';
      s.dogTimer = 3.4;
      studioAudio.playBark();
      setActiveZone('dog');
      setStatusText('Waking up the beagle');
      return;
    }
    if (zone === 'kitchen') {
      s.zone = 'kitchen';
      s.targetX = 82;
      setActiveZone('kitchen');
      setStatusText('Walking to kitchen for coffee');
    } else if (zone === 'workstation') {
      s.zone = 'workstation';
      s.targetX = 222;
      setActiveZone('workstation');
      setStatusText('Heading to workstation');
    } else if (zone === 'hall') {
      s.zone = 'hall';
      s.targetX = 362;
      setActiveZone('hall');
      setStatusText('Walking to hall to play games');
    }
  }, []);

  useEffect(() => {
    if (!externalCommand) return;
    triggerZone(externalCommand.zone);
  }, [externalCommand, triggerZone]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return undefined;

    const imgData = ctx.createImageData(PW, PH);
    const buf = new Uint32Array(imgData.data.buffer);
    let rafId = 0;
    let lastTime = performance.now();

    const setPx = (x, y, col) => {
      const ix = x | 0;
      const iy = y | 0;
      if (ix < 0 || ix >= PW || iy < 0 || iy >= PH) return;
      buf[iy * PW + ix] = col;
    };

    const fillRect = (x, y, w, h, col) => {
      const x0 = Math.max(0, x | 0);
      const y0 = Math.max(0, y | 0);
      const x1 = Math.min(PW, (x + w) | 0);
      const y1 = Math.min(PH, (y + h) | 0);
      for (let py = y0; py < y1; py++) {
        const row = py * PW;
        for (let px = x0; px < x1; px++) buf[row + px] = col;
      }
    };

    const pxRoundBox = (x, y, w, h, fill, hi, sh, outline = PAL.OUTLINE) => {
      const ix = x | 0;
      const iy = y | 0;
      const iw = w | 0;
      const ih = h | 0;
      for (let py = 0; py < ih; py++) {
        for (let px = 0; px < iw; px++) {
          const isCorner = (px === 0 || px === iw - 1) && (py === 0 || py === ih - 1);
          if (isCorner) continue;
          const isEdge = px === 0 || px === iw - 1 || py === 0 || py === ih - 1;
          if (isEdge) {
            setPx(ix + px, iy + py, outline);
          } else {
            let c = fill;
            if (hi && (py === 1 || px === 1)) c = hi;
            else if (sh && (py === ih - 2 || (py === ih - 3 && (px + py) % 2 === 0))) c = sh;
            setPx(ix + px, iy + py, c);
          }
        }
      }
    };

    const drawPixelText = (text, x, y, col) => {
      let cx = x | 0;
      for (let i = 0; i < text.length; i++) {
        const glyph = PIXEL_FONT[text[i]];
        if (!glyph) {
          cx += 3;
          continue;
        }
        for (let gy = 0; gy < glyph.length; gy++) {
          for (let gx = 0; gx < glyph[gy].length; gx++) {
            if (glyph[gy][gx] === '1') setPx(cx + gx, y + gy, col);
          }
        }
        cx += glyph[0].length + 1;
      }
    };

    const drawBubble = (x, y, text) => {
      const w = text.length * 4 + 6;
      const h = 10;
      pxRoundBox(x, y, w, h, PAL.WHITE, null, PAL.CREAM_SH, PAL.OUTLINE);
      setPx(x + 3, y + h, PAL.OUTLINE);
      setPx(x + 4, y + h - 1, PAL.WHITE);
      setPx(x + 4, y + h, PAL.OUTLINE);
      drawPixelText(text, x + 3, y + 3, PAL.OUTLINE);
    };

    const addWarmGlow = (cx, cy, radius, intensity) => {
      const r2 = radius * radius;
      const x0 = Math.max(0, (cx - radius) | 0);
      const x1 = Math.min(PW - 1, (cx + radius) | 0);
      const y0 = Math.max(0, (cy - radius) | 0);
      const y1 = Math.min(PH - 1, (cy + radius) | 0);
      for (let py = y0; py <= y1; py++) {
        for (let px = x0; px <= x1; px++) {
          const dx = px - cx;
          const dy = py - cy;
          const d2 = dx * dx + dy * dy;
          if (d2 >= r2) continue;
          const falloff = (1 - Math.sqrt(d2) / radius) * intensity;
          const threshold = (BAYER2[py & 1][px & 1] + 0.5) / 4;
          if (falloff <= threshold * 0.25) continue;
          const idx = py * PW + px;
          const cur = buf[idx];
          const a = (cur >>> 24) & 255;
          if (a === 0) continue;
          const r = Math.min(255, (cur & 255) + Math.round(75 * falloff));
          const g = Math.min(255, ((cur >> 8) & 255) + Math.round(56 * falloff));
          const b = Math.min(255, ((cur >> 16) & 255) + Math.round(18 * falloff));
          buf[idx] = packRGBA(r, g, b, a);
        }
      }
    };

    const drawPlant = (x, y, tall = false) => {
      pxRoundBox(x, y - 9, 10, 9, PAL.POT, PAL.ORANGE, PAL.POT_SH);
      const h = tall ? 11 : 8;
      for (let dy = 0; dy < h; dy++) {
        const span = dy < 3 ? 3 : dy < 6 ? 5 : 3;
        for (let dx = -span; dx <= span; dx++) {
          if (Math.abs(dx) === span && dy % 2 === 0) continue;
          const px = x + 5 + dx;
          const py = y - 10 - dy;
          const isEdge = Math.abs(dx) === span || dy === h - 1;
          setPx(px, py, isEdge ? PAL.OUTLINE : dx < 0 ? PAL.LEAF_HI : PAL.LEAF);
        }
      }
    };

    const drawCharacter = (cx, footY, mode, facing, time) => {
      const cw = 28;
      const ch = 44;
      const ox = Math.round(cx - cw / 2);
      const oy = Math.round(footY - ch + 2);
      const grid = new Uint32Array(cw * ch);
      const cpx = (x, y, col) => {
        const ix = (facing === 1 ? x : cw - 1 - x) | 0;
        const iy = y | 0;
        if (ix >= 1 && ix < cw - 1 && iy >= 1 && iy < ch - 1) grid[iy * cw + ix] = col;
      };
      const crect = (x, y, w, h, col) => {
        for (let py = y; py < y + h; py++) for (let px = x; px < x + w; px++) cpx(px, py, col);
      };

      const bob = mode === 'walk' ? Math.round(Math.abs(Math.sin(time * 9)) * 1.5) : 0;
      const headY = mode === 'work' ? 5 : mode === 'game' ? 9 : 4 - bob;

      crect(9, headY, 10, 7, PAL.HAIR);
      crect(8, headY + 1, 12, 5, PAL.HAIR);
      crect(10, headY + 1, 5, 2, PAL.HAIR_HI);
      crect(12, headY + 5, 7, 6, PAL.SKIN);
      crect(12, headY + 9, 6, 2, PAL.HAIR);
      cpx(16, headY + 7, PAL.OUTLINE);
      cpx(17, headY + 7, PAL.OUTLINE);

      const bodyY = headY + 11;
      crect(8, bodyY, 12, 13, PAL.HOODIE);
      crect(8, bodyY, 4, 13, PAL.HOODIE_SH);
      crect(9, bodyY, 9, 3, PAL.HOODIE_SH);

      if (mode === 'work') {
        const tap = Math.floor(time * 7) % 2;
        crect(17, bodyY + 4, 6, 3, PAL.HOODIE);
        crect(22, bodyY + 4 + tap, 3, 2, PAL.SKIN);
        crect(9, bodyY + 13, 11, 6, PAL.PANTS);
        crect(16, bodyY + 17, 4, 7, PAL.PANTS);
      } else if (mode === 'game') {
        const thumb = Math.floor(time * 6) % 2;
        crect(17, bodyY + 5, 5, 3, PAL.HOODIE);
        crect(21, bodyY + 5 + thumb, 3, 2, PAL.DARK);
        crect(9, bodyY + 12, 12, 5, PAL.PANTS);
        crect(17, bodyY + 15, 4, 6, PAL.PANTS);
      } else if (mode === 'brew' || mode === 'sip') {
        const lift = mode === 'sip' ? Math.round(Math.sin(time * 3) * 2) : 0;
        crect(17, bodyY + 4 - lift, 5, 3, PAL.HOODIE);
        crect(21, bodyY + 3 - lift, 3, 3, PAL.CREAM);
        crect(10, bodyY + 13, 4, 13, PAL.PANTS);
        crect(15, bodyY + 13, 4, 13, PAL.PANTS);
      } else {
        const stride = mode === 'walk' ? Math.round(Math.sin(time * 9) * 3) : 0;
        crect(10 - stride, bodyY + 13, 4, 13, PAL.PANTS);
        crect(15 + stride, bodyY + 13, 4, 13, PAL.PANTS_HI);
        crect(12 + stride, bodyY + 4, 4, 7, PAL.HOODIE_SH);
      }

      for (let py = 1; py < ch - 1; py++) {
        for (let px = 1; px < cw - 1; px++) {
          const v = grid[py * cw + px];
          if (v !== 0) continue;
          if (grid[py * cw + px - 1] || grid[py * cw + px + 1] || grid[(py - 1) * cw + px] || grid[(py + 1) * cw + px]) {
            setPx(ox + px, oy + py, PAL.OUTLINE);
          }
        }
      }
      for (let py = 1; py < ch - 1; py++) {
        for (let px = 1; px < cw - 1; px++) {
          const v = grid[py * cw + px];
          if (v !== 0) setPx(ox + px, oy + py, v);
        }
      }
    };

    const drawCat = (x, y, mode, time) => {
      if (mode === 'sleep') {
        pxRoundBox(x, y - 6, 15, 6, PAL.ORANGE, PAL.YELLOW, PAL.ORANGE_SH);
        setPx(x + 2, y - 7, PAL.OUTLINE);
        setPx(x + 5, y - 7, PAL.OUTLINE);
        setPx(x + 3, y - 4, PAL.OUTLINE);
        const zy = Math.floor(time * 2) % 4;
        drawPixelText('z', x + 16, y - 12 - zy, PAL.DARK_HI);
      } else {
        pxRoundBox(x, y - 10, 14, 7, PAL.ORANGE, PAL.YELLOW, PAL.ORANGE_SH);
        fillRect(x + 2, y - 4, 2, 4, PAL.OUTLINE);
        fillRect(x + 10, y - 4, 2, 4, PAL.OUTLINE);
        fillRect(x + 13, y - 13, 2, 5, PAL.ORANGE);
        drawBubble(x + 15, y - 19, 'mew!');
      }
    };

    const drawDog = (x, y, mode, time) => {
      fillRect(x - 1, y - 1, 18, 2, PAL.RUG_BORDER);
      if (mode === 'sleep') {
        pxRoundBox(x, y - 7, 16, 7, PAL.CREAM, PAL.WHITE, PAL.CREAM_SH);
        fillRect(x + 4, y - 6, 6, 4, PAL.HAIR);
        fillRect(x + 10, y - 5, 4, 3, PAL.ORANGE);
        const zy = Math.floor(time * 2) % 3;
        drawPixelText('z', x + 16, y - 12 - zy, PAL.DARK_HI);
      } else {
        pxRoundBox(x + 2, y - 10, 14, 6, PAL.CREAM, PAL.WHITE, PAL.CREAM_SH);
        fillRect(x + 5, y - 9, 5, 4, PAL.HAIR);
        fillRect(x + 11, y - 8, 5, 4, PAL.ORANGE);
        fillRect(x + 3, y - 4, 2, 4, PAL.OUTLINE);
        fillRect(x + 12, y - 4, 2, 4, PAL.OUTLINE);
        const wag = Math.floor(time * 12) % 2;
        fillRect(x + wag, y - 12, 2, 3, PAL.OUTLINE);
        drawBubble(x + 15, y - 20, 'arf!');
      }
    };

    const render = now => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const t = now / 1000;
      const s = stateRef.current;

      const dx = s.targetX - s.charX;
      if (Math.abs(dx) > 1.2) {
        const dir = Math.sign(dx);
        s.facing = dir;
        s.charX += dir * 68 * dt;
        s.action = 'walk';
        s.stepAccum += dt;
        if (s.stepAccum > 0.24) {
          s.stepAccum = 0;
          studioAudio.playStep();
        }
      } else {
        s.charX = s.targetX;
        if (s.action === 'walk') {
          if (s.zone === 'kitchen') {
            s.action = 'brew';
            s.actionTimer = 3.2;
            s.facing = -1;
            studioAudio.playCoffee();
            setStatusText('Brewing espresso in kitchen');
          } else if (s.zone === 'workstation') {
            s.action = 'work';
            s.facing = 1;
            s.monitorFlash = 0.22;
            setStatusText('Coding at workstation');
          } else if (s.zone === 'hall') {
            s.action = 'game';
            s.facing = 1;
            s.tvFlash = 0.22;
            studioAudio.playGameBlip();
            setStatusText('Gaming in the hall');
          }
        }
      }

      if (s.action === 'brew') {
        s.actionTimer -= dt;
        if (Math.random() < 0.22) s.steam.push({ x: 73 + Math.random() * 4, y: 80, life: 1 });
        if (s.actionTimer <= 0) {
          s.action = 'sip';
          setStatusText('Sipping fresh coffee');
        }
      }
      s.steam = s.steam
        .map(p => ({ ...p, y: p.y - 12 * dt, x: p.x + Math.sin(t * 5 + p.y) * 2 * dt, life: p.life - 0.7 * dt }))
        .filter(p => p.life > 0);

      if (s.catTimer > 0) {
        s.catTimer -= dt;
        if (s.catTimer <= 0) s.catState = 'sleep';
      }
      if (s.dogTimer > 0) {
        s.dogTimer -= dt;
        if (s.dogTimer <= 0) s.dogState = 'sleep';
      }
      if (s.monitorFlash > 0) s.monitorFlash = Math.max(0, s.monitorFlash - dt);
      if (s.tvFlash > 0) s.tvFlash = Math.max(0, s.tvFlash - dt);

      if (mobileMode && viewportRef.current && trackRef.current) {
        const vw = viewportRef.current.clientWidth || 360;
        const trackW = trackRef.current.offsetWidth || 1040;
        const pxPerUnit = trackW / PW;
        const minCam = vw / 2 / pxPerUnit;
        const maxCam = PW - vw / 2 / pxPerUnit;

        if (!s.dragging) {
          if (s.followMode) {
            const targetCam = s.catTimer > 0 ? 226 : s.dogTimer > 0 ? 368 : s.charX;
            s.camX += (clamp(targetCam, minCam, maxCam) - s.camX) * Math.min(1, dt * 6.5);
          } else {
            s.camX += s.camVel * dt;
            s.camVel *= Math.pow(0.06, dt);
            if (Math.abs(s.camVel) < 0.5) s.camVel = 0;
            if (s.camX < minCam) {
              s.camX += (minCam - s.camX) * Math.min(1, dt * 14);
              s.camVel *= 0.5;
            } else if (s.camX > maxCam) {
              s.camX += (maxCam - s.camX) * Math.min(1, dt * 14);
              s.camVel *= 0.5;
            }
          }
        }
        trackRef.current.style.transform = `translate3d(${(vw / 2 - s.camX * pxPerUnit).toFixed(2)}px, 0, 0)`;
      }

      buf.fill(0);
      fillRect(14, FLOOR_Y, 420, 2, s.darkBg ? PAL.SHADOW_NIGHT : PAL.SHADOW);

      // ZONE 1: KITCHEN
      drawPlant(18, FLOOR_Y, false);
      pxRoundBox(34, 86, 56, 28, PAL.SAGE, PAL.SAGE_HI, PAL.SAGE_SH);
      fillRect(33, 84, 58, 4, PAL.CREAM);
      fillRect(33, 83, 58, 1, PAL.OUTLINE);
      for (let i = 0; i < 4; i++) {
        pxRoundBox(37 + i * 13, 90, 11, 20, PAL.SAGE, PAL.SAGE_HI, PAL.SAGE_SH);
        setPx(45 + i * 13, 98, PAL.CREAM);
      }
      pxRoundBox(36, 62, 24, 3, PAL.WOOD, PAL.WOOD_HI, PAL.WOOD_SH);
      pxRoundBox(40, 56, 5, 6, PAL.CREAM, PAL.WHITE, PAL.CREAM_SH);
      pxRoundBox(48, 57, 5, 5, PAL.ORANGE, PAL.YELLOW, PAL.ORANGE_SH);
      pxRoundBox(66, 46, 16, 16, PAL.DARK, PAL.DARK_HI, PAL.DARK_SH);
      pxRoundBox(62, 60, 24, 6, PAL.DARK, PAL.DARK_HI, PAL.DARK_SH);
      pxRoundBox(68, 72, 12, 12, PAL.DARK, PAL.DARK_HI, PAL.DARK_SH);
      setPx(71, 75, s.action === 'brew' ? PAL.RED : PAL.LEAF_HI);
      s.steam.forEach(p => {
        setPx(p.x, p.y, PAL.WHITE);
        setPx(p.x + 1, p.y - 1, PAL.CREAM);
      });
      pxRoundBox(92, 52, 22, 62, PAL.STEEL, PAL.STEEL_HI, PAL.STEEL_SH);
      fillRect(93, 76, 20, 1, PAL.OUTLINE);
      fillRect(96, 62, 2, 8, PAL.DARK_HI);
      fillRect(96, 82, 2, 10, PAL.DARK_HI);
      fillRect(104, 60, 4, 4, PAL.YELLOW);
      fillRect(106, 67, 4, 4, PAL.CYAN);

      // ZONE 2: SIDEBOARD
      pxRoundBox(126, 88, 42, 24, PAL.NAVY, PAL.NAVY_HI, PAL.NAVY_SH);
      fillRect(125, 86, 44, 3, PAL.WOOD);
      fillRect(125, 85, 44, 1, PAL.OUTLINE);
      pxRoundBox(134, 58, 26, 18, PAL.WOOD, PAL.WOOD_HI, PAL.WOOD_SH);
      fillRect(136, 60, 22, 7, PAL.PURPLE);
      fillRect(136, 67, 22, 4, PAL.ORANGE);
      fillRect(136, 71, 22, 3, PAL.YELLOW);
      pxRoundBox(144, 78, 6, 8, PAL.CREAM, PAL.WHITE, PAL.CREAM_SH);
      pxRoundBox(141, 74, 12, 5, s.sideboardLamp ? PAL.YELLOW : PAL.CREAM_SH, PAL.WHITE, PAL.ORANGE);
      drawPlant(160, 86, false);

      // ZONE 3: WORKSTATION & CAT SHELF
      drawPlant(180, FLOOR_Y, false);
      fillRect(204, 24, 1, 14, PAL.OUTLINE);
      fillRect(248, 24, 1, 14, PAL.OUTLINE);
      pxRoundBox(200, 38, 54, 4, PAL.CREAM, PAL.WHITE, PAL.CREAM_SH);
      drawCat(218, 38, s.catState, t);

      pxRoundBox(254, 64, 22, 3, PAL.WOOD, PAL.WOOD_HI, PAL.WOOD_SH);
      pxRoundBox(257, 56, 4, 8, PAL.RED, PAL.ORANGE, PAL.OUTLINE);
      pxRoundBox(262, 57, 4, 7, PAL.CYAN, PAL.WHITE, PAL.OUTLINE);
      pxRoundBox(267, 55, 4, 9, PAL.YELLOW, PAL.WHITE, PAL.OUTLINE);

      pxRoundBox(194, 86, 80, 4, PAL.WOOD, PAL.WOOD_HI, PAL.WOOD_SH);
      fillRect(198, 90, 3, 24, PAL.DARK);
      fillRect(267, 90, 3, 24, PAL.DARK);
      pxRoundBox(252, 92, 12, 20, PAL.DARK, PAL.DARK_HI, PAL.DARK_SH);
      fillRect(256, 97, 4, 10, PAL.CYAN);

      pxRoundBox(212, 60, 36, 22, PAL.DARK, PAL.DARK_HI, PAL.DARK_SH);
      fillRect(228, 82, 4, 4, PAL.DARK);
      const monActive = s.action === 'work';
      if (s.monitorFlash > 0) {
        fillRect(214, 62, 32, 18, PAL.WHITE);
      } else if (monActive) {
        fillRect(214, 62, 32, 18, PAL.NAVY_SH);
        const scroll = Math.floor(t * 3) % 4;
        for (let r = 0; r < 5; r++) {
          fillRect(217, 64 + r * 3, 8 + ((r * 7 + scroll * 5) % 18), 1, r % 2 === 0 ? PAL.CYAN : PAL.YELLOW);
        }
      } else {
        fillRect(214, 62, 32, 18, PAL.SCREEN_OFF);
        for (let i = 0; i < 6; i++) setPx(216 + i, 64 + i, PAL.SCREEN_SHEEN);
        setPx(243, 78, PAL.RED);
      }

      const nowDate = new Date();
      pxRoundBox(252, 76, 21, 10, PAL.DARK, PAL.DARK_HI, PAL.DARK_SH);
      drawPixelText(
        `${String(nowDate.getHours()).padStart(2, '0')}:${String(nowDate.getMinutes()).padStart(2, '0')}`,
        254,
        79,
        PAL.CYAN
      );

      fillRect(224, 106, 2, 8, PAL.DARK);
      fillRect(218, 112, 14, 2, PAL.DARK);
      pxRoundBox(218, 96, 14, 4, PAL.DARK, PAL.DARK_HI, PAL.DARK_SH);

      // ZONE 4: BOOKSHELF
      pxRoundBox(284, 52, 32, 62, PAL.DARK, PAL.DARK_HI, PAL.DARK_SH);
      for (let row = 0; row < 4; row++) {
        const sy = 56 + row * 14;
        fillRect(286, sy + 10, 28, 2, PAL.DARK_HI);
        const colors = [PAL.RED, PAL.YELLOW, PAL.CYAN, PAL.SAGE_HI, PAL.ORANGE, PAL.PURPLE];
        for (let b = 0; b < 5; b++) {
          fillRect(288 + b * 5, sy + 2 + ((b + row) % 3), 4, 8 - ((b + row) % 3), colors[(b + row) % colors.length]);
        }
      }
      pxRoundBox(290, 44, 6, 8, s.bookshelfLamp ? PAL.YELLOW : PAL.CREAM_SH, PAL.WHITE, PAL.ORANGE);
      drawPlant(302, 52, false);

      // ZONE 5: LIVING ROOM / HALL
      fillRect(326, 62, 2, 52, PAL.DARK);
      fillRect(323, 112, 8, 2, PAL.DARK);
      pxRoundBox(322, 54, 10, 8, s.floorLamp ? PAL.YELLOW : PAL.CREAM_SH, PAL.WHITE, PAL.ORANGE);

      pxRoundBox(338, 42, 46, 30, PAL.OUTLINE, null, null);
      for (let wy = 44; wy < 70; wy++) {
        fillRect(
          340,
          wy,
          42,
          1,
          s.night ? (wy < 56 ? PAL.NIGHT_TOP : PAL.NIGHT_BOT) : wy < 56 ? PAL.SKY_TOP : PAL.SKY_BOT
        );
      }
      if (s.night) {
        setPx(346, 48, PAL.WHITE);
        setPx(356, 52, PAL.YELLOW);
        setPx(370, 47, PAL.WHITE);
        setPx(376, 54, PAL.WHITE);
        fillRect(363, 47, 3, 3, PAL.YELLOW);
      } else {
        fillRect(344, 48, 10, 3, PAL.WHITE);
        fillRect(366, 51, 11, 3, PAL.WHITE);
        fillRect(340, 64, 42, 6, PAL.GRASS);
        fillRect(348, 62, 16, 2, PAL.GRASS_HI);
      }
      fillRect(360, 43, 2, 28, PAL.DARK);

      pxRoundBox(346, 108, 44, 6, PAL.RUG, PAL.CREAM, PAL.RUG_BORDER);
      pxRoundBox(334, 82, 48, 24, PAL.CREAM, PAL.WHITE, PAL.CREAM_SH);
      pxRoundBox(332, 88, 7, 18, PAL.CREAM, PAL.WHITE, PAL.CREAM_SH);
      pxRoundBox(377, 88, 7, 18, PAL.CREAM, PAL.WHITE, PAL.CREAM_SH);

      pxRoundBox(390, 90, 28, 22, PAL.WOOD, PAL.WOOD_HI, PAL.WOOD_SH);
      pxRoundBox(392, 68, 24, 20, PAL.DARK, PAL.DARK_HI, PAL.DARK_SH);
      const tvActive = s.action === 'game';
      if (s.tvFlash > 0) {
        fillRect(394, 70, 20, 16, PAL.WHITE);
      } else if (tvActive) {
        fillRect(394, 70, 20, 16, PAL.SKY_TOP);
        fillRect(394, 82, 20, 4, PAL.GRASS);
        fillRect(398 + Math.floor((t * 14) % 12), 78 - Math.round(Math.abs(Math.sin(t * 7)) * 5), 3, 4, PAL.RED);
        fillRect(408, 74, 3, 3, PAL.YELLOW);
        drawBubble(346, 63, 'GG!');
      } else {
        fillRect(394, 70, 20, 16, PAL.SCREEN_OFF);
        for (let i = 0; i < 5; i++) setPx(396 + i, 72 + i, PAL.SCREEN_SHEEN);
        setPx(411, 84, PAL.RED);
      }

      pxRoundBox(397, 48, 14, 12, PAL.WOOD, PAL.WOOD_HI, PAL.WOOD_SH);
      fillRect(399, 50, 10, 4, PAL.PURPLE);
      fillRect(399, 54, 10, 4, PAL.ORANGE);
      drawPlant(420, FLOOR_Y, true);

      drawCharacter(s.charX, FLOOR_Y, s.action, s.facing, t);
      if (s.action === 'work') pxRoundBox(215, 91, 6, 9, PAL.DARK, PAL.DARK_HI, PAL.DARK_SH);
      drawDog(360, 111, s.dogState, t);

      const glowMult = s.night ? 1.45 : 0.65;
      if (s.sideboardLamp) addWarmGlow(147, 76, 26, glowMult);
      if (s.bookshelfLamp) addWarmGlow(293, 47, 22, glowMult);
      if (s.floorLamp) addWarmGlow(327, 58, 30, glowMult);
      if (s.action === 'brew') addWarmGlow(74, 78, 22, glowMult * 0.9);
      if (monActive) addWarmGlow(230, 72, 24, glowMult * 0.6);
      if (tvActive) addWarmGlow(404, 78, 22, glowMult * 0.6);

      ctx.putImageData(imgData, 0, 0);
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [mobileMode]);

  const getHitZone = event => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * PW;
    const y = ((event.clientY - rect.top) / rect.height) * PH;
    if (x >= 204 && x <= 254 && y >= 22 && y <= 46) return { id: 'cat', label: 'Pet cat' };
    if (x >= 352 && x <= 386 && y >= 98 && y <= 118) return { id: 'dog', label: 'Wake beagle' };
    if (x >= 138 && x <= 156 && y >= 70 && y <= 88) return { id: 'lamp-side', label: 'Toggle lamp' };
    if (x >= 286 && x <= 300 && y >= 40 && y <= 54) return { id: 'lamp-book', label: 'Toggle lamp' };
    if (x >= 318 && x <= 334 && y >= 50 && y <= 74) return { id: 'lamp-floor', label: 'Toggle lamp' };
    if (x >= 24 && x <= 118) return { id: 'kitchen', label: 'Brew coffee' };
    if (x >= 186 && x <= 278) return { id: 'workstation', label: 'Code at desk' };
    if (x >= 326 && x <= 426) return { id: 'hall', label: 'Play games' };
    return null;
  };

  const handleCanvasClick = event => {
    if (stateRef.current.dragMoved) {
      stateRef.current.dragMoved = false;
      return;
    }
    const hit = getHitZone(event);
    if (!hit) return;
    if (hit.id === 'lamp-side') {
      stateRef.current.sideboardLamp = !stateRef.current.sideboardLamp;
      studioAudio.playClick();
    } else if (hit.id === 'lamp-book') {
      stateRef.current.bookshelfLamp = !stateRef.current.bookshelfLamp;
      studioAudio.playClick();
    } else if (hit.id === 'lamp-floor') {
      stateRef.current.floorLamp = !stateRef.current.floorLamp;
      studioAudio.playClick();
    } else {
      triggerZone(hit.id);
    }
  };

  const onPointerDownMobile = e => {
    if (!mobileMode || !trackRef.current) return;
    const s = stateRef.current;
    s.dragging = true;
    s.followMode = false;
    s.dragMoved = false;
    s.dragStartX = e.clientX;
    s.dragStartCam = s.camX;
    s.dragLastX = e.clientX;
    s.dragLastT = performance.now();
    s.camVel = 0;
  };

  const onPointerMoveMobile = e => {
    if (!mobileMode || !stateRef.current.dragging || !trackRef.current) return;
    const s = stateRef.current;
    const pxPerUnit = (trackRef.current.offsetWidth || 1040) / PW;
    const dx = e.clientX - s.dragStartX;
    if (Math.abs(dx) > 6) s.dragMoved = true;
    s.camX = s.dragStartCam - dx / pxPerUnit;
    const now = performance.now();
    const dt = Math.max(8, now - s.dragLastT) / 1000;
    s.camVel = -(e.clientX - s.dragLastX) / pxPerUnit / dt;
    s.dragLastX = e.clientX;
    s.dragLastT = now;
  };

  const onPointerUpMobile = () => {
    if (!mobileMode) return;
    stateRef.current.dragging = false;
  };

  const zoneButtons = [
    {
      id: 'kitchen',
      label: 'Kitchen',
      icon: (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M17 8h1a4 4 0 1 1 0 8h-1" />
          <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" />
          <line x1="6" y1="2" x2="6" y2="4" />
          <line x1="10" y1="2" x2="10" y2="4" />
          <line x1="14" y1="2" x2="14" y2="4" />
        </svg>
      )
    },
    {
      id: 'workstation',
      label: 'Work',
      icon: (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="3" width="20" height="14" rx="2" />
          <line x1="8" y1="21" x2="16" y2="21" />
          <line x1="12" y1="17" x2="12" y2="21" />
        </svg>
      )
    },
    {
      id: 'hall',
      label: 'Hall',
      icon: (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="6" y1="12" x2="10" y2="12" />
          <line x1="8" y1="10" x2="8" y2="14" />
          <line x1="15" y1="13" x2="15.01" y2="13" />
          <line x1="18" y1="11" x2="18.01" y2="11" />
          <rect x="2" y="6" width="20" height="12" rx="4" />
        </svg>
      )
    },
    {
      id: 'cat',
      label: 'Cat',
      icon: (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 5c.67 0 1.35.09 2 .26 1.78-2 5.03-2.84 6.42-2.26 1.4.58-.42 7-.42 7 .57 1.07 1 2.24 1 3.44C21 17.9 16.97 21 12 21s-9-3.1-9-7.56c0-1.25.5-2.4 1-3.44 0 0-1.89-6.42-.5-7 1.39-.58 4.72.23 6.5 2.23A9.04 9.04 0 0 1 12 5Z" />
        </svg>
      )
    },
    {
      id: 'dog',
      label: 'Dog',
      icon: (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 5.172C10 3.782 8.423 2.679 6.5 3c-2.823.47-4.113 6.006-4 7 .08.703 1.725 1.722 3.656 1 1.261-.472 1.96-1.45 2.344-2.5" />
          <path d="M14.267 5.172c0-1.39 1.577-2.493 3.5-2.172 2.823.47 4.113 6.006 4 7-.08.703-1.725 1.722-3.656 1-1.261-.472-1.855-1.45-2.239-2.5" />
          <path d="M4.42 11.247A13.152 13.152 0 0 0 4 14.556C4 18.728 7.582 21 12 21s8-2.272 8-6.444c0-1.061-.162-2.2-.493-3.309" />
        </svg>
      )
    }
  ];

  const renderZonePill = () => (
    <div
      className={`inline-flex items-center gap-0.5 rounded-full p-1 border ${
        isDarkSurface ? 'bg-zinc-900/90 border-white/10' : 'bg-[#EFEFEF] border-black/[0.05]'
      }`}
    >
      {zoneButtons.map(btn => {
        const active = activeZone === btn.id;
        return (
          <button
            key={btn.id}
            type="button"
            onClick={() => triggerZone(btn.id)}
            title={btn.label}
            className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] font-medium transition-all cursor-pointer ${
              active
                ? isDarkSurface
                  ? 'bg-zinc-800 text-white shadow-sm'
                  : 'bg-white text-[#18181B] shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                : isDarkSurface
                  ? 'text-zinc-400 hover:text-white'
                  : 'text-[#71717A] hover:text-[#18181B]'
            }`}
          >
            {btn.icon}
            {active && <span>{btn.label}</span>}
          </button>
        );
      })}
    </div>
  );

  if (mobileMode) {
    return (
      <div className="w-full select-none flex flex-col items-center">
        <div
          ref={viewportRef}
          onPointerDown={onPointerDownMobile}
          onPointerMove={onPointerMoveMobile}
          onPointerUp={onPointerUpMobile}
          onPointerCancel={onPointerUpMobile}
          className="relative w-full overflow-hidden touch-pan-y cursor-grab active:cursor-grabbing py-1"
        >
          <div ref={trackRef} className="w-[1040px] will-change-transform">
            <canvas
              ref={canvasRef}
              width={PW}
              height={PH}
              onClick={handleCanvasClick}
              className="block w-[1040px] h-[288px]"
              style={{ imageRendering: 'pixelated' }}
              aria-label="Swipeable interactive pixel art studio"
            />
          </div>
        </div>
        <div className="mt-1">{renderZonePill()}</div>
      </div>
    );
  }

  return (
    <footer className="w-full select-none relative z-10">
      <div className="relative mx-auto w-full max-w-[840px] px-4">
        <canvas
          ref={canvasRef}
          width={PW}
          height={PH}
          onMouseMove={e => {
            const hit = getHitZone(e);
            if (!hit) return setHoverPill(null);
            const rect = canvasRef.current.getBoundingClientRect();
            setHoverPill({ label: hit.label, x: e.clientX - rect.left, y: e.clientY - rect.top });
          }}
          onMouseLeave={() => setHoverPill(null)}
          onClick={handleCanvasClick}
          className="block w-full aspect-[448/124] cursor-pointer"
          style={{ imageRendering: 'pixelated' }}
          aria-label="Interactive pixel art studio diorama"
        />
        {hoverPill && (
          <div
            className="pointer-events-none absolute z-30 -translate-x-1/2 -translate-y-full rounded-full bg-[#18181B]/90 px-2.5 py-1 text-[10.5px] font-medium text-white shadow-md backdrop-blur-sm"
            style={{ left: hoverPill.x, top: Math.max(22, hoverPill.y - 8) }}
          >
            {hoverPill.label}
          </div>
        )}
      </div>

      <div
        className={`w-full px-6 md:px-14 pb-5 pt-2.5 flex items-center justify-between gap-3 text-[11.5px] ${
          isDarkSurface ? 'text-zinc-400' : 'text-[#52525B]'
        }`}
      >
        <div className="flex items-center gap-2 min-w-[170px]">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#22C55E]" />
          </span>
          <span className="font-medium tracking-[-0.01em]">{statusText}</span>
        </div>

        {renderZonePill()}

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleSfx}
            className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-[11.5px] font-medium border transition-colors cursor-pointer ${
              isDarkSurface
                ? 'bg-zinc-900/90 border-white/10 text-zinc-200 hover:bg-zinc-800'
                : 'bg-[#F2F2F4] border-black/[0.06] text-[#18181B] hover:bg-[#E7E7EA]'
            } ${!sfxOn ? 'opacity-50' : ''}`}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
              {sfxOn ? <path d="M15.54 8.46a5 5 0 0 1 0 7.07" /> : <line x1="23" y1="9" x2="17" y2="15" />}
            </svg>
            <span>SFX</span>
          </button>

          <button
            type="button"
            onClick={onToggleNight}
            className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-[11.5px] font-medium border transition-colors cursor-pointer ${
              nightMode
                ? 'bg-[#18181B] border-white/15 text-white'
                : isDarkSurface
                  ? 'bg-zinc-900/90 border-white/10 text-zinc-200 hover:bg-zinc-800'
                  : 'bg-[#F2F2F4] border-black/[0.06] text-[#18181B] hover:bg-[#E7E7EA]'
            }`}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              {nightMode ? (
                <>
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
                </>
              ) : (
                <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
              )}
            </svg>
            <span>{nightMode ? 'Day' : 'Night'}</span>
          </button>
        </div>
      </div>
    </footer>
  );
};

/* ============================================================================
   8. EDITORIAL KNOWLEDGE BASE (WITH PROJECT CARDS SUPPORT)
   ============================================================================ */

function resolveEditorialResponse(query) {
  const q = query.toLowerCase();

  // Specific project queries
  const matchedProject = PROJECTS.find(
    p => q.includes(p.id.replace('-', ' ')) || q.includes(p.flatTitle.toLowerCase()) || (p.id === 'mumbai-metro' && q.includes('metro'))
  );
  if (matchedProject) {
    return {
      showProjectCards: true,
      paragraphs: [matchedProject.summary],
      followUps: ['What are the key projects of Palak?', "What's his story?"],
      studioZone: 'workstation'
    };
  }

  // General work / key projects queries -> show pastel project cards right inside chat!
  if (q.includes('project') || q.includes('work') || q.includes('portfolio') || q.includes('case stud')) {
    return {
      showProjectCards: true,
      paragraphs: [
        "Here are Palak's key shipped projects across civic transit, enterprise LIMS, and B2B marketplaces. Tap any card above to dive into its story."
      ],
      followUps: ['Who is Palak, really?', "What's his story?"],
      studioZone: 'workstation'
    };
  }

  if (q.includes('who is palak')) {
    return {
      paragraphs: [
        "Palak Pitroda is a product designer based in Gujarat, India. He's spent around 7 years working across digital products, with 5+ years focused on UI/UX and product design. He enjoys turning complicated workflows into experiences that feel simple, useful and human. Outside the pixels, he's curious about visual storytelling, new ideas and how things work."
      ],
      followUps: ['Explore his work', "What's his story?"],
      studioZone: 'workstation'
    };
  }

  if (q.includes('story')) {
    return {
      paragraphs: [
        "Palak's journey started with a deep curiosity for how visual craft and human psychology intersect. Over 7+ years, he moved from visual storytelling into end-to-end product design and frontend engineering.",
        'Today, he builds cohesive design systems, AI-native interfaces, and tactile web experiences—prototyping directly in React, Canvas, and CSS so the shipped product matches the vision.'
      ],
      followUps: ['What are the key projects of Palak?', 'What makes him different from other designers?'],
      studioZone: 'workstation'
    };
  }

  if (q.includes('different') || q.includes('bridge')) {
    return {
      paragraphs: [
        'Most handoffs lose the subtle 1% of craft—spring curves, optical spacing, and edge-case states. Because Palak designs and engineers in the same loop, he prototypes directly in real code.'
      ],
      followUps: ['What are the key projects of Palak?', 'Who is Palak, really?'],
      studioZone: 'workstation'
    };
  }

  if (q.includes('coffee') || q.includes('espresso')) {
    return {
      paragraphs: [
        'Sending Palak straight to the sage-green kitchen counter to pull a fresh espresso shot. Watch the pixel steam rise while he takes a quick break from the monitor.'
      ],
      followUps: ['Tell me about the cat & beagle', 'What are the key projects of Palak?'],
      studioZone: 'kitchen'
    };
  }

  if (q.includes('cat') || q.includes('beagle') || q.includes('pet')) {
    return {
      paragraphs: [
        'The studio is supervised by two pixel companions: an orange tabby cat napping on the warm overhead LED bar above the workstation, and a tricolor beagle claiming the sage-bordered living room rug.'
      ],
      followUps: ['Brew a coffee in the studio', 'Play some music on the vinyl'],
      studioZone: 'cat'
    };
  }

  if (q.includes('music') || q.includes('vinyl') || q.includes('track')) {
    return {
      paragraphs: [
        'Dropped the needle on the studio vinyl player! You can switch between 5 mood tracks using the « and » buttons, or pause anytime from the mini vinyl icon in the header.'
      ],
      followUps: ['What are the key projects of Palak?', 'Who is Palak, really?'],
      openPlayer: true
    };
  }

  return {
    paragraphs: [
      'Palak Pitroda is a Product Designer & Engineer based in Gujarat, India with 7+ years across digital products. He turns complex workflows into tactile, human-centered interfaces.'
    ],
    followUps: ['What are the key projects of Palak?', "What's his story?"],
    studioZone: 'workstation'
  };
}

/* ============================================================================
   9. MAIN APP COMPONENT
   ============================================================================ */

export default function App() {
  const [activeNav, setActiveNav] = useState('ask');
  const [activeNav, setActiveNav] = useState('ask');
const [workProjectId, setWorkProjectId] = useState('');
const [workResetKey, setWorkResetKey] = useState(0);

const openWork = (slug = '') => {
  studioAudio.playClick();
  setActiveNav('work');
  setWorkProjectId(slug);
  setWorkResetKey((k) => k + 1);
  setFolderOpen(false);
  setMobileMenuOpen(false);
  window.scrollTo({ top: 0, behavior: 'smooth' });
};
  const [scrolled, setScrolled] = useState(false);

  const [surfaceId, setSurfaceId] = useState('light');
  const [accentColor, setAccentColor] = useState('#F2BC1B');
  const [glassBlur, setGlassBlur] = useState(20);
  const [appearanceOpen, setAppearanceOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [folderOpen, setFolderOpen] = useState(false);

  // Vinyl Record Player State
  const [playerOpen, setPlayerOpen] = useState(false);
  const [miniPlayerOpen, setMiniPlayerOpen] = useState(false);
  const [trackIndex, setTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [trackProgress, setTrackProgress] = useState(0.28);

  // Ask / Chat State
  const [promptMode, setPromptMode] = useState('Personal');
  const [inputValue, setInputValue] = useState('');
  const [activeQuestion, setActiveQuestion] = useState('');
  const [resultData, setResultData] = useState(null);
  const [answerVersion, setAnswerVersion] = useState(0);

  const [mobileSuggestionsOpen, setMobileSuggestionsOpen] = useState(false);
  const [mobileCatMenuOpen, setMobileCatMenuOpen] = useState(false);

  const [nightMode, setNightMode] = useState(false);
  const [sfxOn, setSfxOn] = useState(true);
  const [studioCommand, setStudioCommand] = useState(null);

  const surface = SURFACES.find(s => s.id === surfaceId) || SURFACES[0];
  const isDark = surface.dark;
  const hasResult = Boolean(activeQuestion);
  const currentTrack = MUSIC_TRACKS[trackIndex];
  const showHeaderVinyl = isPlaying || activeNav !== 'ask';

  // Track scroll for fixed header progressive blur
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Music progress bar ticker
  useEffect(() => {
    if (!isPlaying) return undefined;
    const id = setInterval(() => {
      setTrackProgress(p => (p >= 1 ? 0 : p + 0.008));
    }, 500);
    return () => clearInterval(id);
  }, [isPlaying]);

  useEffect(() => {
    const onKey = e => {
      if (e.key === 'Escape') {
        setAppearanceOpen(false);
        setMobileMenuOpen(false);
        setMobileSuggestionsOpen(false);
        setMobileCatMenuOpen(false);
        setMiniPlayerOpen(false);
        setPlayerOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      studioAudio.stopMusic();
    };
  }, []);

  const playTrackByIndex = useCallback(idx => {
    const next = (idx + MUSIC_TRACKS.length) % MUSIC_TRACKS.length;
    setTrackIndex(next);
    setTrackProgress(0.06);
    setIsPlaying(true);
    studioAudio.startTrack(MUSIC_TRACKS[next]);
  }, []);

  const togglePlayPause = useCallback(() => {
    if (isPlaying) {
      studioAudio.stopMusic();
      setIsPlaying(false);
    } else {
      setIsPlaying(true);
      studioAudio.startTrack(MUSIC_TRACKS[trackIndex]);
    }
  }, [isPlaying, trackIndex]);

  const handleOpenVinyl = useCallback(() => {
    studioAudio.playClick();
    setFolderOpen(false);
    setPlayerOpen(true);
    if (!isPlaying) {
      setIsPlaying(true);
      studioAudio.startTrack(MUSIC_TRACKS[trackIndex]);
    }
  }, [isPlaying, trackIndex]);

  const submitPrompt = useCallback(
    rawText => {
      const text = rawText.trim();
      if (!text) return;
      studioAudio.playClick();
      setMobileSuggestionsOpen(false);
      setMobileCatMenuOpen(false);
      setFolderOpen(false);
      setPlayerOpen(false);
      setInputValue('');
      setActiveQuestion(text);

      const response = resolveEditorialResponse(text);
      setResultData(response);
      setAnswerVersion(v => v + 1);
      if (response.studioZone) {
        setStudioCommand({ zone: response.studioZone, ts: Date.now() });
      }
      if (response.openPlayer) {
        setPlayerOpen(true);
        if (!isPlaying) {
          setIsPlaying(true);
          studioAudio.startTrack(MUSIC_TRACKS[trackIndex]);
        }
      }
    },
    [isPlaying, trackIndex]
  );

  const handleRestart = useCallback(() => {
    studioAudio.playClick();
    setActiveQuestion('');
    setResultData(null);
    setInputValue('');
    setFolderOpen(false);
    setPlayerOpen(false);
    setMobileSuggestionsOpen(false);
    setActiveNav('ask');
  }, []);

  const handleNavSelect = id => {
    else if (id === 'work')
  openWork('');
    studioAudio.playClick();
    setMobileMenuOpen(false);
    setMiniPlayerOpen(false);
    const link = PAGE_LINKS[id];
    if (link) {
      window.location.href = link;
      return;
    }
    if (id === 'ask') {
      handleRestart();
    } else {
      setActiveNav(id);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // EXACT 4 HEADER NAV ITEMS MATCHING FIGMA SCREENSHOT
  const navItems = useMemo(
    () => [
      {
        id: 'ask',
        label: 'Ask',
        icon: (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2.5C6.8 2.5 2.5 6.4 2.5 11.2c0 2.7 1.35 5.1 3.45 6.65-.12 1.35-.65 2.65-1.45 3.6a.5.5 0 0 0 .45.82c2.1-.2 3.9-.92 5.15-1.85.62.12 1.25.18 1.9.18 5.2 0 9.5-3.9 9.5-8.7S17.2 2.5 12 2.5Zm0 4.2 1.2 2.75 2.75 1.2-2.75 1.2L12 14.6l-1.2-2.75-2.75-1.2 2.75-1.2L12 6.7Z" />
          </svg>
        )
      },
      {
        id: 'work',
        label: 'Work',
        icon: (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 6V4.5A2.5 2.5 0 0 1 11.5 2h1A2.5 2.5 0 0 1 15 4.5V6" />
            <path d="M5 10.5A5.5 5.5 0 0 1 10.5 5h3A5.5 5.5 0 0 1 19 10.5V19a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-8.5Z" />
            <rect x="8.2" y="12.5" width="7.6" height="5.8" rx="1.6" />
            <line x1="8.5" y1="15.2" x2="15.5" y2="15.2" />
            <path d="M5 14H3.5a1 1 0 0 0-1 1v2.5a1 1 0 0 0 1 1H5" />
            <path d="M19 14h1.5a1 1 0 0 1 1 1v2.5a1 1 0 0 1-1 1H19" />
          </svg>
        )
      },
      {
        id: 'about',
        label: 'About',
        icon: (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <circle cx="12" cy="7.5" r="4" />
            <path d="M4.5 20.5c0-3.8 3.36-6.5 7.5-6.5s7.5 2.7 7.5 6.5a1 1 0 0 1-1 1h-13a1 1 0 0 1-1-1Z" />
          </svg>
        )
      },
      {
        id: 'updates',
        label: 'Updates',
        icon: (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M5.5 5h13a1.5 1.5 0 0 1 1.25 2.33L16.8 12l2.95 4.67A1.5 1.5 0 0 1 18.5 19h-13A2.5 2.5 0 0 1 3 16.5v-9A2.5 2.5 0 0 1 5.5 5Zm1.75 3.5a1 1 0 0 0-1 1v1.5a.75.75 0 0 0 1.5 0v-.75h.75a.75.75 0 0 0 0-1.5H7.25Z" />
          </svg>
        )
      }
    ],
    []
  );

  const renderCategoryIcon = cat => {
    if (cat === 'Personal') {
      return (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <path d="M8 14s1.5 2 4 2 4-2 4-2" />
          <line x1="9" y1="9" x2="9.01" y2="9" />
          <line x1="15" y1="9" x2="15.01" y2="9" />
        </svg>
      );
    }
    if (cat === 'Work') {
      return (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="7" width="20" height="14" rx="2" />
          <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
        </svg>
      );
    }
    return (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="3" />
        <path d="M12 2v3M12 19v3M4.93 4.93l2.12 2.12M16.95 16.95l2.12 2.12M2 12h3M19 12h3M4.93 19.07l2.12-2.12M16.95 7.05l2.12-2.12" />
      </svg>
    );
  };

  const renderPromptIcon = type => {
    if (type === 'head') {
      return (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="10" r="7" />
          <path d="M10.5 8.5a1.5 1.5 0 1 1 2.2 1.3c-.5.3-.7.6-.7 1.2" />
          <circle cx="12" cy="13.5" r=".5" fill="currentColor" />
          <path d="M9 21h6" />
        </svg>
      );
    }
    if (type === 'portrait') {
      return (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="4" y="3" width="16" height="18" rx="2" />
          <circle cx="12" cy="10" r="2.5" />
          <path d="M8 17c.8-1.8 2.2-2.5 4-2.5s3.2.7 4 2.5" />
        </svg>
      );
    }
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="7" width="18" height="13" rx="2" />
        <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      </svg>
    );
  };

  const liquidGlassStyle = {
    background: isDark
      ? 'linear-gradient(155deg, rgba(28, 29, 34, 0.74) 0%, rgba(22, 23, 27, 0.60) 55%, rgba(28, 29, 34, 0.72) 100%)'
      : 'linear-gradient(155deg, rgba(255, 255, 255, 0.74) 0%, rgba(255, 255, 255, 0.56) 55%, rgba(255, 255, 255, 0.70) 100%)',
    backdropFilter: `blur(${glassBlur}px) saturate(190%)`,
    WebkitBackdropFilter: `blur(${glassBlur}px) saturate(190%)`,
    border: isDark ? '1px solid rgba(255,255,255,0.12)' : '1px solid rgba(255,255,255,0.88)',
    boxShadow: isDark
      ? 'inset 0 1px 1px rgba(255,255,255,0.14), 0 16px 40px -12px rgba(0,0,0,0.45)'
      : 'inset 0 1.5px 1px rgba(255,255,255,0.92), inset 0 -1px 2px rgba(0,0,0,0.03), 0 14px 38px -12px rgba(0,0,0,0.08), 0 0 0 1px rgba(0,0,0,0.07)'
  };

  const renderFolderAndVinyl = () => (
    <div className="relative flex items-end">
      {/* Peeking Black Vinyl Record (zIndex 6) */}
      <button
        type="button"
        onClick={handleOpenVinyl}
        title="Open Vinyl Record Player"
        aria-label="Open Vinyl Record Player"
        className={`absolute -right-[40px] top-[6px] w-[112px] h-[112px] rounded-full cursor-pointer transition-transform duration-300 hover:translate-x-2 ${
          isPlaying ? 'vinyl-spin' : ''
        }`}
        style={{
          zIndex: 6,
          background:
            'repeating-radial-gradient(circle at center, #111113 0px, #111113 2px, #202025 2.5px, #111113 3.5px)',
          boxShadow: '0 8px 20px rgba(0,0,0,0.22), inset 0 0 0 1px rgba(255,255,255,0.08)'
        }}
      >
        <span
          className="pointer-events-none absolute inset-0 rounded-full opacity-35"
          style={{
            background:
              'conic-gradient(from 40deg, transparent 0deg, rgba(255,255,255,0.45) 28deg, transparent 65deg, transparent 210deg, rgba(255,255,255,0.3) 240deg, transparent 280deg)'
          }}
        />
        <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[36px] h-[36px] rounded-full bg-[#DC2626] flex items-center justify-center shadow-inner">
          <span className="w-[7px] h-[7px] rounded-full bg-[#111113]" />
        </span>
      </button>

      {/* Bounded Project Highlights Folder */}
      <ProjectFolder
        color={accentColor}
        open={folderOpen}
        onOpenChange={setFolderOpen}
        isDark={isDark}
        onItemClick={(item, index) => {
  const slugs = ['mumbai-metro', 'dmc-sampark', 'vista-erp', 'gemxstore'];
  openWork(item.slug || slugs[index] || '');}
      />
    </div>
  );

  const renderAppearanceControls = () => (
    <div className="space-y-4">
      <div>
        <div className="text-[11px] font-medium opacity-60 mb-1.5">Surface</div>
        <div className="grid grid-cols-2 gap-1.5">
          {SURFACES.map(s => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSurfaceId(s.id)}
              className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[11.5px] font-medium border transition cursor-pointer ${
                surfaceId === s.id
                  ? 'border-current ring-1 ring-current/20'
                  : isDark
                    ? 'border-white/10 hover:bg-white/5'
                    : 'border-black/[0.07] hover:bg-black/[0.03]'
              }`}
            >
              <span className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0" style={{ backgroundColor: s.bg }} />
              <span className="truncate">{s.name}</span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="text-[11px] font-medium opacity-60 mb-1.5">Folder Accent</div>
        <div className="flex items-center gap-2.5">
          {ACCENTS.map(a => (
            <button
              key={a.id}
              type="button"
              title={a.name}
              onClick={() => setAccentColor(a.color)}
              className={`w-7 h-7 rounded-full border-2 transition-transform cursor-pointer ${
                accentColor === a.color ? 'scale-110 border-current' : 'border-transparent hover:scale-105'
              }`}
              style={{ backgroundColor: a.color }}
            />
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between text-[11px] font-medium opacity-60 mb-1.5">
          <span>Glass Blur</span>
          <span>{glassBlur}px</span>
        </div>
        <input
          type="range"
          min="10"
          max="30"
          value={glassBlur}
          onChange={e => setGlassBlur(Number(e.target.value))}
          className="w-full accent-[#18181B] cursor-pointer"
        />
      </div>
    </div>
  );

  // Header Mini Vinyl Control (visible whenever music is playing OR on Work/About/Updates)
  const renderHeaderMiniVinyl = () =>
    showHeaderVinyl && (
      <div className="relative">
        <button
          type="button"
          onClick={() => {
            studioAudio.playClick();
            setMiniPlayerOpen(v => !v);
          }}
          title={`Music: ${currentTrack.title}`}
          aria-label="Toggle mini vinyl music player"
          className={`w-9 h-9 rounded-full flex items-center justify-center transition-transform hover:scale-105 cursor-pointer ${
            isPlaying ? 'vinyl-spin' : ''
          }`}
          style={{
            background:
              'repeating-radial-gradient(circle at center, #111113 0px, #111113 1.8px, #27272A 2.4px, #111113 3.2px)',
            boxShadow: '0 4px 12px rgba(0,0,0,0.18)'
          }}
        >
          <span className="w-3.5 h-3.5 rounded-full flex items-center justify-center" style={{ background: currentTrack.coverStyle }}>
            <span className="w-1 h-1 rounded-full bg-white" />
          </span>
        </button>

        {miniPlayerOpen && (
          <div
            className={`absolute left-0 mt-2.5 w-[236px] rounded-2xl p-3.5 border shadow-xl backdrop-blur-xl z-50 ${
              isDark ? 'bg-zinc-900/92 border-white/15 text-zinc-100' : 'bg-white/92 border-black/[0.08] text-[#18181B]'
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <div className="min-w-0">
                <div className="text-[10px] font-medium uppercase tracking-wider opacity-55">{currentTrack.mood}</div>
                <div className="text-[13px] font-semibold truncate">{currentTrack.title}</div>
                <div className="text-[11px] opacity-65 truncate">{currentTrack.artist}</div>
              </div>
              <button
                type="button"
                onClick={togglePlayPause}
                className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center cursor-pointer ${
                  isDark ? 'bg-white text-black' : 'bg-[#18181B] text-white'
                }`}
                aria-label={isPlaying ? 'Pause' : 'Play'}
              >
                {isPlaying ? (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                    <rect x="6" y="4" width="4" height="16" rx="1" />
                    <rect x="14" y="4" width="4" height="16" rx="1" />
                  </svg>
                ) : (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                    <polygon points="6 4 20 12 6 20 6 4" />
                  </svg>
                )}
              </button>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-current/10 text-[11px] font-medium">
              <button type="button" onClick={() => playTrackByIndex(trackIndex - 1)} className="hover:opacity-70 cursor-pointer">
                « Prev
              </button>
              <span className="opacity-50">
                {trackIndex + 1} / {MUSIC_TRACKS.length}
              </span>
              <button type="button" onClick={() => playTrackByIndex(trackIndex + 1)} className="hover:opacity-70 cursor-pointer">
                Next »
              </button>
            </div>
          </div>
        )}
      </div>
    );

  return (
    <div
      className="min-h-screen flex flex-col justify-between overflow-x-hidden transition-colors duration-300"
      style={{
        backgroundColor: surface.bg,
        color: isDark ? '#F4F4F5' : '#18181B',
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
      }}
    >
      <style>{`
        @keyframes spinVinyl {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .vinyl-spin { animation: spinVinyl 4.5s linear infinite; }

        @keyframes eqBounce {
          0%, 100% { transform: scaleY(0.35); }
          50% { transform: scaleY(1); }
        }
        .eq-bar {
          animation: eqBounce 0.72s ease-in-out infinite;
          transform-origin: center;
        }
      `}</style>

      {/* ====================================================================
          FIXED MASTER HEADER (DESKTOP + MOBILE) WITH SCROLL BLUR
         ==================================================================== */}
      <header
        className={`fixed top-0 inset-x-0 z-50 h-[68px] transition-all duration-300 ${
          scrolled
            ? isDark
              ? 'bg-[#121316]/72 backdrop-blur-xl border-b border-white/[0.08]'
              : 'bg-[#F8F8F8]/72 backdrop-blur-xl border-b border-black/[0.06]'
            : 'bg-transparent'
        }`}
      >
        {/* Desktop Header Inner */}
        <div className="hidden md:flex h-full w-full px-14 items-center justify-between">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleRestart}
              title="Return to Ask / Home"
              className={`w-9 h-9 rounded-full transition-transform hover:scale-105 cursor-pointer ${
                isDark ? 'bg-zinc-700' : 'bg-[#EAEAEA]'
              }`}
              aria-label="Reset to Home"
            />
            {renderHeaderMiniVinyl()}
          </div>

          <nav className="flex items-center gap-5" aria-label="Primary navigation">
            {navItems.map(item => {
              const active = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavSelect(item.id)}
                  className={`flex items-center gap-1.5 rounded-full transition-all cursor-pointer ${
                    active
                      ? isDark
                        ? 'bg-zinc-800 text-white px-3.5 py-1.5 text-[13px] font-medium'
                        : 'bg-[#EAEAEA] text-[#18181B] px-3.5 py-1.5 text-[13px] font-medium'
                      : isDark
                        ? 'p-1.5 text-zinc-400 hover:text-white'
                        : 'p-1.5 text-[#27272A] hover:opacity-70'
                  }`}
                >
                  {item.icon}
                  {active && <span>{item.label}</span>}
                </button>
              );
            })}
          </nav>

          <div className="relative">
            <button
              type="button"
              onClick={() => {
                studioAudio.playClick();
                setAppearanceOpen(v => !v);
              }}
              title="Appearance"
              aria-label="Appearance settings"
              className={`p-2 rounded-full transition-colors cursor-pointer ${
                isDark ? 'text-zinc-400 hover:text-white hover:bg-white/10' : 'text-[#71717A] hover:text-[#18181B] hover:bg-black/5'
              }`}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="3" width="15" height="6" rx="1.5" />
                <path d="M17 6h2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-7v3" />
                <rect x="10" y="15" width="4" height="6" rx="1" />
              </svg>
            </button>

            {appearanceOpen && (
              <div
                className={`absolute right-0 mt-2 w-[268px] rounded-2xl p-4 shadow-xl border backdrop-blur-xl z-50 ${
                  isDark ? 'bg-zinc-900/92 border-white/15 text-zinc-100' : 'bg-white/92 border-black/[0.08] text-[#18181B]'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[12px] font-semibold">Appearance</span>
                  <button type="button" onClick={() => setAppearanceOpen(false)} className="text-[11px] opacity-60 hover:opacity-100 cursor-pointer">
                    Done
                  </button>
                </div>
                {renderAppearanceControls()}
              </div>
            )}
          </div>
        </div>

        {/* Mobile Header Inner */}
        <div className="flex md:hidden h-full w-full px-5 items-center justify-between">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleRestart}
              className={`w-9 h-9 rounded-full active:scale-95 transition-transform cursor-pointer ${
                isDark ? 'bg-zinc-700' : 'bg-[#EAEAEA]'
              }`}
              aria-label="Return to Mobile Home"
            />
            {renderHeaderMiniVinyl()}
          </div>

          <button
            type="button"
            onClick={() => {
              studioAudio.playClick();
              setMobileMenuOpen(v => !v);
            }}
            className="p-2 rounded-full cursor-pointer"
            aria-label="Open menu"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round">
              <line x1="4" y1="7" x2="20" y2="7" />
              <line x1="4" y1="12" x2="20" y2="12" />
              <line x1="4" y1="17" x2="20" y2="17" />
            </svg>
          </button>
        </div>
      </header>

      {/* Mobile Frosted Slide-Down Menu */}
      {mobileMenuOpen && (
        <div
          className={`md:hidden fixed inset-x-4 top-[74px] z-50 rounded-3xl p-5 border shadow-2xl backdrop-blur-2xl ${
            isDark ? 'bg-zinc-900/92 border-white/15 text-zinc-100' : 'bg-white/92 border-black/[0.08] text-[#18181B]'
          }`}
        >
          <div className="flex flex-wrap gap-2 mb-5">
            {navItems.map(item => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavSelect(item.id)}
                className={`flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[13px] font-medium cursor-pointer ${
                  activeNav === item.id
                    ? isDark
                      ? 'bg-white text-black'
                      : 'bg-[#18181B] text-white'
                    : isDark
                      ? 'bg-white/10 text-zinc-200'
                      : 'bg-black/[0.05] text-[#18181B]'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </div>

          {renderAppearanceControls()}

          <div className="mt-4 pt-4 border-t border-current/10 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setSfxOn(v => !v)}
              className="rounded-full px-3.5 py-1.5 text-[12px] font-medium border border-current/15 cursor-pointer"
            >
              SFX: {sfxOn ? 'On' : 'Off'}
            </button>
            <button
              type="button"
              onClick={() => setNightMode(v => !v)}
              className="rounded-full px-3.5 py-1.5 text-[12px] font-medium border border-current/15 cursor-pointer"
            >
              Studio: {nightMode ? 'Night' : 'Day'}
            </button>
            <button type="button" onClick={() => setMobileMenuOpen(false)} className="text-[12px] font-semibold opacity-70 cursor-pointer">
              Close
            </button>
          </div>
        </div>
      )}

      {/* ====================================================================
          PLACEHOLDER PAGES FOR WORK / ABOUT / UPDATES (WHEN PAGE_LINKS IS EMPTY)
         ==================================================================== */}
      {activeNav !== 'ask' ? (
        <main className="flex-1 pt-[110px] pb-24 px-5 max-w-[760px] mx-auto w-full">
          <FadeContent key={activeNav} effect="mist" duration={0.9} trigger="mount">
            <div className="rounded-[28px] p-7 sm:p-9" style={liquidGlassStyle}>
              <div className="text-[11px] font-mono uppercase tracking-[0.08em] opacity-55 mb-2">
                {activeNav} · Page Ready to Link
              </div>
              <h1 className="text-[28px] sm:text-[34px] font-semibold tracking-[-0.03em] capitalize mb-3">
                {activeNav === 'work' ? 'Selected Work' : activeNav === 'about' ? 'About Palak' : 'Studio Updates'}
              </h1>
              <p className={`text-[15.5px] leading-[1.65] mb-6 ${isDark ? 'text-zinc-300' : 'text-[#52525B]'}`}>
                This fixed blurred header and the mini vinyl player beside the avatar stay persistent across every page. Drop your URL into{' '}
                <code className="px-1.5 py-0.5 rounded bg-black/5 dark:bg-white/10 text-[13px]">PAGE_LINKS.{activeNav}</code> at the top of{' '}
                <code className="px-1.5 py-0.5 rounded bg-black/5 dark:bg-white/10 text-[13px]">App.tsx</code> whenever your dedicated page is ready.
              </p>

              {activeNav === 'work' && (
                <div className="flex flex-wrap gap-3 mb-7">
                  {PROJECTS.map(p => (
                    <ProjectHighlightCard
                      key={p.id}
                      project={p}
                      onClick={() => {
                        setActiveNav('ask');
                        submitPrompt(`Tell me about ${p.flatTitle}`);
                      }}
                    />
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={handleRestart}
                className={`rounded-full px-5 py-2.5 text-[13px] font-medium transition cursor-pointer ${
                  isDark ? 'bg-white text-black hover:opacity-90' : 'bg-[#18181B] text-white hover:opacity-90'
                }`}
              >
                ← Back to Ask
              </button>
            </div>
          </FadeContent>
        </main>
      ) : (
        <>
          {/* ====================================================================
              DESKTOP MAIN STAGE (md:flex) — HOME, RESULT WITH CARDS & RECORD PLAYER
             ==================================================================== */}
          <div className="hidden md:flex flex-1 flex-col justify-between pt-[76px] relative">
            <main className="w-full max-w-[660px] mx-auto px-5 relative mt-6 flex-1 flex flex-col justify-center">
              <FadeContent effect="mist" duration={0.95} trigger="mount">
                <div className="relative">
                  {/* Hero Copy + Folder & Vinyl */}
                  <div className="flex items-end justify-between relative">
                    <div className="pb-4 pr-4">
                      <h1 className="text-[16.5px] font-medium tracking-[-0.02em] leading-[1.35]">
                        I'm Palak. Product Designer &amp; Engineer.
                      </h1>
                      <p className={`text-[16.5px] tracking-[-0.015em] leading-[1.35] mt-0.5 ${isDark ? 'text-zinc-400' : 'text-[#8E8E93]'}`}>
                        I build things people (&amp; designers) actually enjoy using.
                      </p>
                    </div>

                    <div className="relative shrink-0 mr-4 -mb-[38px]">{renderFolderAndVinyl()}</div>
                  </div>

                  {/* Desktop Floating Vinyl Record Player (Record player_Web.jpg) */}
                  {playerOpen && (
                    <div className="absolute -right-[46px] -top-[28px] z-[38]">
                      <FadeContent effect="focus" duration={0.35} trigger="mount">
                        <VinylRecordPlayer
                          track={currentTrack}
                          isPlaying={isPlaying}
                          progress={trackProgress}
                          onTogglePlay={togglePlayPause}
                          onPrev={() => playTrackByIndex(trackIndex - 1)}
                          onNext={() => playTrackByIndex(trackIndex + 1)}
                          onClose={() => setPlayerOpen(false)}
                          isDark={isDark}
                          variant="desktop"
                        />
                      </FadeContent>
                    </div>
                  )}

                  {/* UNIFIED LIQUID-GLASS CONTAINER (z-20) */}
                  <div
                    className={`relative z-20 rounded-[28px] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      hasResult ? 'p-6 pb-5 -mb-[108px]' : 'px-5 pt-4 pb-3.5'
                    }`}
                    style={liquidGlassStyle}
                  >
                    {/* RESULT MODE: Project Cards + <ScrambledText /> Editorial Rewrite */}
                    {hasResult && resultData && (
                      <div className="mb-5">
                        <div className="min-h-[152px]">
                          {resultData.showProjectCards && (
                            <FadeContent key={`cards-${answerVersion}`} effect="mist" duration={0.75} trigger="mount" className="mb-4">
                              <div className="flex flex-wrap gap-2.5">
                                {PROJECTS.map(p => (
                                  <ProjectHighlightCard
                                    key={p.id}
                                    project={p}
                                    compact
                                    onClick={() => submitPrompt(`Tell me about ${p.flatTitle}`)}
                                  />
                                ))}
                              </div>
                            </FadeContent>
                          )}

                          <div className="space-y-3 text-[17px] leading-[1.6] tracking-[-0.015em] font-normal">
                            {resultData.paragraphs.map((p, idx) => (
                              <p key={`${answerVersion}-${idx}`}>
                                <ScrambledText
                                  key={`${answerVersion}-${idx}`}
                                  radius={85}
                                  duration={0.9}
                                  speed={0.55}
                                  scrambleChars=".:"
                                  clickBurst
                                  intro
                                >
                                  {p}
                                </ScrambledText>
                              </p>
                            ))}
                          </div>

                          <div className="mt-4 flex flex-wrap items-center gap-2">
                            {resultData.followUps.map((f, idx) => (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => submitPrompt(f)}
                                className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-medium border transition cursor-pointer ${
                                  isDark
                                    ? 'bg-white/10 hover:bg-white/15 border-white/15 text-zinc-100'
                                    : 'bg-white/90 hover:bg-white border-black/[0.08] text-[#18181B] shadow-[0_1px_2px_rgba(0,0,0,0.04)]'
                                }`}
                              >
                                {f}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="mt-4 flex justify-end">
                          <div
                            className={`rounded-[18px] rounded-br-[6px] px-4 py-2.5 text-[14px] font-medium ${
                              isDark ? 'bg-white/12 text-white' : 'bg-[#EAEAEA]/90 text-[#18181B]'
                            }`}
                          >
                            {activeQuestion}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* INPUT BOX */}
                    <form
                      onSubmit={e => {
                        e.preventDefault();
                        submitPrompt(inputValue);
                      }}
                      className={
                        hasResult
                          ? `rounded-[22px] p-4 border ${isDark ? 'bg-zinc-900/70 border-white/10' : 'bg-white/75 border-black/[0.08]'}`
                          : 'min-h-[96px] flex flex-col justify-between'
                      }
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="text"
                          value={inputValue}
                          onChange={e => setInputValue(e.target.value)}
                          placeholder="What do you want to ask?"
                          className={`w-full bg-transparent outline-none text-[15px] tracking-[-0.01em] ${
                            isDark ? 'text-zinc-100 placeholder:text-zinc-400' : 'text-[#18181B] placeholder:text-[#7A7A82]'
                          }`}
                        />
                        {inputValue.trim().length > 0 && (
                          <button
                            type="submit"
                            aria-label="Send question"
                            className={`shrink-0 w-7 h-7 rounded-full flex items-center justify-center transition-transform hover:scale-105 cursor-pointer ${
                              isDark ? 'bg-white text-black' : 'bg-[#18181B] text-white'
                            }`}
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                              <line x1="5" y1="12" x2="19" y2="12" />
                              <polyline points="12 5 19 12 12 19" />
                            </svg>
                          </button>
                        )}
                      </div>

                      <div className="flex items-center justify-between pt-4">
                        <div className="flex items-center gap-2">
                          {['Personal', 'Work', 'Fun'].map(cat => {
                            const active = promptMode === cat;
                            return (
                              <button
                                key={cat}
                                type="button"
                                onClick={() => {
                                  studioAudio.playClick();
                                  setPromptMode(cat);
                                }}
                                className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12.5px] transition-all cursor-pointer ${
                                  active
                                    ? isDark
                                      ? 'bg-white/15 text-white font-medium border border-white/15'
                                      : 'bg-[#EBEBEB] text-[#18181B] font-medium border border-black/[0.04]'
                                    : isDark
                                      ? 'bg-white/5 hover:bg-white/10 text-zinc-400 border border-white/10'
                                      : 'bg-white/60 hover:bg-white text-[#71717A] border border-black/[0.08]'
                                }`}
                              >
                                {renderCategoryIcon(cat)}
                                <span>{cat}</span>
                              </button>
                            );
                          })}
                        </div>

                        {hasResult && (
                          <button
                            type="button"
                            onClick={handleRestart}
                            className="flex items-center gap-1.5 text-[11.5px] font-semibold tracking-wide text-[#DC2626] hover:opacity-80 transition cursor-pointer"
                          >
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                              <path d="M3 3v5h5" />
                            </svg>
                            <span>RESTART</span>
                          </button>
                        )}
                      </div>
                    </form>

                    {hasResult && (
                      <div className="mt-4 px-1 flex flex-wrap items-center gap-x-5 gap-y-2">
                        {SUGGESTED_PROMPTS[promptMode].map(item => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => submitPrompt(item.text)}
                            className={`flex items-center gap-1.5 text-[12px] tracking-[-0.01em] transition-colors cursor-pointer ${
                              item.bold
                                ? isDark
                                  ? 'text-white font-semibold'
                                  : 'text-[#18181B] font-semibold'
                                : isDark
                                  ? 'text-zinc-300 hover:text-white'
                                  : 'text-[#3F3F46] hover:text-[#18181B]'
                            }`}
                          >
                            <span className="opacity-75">{renderPromptIcon(item.icon)}</span>
                            <span>{item.text}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {!hasResult && (
                    <div className="mt-3.5 px-1 flex flex-wrap items-center gap-x-5 gap-y-2">
                      {SUGGESTED_PROMPTS[promptMode].map(item => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => submitPrompt(item.text)}
                          className={`flex items-center gap-1.5 text-[12px] tracking-[-0.01em] transition-colors cursor-pointer ${
                            item.bold
                              ? isDark
                                ? 'text-white font-semibold'
                                : 'text-[#18181B] font-semibold'
                              : isDark
                                ? 'text-zinc-400 hover:text-white'
                                : 'text-[#52525B] hover:text-[#18181B]'
                          }`}
                        >
                          <span className="opacity-75">{renderPromptIcon(item.icon)}</span>
                          <span>{item.text}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </FadeContent>
            </main>

            <PixelStudio
              nightMode={nightMode}
              onToggleNight={() => setNightMode(v => !v)}
              sfxOn={sfxOn}
              onToggleSfx={() => setSfxOn(v => !v)}
              externalCommand={studioCommand}
              isDarkSurface={isDark}
              mobileMode={false}
            />
          </div>

          {/* ====================================================================
              MOBILE VIEWS (< 768px) — STRICTLY FIXED BOTTOM DOCK (EXPANDS UPWARD)
             ==================================================================== */}
          <div className="flex md:hidden flex-1 flex-col pt-[74px] pb-[230px]">
            {!hasResult ? (
              <>
                <div className="px-5 pt-2">
                  <FadeContent effect="mist" duration={0.85} trigger="mount">
                    <h1 className="text-[17px] font-medium tracking-[-0.02em] leading-[1.35]">
                      I'm Palak. Product Designer &amp; Engineer.
                    </h1>
                    <p className={`text-[16px] tracking-[-0.015em] leading-[1.35] mt-1 ${isDark ? 'text-zinc-400' : 'text-[#8E8E93]'}`}>
                      I build things people (&amp; designers) actually enjoy using.
                    </p>
                  </FadeContent>
                </div>

                <div className="my-3">
                  <PixelStudio
                    nightMode={nightMode}
                    onToggleNight={() => setNightMode(v => !v)}
                    sfxOn={sfxOn}
                    onToggleSfx={() => setSfxOn(v => !v)}
                    externalCommand={studioCommand}
                    isDarkSurface={isDark}
                    mobileMode={true}
                  />
                </div>
              </>
            ) : (
              <div className="flex-1 px-5 pt-4 pb-6 flex flex-col justify-between">
                {resultData && (
                  <div>
                    {resultData.showProjectCards && (
                      <div className="flex gap-2.5 overflow-x-auto pb-3 mb-3 -mx-5 px-5">
                        {PROJECTS.map(p => (
                          <div key={p.id} className="shrink-0">
                            <ProjectHighlightCard
                              project={p}
                              compact
                              onClick={() => submitPrompt(`Tell me about ${p.flatTitle}`)}
                            />
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="space-y-4 text-[17px] leading-[1.6] tracking-[-0.015em]">
                      {resultData.paragraphs.map((p, idx) => (
                        <p key={`${answerVersion}-${idx}`}>
                          <ScrambledText key={`${answerVersion}-${idx}`} radius={75} duration={0.9} scrambleChars=".:" intro>
                            {p}
                          </ScrambledText>
                        </p>
                      ))}
                    </div>

                    <div className="mt-5 flex flex-wrap gap-2">
                      {resultData.followUps.map((f, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => submitPrompt(f)}
                          className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-medium border cursor-pointer ${
                            isDark ? 'bg-white/10 border-white/15 text-white' : 'bg-white border-black/[0.08] text-[#18181B]'
                          }`}
                        >
                          {f}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="mt-8 flex justify-end">
                  <div
                    className={`rounded-[18px] rounded-br-[6px] px-4 py-2.5 text-[14px] font-medium ${
                      isDark ? 'bg-white/12 text-white' : 'bg-[#EAEAEA] text-[#18181B]'
                    }`}
                  >
                    {activeQuestion}
                  </div>
                </div>
              </div>
            )}

            {/* STRICTLY FIXED BOTTOM MOBILE DOCK (NEVER SHIFTS DOWN WHEN EXPANDING!) */}
            <div className="fixed bottom-0 inset-x-0 z-30 px-4 pb-[max(12px,env(safe-area-inset-bottom))]">
              {playerOpen ? (
                /* Mobile Record Player Bottom Sheet (Record Player_mobile.png) */
                <FadeContent effect="focus" duration={0.32} trigger="mount">
                  <VinylRecordPlayer
                    track={currentTrack}
                    isPlaying={isPlaying}
                    progress={trackProgress}
                    onTogglePlay={togglePlayPause}
                    onPrev={() => playTrackByIndex(trackIndex - 1)}
                    onNext={() => playTrackByIndex(trackIndex + 1)}
                    onClose={() => setPlayerOpen(false)}
                    isDark={isDark}
                    variant="mobile"
                  />
                </FadeContent>
              ) : (
                <div className="relative">
                  {/* Folder + Vinyl tucked neatly above dock on Mobile Home */}
                  {!hasResult && (
                    <div className="flex justify-center -mb-[34px] mr-8 relative">
                      {renderFolderAndVinyl()}
                    </div>
                  )}

                  {/* Expandable Suggested Questions Drawer — Anchored UPWARD (bottom-full) so input NEVER moves down! */}
                  {mobileSuggestionsOpen && (
                    <div
                      className="absolute bottom-full inset-x-0 mb-2 rounded-[22px] p-3 space-y-1.5 z-30"
                      style={liquidGlassStyle}
                    >
                      {SUGGESTED_PROMPTS[promptMode].map(item => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => submitPrompt(item.text)}
                          className="w-full flex items-center gap-2 py-2 px-2 rounded-xl hover:bg-black/5 text-left text-[13px] font-medium cursor-pointer"
                        >
                          <span className="opacity-70">{renderPromptIcon(item.icon)}</span>
                          <span>{item.text}</span>
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Fixed Liquid-Glass Dock (z-20) */}
                  <div className="relative z-20 rounded-[28px] p-1.5" style={liquidGlassStyle}>
                    <button
                      type="button"
                      onClick={() => {
                        studioAudio.playClick();
                        setMobileSuggestionsOpen(v => !v);
                      }}
                      className="w-full flex items-center justify-between px-3.5 py-2.5 text-[13px] font-medium cursor-pointer"
                    >
                      <span className="flex items-center gap-2 truncate">
                        {renderPromptIcon('head')}
                        <span className="truncate">{hasResult ? activeQuestion : SUGGESTED_PROMPTS[promptMode][0].text}</span>
                      </span>
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className={`transition-transform ${mobileSuggestionsOpen ? 'rotate-180' : ''}`}
                      >
                        <polyline points="18 15 12 9 6 15" />
                      </svg>
                    </button>

                    <form
                      onSubmit={e => {
                        e.preventDefault();
                        submitPrompt(inputValue);
                      }}
                      className={`rounded-[22px] p-3.5 border ${
                        isDark ? 'bg-zinc-900/85 border-white/10' : 'bg-white/88 border-black/[0.06]'
                      }`}
                    >
                      <input
                        type="text"
                        value={inputValue}
                        onChange={e => setInputValue(e.target.value)}
                        placeholder="What do you want to ask?"
                        className={`w-full bg-transparent outline-none text-[15px] mb-3 ${
                          isDark ? 'text-white placeholder:text-zinc-400' : 'text-[#18181B] placeholder:text-[#7A7A82]'
                        }`}
                      />

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              studioAudio.playClick();
                              setMobileCatMenuOpen(v => !v);
                            }}
                            className={`w-10 h-10 rounded-full flex items-center justify-center cursor-pointer ${
                              isDark ? 'bg-white/10 text-white' : 'bg-[#F3F3F3] text-[#18181B]'
                            }`}
                            aria-label="Switch category"
                          >
                            {renderCategoryIcon(promptMode)}
                          </button>

                          {mobileCatMenuOpen && (
                            <div className="flex items-center gap-1 rounded-full p-1 bg-black/[0.05]">
                              {['Personal', 'Work', 'Fun'].map(cat => (
                                <button
                                  key={cat}
                                  type="button"
                                  onClick={() => {
                                    setPromptMode(cat);
                                    setMobileCatMenuOpen(false);
                                  }}
                                  className={`rounded-full px-2.5 py-1 text-[11.5px] font-medium cursor-pointer ${
                                    promptMode === cat
                                      ? isDark
                                        ? 'bg-zinc-800 text-white'
                                        : 'bg-white text-[#18181B] shadow-sm'
                                      : 'opacity-65'
                                  }`}
                                >
                                  {cat}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>

                        <div className="flex items-center gap-3">
                          {hasResult && (
                            <button
                              type="button"
                              onClick={handleRestart}
                              className="flex items-center gap-1.5 text-[11.5px] font-semibold tracking-wide text-[#DC2626] cursor-pointer"
                            >
                              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                                <path d="M3 3v5h5" />
                              </svg>
                              <span>RESTART</span>
                            </button>
                          )}

                          <button
                            type="submit"
                            aria-label="Send"
                            className={`w-10 h-10 rounded-full flex items-center justify-center cursor-pointer ${
                              isDark ? 'bg-white text-black' : 'bg-[#181818] text-white'
                            }`}
                          >
                            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                              <line x1="5" y1="12" x2="19" y2="12" />
                              <polyline points="12 5 19 12 12 19" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
