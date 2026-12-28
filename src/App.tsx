'use client';

import React, {WorkEmbed,
  Children,
  isValidElement,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState
} from 'react';

/* ============================================================================
   1. REACT BITS <Folder /> COMPONENT
      Shared-context layering: NO `isolate`, NO `perspective` on wrapper,
      NO `z-index` on wrapper. `perspective()` is prepended to each child's
      transform so:
        - Back plate / shadow: zIndex 8
        - Closed documents:    zIndex 10
        - Front flap:          zIndex 12  (ALWAYS behind liquid-glass zIndex 20)
        - Open documents:      zIndex 35  (pop out cleanly ABOVE liquid-glass!)
        - Out / Drag / Focus:  zIndex 55 / 70 / 90
   ============================================================================ */

const TAU = Math.PI * 2;
const STEP = 1 / 240;
const MAX_ITEMS = 6;
const DEFAULT_ITEMS = [{ title: 'Brand guidelines' }, { title: 'Launch plan' }, { title: 'Moodboard' }];

const FLAP_REST = [
  { x: 0.16, rise: 0, r: 3 },
  { x: -0.17, rise: 0.05, r: -3.5 },
  { x: 0, rise: 0.1, r: 0.5 },
  { x: 0.25, rise: 0.08, r: 5 },
  { x: -0.25, rise: 0.09, r: -5.5 },
  { x: 0.08, rise: 0.12, r: 1.5 }
];
const SPREAD_TURN = [5, -6, 4, -5, 6, -4];
const SPREAD_DROP = [0.03, -0.04, 0.04, -0.02, 0.03, -0.04];
const DROP_TURN = [-6, 4, -3, 7, -5, 3];
const FLAP_ANGLES = { open: -64, receive: -30, peek: -15, rest: 0 };
const LAYERS = { open: 35, out: 55, drag: 70, focus: 90 };

const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const parseColor = (() => {
  let context = null;
  const cache = new Map();
  return value => {
    const key = String(value);
    if (cache.has(key)) return cache.get(key);
    let rgb = [242, 188, 27];
    if (typeof document !== 'undefined') {
      context ??= document.createElement('canvas').getContext('2d', { willReadFrequently: true });
      if (context) {
        context.clearRect(0, 0, 1, 1);
        context.fillStyle = '#f2bc1b';
        context.fillStyle = key;
        context.fillRect(0, 0, 1, 1);
        rgb = Array.from(context.getImageData(0, 0, 1, 1).data.slice(0, 3));
      }
    }
    cache.set(key, rgb);
    return rgb;
  };
})();

const mixRgb = (rgb, target, amount) => rgb.map((channel, i) => Math.round(channel + (target[i] - channel) * amount));
const rgbString = rgb => `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
const luma = rgb => (0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]) / 255;

const multiply = (a, b) => {
  const out = new Array(16);
  for (let col = 0; col < 4; col++) {
    for (let row = 0; row < 4; row++) {
      out[col * 4 + row] =
        a[row] * b[col * 4] + a[4 + row] * b[col * 4 + 1] + a[8 + row] * b[col * 4 + 2] + a[12 + row] * b[col * 4 + 3];
    }
  }
  return out;
};

const chain = (...list) => list.reduce(multiply);
const move = (x, y, z = 0) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1];
const stretch = (x, y) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];

const turnX = degrees => {
  const r = (degrees * Math.PI) / 180;
  const c = Math.cos(r);
  const s = Math.sin(r);
  return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1];
};

const turnY = degrees => {
  const r = (degrees * Math.PI) / 180;
  const c = Math.cos(r);
  const s = Math.sin(r);
  return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1];
};

const turnZ = degrees => {
  const r = (degrees * Math.PI) / 180;
  const c = Math.cos(r);
  const s = Math.sin(r);
  return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
};

const toCss = (m, depth) =>
  `perspective(${depth}px) matrix3d(${m.map(v => (Math.abs(v) < 1e-7 ? 0 : Number(v.toFixed(6)))).join(', ')})`;

const measureFolder = (scale, labelWidth, hasLabel, tabPosition) => {
  const w = 224 * scale;
  const h = 176 * scale;
  const tabH = 20 * scale;
  const r = 12 * scale;
  const shoulder = tabH * 0.75;
  const frontTop = tabH + h * 0.28;
  const corners = [r, r, r, r];
  const maxTab = w - corners[0] - corners[1] - shoulder * 2 - 10 * scale;
  const tabW = clamp(hasLabel ? labelWidth + 14 * scale + shoulder : w * 0.34, Math.min(w * 0.3, maxTab), maxTab);
  const tabX =
    tabPosition === 'left'
      ? corners[0] + 5 * scale + shoulder
      : tabPosition === 'center'
        ? (w - tabW) / 2
        : w - corners[1] - 5 * scale - shoulder - tabW;
  const docW = w * 0.56;
  return {
    scale,
    w,
    h,
    tabH,
    r,
    shoulder,
    corners,
    tabW,
    tabX,
    frontTop,
    frontH: tabH + h - frontTop,
    docW,
    docH: docW * 1.24
  };
};

const backPath = g => {
  const { w, h, tabX, tabW, tabH, shoulder } = g;
  const [tl, tr, br, bl] = g.corners;
  const top = tabH;
  const bottom = tabH + h;
  return [
    `M 0 ${top + tl}`,
    `Q 0 ${top} ${tl} ${top}`,
    `L ${tabX - shoulder} ${top}`,
    `C ${tabX} ${top} ${tabX} 0 ${tabX + shoulder} 0`,
    `L ${tabX + tabW - shoulder} 0`,
    `C ${tabX + tabW} 0 ${tabX + tabW} ${top} ${tabX + tabW + shoulder} ${top}`,
    `L ${w - tr} ${top}`,
    `Q ${w} ${top} ${w} ${top + tr}`,
    `L ${w} ${bottom - br}`,
    `Q ${w} ${bottom} ${w - br} ${bottom}`,
    `L ${bl} ${bottom}`,
    `Q 0 ${bottom} 0 ${bottom - bl}`,
    'Z'
  ].join(' ');
};

const THEMES = {
  dark: {
    '--folder-ground': 'rgba(0, 0, 0, 0.42)',
    '--folder-ground-soft': 'rgba(0, 0, 0, 0.26)',
    '--folder-focus': '#ffffff'
  },
  light: {
    '--folder-ground': 'rgba(24, 22, 40, 0.14)',
    '--folder-ground-soft': 'rgba(24, 22, 40, 0.08)',
    '--folder-focus': '#18181b'
  }
};

const LAYER = 'absolute top-0 left-0 origin-top-left will-change-transform';
const FACE = 'absolute inset-0 overflow-hidden';
const PAPER_SHADOW =
  '0 0 0 0.5px rgba(0, 0, 0, 0.08), 0 calc(2px * var(--folder-scale)) calc(5px * var(--folder-scale)) rgba(0, 0, 0, 0.12), 0 calc((4px + var(--folder-lift, 0) * 14px) * var(--folder-scale)) calc((10px + var(--folder-lift, 0) * 24px) * var(--folder-scale)) rgba(0, 0, 0, calc(0.10 + var(--folder-lift, 0) * 0.12))';
const FACE_LIGHT =
  'linear-gradient(rgba(255, 255, 255, var(--folder-glint, 0)), rgba(255, 255, 255, var(--folder-glint, 0))), rgba(0, 0, 0, var(--folder-dim, 0))';
const INSIDE_FILL = 'linear-gradient(180deg, var(--folder-inside-top), var(--folder-inside-bottom))';

const placeFlap = (rank, count, phase, layout, g, pointer) => {
  const rest = FLAP_REST[rank] ?? FLAP_REST[FLAP_REST.length - 1];
  const floor = g.tabH + g.h - 5 * g.scale - g.docH / 2;
  const mid = (count - 1) / 2;
  if (phase === 'open') {
    // Lift high above the folder & liquid-glass top edge so documents fan out cleanly in the foreground
    const lift = g.tabH - g.h * 0.46;
    const gap = 14 * g.scale;
    const fit = Math.min(1.02, (g.w * 2.55 - gap * (count - 1)) / (count * g.docW));
    const step = g.docW * fit + gap;
    const tidy = layout === 'row';
    return {
      x: g.w / 2 + (rank - mid) * step,
      y: lift + (tidy ? 0 : SPREAD_DROP[rank] * g.h * 0.7),
      z: 0,
      r: tidy ? 0 : SPREAD_TURN[rank] * 0.65,
      ry: 0,
      s: fit
    };
  }
  const part = phase === 'receive' ? 1.7 : phase === 'peek' ? 1.3 : 1;
  const x = g.w / 2 + rest.x * g.w * part;
  if (phase === 'rest') return { x, y: floor - rest.rise * g.h, z: 0, r: rest.r, ry: 0, s: 1 };
  const near = phase === 'peek' && pointer != null ? Math.max(0, 1 - Math.abs(pointer - x) / (g.w * 0.32)) : 0;
  const rise = rest.rise + (phase === 'receive' ? 0.03 : 0.11);
  return { x, y: floor - rise * g.h - near * near * g.h * 0.09, z: 0, r: rest.r * 1.6, ry: 0, s: 1 };
};

const ProjectDocCard = ({ item, isFocused }) => (
  <div className="box-border flex h-full w-full flex-col justify-between p-2.5 bg-white text-[#18181B] select-none">
    <div>
      {/* Mini colorful visual thumbnail */}
      <div
        className="w-full rounded-[5px] mb-1.5 relative overflow-hidden flex items-end p-1.5"
        style={{
          height: isFocused ? '44%' : '42%',
          background: item.thumbBg || 'linear-gradient(135deg, #F4F4F5, #E4E4E7)'
        }}
      >
        <span className="inline-block rounded-full bg-white/90 px-1.5 py-0.5 text-[7px] font-semibold tracking-tight text-[#18181B] shadow-sm">
          {item.tag || 'Case Study'}
        </span>
      </div>
      <div className="text-[9.5px] font-semibold leading-[1.2] tracking-[-0.015em] text-[#18181B] truncate">
        {item.title}
      </div>
      <div className="text-[7.5px] leading-[1.3] text-[#71717A] mt-0.5 line-clamp-2">
        {item.description}
      </div>
    </div>
    <div className="flex items-center justify-between pt-1 border-t border-black/[0.06]">
      <span className="text-[7px] font-medium text-[#A1A1AA]">{item.year || '2025'}</span>
      <span className="text-[7.5px] font-semibold text-[#18181B]">{isFocused ? 'Esc to close' : 'View →'}</span>
    </div>
  </div>
);

const Folder = ({
  items,
  label,
  frontContent,
  color = '#F2BC1B',
  paperColor = '#ffffff',
  tabPosition = 'left',
  layout = 'spread',
  size = 0.72,
  openOn = 'click',
  open,
  defaultOpen = false,
  onOpenChange,
  onItemClick,
  onItemDrop,
  draggable = true,
  zoomOnClick = true,
  peek = true,
  intro = true,
  tilt = 0.5,
  bounce = 0.4,
  speed = 1,
  closeOnOutsideClick = true,
  theme = 'light',
  className = '',
  style,
  children
}) => {
  const rootRef = useRef(null);
  const backRef = useRef(null);
  const frontRef = useRef(null);
  const groundRef = useRef(null);
  const itemRefs = useRef([]);
  const measureRef = useRef(null);
  const engineRef = useRef(null);
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const [labelWidth, setLabelWidth] = useState(0);
  const [outside, setOutside] = useState([]);
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const isControlled = open !== undefined;
  const isOpen = isControlled ? Boolean(open) : internalOpen;

  const entries = useMemo(() => {
    const custom = Children.toArray(children).filter(isValidElement);
    const source = custom.length ? custom : items?.length ? items : DEFAULT_ITEMS;
    return source.slice(0, MAX_ITEMS);
  }, [children, items]);
  const count = entries.length;

  const scale = Math.max(0.3, Number(size) || 1);
  const g = measureFolder(scale, labelWidth, Boolean(label), tabPosition);
  const total = g.tabH + g.h;

  useIsomorphicLayoutEffect(() => {
    const node = measureRef.current;
    if (!node) return undefined;
    let active = true;
    const measure = () => {
      if (active) setLabelWidth(node.offsetWidth);
    };
    measure();
    document.fonts?.ready.then(measure);
    return () => {
      active = false;
    };
  }, [label, scale]);

  const setOpen = useCallback(
    next => {
      const value = typeof next === 'function' ? next(isOpen) : next;
      if (!isControlled) setInternalOpen(value);
      if (value !== isOpen) onOpenChange?.(value);
    },
    [isControlled, isOpen, onOpenChange]
  );

  const setOpenRef = useRef(setOpen);
  setOpenRef.current = setOpen;

  const rgb = parseColor(color);
  const paper = parseColor(paperColor);
  const backTone = mixRgb(rgb, [0, 0, 0], 0.14);
  const insideTop = rgbString(mixRgb(rgb, [0, 0, 0], 0.06));
  const insideBottom = rgbString(backTone);

  const settingsRef = useRef(null);
  settingsRef.current = {
    open: isOpen,
    layout,
    openOn,
    peek,
    intro,
    draggable,
    zoomOnClick,
    closeOnOutsideClick,
    onItemClick,
    onItemDrop,
    tilt: clamp(tilt, 0, 1.5),
    bounce: clamp(bounce, 0, 1),
    speed: clamp(speed, 0.2, 3),
    count,
    entries,
    depth: Math.round(Math.max(g.w, g.h) * 5),
    g
  };

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    const spring = value => ({ value, velocity: 0 });
    const state = {
      raf: 0,
      last: 0,
      ready: false,
      hovered: false,
      pressed: false,
      pointerX: 0,
      pointerY: 0,
      deskX: 0,
      deskY: 0,
      hoveredItem: -1,
      phase: 'rest',
      previous: 'rest',
      changedAt: 0,
      front: spring(0),
      rx: spring(0),
      ry: spring(0),
      lift: spring(0),
      squash: spring(1),
      items: [],
      focus: -1,
      drag: null,
      receiving: false,
      receiveUntil: 0,
      suppressClick: false,
      dropCount: 0,
      intro: { phase: 'done', start: 0, opening: false },
      appear: 1
    };

    const ensureItems = n => {
      while (state.items.length < n) {
        state.items.push({
          x: spring(0),
          y: spring(0),
          z: spring(0),
          r: spring(0),
          ry: spring(0),
          s: spring(1),
          hover: spring(0),
          mx: spring(0),
          my: spring(0),
          alpha: spring(1),
          place: 'inside',
          rank: 0,
          layer: 'inside',
          elevated: false,
          insertUntil: 0,
          outX: 0,
          outY: 0,
          outR: 0,
          outS: 1,
          outOrder: 0,
          localX: 0,
          localY: 0,
          fresh: true
        });
      }
      if (state.items.length > n) {
        state.items.length = n;
        if (state.focus >= n) {
          state.focus = -1;
          setFocusedIndex(-1);
        }
        syncOutside();
      }
    };

    const syncOutside = () => {
      const list = [];
      state.items.forEach((item, index) => {
        if (item.place === 'out') list.push(index);
      });
      setOutside(previous =>
        previous.length === list.length && previous.every((value, i) => value === list[i]) ? previous : list
      );
    };

    const integrate = (item, target, omega, zeta, dt) => {
      const k = omega * omega;
      const d = 2 * zeta * omega;
      const steps = Math.max(1, Math.ceil(dt / STEP));
      const step = dt / steps;
      for (let i = 0; i < steps; i++) {
        item.velocity += (k * (target - item.value) - d * item.velocity) * step;
        item.value += item.velocity * step;
      }
      return Math.abs(target - item.value) > 0.01 || Math.abs(item.velocity) > 0.01;
    };

    const snap = (item, value) => {
      item.value = value;
      item.velocity = 0;
    };

    const toDesk = (clientX, clientY) => {
      const box = root.getBoundingClientRect();
      const kx = root.offsetWidth / (box.width || 1);
      const ky = root.offsetHeight / (box.height || 1);
      return [(clientX - box.left) * kx, (clientY - box.top) * ky];
    };

    const overFolder = (x, y) => {
      const { g: geometry } = settingsRef.current;
      return x >= 0 && x <= geometry.w && y >= 0 && y <= geometry.tabH + geometry.h;
    };

    const velocityOf = samples => {
      if (samples.length < 2) return [0, 0];
      const first = samples[0];
      const last = samples[samples.length - 1];
      const span = Math.max(0.016, (last[0] - first[0]) / 1000);
      return [(last[1] - first[1]) / span, (last[2] - first[2]) / span];
    };

    const phaseOf = (s, time) => {
      if (s.open) return 'open';
      if (state.receiving || time < state.receiveUntil) return 'receive';
      if (s.peek && state.hovered && !state.drag?.active) return 'peek';
      return 'rest';
    };

    const place = (rank, inside, phase, s) => {
      const pointer = state.hovered ? ((state.pointerX + 1) / 2) * s.g.w : null;
      return placeFlap(rank, inside, phase, s.layout, s.g, pointer);
    };

    const frame = now => {
      state.raf = 0;
      const s = settingsRef.current;
      const { g: geometry } = s;
      ensureItems(s.count);
      const time = now / 1000;
      const dt = state.last ? Math.min(0.05, (now - state.last) / 1000) : 1 / 60;
      state.last = now;
      const zeta = reduce ? 1 : 1 - 0.72 * s.bounce;
      const frontOmega = TAU * 2 * s.speed;
      const itemOmega = TAU * 2.1 * s.speed;
      const soft = TAU * 1.6 * s.speed;
      const phase = phaseOf(s, time);
      if (phase !== state.phase) {
        state.previous = state.phase;
        state.phase = phase;
        state.changedAt = now;
      }
      const elapsed = (now - state.changedAt) / 1000;
      let busy = time < state.receiveUntil;

      const ranks = [];
      state.items.forEach((item, index) => {
        if (item.place === 'inside') ranks.push(index);
      });
      const inside = ranks.length;
      ranks.forEach((index, rank) => {
        state.items[index].rank = rank;
      });
      if (state.focus >= 0 && phase !== 'open' && state.items[state.focus]?.place === 'inside') {
        state.focus = -1;
        setFocusedIndex(-1);
      }

      const closing = state.previous === 'open' && phase !== 'open';
      const frontDelay = closing && !reduce ? (0.06 + 0.03 * inside) / s.speed : 0;
      const frontPhase = elapsed < frontDelay ? state.previous : phase;
      const frontTarget = FLAP_ANGLES[frontPhase];

      if (!state.ready) {
        state.ready = true;
        snap(state.front, frontTarget);
        state.items.forEach(item => {
          const slot = place(item.rank, inside, phase, s);
          snap(item.x, slot.x);
          snap(item.y, slot.y);
          snap(item.z, slot.z);
          snap(item.r, slot.r);
          snap(item.ry, slot.ry);
          snap(item.s, slot.s);
          snap(item.alpha, 1);
          snap(item.hover, 0);
          item.fresh = false;
        });
      }

      busy = integrate(state.front, frontTarget, frontOmega, zeta, dt) || busy;
      if (state.front.value > 0) {
        state.front.value = -state.front.value;
        state.front.velocity = -state.front.velocity * (0.2 + 0.35 * s.bounce);
      }
      if (elapsed < frontDelay) busy = true;

      const engaged = state.hovered && !reduce;
      busy = integrate(state.rx, engaged ? -state.pointerY * 7 * s.tilt : 0, soft, 1, dt) || busy;
      busy = integrate(state.ry, engaged ? state.pointerX * 9 * s.tilt : 0, soft, 1, dt) || busy;
      busy = integrate(state.lift, state.hovered && phase !== 'open' ? 1 : 0, soft, 1, dt) || busy;
      busy = integrate(state.squash, state.pressed ? 0.975 : 1, TAU * 3.2, 0.6, dt) || busy;

      const opening = phase === 'open' && state.previous !== 'open';
      const drag = state.drag?.active ? state.drag : null;
      const hover = state.hoveredItem;
      const hovering = !drag && hover >= 0 && state.items[hover] ? state.items[hover] : null;
      const lead =
        hovering && hovering.place === 'inside' && phase === 'open' ? place(hovering.rank, inside, 'open', s) : null;
      const focusScale = clamp(((geometry.tabH + geometry.h) * 1.45) / geometry.docH, 1.5, 2.3);
      const focusY = geometry.tabH - geometry.h * 0.25;

      state.items.forEach((item, index) => {
        if (item.fresh) {
          const start = place(item.rank, inside, 'rest', s);
          snap(item.x, start.x);
          snap(item.y, start.y);
          snap(item.r, start.r);
          item.fresh = false;
        }
        let target;
        let omega = itemOmega;
        let damping = zeta;
        let lift = 0;
        let magnet = false;
        if (state.focus === index) {
          target = { x: geometry.w / 2 - 40 * geometry.scale, y: focusY, z: 0, r: 0, ry: 0, s: focusScale };
          lift = 2.4;
          item.layer = 'focus';
        } else if (drag && drag.index === index) {
          const [vx] = velocityOf(drag.samples);
          target = {
            x: state.deskX + drag.grabX,
            y: state.deskY + drag.grabY,
            z: 0,
            r: clamp(vx * 0.012, -14, 14),
            ry: 0,
            s: drag.scale * 1.06
          };
          omega = TAU * 5;
          damping = 0.78;
          lift = 1.4;
          item.elevated = true;
          item.layer = 'drag';
        } else if (item.place === 'out') {
          target = { x: item.outX, y: item.outY, z: 0, r: item.outR, ry: 0, s: item.outS };
          lift = hover === index ? 1 : 0.15;
          magnet = hover === index;
          item.layer = 'out';
        } else {
          const delay = reduce
            ? 0
            : opening
              ? (0.04 + item.rank * 0.045) / s.speed
              : (item.rank * 0.03) / s.speed;
          const active = elapsed >= delay ? phase : state.previous;
          target = place(item.rank, inside, active, s);
          if (elapsed < delay) busy = true;
          if (item.insertUntil > time) {
            busy = true;
            target = { ...target, y: Math.min(target.y, geometry.frontTop - geometry.docH * 0.5 * target.s - 8 * geometry.scale) };
            item.layer = 'drag';
            lift = 0.6;
          } else {
            item.insertUntil = 0;
            item.elevated = false;
            // CRITICAL: Only elevate to 'open' (zIndex 35) when folder is open; stay 'inside' (zIndex 10) when closed!
            item.layer = active === 'open' ? 'open' : 'inside';
            if (lead && active === 'open') {
              if (hover === index) {
                target = { ...target, y: target.y - 10 * geometry.scale, r: target.r * 0.15, ry: 0, s: target.s * 1.07 };
                lift = 1.1;
                magnet = true;
              } else {
                const distance = target.x - lead.x;
                target = {
                  ...target,
                  x:
                    target.x +
                    Math.sign(distance) * 14 * geometry.scale * Math.max(0, 1 - Math.abs(distance) / (geometry.w * 1.2))
                };
                lift = 0.2;
              }
            } else if (active === 'open') {
              lift = 0.25;
            }
          }
        }
        busy = integrate(item.x, target.x, omega, damping, dt) || busy;
        busy = integrate(item.y, target.y, omega, damping, dt) || busy;
        if (item.layer === 'inside') {
          const tiltRad = (item.r.value * Math.PI) / 180;
          const reach =
            ((geometry.docW * Math.abs(Math.sin(tiltRad)) + geometry.docH * Math.abs(Math.cos(tiltRad))) * item.s.value) / 2;
          const floor = geometry.tabH + geometry.h - 2 * geometry.scale - reach;
          if (item.y.value > floor) {
            item.y.value = floor;
            if (item.y.velocity > 0) item.y.velocity *= -0.25;
          }
        }
        busy = integrate(item.z, target.z, itemOmega, zeta, dt) || busy;
        busy = integrate(item.r, target.r, omega, damping, dt) || busy;
        busy = integrate(item.ry, target.ry, itemOmega, zeta, dt) || busy;
        busy = integrate(item.s, target.s, itemOmega, zeta, dt) || busy;
        busy = integrate(item.hover, lift, itemOmega, zeta, dt) || busy;
        busy = integrate(item.mx, magnet ? item.localX * 6 * geometry.scale : 0, soft, 0.85, dt) || busy;
        busy = integrate(item.my, magnet ? item.localY * 6 * geometry.scale : 0, soft, 0.85, dt) || busy;
      });

      write();
      if (busy || drag) state.raf = requestAnimationFrame(frame);
      else state.last = 0;
    };

    const write = () => {
      const s = settingsRef.current;
      const { w, h, tabH, frontH, docW, docH, scale } = s.g;
      const pivotX = w / 2;
      const pivotY = tabH + h / 2;
      const theta = state.front.value;
      const angle = (theta * Math.PI) / 180;
      const zoom = (1 + state.lift.value * 0.012) * state.squash.value;
      const desk = chain(
        move(pivotX, pivotY),
        turnX(state.rx.value),
        turnY(state.ry.value),
        stretch(zoom, zoom),
        move(-pivotX, -pivotY)
      );

      if (backRef.current) {
        backRef.current.style.transform = toCss(desk, s.depth);
      }

      const frontMatrix = chain(desk, move(0, tabH + h, 2 * scale), turnX(theta), move(0, -frontH));
      const facing = Math.sin(angle) * 0.5 + Math.cos(angle) * 0.86;
      const light = facing / 0.86;
      const glint = clamp((light - 1) * 0.9, 0, 0.18);
      const dim = clamp((1 - light) * 0.22, 0, 0.5);

      const front = frontRef.current;
      if (front) {
        front.style.transform = toCss(frontMatrix, s.depth);
        // CRITICAL: Front flap ALWAYS stays at zIndex 12 (behind liquid glass zIndex 20)
        front.style.zIndex = '12';
        front.style.setProperty('--folder-glint', glint.toFixed(3));
        front.style.setProperty('--folder-dim', dim.toFixed(3));
      }

      if (groundRef.current) {
        groundRef.current.style.transform = toCss(multiply(desk, move(0, tabH + h)), s.depth);
        groundRef.current.style.opacity = (0.7 + state.lift.value * 0.25).toFixed(3);
      }

      const outs = state.items
        .map((item, index) => [item, index])
        .filter(([item]) => item.layer === 'out')
        .sort((a, b) => a[0].outOrder - b[0].outOrder)
        .map(([, index]) => index);

      state.items.forEach((item, index) => {
        const node = itemRefs.current[index];
        if (!node) return;
        const z = 3 * scale + item.z.value + item.hover.value * 24 * scale;
        const matrix = chain(
          desk,
          move(item.x.value + item.mx.value, item.y.value + item.my.value, z),
          turnY(item.ry.value),
          turnZ(item.r.value),
          stretch(item.s.value, item.s.value),
          move(-docW / 2, -docH / 2)
        );
        // CRITICAL LAYERING:
        // Closed inside pocket -> 10 (behind front flap 12 & behind liquid glass 20)
        // Open fanned out -> 35..40 (in front of liquid glass 20!)
        let layer = 10;
        if (item.layer === 'open') layer = LAYERS.open + (state.hoveredItem === index ? 10 : s.count - item.rank);
        if (item.layer === 'out') layer = LAYERS.out + outs.indexOf(index);
        if (item.layer === 'drag') layer = LAYERS.drag;
        if (item.layer === 'focus') layer = LAYERS.focus;

        node.style.transform = toCss(matrix, s.depth);
        node.style.zIndex = String(layer);
        node.style.setProperty('--folder-lift', clamp(item.hover.value, 0, 2.4).toFixed(3));
      });
    };

    const wake = () => {
      if (!state.raf) state.raf = requestAnimationFrame(frame);
    };

    const updateReceiving = () => {
      const drag = state.drag;
      const item = drag ? state.items[drag.index] : null;
      state.receiving = Boolean(
        drag?.active && item && (item.place === 'out' || item.elevated) && overFolder(state.deskX, state.deskY)
      );
    };

    const startDrag = drag => {
      const item = state.items[drag.index];
      if (!item) return;
      drag.active = true;
      drag.grabX = item.x.value - drag.downX;
      drag.grabY = item.y.value - drag.downY;
      drag.scale = item.place === 'out' ? item.outS : item.s.value;
      state.suppressClick = true;
      if (state.focus === drag.index) {
        state.focus = -1;
        setFocusedIndex(-1);
      }
      item.elevated = true;
      root.dataset.dragging = '';
    };

    const drop = (drag, cancelled) => {
      const s = settingsRef.current;
      const item = state.items[drag.index];
      state.receiving = false;
      delete root.dataset.dragging;
      if (!item) return;
      const time = performance.now() / 1000;
      const [vx, vy] = cancelled ? [0, 0] : velocityOf(drag.samples);
      if (overFolder(state.deskX, state.deskY)) {
        item.place = 'inside';
        if (!reduce) {
          item.insertUntil = time + 0.22 / s.speed;
          state.receiveUntil = item.insertUntil + 0.14 / s.speed;
        }
        item.elevated = false;
        syncOutside();
        s.onItemDrop?.(s.entries[drag.index], drag.index, true);
        return;
      }
      const x = state.deskX + drag.grabX + clamp(vx, -2400, 2400) * 0.08;
      const y = state.deskY + drag.grabY + clamp(vy, -2400, 2400) * 0.08;
      item.place = 'out';
      item.elevated = true;
      item.outX = x;
      item.outY = y;
      item.outR = clamp(item.r.value * 0.5 + clamp(vx, -2400, 2400) * 0.003 + DROP_TURN[drag.index % 6] * 0.6, -12, 12);
      item.outS = drag.scale;
      state.dropCount += 1;
      item.outOrder = state.dropCount;
      syncOutside();
      s.onItemDrop?.(s.entries[drag.index], drag.index, false);
    };

    const onMove = event => {
      const drag = state.drag;
      if (drag && event.pointerId === drag.id) {
        const [x, y] = toDesk(event.clientX, event.clientY);
        state.deskX = x;
        state.deskY = y;
        const now = performance.now();
        drag.samples.push([now, x, y]);
        while (drag.samples.length > 2 && now - drag.samples[0][0] > 100) drag.samples.shift();
        if (!drag.active) {
          const threshold = event.pointerType === 'touch' ? 8 : 4;
          if (Math.hypot(event.clientX - drag.clientX, event.clientY - drag.clientY) > threshold) startDrag(drag);
        }
        if (drag.active) updateReceiving();
        wake();
      }
      if (event.pointerType === 'touch') return;
      const box = root.getBoundingClientRect();
      state.pointerX = clamp(((event.clientX - box.left) / box.width) * 2 - 1, -1.5, 1.5);
      state.pointerY = clamp(((event.clientY - box.top) / box.height) * 2 - 1, -1.5, 1.5);
      const target = event.target.closest?.('[data-folder-item]');
      const index = target && root.contains(target) ? Number(target.getAttribute('data-folder-item')) : -1;
      state.hoveredItem = index;
      if (target && index >= 0 && !state.drag?.active) {
        const rect = target.getBoundingClientRect();
        const item = state.items[index];
        if (item) {
          item.localX = clamp(((event.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
          item.localY = clamp(((event.clientY - rect.top) / rect.height) * 2 - 1, -1, 1);
        }
      }
      if (!state.hovered) {
        state.hovered = true;
        if (settingsRef.current.openOn === 'hover') setOpenRef.current(true);
      }
      wake();
    };

    const onLeave = event => {
      if (event.pointerType === 'touch' || state.drag?.active) return;
      state.hovered = false;
      state.pressed = false;
      state.hoveredItem = -1;
      if (settingsRef.current.openOn === 'hover') setOpenRef.current(false);
      wake();
    };

    const onDown = event => {
      if (event.button > 0) return;
      state.suppressClick = false;
      const target = event.target.closest?.('[data-folder-item]');
      if (target && root.contains(target) && settingsRef.current.draggable) {
        const [x, y] = toDesk(event.clientX, event.clientY);
        state.deskX = x;
        state.deskY = y;
        state.drag = {
          index: Number(target.getAttribute('data-folder-item')),
          id: event.pointerId,
          clientX: event.clientX,
          clientY: event.clientY,
          downX: x,
          downY: y,
          grabX: 0,
          grabY: 0,
          scale: 1,
          active: false,
          samples: [[performance.now(), x, y]]
        };
        try {
          target.setPointerCapture(event.pointerId);
        } catch {
          state.drag.id = event.pointerId;
        }
      } else {
        state.pressed = true;
      }
      wake();
    };

    const onUp = event => {
      state.pressed = false;
      const drag = state.drag;
      if (drag && event.pointerId === drag.id) {
        state.drag = null;
        if (drag.active) drop(drag, event.type === 'pointercancel');
      }
      wake();
    };

    const onDocumentDown = event => {
      if (root.contains(event.target)) return;
      const s = settingsRef.current;
      if (state.focus >= 0) {
        state.focus = -1;
        setFocusedIndex(-1);
        wake();
      }
      if (s.open && s.closeOnOutsideClick) setOpenRef.current(false);
    };

    const onKey = event => {
      if (event.key !== 'Escape') return;
      if (state.focus >= 0) {
        state.focus = -1;
        setFocusedIndex(-1);
        wake();
        return;
      }
      const s = settingsRef.current;
      if (s.open && s.closeOnOutsideClick) setOpenRef.current(false);
    };

    root.addEventListener('pointermove', onMove);
    root.addEventListener('pointerleave', onLeave);
    root.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    document.addEventListener('pointerdown', onDocumentDown);
    document.addEventListener('keydown', onKey);

    engineRef.current = {
      wake,
      consumeClick: () => {
        if (!state.suppressClick) return false;
        state.suppressClick = false;
        return true;
      },
      interactive: index => settingsRef.current.open || state.items[index]?.place === 'out' || state.focus === index,
      select: index => {
        const s = settingsRef.current;
        if (s.zoomOnClick) {
          const next = state.focus === index ? -1 : index;
          state.focus = next;
          setFocusedIndex(next);
        }
        s.onItemClick?.(s.entries[index], index);
        wake();
      },
      blur: () => {
        if (state.focus < 0) return false;
        state.focus = -1;
        setFocusedIndex(-1);
        wake();
        return true;
      }
    };
    wake();

    return () => {
      cancelAnimationFrame(state.raf);
      root.removeEventListener('pointermove', onMove);
      root.removeEventListener('pointerleave', onLeave);
      root.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      document.removeEventListener('pointerdown', onDocumentDown);
      document.removeEventListener('keydown', onKey);
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    engineRef.current?.wake();
  });

  const toggle = () => {
    if (engineRef.current?.blur()) return;
    if (openOn === 'hover') return;
    studioAudio.playClick();
    setOpen(!isOpen);
  };

  const onItemActivate = (event, index) => {
    const engine = engineRef.current;
    if (!engine) return;
    if (engine.consumeClick()) {
      event.stopPropagation();
      return;
    }
    if (!engine.interactive(index)) return;
    event.stopPropagation();
    engine.select(index);
  };

  const vars = {
    ...(THEMES[theme] ?? THEMES.light),
    '--folder-rgb': rgb.join(', '),
    '--folder-base': rgbString(rgb),
    '--folder-front-top': rgbString(mixRgb(rgb, [255, 255, 255], 0.14)),
    '--folder-front-bottom': rgbString(mixRgb(rgb, [0, 0, 0], 0.06)),
    '--folder-inside-top': insideTop,
    '--folder-inside-bottom': insideBottom,
    '--folder-tab-ink': luma(backTone) > 0.6 ? 'rgba(0, 0, 0, 0.72)' : 'rgba(255, 255, 255, 0.92)',
    '--folder-paper': rgbString(paper),
    '--folder-w': `${g.w}px`,
    '--folder-h': `${g.h}px`,
    '--folder-tab-h': `${g.tabH}px`,
    '--folder-front-y': `${g.frontTop}px`,
    '--folder-front-h': `${g.frontH}px`,
    '--folder-r': `${g.r}px`,
    '--folder-front-radius': `${g.r}px`,
    '--folder-doc-w': `${g.docW}px`,
    '--folder-doc-h': `${g.docH}px`,
    '--folder-scale': scale,
    width: 'var(--folder-w)',
    height: 'calc(var(--folder-tab-h) + var(--folder-h))',
    ...style
  };

  const shape = backPath(g);

  return (
    <div
      ref={rootRef}
      className={`group/folder relative inline-block align-middle select-none [-webkit-tap-highlight-color:transparent] [&[data-dragging]]:cursor-grabbing [&[data-dragging]_*]:cursor-grabbing! ${className}`.trim()}
      data-open={isOpen ? '' : undefined}
      style={vars}
    >
      {/* NO isolate, NO z-index, NO perspective on stage — children participate directly in parent stacking context! */}
      <div
        className="absolute inset-0 cursor-pointer outline-none"
        role="button"
        tabIndex={0}
        aria-expanded={isOpen}
        aria-label="Project Highlights folder"
        onClick={toggle}
        onKeyDown={event => {
          if (event.target !== event.currentTarget) return;
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            toggle();
          }
        }}
      >
        {/* Ground shadow: zIndex 8 */}
        <span
          ref={groundRef}
          className={`${LAYER} pointer-events-none`}
          style={{
            zIndex: 8,
            width: 'var(--folder-w)',
            height: 'calc(var(--folder-h) * 0.14)',
            marginTop: 'calc(var(--folder-h) * -0.07)',
            borderRadius: '50%',
            background: 'var(--folder-ground)',
            filter: 'blur(calc(var(--folder-h) * 0.05))'
          }}
          aria-hidden="true"
        />

        {/* Back plate: zIndex 8 */}
        <div
          ref={backRef}
          className={LAYER}
          style={{ zIndex: 8, width: 'var(--folder-w)', height: 'calc(var(--folder-tab-h) + var(--folder-h))' }}
          aria-hidden="true"
        >
          <div className="absolute inset-0" style={{ clipPath: `path('${shape}')`, background: INSIDE_FILL }} />
        </div>

        {/* 4 Project Document Cards: zIndex 10 when closed, zIndex 35+ when open (ABOVE liquid glass z-20!) */}
        {entries.map((item, index) => {
          const interactive = isOpen || outside.includes(index);
          return (
            <div
              key={index}
              ref={node => {
                itemRefs.current[index] = node;
              }}
              className={`${LAYER} overflow-hidden outline-none`}
              style={{
                zIndex: 10,
                width: 'var(--folder-doc-w)',
                height: 'var(--folder-doc-h)',
                borderRadius: 'calc(8px * var(--folder-scale))',
                background: 'var(--folder-paper)',
                boxShadow: PAPER_SHADOW,
                cursor: draggable ? 'grab' : isOpen ? 'pointer' : undefined,
                touchAction: draggable ? 'none' : undefined
              }}
              data-folder-item={index}
              role={interactive ? 'button' : undefined}
              tabIndex={interactive ? 0 : -1}
              onClick={event => onItemActivate(event, index)}
              onKeyDown={event => {
                if (!interactive || (event.key !== 'Enter' && event.key !== ' ')) return;
                event.preventDefault();
                event.stopPropagation();
                engineRef.current?.select(index);
              }}
            >
              <ProjectDocCard item={item} isFocused={focusedIndex === index} />
            </div>
          );
        })}

        {/* Front flap: ALWAYS zIndex 12 (stays behind liquid-glass zIndex 20!) */}
        <div
          ref={frontRef}
          className={LAYER}
          style={{ zIndex: 12, width: 'var(--folder-w)', height: 'var(--folder-front-h)' }}
          aria-hidden="true"
        >
          <div
            className={FACE}
            style={{
              background:
                'linear-gradient(160deg, var(--folder-front-top) 0%, var(--folder-base) 48%, var(--folder-front-bottom) 100%)',
              boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.32), inset 0 0 0 1px rgba(255, 255, 255, 0.08)',
              borderRadius: 'var(--folder-front-radius)'
            }}
          >
            {frontContent && <div className="pointer-events-none relative z-[2] h-full w-full">{frontContent}</div>}
            <span
              className="pointer-events-none absolute inset-0 rounded-[inherit]"
              style={{ background: FACE_LIGHT }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   2. PROCEDURAL WEB AUDIO ENGINE
   ============================================================================ */

class StudioAudioEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }
  ensure() {
    if (!this.enabled || typeof window === 'undefined') return null;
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
    g.gain.setValueAtTime(0.05, t);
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
    g.gain.setValueAtTime(0.022, t);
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
  playVinylChord() {
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime;
    [261.63, 329.63, 392.0, 493.88].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t + i * 0.03);
      g.gain.setValueAtTime(0.001, t + i * 0.03);
      g.gain.linearRampToValueAtTime(0.025, t + i * 0.03 + 0.05);
      g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.03 + 0.55);
      osc.connect(g).connect(ctx.destination);
      osc.start(t + i * 0.03);
      osc.stop(t + i * 0.03 + 0.58);
    });
  }
}

const studioAudio = new StudioAudioEngine();

/* ============================================================================
   3. PIXEL SKELETON LOADER (Stepped pixel-block bars + Bayer wave + cursor)
   ============================================================================ */

const PixelSkeletonLoader = ({ isDark }) => {
  const rows = [
    [22, 14, 18, 26, 12],
    [16, 28, 12, 20, 14],
    [24, 16, 22, 18],
    [18, 26, 14, 12]
  ];

  return (
    <div className="py-1 select-none" aria-label="Composing answer">
      <div className="space-y-3">
        {rows.map((row, rIdx) => (
          <div key={rIdx} className="flex flex-wrap items-center gap-[5px]">
            {row.map((wPct, bIdx) => (
              <span
                key={bIdx}
                className={`inline-block h-[13px] rounded-[2px] pixel-skel-block ${
                  isDark ? 'bg-white/15' : 'bg-black/[0.09]'
                }`}
                style={{
                  width: `${wPct}%`,
                  animationDelay: `${(rIdx * 4 + bIdx) * 55}ms`
                }}
              />
            ))}
          </div>
        ))}
      </div>
      <div
        className={`mt-4 flex items-center gap-2 text-[11px] font-mono tracking-wide ${
          isDark ? 'text-zinc-400' : 'text-[#71717A]'
        }`}
      >
        <span className={`inline-block w-[7px] h-[11px] pixel-cursor ${isDark ? 'bg-zinc-200' : 'bg-[#18181B]'}`} />
        <span>composing...</span>
      </div>
    </div>
  );
};

/* ============================================================================
   4. 448×124 UINT32ARRAY PIXEL-ART STUDIO ENGINE
      Supports both Desktop panoramic view & Mobile swipeable auto-follow camera!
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
    // Mobile smooth swipe + auto-follow camera
    camX: 222,
    camVel: 0,
    followMode: true,
    camFocusX: 222,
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
      s.camFocusX = 226;
      studioAudio.playMeow();
      setActiveZone('cat');
      setStatusText('Petting the tabby cat');
      return;
    }
    if (zone === 'dog') {
      s.dogState = 'stretch';
      s.dogTimer = 3.4;
      s.camFocusX = 368;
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
          if (
            grid[py * cw + px - 1] ||
            grid[py * cw + px + 1] ||
            grid[(py - 1) * cw + px] ||
            grid[(py + 1) * cw + px]
          ) {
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

      // Update character movement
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
        if (Math.random() < 0.22) {
          s.steam.push({ x: 73 + Math.random() * 4, y: 80, life: 1 });
        }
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

      // Update mobile smooth camera (swipe momentum + auto-follow character)
      if (mobileMode && viewportRef.current && trackRef.current) {
        const vw = viewportRef.current.clientWidth || 360;
        const trackW = trackRef.current.offsetWidth || 1040;
        const pxPerUnit = trackW / PW;
        const minCam = vw / 2 / pxPerUnit;
        const maxCam = PW - vw / 2 / pxPerUnit;

        if (!s.dragging) {
          if (s.followMode) {
            const targetCam = s.catTimer > 0 ? 226 : s.dogTimer > 0 ? 368 : s.charX;
            const clampedTarget = clamp(targetCam, minCam, maxCam);
            s.camX += (clampedTarget - s.camX) * Math.min(1, dt * 6.5);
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
        const tx = vw / 2 - s.camX * pxPerUnit;
        trackRef.current.style.transform = `translate3d(${tx.toFixed(2)}px, 0, 0)`;
      }

      buf.fill(0);
      const shCol = s.darkBg ? PAL.SHADOW_NIGHT : PAL.SHADOW;
      fillRect(14, FLOOR_Y, 420, 2, shCol);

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
          const lw = 8 + ((r * 7 + scroll * 5) % 18);
          fillRect(217, 64 + r * 3, lw, 1, r % 2 === 0 ? PAL.CYAN : PAL.YELLOW);
        }
      } else {
        fillRect(214, 62, 32, 18, PAL.SCREEN_OFF);
        for (let i = 0; i < 6; i++) setPx(216 + i, 64 + i, PAL.SCREEN_SHEEN);
        setPx(243, 78, PAL.RED);
      }

      const nowDate = new Date();
      const hh = String(nowDate.getHours()).padStart(2, '0');
      const mm = String(nowDate.getMinutes()).padStart(2, '0');
      pxRoundBox(252, 76, 21, 10, PAL.DARK, PAL.DARK_HI, PAL.DARK_SH);
      drawPixelText(`${hh}:${mm}`, 254, 79, PAL.CYAN);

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
        const col = s.night
          ? wy < 56
            ? PAL.NIGHT_TOP
            : PAL.NIGHT_BOT
          : wy < 56
            ? PAL.SKY_TOP
            : PAL.SKY_BOT;
        fillRect(340, wy, 42, 1, col);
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
        const jx = 398 + Math.floor((t * 14) % 12);
        const jy = 78 - Math.round(Math.abs(Math.sin(t * 7)) * 5);
        fillRect(jx, jy, 3, 4, PAL.RED);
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
      if (s.action === 'work') {
        pxRoundBox(215, 91, 6, 9, PAL.DARK, PAL.DARK_HI, PAL.DARK_SH);
      }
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

  // Mobile swipe handlers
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
        {/* Swipeable horizontal viewport */}
        <div
          ref={viewportRef}
          onPointerDown={onPointerDownMobile}
          onPointerMove={onPointerMoveMobile}
          onPointerUp={onPointerUpMobile}
          onPointerCancel={onPointerUpMobile}
          className="relative w-full overflow-hidden touch-pan-y cursor-grab active:cursor-grabbing py-2"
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

        {/* Centered Mobile Room Switcher Pill */}
        <div className="mt-1">{renderZonePill()}</div>
      </div>
    );
  }

  return (
    <footer className="w-full select-none relative z-10">
      {/* Desktop Panoramic Canvas */}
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

      {/* Desktop Bottom Control Bar */}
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
   5. PORTFOLIO CONTENT & EDITORIAL KNOWLEDGE BASE
   ============================================================================ */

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

const PROJECTS = [
  {
    title: 'FinFlow OS',
    description: 'Design System & motion tokens for 40+ fintech workflows',
    tag: 'Design System',
    year: '2025',
    thumbBg: 'linear-gradient(135deg, #DBEAFE, #93C5FD)'
  },
  {
    title: 'Pulse AI',
    description: 'Spatial liquid-glass workflow UX & prompt canvas',
    tag: 'AI Product',
    year: '2025',
    thumbBg: 'linear-gradient(135deg, #EDE9FE, #C4B5FD)'
  },
  {
    title: 'Kora Pay',
    description: 'Zero-friction mobile checkout & tactile micro-interactions',
    tag: 'Mobile UX',
    year: '2024',
    thumbBg: 'linear-gradient(135deg, #DCFCE7, #86EFAC)'
  },
  {
    title: 'Pixel Studio',
    description: 'Interactive 448×124 Uint32Array WebCanvas diorama',
    tag: 'Creative Dev',
    year: '2026',
    thumbBg: 'linear-gradient(135deg, #FEF3C7, #FCD34D)'
  }
];

const SUGGESTED_PROMPTS = {
  Personal: [
    { id: 'who', text: 'Who is Palak, really?', icon: 'head' },
    { id: 'story', text: "What's his story?", icon: 'portrait', bold: true },
    { id: 'diff', text: 'What makes him different from other designers?', icon: 'briefcase' }
  ],
  Work: [
    { id: 'work', text: 'Explore his work', icon: 'briefcase' },
    { id: 'bridge', text: 'How does he bridge design & code?', icon: 'head', bold: true },
    { id: 'stack', text: 'What tools & stack does he ship with?', icon: 'portrait' }
  ],
  Fun: [
    { id: 'pets', text: 'Tell me about the cat & beagle', icon: 'portrait' },
    { id: 'coffee', text: 'Brew a coffee in the studio', icon: 'head', bold: true },
    { id: 'vinyl', text: 'What secrets are hidden on this page?', icon: 'briefcase' }
  ]
};

function resolveEditorialResponse(query) {
  const q = query.toLowerCase();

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
        "Palak's journey started with a deep curiosity for how visual craft and human psychology intersect. Over 7+ years, he moved from graphic & visual storytelling into end-to-end product design and frontend engineering.",
        "Today, he builds cohesive design systems, AI-native interfaces, and tactile web experiences—prototyping directly in React, Canvas, and CSS so the final shipped product feels exactly like the vision."
      ],
      followUps: ['Explore his work', 'What makes him different from other designers?'],
      studioZone: 'workstation'
    };
  }

  if (q.includes('different') || q.includes('bridge')) {
    return {
      paragraphs: [
        "Most handoffs lose the subtle 1% of craft—spring curves, optical spacing, and edge-case states. Because Palak designs and engineers in the same loop, he prototypes directly in real code.",
        "He treats micro-interactions, performance, and typography as one unified discipline, shipping interfaces that feel calm, responsive, and quietly memorable."
      ],
      followUps: ['Explore his work', 'Who is Palak, really?'],
      studioZone: 'workstation'
    };
  }

  if (q.includes('work') || q.includes('finflow') || q.includes('pulse') || q.includes('kora') || q.includes('pixel studio')) {
    return {
      paragraphs: [
        "Palak's recent highlights span FinFlow OS (a modular fintech design system), Pulse AI (a liquid-glass AI workflow canvas), Kora Pay (tactile mobile checkout), and this interactive 448×124 Pixel Studio Engine.",
        "Click the yellow Project Highlights folder tucked behind this card to fan out all 4 draggable case-study cards and inspect them up close."
      ],
      followUps: ['Who is Palak, really?', 'How does he bridge design & code?'],
      studioZone: 'workstation',
      openFolder: true
    };
  }

  if (q.includes('coffee') || q.includes('espresso')) {
    return {
      paragraphs: [
        "Sending Palak straight to the sage-green kitchen counter to pull a fresh espresso shot. Watch the pixel steam rise while he takes a quick break from the monitor."
      ],
      followUps: ['Tell me about the cat & beagle', 'Explore his work'],
      studioZone: 'kitchen'
    };
  }

  if (q.includes('cat') || q.includes('beagle') || q.includes('pet')) {
    return {
      paragraphs: [
        "The studio is supervised by two pixel companions: an orange tabby cat napping on the warm overhead LED bar above the workstation, and a tricolor beagle claiming the sage-bordered living room rug.",
        "Tap either of them directly in the studio below to hear them meow or bark and watch their stretch animations."
      ],
      followUps: ['Brew a coffee in the studio', 'What secrets are hidden on this page?'],
      studioZone: 'cat'
    };
  }

  if (q.includes('secret') || q.includes('vinyl') || q.includes('fun')) {
    return {
      paragraphs: [
        "This homepage is packed with tactile details: click the black vinyl record peeking behind the folder to spin it with a lo-fi chord, drag project cards out of the folder onto the desk, toggle the warm studio lamps, or switch into Cozy Night mode."
      ],
      followUps: ['Who is Palak, really?', 'Explore his work'],
      studioZone: 'hall'
    };
  }

  return {
    paragraphs: [
      "Palak Pitroda is a Product Designer & Engineer based in Gujarat, India with 7+ years across digital products. He focuses on turning complex workflows into tactile, human-centered interfaces using React, Tailwind, and custom motion systems."
    ],
    followUps: ['Explore his work', "What's his story?"],
    studioZone: 'workstation'
  };
}

/* ============================================================================
   6. MAIN APP COMPONENT
   ============================================================================ */

export default function App() {
  const [activeNav, setActiveNav] = useState('ask');
  const [workProjectId, setWorkProjectId] = useState('');
  const [surfaceId, setSurfaceId] = useState('light');
  const [accentColor, setAccentColor] = useState('#F2BC1B');
  const [glassBlur, setGlassBlur] = useState(20);
  const [appearanceOpen, setAppearanceOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [folderOpen, setFolderOpen] = useState(false);
  const [vinylSpinning, setVinylSpinning] = useState(false);

  const [promptMode, setPromptMode] = useState('Personal');
  const [inputValue, setInputValue] = useState('');
  const [activeQuestion, setActiveQuestion] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [resultData, setResultData] = useState(null);
  const [answerVersion, setAnswerVersion] = useState(0);

  const [mobileSuggestionsOpen, setMobileSuggestionsOpen] = useState(false);
  const [mobileCatMenuOpen, setMobileCatMenuOpen] = useState(false);

  const [nightMode, setNightMode] = useState(false);
  const [sfxOn, setSfxOn] = useState(true);
  const [studioCommand, setStudioCommand] = useState(null);

  const timerRef = useRef(null);

  const surface = SURFACES.find(s => s.id === surfaceId) || SURFACES[0];
  const isDark = surface.dark;
  const hasResult = Boolean(activeQuestion);

  useEffect(() => {
    const onKey = e => {
      if (e.key === 'Escape') {
        setAppearanceOpen(false);
        setMobileMenuOpen(false);
        setMobileSuggestionsOpen(false);
        setMobileCatMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const submitPrompt = useCallback(rawText => {
    const text = rawText.trim();
    if (!text) return;
    studioAudio.playClick();
    setMobileSuggestionsOpen(false);
    setMobileCatMenuOpen(false);
    setInputValue('');
    setActiveQuestion(text);
    setIsLoading(true);

    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      const response = resolveEditorialResponse(text);
      setResultData(response);
      setAnswerVersion(v => v + 1);
      setIsLoading(false);
      if (response.studioZone) {
        setStudioCommand({ zone: response.studioZone, ts: Date.now() });
      }
      if (response.openFolder) {
        setFolderOpen(true);
      }
    }, 620);
  }, []);

  const handleRestart = useCallback(() => {
    studioAudio.playClick();
    if (timerRef.current) clearTimeout(timerRef.current);
    setActiveQuestion('');
    setResultData(null);
    setIsLoading(false);
    setInputValue('');
    setFolderOpen(false);
    setMobileSuggestionsOpen(false);
    setActiveNav('ask');
  }, []);

  const handleNavSelect = id => {
    studioAudio.playClick();
    setActiveNav(id);
    setMobileMenuOpen(false);
    if (id === 'ask') {
      handleRestart();
    } else if (id === 'about') {
      setPromptMode('Personal');
      submitPrompt('Who is Palak, really?');
    } else if (id === 'work') {
      setPromptMode('Work');
      setFolderOpen(true);
    } else if (id === 'fun') {
      setPromptMode('Fun');
      setFolderOpen(false);
    } else if (id === 'thoughts') {
      setPromptMode('Personal');
      submitPrompt("What's his story?");
    }
  };

  const toggleVinyl = () => {
    setVinylSpinning(v => !v);
    studioAudio.playVinylChord();
  };

  const navItems = [
    {
      id: 'ask',
      label: 'Ask',
      icon: (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2C7.03 2 3 5.8 3 10.5c0 2.75 1.38 5.2 3.55 6.77-.15 1.36-.72 2.66-1.55 3.63a.5.5 0 0 0 .45.82c2.1-.2 3.92-.92 5.2-1.85.44.08.89.13 1.35.13 4.97 0 9-3.8 9-8.5S16.97 2 12 2Zm0 4.2 1.15 2.65L15.8 10l-2.65 1.15L12 13.8l-1.15-2.65L8.2 10l2.65-1.15L12 6.2Z" />
        </svg>
      )
    },
    {
      id: 'thoughts',
      label: 'Thoughts',
      icon: (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 3a7.5 7.5 0 0 0-7.5 7.5c0 3.05 1.85 5.67 4.5 6.84L9.2 21h5.6l.2-3.66a7.5 7.5 0 0 0 4.5-6.84A7.5 7.5 0 0 0 12 3Z" />
        </svg>
      )
    },
    {
      id: 'about',
      label: 'About',
      icon: (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
          <circle cx="12" cy="7.5" r="4" />
          <path d="M4.5 20.5c0-3.8 3.36-6.5 7.5-6.5s7.5 2.7 7.5 6.5a1 1 0 0 1-1 1h-13a1 1 0 0 1-1-1Z" />
        </svg>
      )
    },
    {
      id: 'work',
      label: 'Work',
      icon: (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
          <path d="M9 3h6v2h-1v4.2l4.7 8.1A2 2 0 0 1 17 20.3H7a2 2 0 0 1-1.7-3l4.7-8.1V5H9V3Z" />
        </svg>
      )
    },
    {
      id: 'fun',
      label: 'Fun',
      icon: (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2.5 14.4 8l5.6.8-4.1 3.9 1 5.8L12 15.7 7.1 18.5l1-5.8L4 8.8 9.6 8 12 2.5Z" />
        </svg>
      )
    }
  ];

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
      ? 'linear-gradient(155deg, rgba(28, 29, 34, 0.72) 0%, rgba(22, 23, 27, 0.58) 55%, rgba(28, 29, 34, 0.70) 100%)'
      : 'linear-gradient(155deg, rgba(255, 255, 255, 0.72) 0%, rgba(255, 255, 255, 0.54) 55%, rgba(255, 255, 255, 0.68) 100%)',
    backdropFilter: `blur(${glassBlur}px) saturate(190%)`,
    WebkitBackdropFilter: `blur(${glassBlur}px) saturate(190%)`,
    border: isDark ? '1px solid rgba(255,255,255,0.12)' : '1px solid rgba(255,255,255,0.88)',
    boxShadow: isDark
      ? 'inset 0 1px 1px rgba(255,255,255,0.14), 0 16px 40px -12px rgba(0,0,0,0.45)'
      : 'inset 0 1.5px 1px rgba(255,255,255,0.92), inset 0 -1px 2px rgba(0,0,0,0.03), 0 14px 38px -12px rgba(0,0,0,0.08), 0 0 0 1px rgba(0,0,0,0.07)'
  };

  const renderFolderCluster = (sizeScale = 0.7) => (
    <>
      {/* Vinyl Record: zIndex 6 (always behind folder & behind liquid glass z-20) */}
      <button
        type="button"
        onClick={toggleVinyl}
        title={vinylSpinning ? 'Pause vinyl' : 'Spin vinyl record'}
        className={`absolute -right-[42px] top-[6px] w-[114px] h-[114px] rounded-full cursor-pointer transition-transform duration-300 hover:translate-x-1.5 ${
          vinylSpinning ? 'vinyl-spin' : ''
        }`}
        style={{
          zIndex: 6,
          background:
            'repeating-radial-gradient(circle at center, #111113 0px, #111113 2px, #202025 2.5px, #111113 3.5px)',
          boxShadow: '0 8px 20px rgba(0,0,0,0.22), inset 0 0 0 1px rgba(255,255,255,0.08)'
        }}
        aria-label="Spin vinyl record"
      >
        <span
          className="pointer-events-none absolute inset-0 rounded-full opacity-35"
          style={{
            background:
              'conic-gradient(from 40deg, transparent 0deg, rgba(255,255,255,0.45) 28deg, transparent 65deg, transparent 210deg, rgba(255,255,255,0.3) 240deg, transparent 280deg)'
          }}
        />
        <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[38px] h-[38px] rounded-full bg-[#DC2626] flex items-center justify-center shadow-inner">
          <span className="w-[7px] h-[7px] rounded-full bg-[#111113]" />
        </span>
      </button>

      {/* React Bits <Folder />: NO z-index wrapper so documents (z-35) pop above liquid glass (z-20) while flap (z-12) stays behind! */}
      <Folder
        color={accentColor}
        paperColor="#FFFFFF"
        tabPosition="left"
        size={sizeScale}
        theme={isDark ? 'dark' : 'light'}
        open={folderOpen}
        onOpenChange={setFolderOpen}
        items={PROJECTS}
        onItemClick={item => {
          submitPrompt(`Tell me about ${item.title}`);
        }}
        frontContent={
          <div className="px-3.5 pt-3 text-left">
            <div className="text-[11px] font-semibold text-[#1F1907] tracking-[-0.015em] leading-tight">
              Project Highlights
            </div>
            <div className="text-[9.5px] font-normal text-[#5A490B] leading-tight mt-0.5">4 Projects</div>
          </div>
        }
      />
    </>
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
              <span
                className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
                style={{ backgroundColor: s.bg }}
              />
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

        @keyframes pixelWave {
          0%, 100% { opacity: 0.35; transform: scaleX(0.98); }
          50% { opacity: 0.95; transform: scaleX(1); }
        }
        .pixel-skel-block {
          animation: pixelWave 0.72s steps(4, end) infinite;
          transform-origin: left center;
        }

        @keyframes pixelBlink {
          0%, 49% { opacity: 1; }
          50%, 100% { opacity: 0; }
        }
        .pixel-cursor { animation: pixelBlink 0.7s steps(2, end) infinite; }

        @keyframes editorialReveal {
          0% { opacity: 0; filter: blur(6px); transform: translateY(4px); }
          100% { opacity: 1; filter: blur(0); transform: translateY(0); }
        }
        .editorial-reveal {
          animation: editorialReveal 0.42s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
      `}</style>

      {/* ====================================================================
          DESKTOP HEADER (md:flex)
         ==================================================================== */}
      <header className="hidden md:flex w-full px-14 pt-6 pb-2 items-center justify-between relative z-40">
        <button
          type="button"
          onClick={handleRestart}
          title="Return to Home"
          className={`w-9 h-9 rounded-full transition-transform hover:scale-105 cursor-pointer ${
            isDark ? 'bg-zinc-700' : 'bg-[#D9D9D9]'
          }`}
          aria-label="Reset to Home"
        />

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
                isDark ? 'bg-zinc-900/90 border-white/15 text-zinc-100' : 'bg-white/90 border-black/[0.08] text-[#18181B]'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-[12px] font-semibold">Appearance</span>
                <button
                  type="button"
                  onClick={() => setAppearanceOpen(false)}
                  className="text-[11px] opacity-60 hover:opacity-100 cursor-pointer"
                >
                  Done
                </button>
              </div>
              {renderAppearanceControls()}
            </div>
          )}
        </div>
      </header>

      {/* ====================================================================
          MOBILE HEADER (md:hidden)
         ==================================================================== */}
      <header className="flex md:hidden w-full px-5 pt-5 pb-2 items-center justify-between relative z-40">
        <button
          type="button"
          onClick={handleRestart}
          className={`w-10 h-10 rounded-full active:scale-95 transition-transform cursor-pointer ${
            isDark ? 'bg-zinc-700' : 'bg-[#D6D6D6]'
          }`}
          aria-label="Return to Mobile Home"
        />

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
      </header>

      {/* Mobile Frosted Slide-down Menu */}
      {mobileMenuOpen && (
        <div
          className={`md:hidden fixed inset-x-4 top-[72px] z-50 rounded-3xl p-5 border shadow-2xl backdrop-blur-2xl ${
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
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="text-[12px] font-semibold opacity-70 cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* ====================================================================
          DESKTOP MAIN STAGE (md:flex) — HOME & UNIFIED TALL RESULT PANEL
         ==================================================================== */}
      <div className="hidden md:flex flex-1 flex-col justify-between relative">
        <main className="w-full max-w-[660px] mx-auto px-5 relative mt-8 flex-1 flex flex-col justify-center">
          {/* Shared stacking context for Hero + Folder/Vinyl + Liquid Glass Box */}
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

              {/* Positioned container WITHOUT z-index so children share stacking context with z-20 glass box */}
              <div className="relative shrink-0 mr-2 -mb-[38px]">
                {renderFolderCluster(0.7)}
              </div>
            </div>

            {/* UNIFIED LIQUID-GLASS CONTAINER (z-20)
                Expands smoothly downward over the pixel-art footer when in Result state! */}
            <div
              className={`relative z-20 rounded-[28px] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                hasResult ? 'p-6 pb-5 -mb-[108px]' : 'px-5 pt-4 pb-3.5'
              }`}
              style={liquidGlassStyle}
            >
              {/* RESULT MODE: Single-Turn Editorial Rewrite Area */}
              {hasResult && (
                <div className="mb-5">
                  <div className="min-h-[152px]">
                    {isLoading ? (
                      <PixelSkeletonLoader isDark={isDark} />
                    ) : (
                      resultData && (
                        <div key={answerVersion} className="editorial-reveal">
                          <div className="space-y-3.5 text-[17.5px] leading-[1.6] tracking-[-0.015em] font-normal">
                            {resultData.paragraphs.map((p, idx) => (
                              <p key={idx}>{p}</p>
                            ))}
                          </div>

                          {/* Follow-up pills right beneath answer */}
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
                      )
                    )}
                  </div>

                  {/* Single Active User Question Bubble aligned bottom-right */}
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

              {/* INPUT BOX (Standalone on Home, Nested Inner Card on Result) */}
              <form
                onSubmit={e => {
                  e.preventDefault();
                  submitPrompt(inputValue);
                }}
                className={
                  hasResult
                    ? `rounded-[22px] p-4 border ${
                        isDark ? 'bg-zinc-900/70 border-white/10' : 'bg-white/75 border-black/[0.08]'
                      }`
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

                  {/* Red RESTART button in Result state */}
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

              {/* Bottom Suggestion Strip INSIDE the frosted panel when Result is active */}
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

            {/* Bottom Suggestion Strip OUTSIDE the box on Desktop Home */}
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
        </main>

        {/* Desktop Pixel Studio Footer */}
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
          MOBILE VIEWS (< 768px) — MOBILE HOME & MOBILE RESULT
         ==================================================================== */}
      <div className="flex md:hidden flex-1 flex-col justify-between pb-4">
        {!hasResult ? (
          /* ---------------- MOBILE HOME ---------------- */
          <>
            <div className="px-5 pt-2">
              <h1 className="text-[17px] font-medium tracking-[-0.02em] leading-[1.35]">
                I'm Palak. Product Designer &amp; Engineer.
              </h1>
              <p className={`text-[16px] tracking-[-0.015em] leading-[1.35] mt-1 ${isDark ? 'text-zinc-400' : 'text-[#8E8E93]'}`}>
                I build things people (&amp; designers) actually enjoy using.
              </p>
            </div>

            {/* Center: Swipeable Auto-Follow Pixel Studio */}
            <div className="my-2">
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

            {/* Bottom: Folder + Vinyl tucked behind Stacked Liquid-Glass Dock */}
            <div className="px-4 relative mt-2">
              <div className="flex justify-center -mb-[34px] mr-8 relative">
                {renderFolderCluster(0.72)}
              </div>

              {/* Stacked Liquid-Glass Dock (z-20) */}
              <div className="relative z-20 rounded-[28px] p-1.5" style={liquidGlassStyle}>
                {/* Expandable Suggested Prompts List */}
                {mobileSuggestionsOpen && (
                  <div className="px-3 pt-2 pb-2 space-y-1.5 border-b border-black/[0.06]">
                    {SUGGESTED_PROMPTS[promptMode].map(item => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => submitPrompt(item.text)}
                        className="w-full flex items-center gap-2 py-1.5 text-left text-[13px] font-medium cursor-pointer"
                      >
                        <span className="opacity-70">{renderPromptIcon(item.icon)}</span>
                        <span>{item.text}</span>
                      </button>
                    ))}
                  </div>
                )}

                {/* Top frosted prompt bar */}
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
                    <span className="truncate">{SUGGESTED_PROMPTS[promptMode][0].text}</span>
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

                {/* Nested inner input card */}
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

                  <div className="flex items-center justify-between relative">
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
                </form>
              </div>
            </div>
          </>
        ) : (
          /* ---------------- MOBILE RESULT ---------------- */
          <>
            <div className="flex-1 px-5 pt-4 pb-4 overflow-y-auto flex flex-col justify-between">
              <div>
                {isLoading ? (
                  <PixelSkeletonLoader isDark={isDark} />
                ) : (
                  resultData && (
                    <div key={answerVersion} className="editorial-reveal">
                      <div className="space-y-4 text-[17.5px] leading-[1.6] tracking-[-0.015em]">
                        {resultData.paragraphs.map((p, idx) => (
                          <p key={idx}>{p}</p>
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
                  )
                )}
              </div>

              {/* Right-aligned single active user question bubble */}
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

            {/* Bottom Stacked Liquid-Glass Dock with RESTART */}
            <div className="px-4">
              <div className="rounded-[28px] p-1.5" style={liquidGlassStyle}>
                {mobileSuggestionsOpen && (
                  <div className="px-3 pt-2 pb-2 space-y-1.5 border-b border-black/[0.06]">
                    {SUGGESTED_PROMPTS[promptMode].map(item => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => submitPrompt(item.text)}
                        className="w-full flex items-center gap-2 py-1.5 text-left text-[13px] font-medium cursor-pointer"
                      >
                        <span className="opacity-70">{renderPromptIcon(item.icon)}</span>
                        <span>{item.text}</span>
                      </button>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setMobileSuggestionsOpen(v => !v)}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 text-[13px] font-medium cursor-pointer"
                >
                  <span className="flex items-center gap-2 truncate">
                    {renderPromptIcon('head')}
                    <span className="truncate">{activeQuestion}</span>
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
                    <button
                      type="button"
                      onClick={() => {
                        const order = ['Personal', 'Work', 'Fun'];
                        setPromptMode(order[(order.indexOf(promptMode) + 1) % order.length]);
                      }}
                      className={`w-10 h-10 rounded-full flex items-center justify-center cursor-pointer ${
                        isDark ? 'bg-white/10 text-white' : 'bg-[#F3F3F3] text-[#18181B]'
                      }`}
                      aria-label="Cycle category"
                    >
                      {renderCategoryIcon(promptMode)}
                    </button>

                    <div className="flex items-center gap-3">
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
          </>
        )}
      </div>
    </div>
  );
}
