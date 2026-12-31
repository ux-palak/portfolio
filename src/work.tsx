'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

/* ============================================================================
   1. SCOPED EDITORIAL DESIGN SYSTEM CSS
      Ported 1:1 from work_palak_pitroda (2)_2.html + 4 homepage surfaces
      ('light', 'paper', 'mist', 'dark') so typography, hairline borders,
      liquid-glass specular highlights, and transitions are pixel-accurate.
   ============================================================================ */
const WORK_PAGE_STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');

  .wp-shell,
  .wp-root {
    --font-sans: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    --font-mono: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace;
    --header-h: 64px;
    --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
    --container-w: 1180px;
    --active-tint: #EAE5EA;
    --section-gap: 56px;
    --showcase-gap: 52px;
    font-family: var(--font-sans);
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }

  @media (min-width: 768px) {
    .wp-shell,
    .wp-root {
      --section-gap: 72px;
      --showcase-gap: 56px;
    }
  }

  .wp-shell[data-surface="light"],
  .wp-root[data-surface="light"] {
    --bg: #F8F8F8;
    --surface: #FFFFFF;
    --surface-subtle: #EFEFED;
    --glass: rgba(255, 255, 255, 0.72);
    --glass-strong: rgba(255, 255, 255, 0.88);
    --text: #18181B;
    --text-secondary: #52525B;
    --muted: #71717A;
    --border: rgba(0, 0, 0, 0.08);
    --border-strong: rgba(0, 0, 0, 0.14);
    --spec-highlight: inset 0 1px 0 rgba(255, 255, 255, 0.88), inset 0 -1px 0 rgba(0, 0, 0, 0.03);
    --circle-bg: rgba(0, 0, 0, 0.045);
    --circle-hover: rgba(0, 0, 0, 0.09);
    --pill-active-bg: #EBEBEA;
    --pill-active-ink: #18181B;
    --toggle-thumb: #FFFFFF;
    --hover-bg: rgba(0, 0, 0, 0.055);
    --sheen: rgba(255, 255, 255, 0.72);
    --slot-ink: rgba(24, 24, 27, 0.48);
    --slot-ink-strong: rgba(24, 24, 27, 0.76);
    --lightbox-bg: rgba(15, 16, 18, 0.84);
  }

  .wp-shell[data-surface="paper"],
  .wp-root[data-surface="paper"] {
    --bg: #F6F3EC;
    --surface: #FCFBF7;
    --surface-subtle: #ECE7DC;
    --glass: rgba(252, 251, 247, 0.74);
    --glass-strong: rgba(252, 251, 247, 0.90);
    --text: #1F1D18;
    --text-secondary: #57534E;
    --muted: #6E6A60;
    --border: rgba(31, 29, 24, 0.09);
    --border-strong: rgba(31, 29, 24, 0.16);
    --spec-highlight: inset 0 1px 0 rgba(255, 255, 255, 0.90), inset 0 -1px 0 rgba(31, 29, 24, 0.035);
    --circle-bg: rgba(31, 29, 24, 0.05);
    --circle-hover: rgba(31, 29, 24, 0.10);
    --pill-active-bg: #E8E3D8;
    --pill-active-ink: #1F1D18;
    --toggle-thumb: #FCFBF7;
    --hover-bg: rgba(31, 29, 24, 0.06);
    --sheen: rgba(255, 253, 246, 0.76);
    --slot-ink: rgba(31, 29, 24, 0.48);
    --slot-ink-strong: rgba(31, 29, 24, 0.76);
    --lightbox-bg: rgba(20, 18, 15, 0.86);
  }

  .wp-shell[data-surface="mist"],
  .wp-root[data-surface="mist"] {
    --bg: #F2F5F8;
    --surface: #F9FBFD;
    --surface-subtle: #E5EBF2;
    --glass: rgba(249, 251, 253, 0.74);
    --glass-strong: rgba(249, 251, 253, 0.90);
    --text: #171C24;
    --text-secondary: #475569;
    --muted: #64748B;
    --border: rgba(23, 28, 36, 0.085);
    --border-strong: rgba(23, 28, 36, 0.15);
    --spec-highlight: inset 0 1px 0 rgba(255, 255, 255, 0.92), inset 0 -1px 0 rgba(23, 28, 36, 0.035);
    --circle-bg: rgba(23, 28, 36, 0.05);
    --circle-hover: rgba(23, 28, 36, 0.10);
    --pill-active-bg: #E2E8F0;
    --pill-active-ink: #171C24;
    --toggle-thumb: #FFFFFF;
    --hover-bg: rgba(23, 28, 36, 0.055);
    --sheen: rgba(255, 255, 255, 0.78);
    --slot-ink: rgba(23, 28, 36, 0.46);
    --slot-ink-strong: rgba(23, 28, 36, 0.76);
    --lightbox-bg: rgba(15, 20, 28, 0.86);
  }

  .wp-shell[data-surface="dark"],
  .wp-root[data-surface="dark"] {
    --bg: #121316;
    --surface: #1A1B20;
    --surface-subtle: #23242B;
    --glass: rgba(26, 27, 32, 0.74);
    --glass-strong: rgba(26, 27, 32, 0.90);
    --text: #F4F4F5;
    --text-secondary: #B4B4BC;
    --muted: #9CA3AF;
    --border: rgba(255, 255, 255, 0.11);
    --border-strong: rgba(255, 255, 255, 0.18);
    --spec-highlight: inset 0 1px 0 rgba(255, 255, 255, 0.12), inset 0 -1px 0 rgba(0, 0, 0, 0.28);
    --circle-bg: rgba(255, 255, 255, 0.06);
    --circle-hover: rgba(255, 255, 255, 0.12);
    --pill-active-bg: #27272A;
    --pill-active-ink: #F4F4F5;
    --toggle-thumb: #2A2B33;
    --hover-bg: rgba(255, 255, 255, 0.08);
    --sheen: rgba(255, 255, 255, 0.12);
    --slot-ink: rgba(244, 244, 245, 0.44);
    --slot-ink-strong: rgba(244, 244, 245, 0.78);
    --lightbox-bg: rgba(8, 9, 11, 0.90);
  }

  .wp-shell {
    min-height: 100vh;
    background-color: var(--bg);
    color: var(--text);
    display: flex;
    flex-direction: column;
    transition: background-color 0.25s ease, color 0.25s ease;
  }

  .wp-root {
    flex: 1;
    width: 100%;
    background-color: var(--bg);
    color: var(--text);
    font-size: 16px;
    line-height: 1.7;
    overflow-x: clip;
    display: flex;
    flex-direction: column;
    transition: background-color 0.25s ease, color 0.25s ease;
  }

  .wp-root *, .wp-shell * { box-sizing: border-box; }
  .wp-tabular { font-variant-numeric: tabular-nums; }

  .wp-glass {
    background: var(--glass);
    backdrop-filter: blur(22px) saturate(185%);
    -webkit-backdrop-filter: blur(22px) saturate(185%);
    border: 1px solid var(--border);
    box-shadow: var(--spec-highlight);
  }

  .wp-shell[data-reduced-motion="true"] *,
  .wp-root[data-reduced-motion="true"] * {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }

  /* ==================== FIXED MASTER HEADER (PREVIEW WRAPPER) ==================== */
  .wp-header {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    height: var(--header-h);
    z-index: 60;
    background: transparent;
    border-bottom: 1px solid transparent;
    transition: background-color 0.25s ease, border-color 0.25s ease, backdrop-filter 0.25s ease;
  }

  .wp-header.is-scrolled {
    background: var(--glass);
    backdrop-filter: blur(20px) saturate(180%);
    -webkit-backdrop-filter: blur(20px) saturate(180%);
    border-bottom-color: var(--border);
  }

  .wp-header-inner {
    max-width: 1380px;
    height: 100%;
    margin: 0 auto;
    padding: 0 16px;
    display: grid;
    grid-template-columns: auto 1fr auto;
    align-items: center;
    gap: 10px;
  }

  @media (min-width: 768px) {
    .wp-header-inner {
      padding: 0 36px;
      grid-template-columns: 1fr auto 1fr;
    }
  }

  .wp-header-left {
    display: flex;
    align-items: center;
    gap: 12px;
    min-width: 0;
  }

  .wp-circle-btn {
    width: 36px;
    height: 36px;
    flex-shrink: 0;
    border-radius: 999px;
    background: var(--circle-bg);
    border: 1px solid var(--border);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: var(--text);
    cursor: pointer;
    transition: background-color 0.22s ease, border-color 0.22s ease, transform 0.24s var(--ease-out);
  }

  .wp-circle-btn:hover {
    background: var(--circle-hover);
    border-color: var(--border-strong);
    transform: scale(1.04);
  }

  .wp-circle-btn .wp-close-svg {
    opacity: 0;
    transform: scale(0.55) rotate(-45deg);
    transition: opacity 0.24s var(--ease-out), transform 0.28s var(--ease-out);
  }

  .wp-circle-btn.is-reader .wp-close-svg {
    opacity: 1;
    transform: scale(1) rotate(0deg);
  }

  .wp-breadcrumb {
    display: none;
    align-items: center;
    gap: 8px;
    font-size: 13px;
    color: var(--muted);
    opacity: 0;
    transform: translateY(5px);
    pointer-events: none;
    transition: opacity 0.24s var(--ease-out), transform 0.24s var(--ease-out);
    min-width: 0;
  }

  @media (min-width: 960px) {
    .wp-breadcrumb { display: flex; }
  }

  .wp-breadcrumb.is-visible {
    opacity: 1;
    transform: translateY(0);
    pointer-events: auto;
  }

  .wp-breadcrumb-title {
    color: var(--text);
    font-weight: 500;
    letter-spacing: -0.01em;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .wp-breadcrumb-year {
    font-family: var(--font-mono);
    font-size: 11px;
    color: var(--muted);
  }

  .wp-nav {
    justify-self: center;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 4px;
    border-radius: 999px;
  }

  .wp-nav-item {
    position: relative;
    height: 34px;
    width: 34px;
    border-radius: 999px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    color: var(--text-secondary);
    cursor: pointer;
    border: none;
    background: none;
    transition: background-color 0.2s ease, color 0.2s ease;
  }

  .wp-nav-item:hover {
    background: var(--hover-bg);
    color: var(--text);
  }

  .wp-nav-item.is-active {
    width: auto;
    padding: 0 14px;
    background: var(--pill-active-bg);
    color: var(--pill-active-ink);
    font-size: 13px;
    font-weight: 500;
    letter-spacing: -0.01em;
  }

  .wp-header-right {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    position: relative;
  }

  .wp-appearance-btn {
    width: 36px;
    height: 36px;
    border-radius: 999px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: var(--muted);
    cursor: pointer;
    border: none;
    background: none;
    transition: background-color 0.2s ease, color 0.2s ease;
  }

  .wp-appearance-btn:hover,
  .wp-appearance-btn[aria-expanded="true"] {
    background: var(--hover-bg);
    color: var(--text);
  }

  .wp-popover {
    position: absolute;
    top: calc(100% + 10px);
    right: 0;
    width: 232px;
    border-radius: 16px;
    padding: 10px;
    background: var(--glass-strong);
    z-index: 150;
  }

  .wp-popover-title {
    font-family: var(--font-mono);
    font-size: 10px;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--muted);
    padding: 4px 10px 8px;
  }

  .wp-theme-opt {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 8px 10px;
    border-radius: 10px;
    font-size: 13px;
    color: var(--text-secondary);
    cursor: pointer;
    border: none;
    background: none;
    transition: background-color 0.16s ease, color 0.16s ease;
  }

  .wp-theme-opt:hover,
  .wp-theme-opt.is-selected {
    background: var(--hover-bg);
    color: var(--text);
  }

  .wp-theme-opt.is-selected { font-weight: 500; }

  .wp-theme-swatch {
    display: flex;
    align-items: center;
    gap: 9px;
  }

  .wp-theme-dot {
    width: 12px;
    height: 12px;
    border-radius: 999px;
    border: 1px solid var(--border-strong);
  }

  .wp-popover-div {
    height: 1px;
    background: var(--border);
    margin: 8px 4px;
  }

  .wp-motion-row {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 8px 10px;
    border-radius: 10px;
    font-size: 13px;
    color: var(--text-secondary);
    cursor: pointer;
    border: none;
    background: none;
  }

  .wp-motion-row:hover {
    background: var(--hover-bg);
    color: var(--text);
  }

  .wp-toggle-track {
    width: 32px;
    height: 18px;
    border-radius: 999px;
    border: 1px solid var(--border-strong);
    background: var(--surface-subtle);
    position: relative;
    transition: background-color 0.2s ease, border-color 0.2s ease;
  }

  .wp-toggle-track::after {
    content: '';
    position: absolute;
    top: 2px;
    left: 2px;
    width: 12px;
    height: 12px;
    border-radius: 999px;
    background: var(--muted);
    transition: transform 0.22s var(--ease-out), background-color 0.2s ease;
  }

  .wp-motion-row[aria-pressed="true"] .wp-toggle-track {
    background: var(--text);
    border-color: var(--text);
  }

  .wp-motion-row[aria-pressed="true"] .wp-toggle-track::after {
    transform: translateX(14px);
    background: var(--bg);
  }

  /* ==================== STATE 1: WORK BROWSE SCREEN ==================== */
  .wp-browse {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }

  .wp-browse-intro {
    width: 100%;
    max-width: var(--container-w);
    margin: 0 auto;
    padding: 24px 20px 24px;
    display: flex;
    flex-direction: column;
    gap: 18px;
  }

  @media (min-width: 768px) {
    .wp-browse-intro {
      padding: 36px 24px 28px;
      flex-direction: row;
      align-items: center;
      justify-content: space-between;
      gap: 24px;
    }
  }

  .wp-intro-copy h1 {
    font-size: 16.5px;
    font-weight: 600;
    letter-spacing: -0.025em;
    line-height: 1.35;
    color: var(--text);
    margin: 0;
  }

  .wp-intro-copy p {
    font-size: 15.5px;
    letter-spacing: -0.015em;
    line-height: 1.45;
    color: var(--muted);
    margin: 2px 0 0;
  }

  .wp-cat-tabs {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    overflow-x: auto;
    scrollbar-width: none;
    padding-bottom: 2px;
  }
  .wp-cat-tabs::-webkit-scrollbar { display: none; }

  .wp-cat-pill {
    height: 40px;
    padding: 0 16px;
    border-radius: 999px;
    display: inline-flex;
    align-items: center;
    gap: 7px;
    font-size: 13.5px;
    font-weight: 500;
    letter-spacing: -0.01em;
    color: var(--muted);
    background: var(--glass);
    border: 1px solid var(--border);
    white-space: nowrap;
    flex-shrink: 0;
    cursor: pointer;
    transition: background-color 0.22s ease, color 0.22s ease, border-color 0.22s ease;
  }

  .wp-cat-pill:hover {
    color: var(--text);
    background: var(--hover-bg);
  }

  .wp-cat-pill.is-active {
    background: var(--pill-active-bg);
    color: var(--pill-active-ink);
    border-color: transparent;
  }

  .wp-browse-stage {
    flex: 1;
    width: 100%;
    display: flex;
    flex-direction: column;
    justify-content: center;
  }

  /* Row View */
  .wp-row-track {
    display: flex;
    gap: 16px;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    scroll-behavior: smooth;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
    padding: 4px 20px 8px;
    scroll-padding-left: 20px;
    cursor: grab;
  }
  .wp-row-track.is-dragging {
    cursor: grabbing;
    scroll-snap-type: none;
    scroll-behavior: auto;
  }
  .wp-row-track::-webkit-scrollbar { display: none; }

  @media (min-width: 768px) {
    .wp-row-track {
      gap: 24px;
      padding-left: max(24px, calc((100vw - var(--container-w)) / 2 + 24px));
      padding-right: max(24px, calc((100vw - var(--container-w)) / 2 + 24px));
      scroll-padding-left: max(24px, calc((100vw - var(--container-w)) / 2 + 24px));
    }
  }

  .wp-banner {
    flex: 0 0 88vw;
    height: clamp(320px, 52vh, 430px);
    scroll-snap-align: start;
    border-radius: 22px;
    border: 1px solid var(--border);
    overflow: hidden;
    position: relative;
    cursor: pointer;
    user-select: none;
    transition: transform 0.34s var(--ease-out), border-color 0.22s ease;
  }

  @media (min-width: 768px) {
    .wp-banner {
      flex: 0 0 min(960px, 80vw);
      height: clamp(400px, 60vh, 580px);
      border-radius: 26px;
      scroll-snap-align: start;
    }
  }

  .wp-banner:hover { border-color: var(--border-strong); }

  .wp-chip-title,
  .wp-chip-arrow {
    position: absolute;
    z-index: 4;
    pointer-events: none;
    border-radius: 999px;
    color: var(--text);
    font-size: 12.5px;
    font-weight: 500;
    letter-spacing: -0.01em;
    transition: opacity 0.26s var(--ease-out), transform 0.28s var(--ease-out);
  }

  .wp-chip-title {
    left: 18px;
    bottom: 18px;
    padding: 7px 14px;
    opacity: 0.92;
    transform: translateY(0);
  }

  .wp-chip-arrow {
    top: 18px;
    right: 18px;
    padding: 6px 12px;
    font-family: var(--font-mono);
    font-size: 11px;
    opacity: 0;
    transform: translateY(-4px);
  }

  @media (hover: hover) and (pointer: fine) {
    .wp-chip-title {
      opacity: 0;
      transform: translateY(6px);
    }
    .wp-banner:hover .wp-chip-title,
    .wp-banner:focus-visible .wp-chip-title {
      opacity: 1;
      transform: translateY(0);
    }
    .wp-banner:hover .wp-chip-arrow,
    .wp-banner:focus-visible .wp-chip-arrow {
      opacity: 1;
      transform: translateY(0);
    }
  }

  /* Grid View */
  .wp-grid {
    width: 100%;
    max-width: var(--container-w);
    margin: 0 auto;
    padding: 4px 20px 12px;
    display: grid;
    grid-template-columns: 1fr;
    gap: 28px;
  }

  @media (min-width: 680px) {
    .wp-grid {
      padding: 4px 24px 12px;
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  .wp-grid-card {
    text-align: left;
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 12px;
    cursor: pointer;
    border: none;
    background: none;
    padding: 0;
  }

  .wp-grid-media {
    width: 100%;
    aspect-ratio: 16 / 10;
    border-radius: 22px;
    border: 1px solid var(--border);
    overflow: hidden;
    position: relative;
    transition: transform 0.3s var(--ease-out), border-color 0.22s ease;
  }

  .wp-grid-card:hover .wp-grid-media {
    transform: translateY(-3px);
    border-color: var(--border-strong);
  }

  .wp-grid-caption {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 12px;
    padding: 0 4px;
  }

  .wp-grid-title {
    font-size: 14.5px;
    font-weight: 500;
    letter-spacing: -0.015em;
    color: var(--text);
  }

  .wp-grid-year {
    font-family: var(--font-mono);
    font-size: 11.5px;
    color: var(--muted);
  }

  /* Empty State */
  .wp-empty-wrap {
    width: 100%;
    max-width: var(--container-w);
    margin: 0 auto;
    padding: 8px 20px 24px;
  }

  @media (min-width: 768px) {
    .wp-empty-wrap { padding: 8px 24px 24px; }
  }

  .wp-empty-card {
    width: 100%;
    min-height: clamp(280px, 44vh, 420px);
    border-radius: 24px;
    border: 1px dashed var(--border-strong);
    background: var(--surface);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    padding: 36px 24px;
    gap: 8px;
  }

  .wp-empty-title {
    font-size: 16px;
    font-weight: 500;
    letter-spacing: -0.015em;
    color: var(--text);
  }

  .wp-empty-desc {
    font-size: 14px;
    color: var(--muted);
    max-width: 380px;
    line-height: 1.55;
    margin: 0;
  }

  /* Media Slot */
  .wp-slot {
    position: relative;
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: background-color 0.25s ease;
  }

  .wp-slot img,
  .wp-slot video {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }

  .wp-slot-copy {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    padding: 24px;
    gap: 6px;
    pointer-events: none;
  }

  .wp-slot-num {
    font-family: var(--font-mono);
    font-size: 11px;
    letter-spacing: 0.08em;
    color: var(--slot-ink);
  }

  .wp-slot-title {
    font-size: clamp(18px, 2.2vw, 24px);
    font-weight: 500;
    letter-spacing: -0.025em;
    color: var(--slot-ink-strong);
  }

  .wp-slot-year {
    font-family: var(--font-mono);
    font-size: 11.5px;
    color: var(--slot-ink);
  }

  .wp-slot-mono {
    margin-top: 6px;
    font-family: var(--font-mono);
    font-size: 10.5px;
    letter-spacing: 0.05em;
    color: var(--slot-ink);
    opacity: 0.78;
  }

  /* FigJam Embed Container */
  .wp-figjam-wrap {
    margin: 32px 0 0;
  }

  .wp-figjam-frame {
    position: relative;
    width: 100%;
    aspect-ratio: 4 / 3;
    border-radius: 18px;
    border: 1px solid var(--border);
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: border-color 0.2s ease, background-color 0.25s ease;
  }

  @media (min-width: 768px) {
    .wp-figjam-frame { aspect-ratio: 16 / 10; }
  }

  .wp-figjam-frame:hover {
    border-color: var(--border-strong);
  }

  .wp-figjam-frame iframe {
    width: 100%;
    height: 100%;
    border: 0;
    display: block;
  }

  .wp-figjam-badge {
    width: 40px;
    height: 40px;
    border-radius: 11px;
    background: var(--surface);
    border: 1px solid var(--border);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 6px;
  }

  /* Floating Bottom Controls */
  .wp-browse-controls {
    position: sticky;
    bottom: 20px;
    z-index: 40;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    padding: 28px 0 24px;
    pointer-events: none;
  }

  .wp-browse-controls > * { pointer-events: auto; }

  .wp-ctrl-circle {
    width: 40px;
    height: 40px;
    border-radius: 999px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: var(--text);
    cursor: pointer;
    transition: opacity 0.22s ease, transform 0.2s var(--ease-out), background-color 0.2s ease;
  }

  .wp-ctrl-circle:hover:not(:disabled) {
    background: var(--hover-bg);
    transform: scale(1.05);
  }

  .wp-ctrl-circle:disabled {
    opacity: 0.32;
    cursor: default;
  }

  .wp-ctrl-circle.is-hidden {
    opacity: 0;
    pointer-events: none;
    transform: scale(0.9);
  }

  .wp-segmented {
    position: relative;
    height: 44px;
    padding: 4px;
    border-radius: 999px;
    display: inline-grid;
    grid-template-columns: 1fr 1fr;
    align-items: center;
    width: 92px;
  }

  .wp-seg-thumb {
    position: absolute;
    top: 4px;
    left: 4px;
    width: 42px;
    height: 36px;
    border-radius: 999px;
    background: var(--toggle-thumb);
    border: 1px solid var(--border);
    transition: transform 0.34s var(--ease-out);
    pointer-events: none;
  }

  .wp-segmented[data-view="grid"] .wp-seg-thumb {
    transform: translateX(42px);
  }

  .wp-view-btn {
    position: relative;
    z-index: 1;
    height: 36px;
    border-radius: 999px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: var(--muted);
    cursor: pointer;
    border: none;
    background: none;
    transition: color 0.2s ease;
  }

  .wp-view-btn.is-active { color: var(--text); }

  /* ==================== STATE 2: CASE STUDY READER ==================== */
  .wp-embed-back {
    position: fixed;
    top: 78px;
    left: 16px;
    z-index: 50;
    height: 36px;
    padding: 0 14px 0 11px;
    border-radius: 999px;
    display: inline-flex;
    align-items: center;
    gap: 7px;
    font-size: 12.5px;
    font-weight: 500;
    letter-spacing: -0.01em;
    color: var(--text);
    cursor: pointer;
    transition: transform 0.2s var(--ease-out), background-color 0.2s ease;
  }

  @media (min-width: 768px) {
    .wp-embed-back { left: 28px; }
  }

  .wp-embed-back:hover {
    background: var(--glass-strong);
    transform: translateY(-1px);
  }

  .wp-reader-hero {
    padding: 20px 0 40px;
    border-bottom: 1px solid var(--border);
    position: relative;
    overflow-x: clip;
  }

  @media (min-width: 768px) {
    .wp-reader-hero { padding: 32px 0 52px; }
  }

  .wp-reader-hero-wrap { position: relative; }

  .wp-reader-track {
    display: flex;
    gap: 16px;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    scroll-behavior: smooth;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
    padding: 0 5vw;
    cursor: grab;
  }
  .wp-reader-track.is-dragging {
    cursor: grabbing;
    scroll-snap-type: none;
    scroll-behavior: auto;
  }
  .wp-reader-track::-webkit-scrollbar { display: none; }

  @media (min-width: 768px) {
    .wp-reader-track {
      gap: 28px;
      padding: 0 calc(50vw - min(420px, 37vw));
    }
  }

  .wp-reader-slide {
    flex: 0 0 90vw;
    aspect-ratio: 4 / 3;
    scroll-snap-align: center;
    border-radius: 22px;
    border: 1px solid var(--border);
    overflow: hidden;
    opacity: 0.52;
    transform: scale(0.94);
    transition: opacity 0.34s var(--ease-out), transform 0.34s var(--ease-out), border-color 0.2s ease;
    position: relative;
    will-change: transform;
  }

  @media (min-width: 768px) {
    .wp-reader-slide {
      flex: 0 0 min(840px, 74vw);
      aspect-ratio: 16 / 10;
    }
  }

  .wp-reader-slide.is-active {
    opacity: 1;
    transform: scale(1);
    border-color: var(--border-strong);
    cursor: zoom-in;
  }

  .wp-reader-slide:not(.is-active) { cursor: pointer; }

  .wp-hero-nav { display: none; }

  @media (min-width: 768px) {
    .wp-hero-nav {
      position: absolute;
      top: 50%;
      left: 0;
      right: 0;
      transform: translateY(-50%);
      max-width: calc(min(840px, 74vw) + 128px);
      margin: 0 auto;
      padding: 0 12px;
      display: flex;
      justify-content: space-between;
      pointer-events: none;
      z-index: 10;
    }
  }

  .wp-mag-btn {
    pointer-events: auto;
    width: 42px;
    height: 42px;
    border-radius: 999px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: var(--text);
    cursor: pointer;
    transition: transform 0.22s var(--ease-out), background-color 0.2s ease;
  }

  .wp-mag-btn:hover { background: var(--glass-strong); }

  /* Right-Edge Scroll-Only Tick Rail */
  .wp-rail {
    position: fixed;
    right: 12px;
    top: 50%;
    transform: translateY(-50%);
    z-index: 80;
    display: none;
    flex-direction: column;
    align-items: flex-end;
    gap: 10px;
    padding: 12px 4px 12px 18px;
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.3s var(--ease-out);
  }

  @media (min-width: 640px) {
    .wp-rail { display: flex; right: 20px; }
  }

  .wp-rail.is-visible,
  .wp-rail:hover,
  .wp-rail:focus-within {
    opacity: 1;
    pointer-events: auto;
  }

  .wp-rail-btn {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    height: 14px;
    padding: 4px 0;
    background: none;
    border: none;
    cursor: pointer;
  }

  .wp-rail-tick {
    width: 10px;
    height: 2px;
    border-radius: 999px;
    background: var(--muted);
    transition: width 0.25s var(--ease-out), background-color 0.2s ease;
  }

  .wp-rail-btn:hover .wp-rail-tick { width: 16px; background: var(--text-secondary); }
  .wp-rail-btn.is-active .wp-rail-tick { width: 24px; background: var(--text); }

  .wp-rail-pill {
    display: none;
    position: fixed;
    right: 54px;
    top: 50%;
    z-index: 81;
    padding: 6px 13px;
    border-radius: 999px;
    font-family: var(--font-mono);
    font-size: 11px;
    color: var(--text);
    white-space: nowrap;
    pointer-events: none;
    opacity: 0;
    transform: translate3d(8px, -50%, 0);
    transition: opacity 0.24s var(--ease-out), transform 0.24s var(--ease-out);
  }

  @media (min-width: 640px) {
    .wp-rail-pill { display: block; }
  }

  .wp-rail-pill.is-visible {
    opacity: 1;
    transform: translate3d(0, -50%, 0);
  }

  /* Two-Column Editorial Case Study Body */
  .wp-case-shell {
    max-width: 1120px;
    margin: 56px auto 0;
    padding: 0 20px 96px;
    transition: opacity 0.22s ease;
  }

  @media (min-width: 1024px) {
    .wp-case-shell {
      margin-top: 72px;
      padding: 0 32px 120px;
      display: grid;
      grid-template-columns: 200px minmax(0, 680px);
      gap: 80px;
      align-items: start;
    }
  }

  .wp-index { display: none; }

  @media (min-width: 1024px) {
    .wp-index {
      display: block;
      position: sticky;
      top: 100px;
    }
  }

  .wp-index-head {
    font-family: var(--font-mono);
    font-size: 10.5px;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--muted);
    margin-bottom: 14px;
  }

  .wp-index-wrap {
    position: relative;
    border-left: 1px solid var(--border);
  }

  .wp-index-bar {
    position: absolute;
    left: -1.5px;
    top: 0;
    width: 2px;
    height: 20px;
    border-radius: 999px;
    background: var(--text);
    transition: transform 0.28s var(--ease-out), height 0.28s var(--ease-out);
    pointer-events: none;
  }

  .wp-index-list {
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 4px;
    margin: 0;
    padding: 0;
  }

  .wp-index-link {
    display: block;
    padding: 5px 0 5px 16px;
    font-size: 13px;
    color: var(--muted);
    text-decoration: none;
    transition: color 0.18s ease;
  }

  .wp-index-link:hover { color: var(--text); }
  .wp-index-link.is-active { color: var(--text); font-weight: 500; }

  .wp-article {
    max-width: 680px;
    margin: 0 auto;
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: var(--section-gap);
  }

  @media (min-width: 1024px) {
    .wp-article { margin: 0; }
  }

  .wp-intro-block {
    margin-bottom: 0;
  }

  .wp-title-block { margin-bottom: 32px; }

  .wp-title-row {
    display: flex;
    align-items: baseline;
    flex-wrap: wrap;
    gap: 12px;
    margin-bottom: 12px;
  }

  .wp-title {
    font-size: clamp(30px, 4vw, 44px);
    font-weight: 600;
    letter-spacing: -0.03em;
    line-height: 1.12;
    color: var(--text);
    margin: 0;
  }

  .wp-year {
    font-family: var(--font-mono);
    font-size: 13px;
    color: var(--muted);
  }

  .wp-lead {
    font-size: 17px;
    line-height: 1.62;
    color: var(--text-secondary);
    margin: 0 0 20px;
  }

  .wp-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .wp-tag {
    padding: 5px 12px;
    border-radius: 999px;
    border: 1px solid var(--border);
    background: var(--surface);
    font-size: 12px;
    font-weight: 500;
    color: var(--text-secondary);
  }

  .wp-meta-1 {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 20px;
    padding: 20px 0;
    border-top: 1px solid var(--border);
    border-bottom: 1px solid var(--border);
  }

  @media (min-width: 640px) {
    .wp-meta-1 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  }

  .wp-meta-label {
    font-family: var(--font-mono);
    font-size: 10.5px;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--muted);
    margin-bottom: 5px;
  }

  .wp-meta-val {
    font-size: 14px;
    font-weight: 500;
    color: var(--text);
  }

  .wp-tools-row {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 18px 0;
    border-bottom: 1px solid var(--border);
    margin-bottom: 32px;
  }

  @media (min-width: 640px) {
    .wp-tools-row {
      flex-direction: row;
      align-items: center;
      justify-content: space-between;
    }
  }

  .wp-tools-list {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }

  .wp-tool-tile {
    position: relative;
    width: 38px;
    height: 38px;
    border-radius: 10px;
    background: var(--surface);
    border: 1px solid var(--border);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: transform 0.22s var(--ease-out), border-color 0.2s ease, background-color 0.2s ease;
  }

  .wp-tool-tile:hover,
  .wp-tool-tile:focus-visible {
    transform: translateY(-2px);
    border-color: var(--border-strong);
    background: var(--surface-subtle);
  }

  .wp-tool-tile::after {
    content: attr(data-tool);
    position: absolute;
    bottom: calc(100% + 8px);
    left: 50%;
    transform: translateX(-50%) translateY(4px);
    padding: 4px 9px;
    border-radius: 999px;
    background: var(--text);
    color: var(--bg);
    font-family: var(--font-mono);
    font-size: 10.5px;
    white-space: nowrap;
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.16s ease, transform 0.16s var(--ease-out);
    z-index: 20;
  }

  .wp-tool-tile:hover::after,
  .wp-tool-tile:focus-visible::after {
    opacity: 1;
    transform: translateX(-50%) translateY(0);
  }

  .wp-stats {
    display: grid;
    grid-template-columns: 1fr;
    gap: 14px;
    margin-bottom: 0;
  }

  @media (min-width: 640px) {
    .wp-stats { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  }

  .wp-stat-card {
    padding: 22px;
    border-radius: 16px;
  }

  .wp-stat-num {
    font-size: 28px;
    font-weight: 600;
    letter-spacing: -0.03em;
    line-height: 1.15;
    color: var(--text);
    margin-bottom: 6px;
  }

  .wp-stat-desc {
    font-size: 13px;
    line-height: 1.48;
    color: var(--muted);
  }

  /* 00 — TLDR Deck */
  .wp-tldr {
    scroll-margin-top: 96px;
    margin: 0;
  }

  .wp-tldr-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 16px;
  }

  .wp-tldr-title-group {
    display: flex;
    align-items: baseline;
    gap: 12px;
  }

  .wp-tldr-title {
    font-family: var(--font-mono);
    font-size: 11.5px;
    font-weight: 500;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--text);
    margin: 0;
  }

  .wp-tldr-count {
    font-family: var(--font-mono);
    font-size: 11.5px;
    color: var(--muted);
  }

  .wp-tldr-toggle {
    font-family: var(--font-mono);
    font-size: 11px;
    color: var(--text-secondary);
    padding: 5px 12px;
    border-radius: 999px;
    border: 1px solid var(--border-strong);
    background: var(--surface);
    cursor: pointer;
    transition: background-color 0.16s ease, color 0.16s ease;
  }

  .wp-tldr-toggle:hover {
    background: var(--hover-bg);
    color: var(--text);
  }

  .wp-tldr-frame {
    padding: 6px;
    border-radius: 20px;
    border: 1px solid var(--border);
    transition: background-color 0.3s ease;
  }

  .wp-tldr-card {
    position: relative;
    border-radius: 15px;
    padding: 26px 24px;
    overflow: hidden;
    touch-action: pan-y;
  }

  @media (min-width: 640px) {
    .wp-tldr-card { padding: 32px 34px; }
  }

  .wp-sheen {
    position: absolute;
    inset: 0;
    pointer-events: none;
    opacity: 0;
    background: radial-gradient(300px circle at var(--mx, 50%) var(--my, 50%), var(--sheen), transparent 70%);
    transition: opacity 0.25s ease;
  }

  .wp-tldr-card:hover .wp-sheen { opacity: 1; }

  .wp-tldr-body {
    position: relative;
    z-index: 1;
    min-height: 110px;
    transition: opacity 0.2s ease, transform 0.24s var(--ease-out);
  }

  .wp-tldr-q {
    font-size: 17.5px;
    font-weight: 600;
    letter-spacing: -0.015em;
    color: var(--text);
    margin: 0 0 10px;
  }

  .wp-tldr-a {
    font-size: 15px;
    line-height: 1.68;
    color: var(--text-secondary);
    margin: 0;
  }

  .wp-tldr-stack { display: grid; gap: 22px; }

  .wp-tldr-stack-item {
    padding-bottom: 22px;
    border-bottom: 1px solid var(--border);
  }

  .wp-tldr-stack-item:last-child {
    padding-bottom: 0;
    border-bottom: none;
  }

  .wp-tldr-foot {
    position: relative;
    z-index: 1;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    margin-top: 22px;
    padding-top: 16px;
    border-top: 1px solid var(--border);
  }

  .wp-tldr-segs {
    flex: 1;
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 6px;
    max-width: 170px;
  }

  .wp-tldr-seg {
    height: 3px;
    border-radius: 999px;
    background: var(--border-strong);
    transition: background-color 0.22s ease;
  }

  .wp-tldr-seg.is-active { background: var(--text); }

  .wp-tldr-nav { display: flex; gap: 8px; }

  .wp-pill-icon {
    width: 34px;
    height: 34px;
    border-radius: 999px;
    border: 1px solid var(--border-strong);
    background: var(--surface);
    color: var(--text);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: background-color 0.16s ease;
  }

  .wp-pill-icon:hover { background: var(--hover-bg); }

  /* Chapters 01–07 */
  .wp-chapter {
    scroll-margin-top: 96px;
    margin: 0;
  }

  .wp-chapter > :last-child {
    margin-bottom: 0;
  }

  .wp-chapter-head {
    display: flex;
    align-items: baseline;
    gap: 12px;
    margin-bottom: 24px;
  }

  .wp-chapter-num {
    font-family: var(--font-mono);
    font-size: 12px;
    color: var(--muted);
  }

  .wp-chapter-title {
    font-size: 1.3rem;
    font-weight: 600;
    letter-spacing: -0.02em;
    color: var(--text);
    margin: 0;
  }

  .wp-p {
    font-size: 16px;
    line-height: 1.72;
    color: var(--text-secondary);
    margin: 0 0 18px;
  }

  .wp-p:last-child { margin-bottom: 0; }

  .wp-callout {
    margin-top: 28px;
    margin-bottom: 0;
    padding: 22px 24px;
    border-radius: 16px;
  }

  .wp-callout-label {
    font-family: var(--font-mono);
    font-size: 10.5px;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--muted);
    margin-bottom: 8px;
  }

  .wp-callout-text {
    font-size: 15.5px;
    line-height: 1.65;
    color: var(--text);
    font-weight: 500;
  }

  .wp-rows { border-top: 1px solid var(--border); }

  .wp-row {
    padding: 18px 0;
    border-bottom: 1px solid var(--border);
    display: grid;
    grid-template-columns: 1fr;
    gap: 4px;
  }

  @media (min-width: 640px) {
    .wp-row {
      grid-template-columns: 195px 1fr;
      gap: 28px;
    }
  }

  .wp-row-title {
    font-size: 14.5px;
    font-weight: 500;
    color: var(--text);
  }

  .wp-row-desc {
    font-size: 15px;
    line-height: 1.65;
    color: var(--text-secondary);
  }

  .wp-quote {
    margin: 28px 0 0;
    padding: 6px 0 6px 20px;
    border-left: 2px solid var(--border-strong);
  }

  .wp-quote p {
    font-size: 16px;
    line-height: 1.66;
    color: var(--text);
    margin: 0 0 8px;
  }

  .wp-quote cite {
    font-style: normal;
    font-family: var(--font-mono);
    font-size: 11px;
    color: var(--muted);
  }

  .wp-two-col {
    display: grid;
    grid-template-columns: 1fr;
    gap: 14px;
  }

  @media (min-width: 640px) {
    .wp-two-col { grid-template-columns: 1fr 1fr; }
  }

  .wp-decision-card {
    padding: 24px;
    border-radius: 16px;
  }

  .wp-decision-card p {
    font-size: 15.5px;
    line-height: 1.65;
    color: var(--text);
    margin: 0;
  }

  .wp-review-card {
    padding: 20px 22px;
    border-radius: 16px;
  }

  .wp-review-card p {
    font-size: 14.5px;
    line-height: 1.6;
    color: var(--text);
    margin: 0 0 10px;
  }

  .wp-review-card cite {
    font-style: normal;
    font-family: var(--font-mono);
    font-size: 10.5px;
    color: var(--muted);
  }

  .wp-reviews-nav {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    margin-top: 16px;
  }

  .wp-built-stack {
    display: flex;
    flex-direction: column;
    gap: var(--showcase-gap);
  }

  .wp-result-summary {
    margin-bottom: 28px;
  }

  .wp-result-plate {
    margin-top: 36px;
    margin-bottom: 0;
  }

  /* Oversized Parallax Plates */
  .wp-figure {
    margin: 0;
    cursor: zoom-in;
  }

  .wp-figure-frame {
    position: relative;
    width: 100%;
    aspect-ratio: 4 / 3;
    border-radius: 18px;
    border: 1px solid var(--border);
    overflow: hidden;
    transition: border-color 0.2s ease;
  }

  @media (min-width: 768px) {
    .wp-figure-frame { aspect-ratio: 16 / 10; }
  }

  .wp-figure:hover .wp-figure-frame { border-color: var(--border-strong); }

  .wp-parallax-inner {
    position: absolute;
    top: -7%;
    left: 0;
    width: 100%;
    height: 114%;
    will-change: transform;
  }

  .wp-figcaption {
    margin-top: 10px;
    font-family: var(--font-mono);
    font-size: 11.5px;
    line-height: 1.5;
    color: var(--muted);
  }

  .wp-takeaway { margin-bottom: 24px; }
  .wp-takeaway:last-of-type { margin-bottom: 0; }

  .wp-takeaway h3 {
    font-size: 15.5px;
    font-weight: 600;
    color: var(--text);
    margin: 0 0 6px;
  }

  /* Next Project Card */
  .wp-next-card {
    width: 100%;
    margin: 0;
    padding: 24px 26px;
    border-radius: 18px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    text-align: left;
    cursor: pointer;
    transition: border-color 0.2s ease, transform 0.24s var(--ease-out);
  }

  .wp-next-card:hover {
    border-color: var(--border-strong);
    transform: translateY(-2px);
  }

  .wp-next-label {
    font-family: var(--font-mono);
    font-size: 10.5px;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--muted);
    margin-bottom: 4px;
  }

  .wp-next-title {
    font-size: 18px;
    font-weight: 600;
    letter-spacing: -0.02em;
    color: var(--text);
  }

  .wp-next-arrow {
    width: 38px;
    height: 38px;
    border-radius: 999px;
    border: 1px solid var(--border-strong);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    color: var(--text);
    transition: transform 0.24s var(--ease-out);
  }

  .wp-next-card:hover .wp-next-arrow { transform: translateX(4px); }

  /* Scroll Reveal */
  .wp-reveal {
    opacity: 0;
    transform: translateY(14px);
    transition: opacity 0.65s var(--ease-out), transform 0.65s var(--ease-out);
  }

  .wp-reveal.is-in {
    opacity: 1;
    transform: translateY(0);
  }

  /* Fullscreen Lightbox */
  .wp-lightbox {
    position: fixed;
    inset: 0;
    z-index: 250;
    background: var(--lightbox-bg);
    backdrop-filter: blur(20px) saturate(160%);
    -webkit-backdrop-filter: blur(20px) saturate(160%);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 24px;
  }

  .wp-lb-top {
    position: fixed;
    top: 20px;
    left: 24px;
    right: 24px;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .wp-lb-count {
    padding: 6px 12px;
    border-radius: 999px;
    font-family: var(--font-mono);
    font-size: 11.5px;
    color: #FAFAFA;
    background: rgba(255, 255, 255, 0.12);
    border: 1px solid rgba(255, 255, 255, 0.18);
  }

  .wp-lb-close {
    padding: 6px 14px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.12);
    border: 1px solid rgba(255, 255, 255, 0.2);
    color: #FAFAFA;
    font-family: var(--font-mono);
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    cursor: pointer;
  }

  .wp-lb-close:hover { background: rgba(255, 255, 255, 0.22); }

  .wp-lb-stage {
    width: 100%;
    max-width: 1000px;
    aspect-ratio: 16 / 10;
    max-height: 75vh;
    border-radius: 20px;
    border: 1px solid rgba(255, 255, 255, 0.18);
    overflow: hidden;
  }

  .wp-lb-bottom {
    margin-top: 16px;
    width: 100%;
    max-width: 1000px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
  }

  .wp-lb-cap {
    font-family: var(--font-mono);
    font-size: 12px;
    color: rgba(255, 255, 255, 0.85);
    line-height: 1.5;
  }

  .wp-lb-nav { display: flex; gap: 8px; flex-shrink: 0; }

  .wp-lb-nav button {
    width: 36px;
    height: 36px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.12);
    border: 1px solid rgba(255, 255, 255, 0.2);
    color: #FAFAFA;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
  }

  .wp-lb-nav button:hover { background: rgba(255, 255, 255, 0.22); }

  /* ==================== PHONE FLOW WALKTHROUGH ==================== */
  .wp-mflow-wrap {
    margin: 0;
    width: 100%;
    max-width: 820px;
    --mflow-accent: #0091a8;
    --mflow-ms: 5000ms;
  }

  .wp-mflow-phone {
    position: relative;
    width: 100%;
    aspect-ratio: 9 / 19.5;
    padding: 9px;
    border-radius: 46px;
    background: #ffffff;
    border: 1px solid rgba(0, 0, 0, 0.05);
    box-shadow:
      0 24px 48px -12px rgba(0, 0, 0, 0.14),
      0 6px 16px -6px rgba(0, 0, 0, 0.07);
  }

  .wp-mflow-scr {
    position: relative;
    width: 100%;
    height: 100%;
    border-radius: 37px;
    overflow: hidden;
    background: #f4f4f5;
  }

  .wp-mflow-scr img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: top center;
    display: block;
  }

  .wp-mflow-fallback {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    padding: 20px;
    gap: 6px;
    background: #f4f4f5;
    color: #52525b;
  }

  .wp-mflow-fb-num {
    font-family: var(--font-mono);
    font-size: 11px;
    font-weight: 600;
    color: var(--mflow-accent);
    letter-spacing: 0.06em;
  }

  .wp-mflow-fb-file {
    font-family: var(--font-mono);
    font-size: 12px;
    font-weight: 500;
    color: #18181b;
    word-break: break-word;
  }

  .wp-mflow-fb-hint {
    font-family: var(--font-mono);
    font-size: 10.5px;
    color: #71717a;
    margin-top: 2px;
  }

  .wp-mflow-heading {
    margin: 0 0 20px;
    font-size: 20px;
    font-weight: 600;
    letter-spacing: -0.02em;
    color: var(--text);
  }

  .wp-mflow-progress {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 2.5px;
    background: var(--border);
    pointer-events: none;
    opacity: 0;
    transition: opacity 0.2s ease;
  }

  .wp-mflow-progress-fill {
    display: block;
    width: 100%;
    height: 100%;
    background: var(--text);
    transform-origin: left center;
    transform: scaleX(0);
    will-change: transform;
  }

  .wp-mflow-steps li.on .wp-mflow-progress,
  .wp-mflow-card.on .wp-mflow-progress {
    opacity: 1;
  }

  .wp-mflow-steps li.on .wp-mflow-progress-fill,
  .wp-mflow-card.on .wp-mflow-progress-fill {
    animation: wpMflowProgress var(--mflow-ms) linear forwards;
  }

  .wp-mflow-desktop.is-paused .wp-mflow-steps li.on .wp-mflow-progress-fill,
  .wp-mflow-mobile.is-paused .wp-mflow-card.on .wp-mflow-progress-fill {
    animation-play-state: paused;
  }

  @keyframes wpMflowProgress {
    from { transform: scaleX(0); }
    to   { transform: scaleX(1); }
  }

  /* Desktop Flow Layout */
  .wp-mflow-desktop {
    display: grid;
    grid-template-columns: clamp(235px, 28vw, 285px) 1fr;
    gap: 40px;
    align-items: center;
  }

  .wp-mflow-slide {
    position: absolute;
    inset: 0;
    opacity: 0;
    transform: scale(1.015);
    transition:
      opacity 0.45s cubic-bezier(0.22, 1, 0.36, 1),
      transform 0.55s cubic-bezier(0.22, 1, 0.36, 1);
    pointer-events: none;
  }

  .wp-mflow-slide.is-active {
    opacity: 1;
    transform: scale(1);
    pointer-events: auto;
  }

  .wp-mflow-steps {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .wp-mflow-steps li {
    position: relative;
    border-radius: 16px;
    background: transparent;
    overflow: hidden;
    box-shadow: 0 0 0 1px transparent;
    transition: background 0.25s ease, box-shadow 0.25s ease;
  }

  .wp-mflow-steps li.on {
    background: var(--surface);
    box-shadow:
      0 0 0 1px var(--border),
      0 8px 24px -6px rgba(0, 0, 0, 0.06);
  }

  .wp-mflow-steps button {
    width: 100%;
    background: none;
    border: 0;
    padding: 15px 18px 17px;
    text-align: left;
    cursor: pointer;
    color: inherit;
    font: inherit;
    display: grid;
    grid-template-columns: 24px 1fr;
    column-gap: 12px;
    align-items: start;
  }

  .wp-mflow-num {
    font-size: 12px;
    font-weight: 700;
    color: var(--muted);
    font-variant-numeric: tabular-nums;
    line-height: 1.6;
    transition: color 0.25s ease;
  }

  .wp-mflow-steps li.on .wp-mflow-num,
  .wp-mflow-card.on .wp-mflow-num {
    color: var(--mflow-accent);
  }

  .wp-mflow-body {
    display: block;
    min-width: 0;
  }

  .wp-mflow-title {
    display: block;
    font-size: 14.5px;
    font-weight: 600;
    letter-spacing: -0.01em;
    color: var(--text);
    line-height: 1.4;
  }

  .wp-mflow-desc {
    display: block;
    margin-top: 4px;
    font-size: 13px;
    line-height: 1.5;
    color: var(--muted);
  }

  /* Mobile Flow Slider */
  .wp-mflow-mobile { display: none; }

  @media (max-width: 768px) {
    .wp-mflow-wrap {
      margin: 0 -20px;
      width: calc(100% + 40px);
      max-width: none;
    }

    .wp-mflow-desktop { display: none; }
    .wp-mflow-mobile { display: block; }

    .wp-mflow-mobile .wp-mflow-heading {
      padding: 0 20px;
      margin-bottom: 14px;
      font-size: 18.5px;
    }

    .wp-mflow-track {
      display: flex;
      gap: 18px;
      overflow-x: auto;
      scroll-snap-type: x mandatory;
      scroll-padding-left: 20px;
      padding: 8px 20px 10px;
      -webkit-overflow-scrolling: touch;
      scrollbar-width: none;
    }
    .wp-mflow-track::-webkit-scrollbar { display: none; }

    .wp-mflow-card {
      flex: 0 0 78vw;
      max-width: 280px;
      scroll-snap-align: start;
    }

    .wp-mflow-card .wp-mflow-phone {
      padding: 8px;
      border-radius: 42px;
    }

    .wp-mflow-card .wp-mflow-scr {
      border-radius: 34px;
    }

    .wp-mflow-card-meta {
      position: relative;
      margin-top: 16px;
      padding: 14px 16px 16px;
      border-radius: 14px;
      overflow: hidden;
      background: transparent;
      box-shadow: 0 0 0 1px transparent;
      display: grid;
      grid-template-columns: 24px 1fr;
      column-gap: 10px;
      align-items: start;
      transition: background 0.25s ease, box-shadow 0.25s ease;
    }

    .wp-mflow-card.on .wp-mflow-card-meta {
      background: var(--surface);
      box-shadow:
        0 0 0 1px var(--border),
        0 8px 20px -8px rgba(0, 0, 0, 0.08);
    }
  }
`;

/* ============================================================================
   2. INLINE SVG TOOL LOGOS (38×38 TILES)
   ============================================================================ */
const TOOL_LOGOS = {
  figma: {
    name: 'Figma',
    svg: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <path d="M8.5 2h3.5v6.5H8.5a3.25 3.25 0 1 1 0-6.5Z" fill="#F24E1E" />
        <path d="M12 2h3.5a3.25 3.25 0 1 1 0 6.5H12V2Z" fill="#FF7262" />
        <path d="M12 11.75a3.25 3.25 0 1 1 6.5 0 3.25 3.25 0 0 1-6.5 0Z" fill="#1ABCFE" />
        <path d="M8.5 8.5H12V15H8.5a3.25 3.25 0 1 1 0-6.5Z" fill="#A259FF" />
        <path d="M8.5 15H12v3.25A3.25 3.25 0 1 1 8.5 15Z" fill="#0ACF83" />
      </svg>
    )
  },
  figjam: {
    name: 'FigJam',
    svg: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <rect x="3" y="3" width="18" height="18" rx="4.5" fill="#9747FF" />
        <path d="M8 14.5c1.5-4 3-6 4-6s1.5 2.5 2.5 2.5 1.5-2 2.5-2" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="8" cy="14.5" r="1.4" fill="#FFFFFF" />
      </svg>
    )
  },
  maze: {
    name: 'Maze',
    svg: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <path d="M3 16.5L7.5 8l4.5 6.5L16.5 8 21 16.5" stroke="#2563EB" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )
  },
  notion: {
    name: 'Notion',
    svg: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <rect x="3.5" y="3.5" width="17" height="17" rx="3" stroke="currentColor" strokeWidth="1.8" />
        <path d="M8.5 16V8l7 8V8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )
  },
  linear: {
    name: 'Linear',
    svg: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="8.5" stroke="#5E6AD2" strokeWidth="1.8" />
        <path d="M5.5 13.5l5 5M6.5 9.5l8 8M9.5 6.5l8 8" stroke="#5E6AD2" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    )
  },
  framer: {
    name: 'Framer',
    svg: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <path d="M6 3h12v6h-6L6 3Z" fill="currentColor" />
        <path d="M6 9h6l6 6H6V9Z" fill="currentColor" opacity="0.72" />
        <path d="M6 15h6v6l-6-6Z" fill="currentColor" opacity="0.48" />
      </svg>
    )
  },
  react: {
    name: 'React',
    svg: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="2" fill="#06B6D4" />
        <ellipse cx="12" cy="12" rx="9" ry="3.6" stroke="#06B6D4" strokeWidth="1.5" />
        <ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(60 12 12)" stroke="#06B6D4" strokeWidth="1.5" />
        <ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(120 12 12)" stroke="#06B6D4" strokeWidth="1.5" />
      </svg>
    )
  },
  tailwind: {
    name: 'Tailwind',
    svg: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <path d="M6.5 10.5c.8-2.6 2.5-3.9 5-3.9 3.6 0 4.1 2.7 5.9 3.1 1.2.3 2.3-.1 3.1-1.2-.8 2.6-2.5 3.9-5 3.9-3.6 0-4.1-2.7-5.9-3.1-1.2-.3-2.3.1-3.1 1.2ZM3.5 16c.8-2.6 2.5-3.9 5-3.9 3.6 0 4.1 2.7 5.9 3.1 1.2.3 2.3-.1 3.1-1.2-.8 2.6-2.5 3.9-5 3.9-3.6 0-4.1-2.7-5.9-3.1-1.2-.3-2.3.1-3.1 1.2Z" fill="#38BDF8" />
      </svg>
    )
  },
  miro: {
    name: 'Miro',
    svg: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <rect x="3" y="3" width="18" height="18" rx="4" fill="#FFD02F" />
        <path d="M7.5 17V8.5l2.5 2 1-2.5 2.5 2 1-2.5 2 2.5V17h-2v-5.2l-1.5 1.8V17h-2v-4.2l-1.5 1.5V17h-2Z" fill="#050038" />
      </svg>
    )
  },
  powerbi: {
    name: 'Power BI',
    svg: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <rect x="5" y="13" width="3.5" height="7" rx="1" fill="#F2C811" />
        <rect x="10.25" y="9" width="3.5" height="11" rx="1" fill="#E6AD10" />
        <rect x="15.5" y="4" width="3.5" height="16" rx="1" fill="#C87D0A" />
      </svg>
    )
  },
  illustrator: {
    name: 'Illustrator',
    svg: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <rect x="3" y="3" width="18" height="18" rx="4" fill="#330000" />
        <text x="12" y="15.5" textAnchor="middle" fill="#FF9A00" fontFamily="Inter, sans-serif" fontSize="10.5" fontWeight="700">
          Ai
        </text>
      </svg>
    )
  }
};

/* ============================================================================
   3. COMPLETE PROJECTS DATA (5 CASE STUDIES, CHAPTERS 00–07)
   ============================================================================ */
export const WORK_PROJECTS = [
  {
    id: 'mumbai-metro',
    category: 'uiux',
    num: '01',
    title: 'Mumbai Metro Connect 3',
    year: '2025',
    solidBg: { light: '#EAE5EA', paper: '#E8E3E2', mist: '#E5E7EE', dark: '#201D24' },
    hero: { type: 'image', src: '${PUBLIC_IMAGES_PATH}Banner.png', poster: '', alt: 'Mumbai Metro Connect 3 mobile screens', caption: 'Mumbai Metro Connect 3 hero showcase.' },
    lead: 'A 0→1 mobile app designed from scratch for Mumbai Metro Line 3.',
    tags: ['Product Design', '0→1 App', 'iOS & Android', 'Civic Transit'],
    meta: { role: 'Lead Product Designer', timeline: '4 months', scope: '0→1 Mobile App (iOS & Android)' },
    tools: ['figma', 'figjam', 'maze', 'notion', 'linear'],
    stats: [
      { num: '35%', count: 35, prefix: '', suffix: '%', decimals: 0, desc: 'Daily active user lift' },
      { num: '50%', count: 50, prefix: '', suffix: '%', decimals: 0, desc: 'Faster journey planning' },
      { num: '4.7★', count: 4.7, prefix: '', suffix: '★', decimals: 1, desc: 'Store rating target' }
    ],
    tldr: [
      { q: 'What problem did I solve?', a: 'Mumbai already had plenty of metro apps, yet most treated ticketing like a slow multi-page form. Riders stood at gates waiting for buried QR codes to load on weak underground signal.' },
      { q: 'What was my role?', a: 'Lead Product Designer for a 0→1 build from scratch. I handled commuter research, origin-to-destination flows, payment recovery states, and the component system shipped with mobile engineers.' },
      { q: 'What decisions did I make?', a: 'Pinned active QR passes directly to the home screen with automatic full brightness, surfaced frequent station pairs in one tap, and removed promotional clutter from checkout.' },
      { q: 'What was the outcome?', a: 'Daily active users rose 35%, journey planning sped up 50%, and commuters gained a calm, high-contrast transit pass that feels fast during rush hour.' }
    ],
    problem: [
      'Mumbai already has several metro apps, and most of them look and behave like rigid utility portals. When we started Mumbai Metro Connect 3 from scratch, I wanted a transit app that felt visually calm and worked cleanly during the worst two minutes of a commute.',
      'People open a metro app while walking toward a turnstile with one hand free and uneven underground reception. Every unnecessary banner or nested tab adds friction directly in front of the gate.'
    ],
    theNeed: 'Take commuters from app launch to a high-contrast QR gate pass in under 15 seconds, with clear payment recovery when underground signal drops.',
    constraints: [
      { title: 'Crowded local category', desc: 'Riders already had other transit apps installed. Connect 3 needed to earn a spot on the home screen through speed and visual craft.' },
      { title: 'Underground network drops', desc: 'Spotty signal inside subterranean stations meant QR passes had to stay reliable and payment callbacks had to fail gracefully.' },
      { title: 'Fixed fare and gate rules', desc: 'MMRC fare slabs, return windows, and UPI intent flows could not change. We simplified the interface around them.' }
    ],
    researchText: 'I audited existing Indian metro apps and mapped peak-hour commuter steps. Three friction points stood out immediately: re-picking the same station pair every morning, hunting through nested menus for an active ticket, and dim QR screens stalling at optical scanners.',
    quote: {
      text: '“I buy the same BKC to Worli ticket twice a day. I just want to open the app, pay with UPI, and walk through the gate.”',
      cite: 'DAILY COMMUTER · LINE 3 INTERVIEW'
    },
    figjam: {
      embedUrl: 'https://www.figma.com/board/IhX9huE7Rkksw6WuSlmzh8/Persona?node-id=0-1&t=rqatjlj31ro1CxAX-1',
      title: 'Mumbai Metro Connect 3 — FigJam Research & Flow Board',
      caption: 'Interactive FigJam board — commuter journey map & competitive audit.'
    },
    decisionTaken: 'Replaced the typical multi-tab utility dashboard with a single-focus home screen showing the nearest station, one-tap frequent routes, and a pinned active QR pass.',
    whatHappened: 'Journey planning time dropped 50%, repeat checkout settled in seconds, and payment confusion fell thanks to plain retry and pending states.',
    deliverables: [
      { name: '0→1 ticketing flow', desc: 'Origin-to-destination selection, fare preview, and direct UPI checkout compressed into three clean screens.' },
      { name: 'Gate-ready QR pass', desc: 'Active tickets open straight from home with full screen brightness so optical scanners read them on the first pass.' },
      { name: 'Clear payment states', desc: 'Plain pending, delayed callback, and retry screens so riders never double-pay on weak underground networks.' },
      { name: 'High-contrast type scale', desc: 'Large tabular numerals keep fares and arrival times readable under platform LEDs and outdoor glare.' }
    ],
    plate1: { type: 'placeholder', src: '', poster: '', alt: 'Mumbai Metro Connect 3 QR ticket UI', caption: 'Final checkout and high-contrast gate QR pass designed for one-handed reach.' },
    plate2: { type: 'placeholder', src: '', poster: '', alt: 'Mumbai Metro Connect 3 adoption and feedback', caption: 'Post-launch adoption trends and commuter feedback.' },
    resultText: 'Civic tech does not have to look dated. Connect 3 reached 35% daily active user lift, cut journey planning time by 50%, and hit a 4.7★ target rating by pairing clean visual craft with genuine speed.',
    reviews: [
      { text: '“My QR pass is ready on the home screen before I even reach the escalator.”', cite: 'APP STORE REVIEW · VERIFIED RIDER' },
      { text: '“When signal dipped underground, the payment screen clearly told me my money was safe.”', cite: 'PLAY STORE REVIEW · DAILY COMMUTER' },
      { text: '“Station gate badges saved me from walking out the wrong exit at Acharya Atre Chowk.”', cite: 'PLAY STORE REVIEW · LINE 3 RIDER' },
      { text: '“Connecting to station Wi-Fi before going underground kept my return pass ready at the gate.”', cite: 'APP STORE REVIEW · VERIFIED RIDER' }
    ],
    plate3: { type: 'placeholder', src: '', poster: '', alt: 'Mumbai Metro Connect 3 metrics and reviews', caption: 'Post-launch adoption trends and commuter feedback.' },
    takeaways: [
      { title: 'Good hierarchy makes an app fast', text: 'Stripping promotional noise and tightening typographic contrast directly shortened queues at the gates.' },
      { title: 'Design for the worst two minutes', text: 'Desk reviews hide real motion friction. Testing one-handed on the move exposes every reach problem quickly.' }
    ],
    futureNote: 'Next up for Connect 3: offline return-ticket caching, one-tap Marathi and Hindi switching on home, and live coach crowd indicators.'
  },
  {
    id: 'vista-erp',
    category: 'uiux',
    num: '02',
    title: 'VistaERP',
    year: '2025',
    solidBg: { light: '#E5ECE8', paper: '#E5EAE2', mist: '#E1EAE8', dark: '#1A221E' },
    hero: { type: 'placeholder', src: '', poster: '', alt: 'VistaERP enterprise LIMS workbench', caption: 'VistaERP predictive sample validation and QA workbench.' },
    lead: 'Enterprise LIMS and ERP platform for Tier-1 laboratories including IOCL, FSSAI, FDDI, and NIFTEM.',
    tags: ['Enterprise LIMS', 'Web Platform', 'Design System', 'Dashboards'],
    meta: { role: 'Lead Product Designer', timeline: '6 months', scope: 'Web Platform & Design System' },
    tools: ['figma', 'miro', 'notion', 'react', 'tailwind'],
    stats: [
      { num: '15%', count: 15, prefix: '', suffix: '%', decimals: 0, desc: 'Operational revenue lift' },
      { num: '40%', count: 40, prefix: '', suffix: '%', decimals: 0, desc: 'Fewer manual audit errors' },
      { num: '4', count: 4, prefix: '', suffix: '', decimals: 0, desc: 'Tier-1 labs onboarded' }
    ],
    tldr: [
      { q: 'What problem did I solve?', a: 'Lab technicians navigated 14-step legacy forms and parallel spreadsheets to log sample batches, creating audit errors and reporting delays.' },
      { q: 'What was my role?', a: 'Led UX research, predictive validation flows, reporting dashboards, and the shared design system built with React and Tailwind engineers.' },
      { q: 'What decisions did I make?', a: 'Replaced five nested modals with one split-pane inspection view featuring inline barcode scanning and keyboard shortcuts.' },
      { q: 'What was the outcome?', a: 'Manual audit errors dropped 40%, operational revenue grew 15%, and four Tier-1 national labs onboarded onto the platform.' }
    ],
    problem: [
      'High-throughput testing labs process hundreds of physical samples per shift. Legacy ERP screens forced technicians to jump across multiple browser tabs to validate a single batch.',
      'Because data entry was slow, teams relied on side spreadsheets and manually copied values back at the end of the day.'
    ],
    theNeed: 'Bring sample intake, predictive validation, and QA sign-off into one keyboard-friendly workspace.',
    constraints: [
      { title: 'Zero downtime migration', desc: 'Labs run continuously. New screens mapped directly onto live SQL schemas without disrupting audit trails.' },
      { title: 'Dense compliance fields', desc: 'ISO auditors needed 28+ visible metadata attributes per batch without hiding key values behind extra clicks.' },
      { title: 'Shared bench hardware', desc: 'Interfaces ran on 13-inch laptops and bench monitors paired with USB barcode scanners.' }
    ],
    researchText: 'Shadowing QA leads showed most review time went into hunting for out-of-range exceptions, yet legacy tables gave every cell the same visual weight.',
    quote: {
      text: '“Our evening shift finishes batch approvals 40 minutes earlier now. Nobody opens the side spreadsheet.”',
      cite: 'QA LEAD · NATIONAL TESTING LAB'
    },
    decisionTaken: 'Built a split-pane workbench: filterable batch queue on the left, predictive validation and single-shortcut sign-off on the right.',
    whatHappened: 'Manual audit errors fell 40%, and new technicians learned intake in a single afternoon.',
    deliverables: [
      { name: 'Predictive validation', desc: 'Out-of-range readings flag automatically on entry before reaching QA.' },
      { name: 'Keyboard-first queue', desc: 'J/K navigation and instant approve shortcuts speed up high-volume shifts.' },
      { name: 'Reporting dashboards', desc: 'Clear turnaround and compliance views tailored for lab directors.' },
      { name: 'React design system', desc: 'Shared density tokens and table primitives across 18 modules.' }
    ],
    plate1: { type: 'placeholder', src: '', poster: '', alt: 'VistaERP workflow audit', caption: 'Mapping physical vial scan to QA sign-off.' },
    plate2: { type: 'placeholder', src: '', poster: '', alt: 'VistaERP workbench UI', caption: 'Split-pane inspection queue with inline exception flags.' },
    resultText: 'Four Tier-1 labs (IOCL, FSSAI, FDDI, NIFTEM) onboarded onto VistaERP, delivering a 15% operational revenue lift and 40% fewer manual audit errors.',
    reviews: [
      { text: '“Auditors trace every batch approval in two clicks instead of pulling binders.”', cite: 'LAB OPERATIONS DIRECTOR' },
      { text: '“Scanning vials straight into the queue cut shift handover prep in half.”', cite: 'SENIOR CHEMIST · IOCL LAB' }
    ],
    plate3: { type: 'placeholder', src: '', poster: '', alt: 'VistaERP lab metrics', caption: 'Audit error reduction across four Tier-1 deployments.' },
    takeaways: [
      { title: 'Density serves expert users', text: 'Tight, aligned tabular rows let technicians scan 20 batches at a glance.' },
      { title: 'Observe physical tools', text: 'Watching how teams moved between barcode scanners and keyboards defined our focus states.' }
    ],
    futureNote: 'Next iteration: automated shift-handover summaries and offline tablet intake for field collections.'
  },
  {
    id: 'gemxstore',
    category: 'uiux',
    num: '03',
    title: 'GEMXSTORE',
    year: '2024',
    solidBg: { light: '#F3F0E9', paper: '#EFECE2', mist: '#ECEFF2', dark: '#22201B' },
    hero: { type: 'placeholder', src: '', poster: '', alt: 'GEMXSTORE B2B diamond trading marketplace', caption: 'GEMXSTORE multi-attribute stone filtering and comparison table.' },
    lead: 'High-volume B2B diamond trading marketplace optimized for rapid filtering, comparison, and checkout.',
    tags: ['B2B Marketplace', 'Search UX', 'Commerce', 'Web & Mobile'],
    meta: { role: 'Senior UI/UX Designer', timeline: '5 months', scope: 'B2B Web & Mobile Commerce' },
    tools: ['figma', 'figjam', 'maze', 'framer', 'notion'],
    stats: [
      { num: '30%', count: 30, prefix: '', suffix: '%', decimals: 0, desc: 'Trader engagement in 90 days' },
      { num: '2.4×', count: 2.4, prefix: '', suffix: '×', decimals: 1, desc: 'Faster stone comparison' },
      { num: '18K+', count: 18, prefix: '', suffix: 'K+', decimals: 0, desc: 'Daily listings indexed' }
    ],
    tldr: [
      { q: 'What problem did I solve?', a: 'Wholesale buyers parsed 40-column spreadsheets and WhatsApp PDFs to verify GIA certificates and compare stone prices.' },
      { q: 'What was my role?', a: 'Designed multi-attribute 4C filtering, the side-by-side comparison tray, certificate sheets, and rapid checkout across web and mobile.' },
      { q: 'What decisions did I make?', a: 'Placed high-frequency grading filters in a sticky top bar and pinned a persistent comparison tray right beside checkout actions.' },
      { q: 'What was the outcome?', a: 'Trader engagement rose 30% in 90 days, stone comparison became 2.4× faster, and 18K+ daily listings stay scannable.' }
    ],
    problem: [
      'B2B diamond trading runs on precision and trust. Buyers evaluate dozens of stones across carat, clarity, cut, and lab reports before committing.',
      'Legacy trading portals hid specs inside cramped tables that broke on mobile, pushing deals back into manual chat threads.'
    ],
    theNeed: 'Make certified stone discovery, table comparison, and checkout fast on both desktop desks and mobile phones.',
    constraints: [
      { title: 'Multi-attribute precision', desc: 'Buyers expect 12+ grading attributes visible without losing scan rhythm.' },
      { title: 'High-ticket trust', desc: 'Verified GIA/IGI certificates and live stock locks must stay one tap away.' },
      { title: 'Daily inventory scale', desc: 'Over 18K+ listings update continuously, requiring snappy client-side filters.' }
    ],
    researchText: 'Interviewing wholesale brokers showed almost everyone narrowed results by the same five attributes first, then compared depth, table, and price-per-carat side by side.',
    quote: {
      text: '“Comparing four stones side by side with GIA specs right next to the offer button saves us hours every week.”',
      cite: 'WHOLESALE DIAMOND BUYER · SURAT'
    },
    decisionTaken: 'Grouped the 4Cs and lab filters into a sticky top strip paired with a persistent 4-stone comparison tray.',
    whatHappened: 'Stone comparison ran 2.4× faster and trader engagement climbed 30% within 90 days.',
    deliverables: [
      { name: 'Multi-attribute 4C filters', desc: 'Fast presets for Carat, Color, Clarity, and Cut with live counts.' },
      { name: 'Comparison tray', desc: 'Pin up to four stones to inspect price-per-carat, depth, and certificates.' },
      { name: 'Rapid checkout', desc: 'Streamlined hold and payment confirmation built for wholesale volume.' },
      { name: 'Inline certificates', desc: 'Instant GIA/IGI report preview without losing search position.' }
    ],
    plate1: { type: 'placeholder', src: '', poster: '', alt: 'GEMXSTORE search taxonomy', caption: 'Faceted 4C search taxonomy using exact trader shorthand.' },
    plate2: { type: 'placeholder', src: '', poster: '', alt: 'GEMXSTORE comparison tray UI', caption: 'Side-by-side comparison tray and rapid checkout.' },
    resultText: 'Trader engagement rose 30% in 90 days, comparison speed jumped 2.4×, and the platform comfortably indexes 18K+ daily listings.',
    reviews: [
      { text: '“I can lock a certified stone from my phone without calling the office.”', cite: 'DIAMOND EXPORTER · MUMBAI' },
      { text: '“Rap discounts and depth specs stay crystal clear before checkout.”', cite: 'B2B BROKER · SURAT' }
    ],
    plate3: { type: 'placeholder', src: '', poster: '', alt: 'GEMXSTORE engagement metrics', caption: '90-day engagement and comparison velocity.' },
    takeaways: [
      { title: 'Keep domain shorthand intact', text: 'Exact grading terms (VVS1, 3EX, Rap %) built instant credibility with veteran buyers.' },
      { title: 'Mobile closes wholesale deals', text: 'A clean mobile comparison card unlocked volume away from the trading desk.' }
    ],
    futureNote: 'Next step: saved-search alerts for incoming certified lots and multi-currency landed cost estimates.'
  },
  {
    id: 'dmc-sampark',
    category: 'uiux',
    num: '04',
    title: 'DMC Sampark',
    year: '2023',
    solidBg: { light: '#E6ECF2', paper: '#E3E8EC', mist: '#DFE7F0', dark: '#1A2027' },
    hero: { type: 'placeholder', src: '', poster: '', alt: 'DMC Sampark citizen connect platform', caption: 'DMC Sampark civic grievance reporting and live resolution tracker.' },
    lead: 'Citizen Connect civic platform for Silvassa and 4+ smart cities, built to WCAG 2.1 AA standards.',
    tags: ['Civic Tech', 'Accessibility', 'Mobile & Web', 'WCAG 2.1 AA'],
    meta: { role: 'Senior UI/UX Designer', timeline: '7 months', scope: 'Mobile App & Civic Web Portal' },
    tools: ['figma', 'miro', 'illustrator', 'powerbi', 'notion'],
    stats: [
      { num: '45%', count: 45, prefix: '', suffix: '%', decimals: 0, desc: 'Faster resolution speed' },
      { num: '100K+', count: 100, prefix: '', suffix: 'K+', decimals: 0, desc: 'Citizens served' },
      { num: '60%', count: 60, prefix: '', suffix: '%', decimals: 0, desc: 'Fewer accessibility complaints' }
    ],
    tldr: [
      { q: 'What problem did I solve?', a: 'Residents abandoned municipal grievance forms that asked for official ward codes and offered zero visibility after submission.' },
      { q: 'What was my role?', a: 'Designed the mobile app and civic web portal, including 3-step photo intake, live tracking, and WCAG 2.1 AA accessibility patterns.' },
      { q: 'What decisions did I make?', a: 'Replaced manual department dropdowns with clear visual categories, auto-GPS ward detection, and a 4-stage resolution timeline.' },
      { q: 'What was the outcome?', a: 'Resolution speed improved 45% across 100K+ citizens, and accessibility complaints fell 60%.' }
    ],
    problem: [
      'Reporting a broken streetlight or water leak should not read like a legal filing. Citizens had to guess departments and rarely knew if anyone acted on a ticket.',
      'The platform had to stay simple and legible for both first-time smartphone users and older residents.'
    ],
    theNeed: 'Compress civic grievance reporting into a 3-step photo-and-pin flow with transparent tracking and WCAG 2.1 AA readability.',
    constraints: [
      { title: 'Broad accessibility needs', desc: 'Large tap targets, strong contrast, and plain wording were required across mobile and web.' },
      { title: 'Low-bandwidth uploads', desc: 'Photo attachments compressed cleanly and retried gracefully on uneven connections.' },
      { title: 'Automated ward routing', desc: 'Back-office routing depended on official ward codes mapped silently from GPS.' }
    ],
    researchText: 'Usability testing showed almost nobody knew their official ward number. Auto-detecting the ward from GPS eliminated the single biggest form drop-off.',
    quote: {
      text: '“I snapped a photo of a leak, submitted it, and saw the ward engineer assigned the next morning.”',
      cite: 'CITIZEN REVIEW · SILVASSA'
    },
    decisionTaken: 'Replaced text-heavy forms with clear issue categories and a 4-stage live tracker showing officer closure proof.',
    whatHappened: 'Resolution speed climbed 45% and accessibility complaints dropped 60%.',
    deliverables: [
      { name: '3-step photo report', desc: 'Select category, capture photo, confirm GPS pin.' },
      { name: 'Live status timeline', desc: 'Submitted, Assigned, In Progress, and Resolved with photo proof.' },
      { name: 'WCAG 2.1 AA patterns', desc: '48px+ targets, accessible contrast, and clear error wording.' },
      { name: 'Civic analytics portal', desc: 'Power BI-backed dashboards for ward officers.' }
    ],
    plate1: { type: 'placeholder', src: '', poster: '', alt: 'DMC Sampark GPS routing', caption: 'Auto-GPS ward mapping and 3-step grievance intake.' },
    plate2: { type: 'placeholder', src: '', poster: '', alt: 'DMC Sampark resolution tracker', caption: 'Four-stage tracker with closure photo proof.' },
    resultText: 'Deployed across Silvassa and 4+ smart cities serving 100K+ citizens, cutting resolution time by 45% and accessibility complaints by 60%.',
    reviews: [
      { text: '“Helpline calls dropped once citizens could track tickets themselves.”', cite: 'MUNICIPAL WARD OFFICER' },
      { text: '“Clear buttons and photo confirmation make it easy for my parents to use.”', cite: 'RESIDENT · SILVASSA' }
    ],
    plate3: { type: 'placeholder', src: '', poster: '', alt: 'DMC Sampark adoption', caption: 'Resolution speed and civic adoption metrics.' },
    takeaways: [
      { title: 'Remove internal jargon', text: 'Replacing municipal codes with plain labels eliminated half the submission errors.' },
      { title: 'Close the trust loop', text: 'Closure photos turned skeptical residents into repeat users.' }
    ],
    futureNote: 'Next step: voice-note descriptions for elderly residents and WhatsApp status updates.'
  },
  {
    id: 'spartan',
    category: 'uiux',
    num: '05',
    title: 'Spartan',
    year: '2023',
    solidBg: { light: '#EFE7E5', paper: '#ECE3DF', mist: '#EAE6EA', dark: '#241D1B' },
    hero: { type: 'placeholder', src: '', poster: '', alt: 'Spartan fitness management system', caption: 'Spartan mobile class discovery, trainer scheduling, and check-ins.' },
    lead: 'Mobile-first fitness management streamlining class discovery, trainer scheduling, payments, and check-ins.',
    tags: ['Consumer Mobile', 'Booking UX', 'Payments', 'Studio Console'],
    meta: { role: 'Senior UI/UX Designer', timeline: '3 months', scope: 'Mobile App & Studio Console' },
    tools: ['figma', 'framer', 'maze', 'linear'],
    stats: [
      { num: '25%', count: 25, prefix: '', suffix: '%', decimals: 0, desc: 'Higher booking completion' },
      { num: '3×', count: 3, prefix: '', suffix: '×', decimals: 0, desc: 'Faster front-desk check-in' },
      { num: '12', count: 12, prefix: '', suffix: '', decimals: 0, desc: 'Partner studios live' }
    ],
    tldr: [
      { q: 'What problem did I solve?', a: 'Members dropped out of booking because schedules hid live spot availability and required repetitive pass selection before checkout.' },
      { q: 'What was my role?', a: 'Owned the mobile app and studio console: day-strip schedule, trainer booking, membership payments, and QR check-ins.' },
      { q: 'What decisions did I make?', a: 'Displayed live remaining spots right on schedule rows and merged credit apply plus confirmation into one bottom sheet.' },
      { q: 'What was the outcome?', a: 'Booking completion rose 25%, front-desk check-in ran 3× faster, and 12 partner studios launched on the system.' }
    ],
    problem: [
      'Most members book early morning workouts late at night. Legacy gym apps hid class spots behind slow calendars and unclear credit rules.',
      'Studios also needed a fast lobby check-in pass that freed the front desk during peak evening rushes.'
    ],
    theNeed: 'Surface live spots directly on the weekly schedule and complete class checkout in three taps.',
    constraints: [
      { title: 'Multi-studio rules', desc: 'Twelve partner studios had differing credit tiers and cancellation windows.' },
      { title: 'Live waitlist contention', desc: 'Popular evening classes filled quickly and needed calm real-time spot updates.' },
      { title: 'Lobby scan speed', desc: 'QR passes had to scan cleanly in dim studio lighting.' }
    ],
    researchText: 'Watching members book showed they scanned by time slot first, trainer second, and studio third. Reordering the card shortened browsing immediately.',
    quote: {
      text: '“I see two spots left for 7 AM, tap book, and I am confirmed without leaving the schedule.”',
      cite: 'STUDIO MEMBER · BETA COHORT'
    },
    decisionTaken: 'Moved live remaining spot counts onto schedule rows and auto-applied active credits inside a single checkout sheet.',
    whatHappened: 'Booking completion increased 25% and lobby check-ins ran 3× faster.',
    deliverables: [
      { name: 'Live spot indicators', desc: 'Remaining spots and waitlist status visible directly on each row.' },
      { name: 'Single-sheet checkout', desc: 'Auto-applies credits with clear cancellation terms upfront.' },
      { name: 'QR lobby check-in', desc: 'Fast scan pass with instant studio console sync.' },
      { name: 'Trainer scheduling', desc: 'Clean availability views for private coaching slots.' }
    ],
    plate1: { type: 'placeholder', src: '', poster: '', alt: 'Spartan schedule UI', caption: 'Day-strip schedule prioritizing time slot and live spot counts.' },
    plate2: { type: 'placeholder', src: '', poster: '', alt: 'Spartan checkout and pass', caption: 'Single-sheet credit apply and high-contrast check-in pass.' },
    resultText: 'Twelve partner studios launched on Spartan, lifting booking completion by 25% and speeding up front-desk check-ins 3×.',
    reviews: [
      { text: '“Our front desk stopped juggling phone bookings during the 6 PM rush.”', cite: 'STUDIO MANAGER' },
      { text: '“One quick scan at the door and I never lose my spot buying credits.”', cite: 'MEMBER · PUNE' }
    ],
    plate3: { type: 'placeholder', src: '', poster: '', alt: 'Spartan studio metrics', caption: 'Booking completion and lobby check-in turnaround.' },
    takeaways: [
      { title: 'Show availability upfront', text: 'Forcing users to tap into a class only to see “Full” breaks booking flow.' },
      { title: 'Surface policies early', text: 'One concise line on checkout prevented front-desk support tickets later.' }
    ],
    futureNote: 'Next iteration: one-tap friend invites and automatic waitlist promotion.'
  }
];

const EMPTY_STATES = {
  graphic: {
    title: 'No graphic projects yet',
    desc: 'Posters, identity systems, and visual experiments are being organized.'
  },
  fun: {
    title: 'Nothing in Fun yet',
    desc: 'Weekend builds, creative coding toys, and side experiments land here next.'
  }
};

const SECTION_INDEX = [
  { id: 'overview', short: '00 · TLDR', label: '00 — TLDR' },
  { id: 'sec-01', short: '01 · The Problem', label: '01 — The Problem' },
  { id: 'sec-02', short: '02 · Constraints', label: '02 — Constraints' },
  { id: 'sec-03', short: '03 · Research & Audit', label: '03 — Research & Audit' },
  { id: 'sec-04', short: '04 · The Decision', label: '04 — The Decision' },
  { id: 'sec-05', short: '05 · What I Built', label: '05 — What I Built' },
  { id: 'sec-06', short: '06 · The Result', label: '06 — The Result' },
  { id: 'sec-07', short: '07 · What I Learned', label: '07 — What I Learned' }
];

/* ============================================================================
   4. MUMBAI METRO PHONE WALKTHROUGH STEPS, REUSABLE WALKTHROUGH & FIGJAM EMBED
   ============================================================================ */
const PUBLIC_IMAGES_PATH = `${import.meta.env.BASE_URL}images/`;

const METRO_BOOKING_STEPS = [
  {
    num: '01',
    img: `${PUBLIC_IMAGES_PATH}home.png`,
    alt: 'Home screen trip planner',
    title: 'Plan from the home screen',
    desc: 'Route fields, One Way or Round Trip toggle, and quick services sit above the fold so riders start booking in one tap.'
  },
  {
    num: '02',
    img: `${PUBLIC_IMAGES_PATH}station.png`,
    alt: 'Select departure station sheet',
    title: 'Search stations or landmarks',
    desc: 'A bottom sheet keeps trip context intact while pairing live station status badges with nearby hospitals and landmarks.'
  },
  {
    num: '03',
    img: `${PUBLIC_IMAGES_PATH}preview-1.png`,
    alt: 'Booking preview and fare summary',
    title: 'Review fare & journey details',
    desc: 'Surfaces the next train time, passenger count, duration, and 3-hour ticket validity clearly before payment.'
  },
  {
    num: '04',
    img: `${PUBLIC_IMAGES_PATH}done.png`,
    alt: 'Payment and booking confirmation',
    title: 'Instant confirmation feedback',
    desc: 'A focused confirmation modal verifies payment and moves straight to the QR ticket without extra taps.'
  },
  {
    num: '05',
    img: `${PUBLIC_IMAGES_PATH}preview.png`,
    alt: 'Single QR ticket view',
    title: 'Ready-to-scan QR ticket',
    desc: 'High-contrast QR placement at full brightness with an expiry timer and quick share or download controls for fast gate entry.'
  }
];

const METRO_STATION_STEPS = [
  {
    num: '01',
    img: `${PUBLIC_IMAGES_PATH}accessibility.png`,
    alt: 'Station accessibility and services',
    title: 'Accessibility & services at station',
    desc: 'Surfaces Divyang-friendly access, lifts, escalators, and feeder transit connections upfront, with one tap to open the full station map.'
  },
  {
    num: '02',
    img: `${PUBLIC_IMAGES_PATH}entry.png`,
    alt: 'Station entry gates and platforms',
    title: 'Entry gates & platforms',
    desc: 'Shows live Open and Closed gate badges with street landmarks and platform directions so commuters head to the right exit underground.'
  },
  {
    num: '03',
    img: `${PUBLIC_IMAGES_PATH}parking.png`,
    alt: 'Station parking and other facilities',
    title: 'Parking & other facilities',
    desc: 'Organizes parking availability, nearby transport links, and station amenities under scrollable tabs instead of hiding them inside menus.'
  }
];

const METRO_EXTRAS_STEPS = [
  {
    num: '01',
    img: `${PUBLIC_IMAGES_PATH}get_pass.png`,
    alt: 'Metro Pass multi-trip screen',
    title: 'Metro Pass',
    desc: 'Regular riders can buy and renew multi-trip passes in seconds without repeating station selection and checkout every morning.'
  },
  {
    num: '02',
    img: `${PUBLIC_IMAGES_PATH}wifi.png`,
    alt: 'Station Wi-Fi access prompt',
    title: 'Wi-Fi access prompt before signal drops',
    desc: 'Prompts commuters to connect to free station Wi-Fi before heading underground so active tickets and updates stay reachable.'
  },
  {
    num: '03',
    img: `${PUBLIC_IMAGES_PATH}profile.png`,
    alt: 'Clean profile page with Metro Miles',
    title: 'Clean profile with Metro Miles',
    desc: 'Keeps saved routes, past receipts, and earned Metro Miles in one tidy profile screen without burying essentials in settings.'
  }
];

function FigJamEmbed({ figjam, bgColor }) {
  if (!figjam) return null;

  const rawUrl = (figjam.embedUrl || '').trim();
  const resolvedUrl = rawUrl
    ? rawUrl.includes('/embed')
      ? rawUrl
      : `https://www.figma.com/embed?embed_host=share&url=${encodeURIComponent(rawUrl)}`
    : '';

  return (
    <figure className="wp-figjam-wrap">
      <div className="wp-figjam-frame" style={{ backgroundColor: bgColor }}>
        {resolvedUrl ? (
          <iframe
            src={resolvedUrl}
            title={figjam.title}
            allowFullScreen
            loading="lazy"
          />
        ) : (
          <div className="wp-slot-copy">
            <span className="wp-figjam-badge" aria-hidden="true">
              {TOOL_LOGOS.figjam.svg}
            </span>
            <span className="wp-slot-title" style={{ fontSize: 17 }}>
              Interactive FigJam board
            </span>
            <span className="wp-slot-mono">
              Paste your FigJam share link in figjam.embedUrl
            </span>
          </div>
        )}
      </div>
      {figjam.caption && <figcaption className="wp-figcaption">{figjam.caption}</figcaption>}
    </figure>
  );
}

function PhoneFlowWalkthrough({ heading, steps, reducedMotion = false, ariaLabel }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [cycleKey, setCycleKey] = useState(0);
  const [desktopPaused, setDesktopPaused] = useState(false);
  const [mobilePaused, setMobilePaused] = useState(false);
  const [failedImgs, setFailedImgs] = useState({});

  const mobileTrackRef = useRef(null);
  const isAutoScrollingRef = useRef(false);
  const autoReleaseRef = useRef(null);
  const scrollDebounceRef = useRef(null);

  const selectStep = useCallback(
    (idx, shouldScrollMobile = false) => {
      const next = (idx + steps.length) % steps.length;
      setActiveIdx(next);
      setCycleKey(k => k + 1);

      if (shouldScrollMobile && mobileTrackRef.current) {
        const card = mobileTrackRef.current.children[next];
        if (card) {
          const targetLeft = next === 0 ? 0 : Math.max(0, card.offsetLeft - 20);
          isAutoScrollingRef.current = true;
          if (autoReleaseRef.current) clearTimeout(autoReleaseRef.current);
          mobileTrackRef.current.scrollTo({ left: targetLeft, behavior: 'smooth' });
          autoReleaseRef.current = setTimeout(() => {
            isAutoScrollingRef.current = false;
          }, 650);
        }
      }
    },
    [steps.length]
  );

  useEffect(() => {
    return () => {
      if (autoReleaseRef.current) clearTimeout(autoReleaseRef.current);
      if (scrollDebounceRef.current) clearTimeout(scrollDebounceRef.current);
    };
  }, []);

  const markFailed = idx => {
    setFailedImgs(prev => (prev[idx] ? prev : { ...prev, [idx]: true }));
  };

  const renderScreen = (step, idx, lazy) =>
    failedImgs[idx] ? (
      <div className="wp-mflow-fallback">
        <span className="wp-mflow-fb-num">{step.num}</span>
        <span className="wp-mflow-fb-file">{step.img}</span>
        <span className="wp-mflow-fb-hint">Drop image in public/</span>
      </div>
    ) : (
      <img
        src={step.img}
        alt={step.alt}
        decoding="async"
        loading={lazy ? 'lazy' : undefined}
        onError={() => markFailed(idx)}
      />
    );

  return (
    <section className="wp-mflow-wrap" aria-label={ariaLabel || heading}>
      {/* Desktop: Single phone + automated side narration */}
      <div className={`wp-mflow-desktop ${desktopPaused || reducedMotion ? 'is-paused' : ''}`}>
        <div className="wp-mflow-phone">
          <div className="wp-mflow-scr">
            {steps.map((step, i) => (
              <div key={step.num} className={`wp-mflow-slide ${i === activeIdx ? 'is-active' : ''}`}>
                {renderScreen(step, i, i > 0)}
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 className="wp-mflow-heading">{heading}</h3>
          <ol
            className="wp-mflow-steps"
            onMouseEnter={() => setDesktopPaused(true)}
            onMouseLeave={() => setDesktopPaused(false)}
          >
            {steps.map((step, i) => {
              const isOn = i === activeIdx;
              return (
                <li key={step.num} className={isOn ? 'on' : ''}>
                  <button type="button" onClick={() => selectStep(i, false)}>
                    <span className="wp-mflow-num">{step.num}</span>
                    <span className="wp-mflow-body">
                      <span className="wp-mflow-title">{step.title}</span>
                      <span className="wp-mflow-desc">{step.desc}</span>
                    </span>
                  </button>
                  <span className="wp-mflow-progress" aria-hidden="true">
                    <span
                      key={isOn ? `d-${activeIdx}-${cycleKey}` : `d-idle-${i}`}
                      className="wp-mflow-progress-fill"
                      onAnimationEnd={e => {
                        if (e.animationName !== 'wpMflowProgress' || !isOn || reducedMotion) return;
                        if (window.matchMedia('(max-width: 768px)').matches) return;
                        selectStep(activeIdx + 1, false);
                      }}
                    />
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      {/* Mobile: Horizontal peek slider with auto-advance & bottom timer */}
      <div className={`wp-mflow-mobile ${mobilePaused || reducedMotion ? 'is-paused' : ''}`}>
        <h3 className="wp-mflow-heading">{heading}</h3>
        <div
          ref={mobileTrackRef}
          className="wp-mflow-track"
          onTouchStart={() => {
            isAutoScrollingRef.current = false;
            if (autoReleaseRef.current) clearTimeout(autoReleaseRef.current);
            setMobilePaused(true);
          }}
          onTouchEnd={() => setMobilePaused(false)}
          onTouchCancel={() => setMobilePaused(false)}
          onScroll={() => {
            if (isAutoScrollingRef.current) return;
            if (scrollDebounceRef.current) clearTimeout(scrollDebounceRef.current);
            scrollDebounceRef.current = setTimeout(() => {
              const track = mobileTrackRef.current;
              if (!track) return;
              const trackLeft = track.getBoundingClientRect().left + 20;
              let closest = activeIdx;
              let minDist = Infinity;
              Array.from(track.children).forEach((card, i) => {
                const dist = Math.abs(card.getBoundingClientRect().left - trackLeft);
                if (dist < minDist) {
                  minDist = dist;
                  closest = i;
                }
              });
              if (closest !== activeIdx) selectStep(closest, false);
            }, 140);
          }}
        >
          {steps.map((step, i) => {
            const isOn = i === activeIdx;
            return (
              <article key={step.num} className={`wp-mflow-card ${isOn ? 'on' : ''}`}>
                <div className="wp-mflow-phone">
                  <div className="wp-mflow-scr">{renderScreen(step, i, i > 1)}</div>
                </div>
                <div className="wp-mflow-card-meta">
                  <span className="wp-mflow-num">{step.num}</span>
                  <div className="wp-mflow-body">
                    <span className="wp-mflow-title">{step.title}</span>
                    <span className="wp-mflow-desc">{step.desc}</span>
                  </div>
                  <span className="wp-mflow-progress" aria-hidden="true">
                    <span
                      key={isOn ? `m-${activeIdx}-${cycleKey}` : `m-idle-${i}`}
                      className="wp-mflow-progress-fill"
                      onAnimationEnd={e => {
                        if (e.animationName !== 'wpMflowProgress' || !isOn || reducedMotion) return;
                        if (!window.matchMedia('(max-width: 768px)').matches) return;
                        selectStep(activeIdx + 1, true);
                      }}
                    />
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function MediaSlot({ project, media, surfaceId, slotCaption, inLightbox = false }) {
  const bg = project.solidBg[surfaceId] || project.solidBg.light;

  if (media?.type === 'image' && media.src) {
    return (
      <div className="wp-slot" style={{ backgroundColor: bg }}>
        <img src={media.src} alt={media.alt || project.title} loading="lazy" />
      </div>
    );
  }

  if (media?.type === 'video' && media.src) {
    return (
      <div className="wp-slot" style={{ backgroundColor: bg }}>
        <video
          src={media.src}
          poster={media.poster || undefined}
          controls={inLightbox}
          autoPlay={!inLightbox}
          muted={!inLightbox}
          loop={!inLightbox}
          playsInline
        />
      </div>
    );
  }

  return (
    <div className="wp-slot" style={{ backgroundColor: bg }}>
      <div className="wp-slot-copy">
        <span className="wp-slot-num wp-tabular">{project.num}</span>
        <span className="wp-slot-title">{project.title}</span>
        <span className="wp-slot-year wp-tabular">{project.year}</span>
        <span className="wp-slot-mono">{slotCaption || 'Visual slot · Add image or video'}</span>
      </div>
    </div>
  );
}

/* ============================================================================
   5. NAMED EXPORT: WorkPage (NO HEADER, NO FOOTER — PLUGS UNDER MASTER HEADER)
   ============================================================================ */
export function WorkPage({
  surfaceId = 'light',
  initialProjectId = '',
  resetKey = 0,
  onCaseStudyChange,
  reducedMotion = false,
  showEmbedClose = true
}) {
  const [mode, setMode] = useState(initialProjectId ? 'reader' : 'browse');
  const [activeCategory, setActiveCategory] = useState('uiux');
  const [browseView, setBrowseView] = useState('row');
  const [browseIdx, setBrowseIdx] = useState(0);
  const [activeProjectIdx, setActiveProjectIdx] = useState(() => {
    if (!initialProjectId) return 0;
    const found = WORK_PROJECTS.findIndex(p => p.id === initialProjectId);
    return found >= 0 ? found : 0;
  });

  const [tldrIdx, setTldrIdx] = useState(0);
  const [tldrViewAll, setTldrViewAll] = useState(false);
  const [tldrDir, setTldrDir] = useState(null);
  const [reviewPage, setReviewPage] = useState(0);

  const [activeSectionId, setActiveSectionId] = useState('overview');
  const [railVisible, setRailVisible] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState(null);
  const [statsProgress, setStatsProgress] = useState(1);

  const rootRef = useRef(null);
  const browseTrackRef = useRef(null);
  const readerTrackRef = useRef(null);
  const indexListRef = useRef(null);
  const glideBarRef = useRef(null);
  const statsGridRef = useRef(null);
  const tldrCardRef = useRef(null);
  const scrollIdleRef = useRef(null);
  const dragRef = useRef({ active: false, moved: false, startX: 0, startLeft: 0 });
  const tldrTouchXRef = useRef(0);

  const filteredProjects = useMemo(
    () => WORK_PROJECTS.filter(p => p.category === activeCategory),
    [activeCategory]
  );
  const activeProject = WORK_PROJECTS[activeProjectIdx] || WORK_PROJECTS[0];
  const nextProject = WORK_PROJECTS[(activeProjectIdx + 1) % WORK_PROJECTS.length];
  const activeTint = activeProject.solidBg[surfaceId] || activeProject.solidBg.light;

  const lightboxMedia = useMemo(() => {
    if (activeProject.id === 'mumbai-metro') {
      return [activeProject.hero, activeProject.plate1, activeProject.plate2];
    }
    return [activeProject.hero, activeProject.plate1, activeProject.plate2, activeProject.plate3];
  }, [activeProject]);

  const notifyParent = useCallback(
    (isOpen, project) => {
      onCaseStudyChange?.({
        open: isOpen,
        projectId: isOpen && project ? project.id : null,
        title: isOpen && project ? project.title : null,
        year: isOpen && project ? project.year : null
      });
    },
    [onCaseStudyChange]
  );

  // Sync external `initialProjectId`
  useEffect(() => {
    if (!initialProjectId) return;
    const found = WORK_PROJECTS.findIndex(p => p.id === initialProjectId);
    if (found >= 0) {
      setActiveProjectIdx(found);
      setMode('reader');
      setTldrIdx(0);
      setTldrViewAll(false);
      setReviewPage(0);
      setActiveSectionId('overview');
      window.scrollTo({ top: 0, behavior: 'auto' });
      notifyParent(true, WORK_PROJECTS[found]);
    }
  }, [initialProjectId, notifyParent]);

  // Sync external `resetKey` (e.g., clicking Work or × in master header)
  const firstResetRef = useRef(true);
  useEffect(() => {
    if (firstResetRef.current) {
      firstResetRef.current = false;
      return;
    }
    setMode('browse');
    setLightboxIdx(null);
    window.scrollTo({ top: 0, behavior: 'auto' });
    notifyParent(false, null);
  }, [resetKey, notifyParent]);

  const openCaseStudy = useCallback(
    projectId => {
      const idx = WORK_PROJECTS.findIndex(p => p.id === projectId);
      if (idx < 0) return;
      setActiveProjectIdx(idx);
      setMode('reader');
      setTldrIdx(0);
      setTldrViewAll(false);
      setReviewPage(0);
      setActiveSectionId('overview');
      window.scrollTo({ top: 0, behavior: 'auto' });
      notifyParent(true, WORK_PROJECTS[idx]);
    },
    [notifyParent]
  );

  const closeCaseStudy = useCallback(() => {
    setMode('browse');
    setLightboxIdx(null);
    window.scrollTo({ top: 0, behavior: 'auto' });
    notifyParent(false, null);
  }, [notifyParent]);

  const switchReaderProject = useCallback(
    idx => {
      const target = (idx + WORK_PROJECTS.length) % WORK_PROJECTS.length;
      setActiveProjectIdx(target);
      setTldrIdx(0);
      setTldrViewAll(false);
      setReviewPage(0);
      setActiveSectionId('overview');
      notifyParent(true, WORK_PROJECTS[target]);
    },
    [notifyParent]
  );

  // Scroll reader hero carousel to active project
  useEffect(() => {
    if (mode !== 'reader' || !readerTrackRef.current) return;
    const track = readerTrackRef.current;
    const slide = track.children[activeProjectIdx];
    if (!slide) return;
    const left = slide.offsetLeft - (track.clientWidth - slide.clientWidth) / 2;
    track.scrollTo({ left: Math.max(0, left), behavior: 'smooth' });
  }, [mode, activeProjectIdx]);

  const scrollBrowseRowTo = useCallback(
    idx => {
      const track = browseTrackRef.current;
      if (!track) return;
      const clamped = Math.max(0, Math.min(filteredProjects.length - 1, idx));
      setBrowseIdx(clamped);
      const card = track.children[clamped];
      if (!card) return;
      const padLeft = parseFloat(getComputedStyle(track).paddingLeft || '24');
      const left = card.offsetLeft - padLeft;
      track.scrollTo({ left: Math.max(0, left), behavior: 'smooth' });
    },
    [filteredProjects.length]
  );

  const makeDragHandlers = trackRef => ({
    onMouseDown: e => {
      const track = trackRef.current;
      if (!track) return;
      track.classList.add('is-dragging');
      dragRef.current = {
        active: true,
        moved: false,
        startX: e.pageX - track.offsetLeft,
        startLeft: track.scrollLeft
      };
    },
    onMouseMove: e => {
      const track = trackRef.current;
      const d = dragRef.current;
      if (!d.active || !track) return;
      const dx = e.pageX - track.offsetLeft - d.startX;
      if (Math.abs(dx) > 6) d.moved = true;
      track.scrollLeft = d.startLeft - dx * 1.15;
    },
    onMouseUp: () => {
      trackRef.current?.classList.remove('is-dragging');
      dragRef.current.active = false;
      setTimeout(() => {
        dragRef.current.moved = false;
      }, 45);
    },
    onMouseLeave: () => {
      trackRef.current?.classList.remove('is-dragging');
      dragRef.current.active = false;
    }
  });

  // Scroll-spy, right-edge rail visibility, IntersectionObserver reveals & lerped plate parallax
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    // 1. Scroll reveals
    const revealNodes = Array.from(root.querySelectorAll('.wp-reveal'));
    let revealIO = null;
    if (reducedMotion || typeof IntersectionObserver === 'undefined') {
      revealNodes.forEach(n => n.classList.add('is-in'));
    } else {
      revealIO = new IntersectionObserver(
        entries => {
          entries.forEach(en => {
            if (en.isIntersecting) {
              en.target.classList.add('is-in');
              revealIO?.unobserve(en.target);
            }
          });
        },
        { threshold: 0.08, rootMargin: '0px 0px -4% 0px' }
      );
      revealNodes.forEach(n => revealIO.observe(n));
    }

    if (mode !== 'reader') {
      return () => revealIO?.disconnect();
    }

    // 2. Section scroll-spy
    let spyIO = null;
    if (typeof IntersectionObserver !== 'undefined') {
      spyIO = new IntersectionObserver(
        entries => {
          entries.forEach(en => {
            if (en.isIntersecting) setActiveSectionId(en.target.id);
          });
        },
        { rootMargin: '-22% 0px -65% 0px' }
      );
      SECTION_INDEX.forEach(s => {
        const el = document.getElementById(s.id);
        if (el) spyIO.observe(el);
      });
    }

    // 3. Lerped visual plate parallax + scroll-only rail
    let smoothY = window.scrollY;
    let targetY = window.scrollY;
    let rafId = 0;
    const frames = Array.from(root.querySelectorAll('.wp-figure-frame'));

    const tick = () => {
      const diff = targetY - smoothY;
      smoothY += diff * 0.14;
      const vh = window.innerHeight;

      if (!reducedMotion) {
        frames.forEach(frame => {
          const rect = frame.getBoundingClientRect();
          if (rect.bottom < -60 || rect.top > vh + 60) return;
          const delta = (rect.top + rect.height / 2 - vh / 2) / vh;
          const y = Math.max(-22, Math.min(22, delta * -28));
          const inner = frame.querySelector('.wp-parallax-inner');
          if (inner) inner.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`;
        });
      }

      if (Math.abs(diff) > 0.3) rafId = requestAnimationFrame(tick);
      else rafId = 0;
    };

    const onScroll = () => {
      targetY = window.scrollY;
      setRailVisible(true);
      if (scrollIdleRef.current) clearTimeout(scrollIdleRef.current);
      scrollIdleRef.current = setTimeout(() => setRailVisible(false), 1300);
      if (!rafId && !reducedMotion) rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(rafId);
      if (scrollIdleRef.current) clearTimeout(scrollIdleRef.current);
      revealIO?.disconnect();
      spyIO?.disconnect();
    };
  }, [mode, activeProjectIdx, activeCategory, browseView, reducedMotion]);

  // Glide bar position in sticky left Index
  useEffect(() => {
    if (mode !== 'reader' || !indexListRef.current || !glideBarRef.current) return;
    const link = indexListRef.current.querySelector(`[data-index-id="${activeSectionId}"]`);
    if (!link) return;
    glideBarRef.current.style.transform = `translateY(${link.offsetTop + 4}px)`;
    glideBarRef.current.style.height = `${Math.max(14, link.offsetHeight - 8)}px`;
  }, [mode, activeSectionId, activeProjectIdx]);

  // Stats count-up animation
  useEffect(() => {
    if (mode !== 'reader' || !statsGridRef.current) return undefined;
    if (reducedMotion || typeof IntersectionObserver === 'undefined') {
      setStatsProgress(1);
      return undefined;
    }

    setStatsProgress(0);
    let rafId = 0;
    let started = false;
    const run = () => {
      if (started) return;
      started = true;
      const t0 = performance.now();
      const step = now => {
        const p = Math.min(1, (now - t0) / 560);
        setStatsProgress(1 - Math.pow(1 - p, 3));
        if (p < 1) rafId = requestAnimationFrame(step);
      };
      rafId = requestAnimationFrame(step);
    };

    const io = new IntersectionObserver(
      entries => {
        if (entries.some(e => e.isIntersecting)) {
          run();
          io.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    io.observe(statsGridRef.current);
    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
    };
  }, [mode, activeProjectIdx, reducedMotion]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = e => {
      if (e.key === 'Escape') {
        if (lightboxIdx !== null) setLightboxIdx(null);
        else if (mode === 'reader') closeCaseStudy();
        return;
      }
      if (lightboxIdx !== null) {
        const total = lightboxMedia.length;
        if (e.key === 'ArrowLeft') setLightboxIdx(i => (i - 1 + total) % total);
        if (e.key === 'ArrowRight') setLightboxIdx(i => (i + 1) % total);
        return;
      }
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (mode === 'browse' && browseView === 'row') {
        if (e.key === 'ArrowRight') scrollBrowseRowTo(browseIdx + 1);
        if (e.key === 'ArrowLeft') scrollBrowseRowTo(browseIdx - 1);
      } else if (mode === 'reader' && window.scrollY < 480) {
        if (e.key === 'ArrowRight') switchReaderProject(activeProjectIdx + 1);
        if (e.key === 'ArrowLeft') switchReaderProject(activeProjectIdx - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [
    lightboxIdx,
    lightboxMedia.length,
    mode,
    browseView,
    browseIdx,
    activeProjectIdx,
    closeCaseStudy,
    scrollBrowseRowTo,
    switchReaderProject
  ]);

  const changeTldr = dir => {
    setTldrDir(dir);
    setTimeout(() => {
      setTldrIdx(i => (i + dir + activeProject.tldr.length) % activeProject.tldr.length);
      setTldrDir(null);
    }, 150);
  };

  const onTldrMouseMove = e => {
    if (reducedMotion || !tldrCardRef.current) return;
    const r = tldrCardRef.current.getBoundingClientRect();
    tldrCardRef.current.style.setProperty('--mx', `${e.clientX - r.left}px`);
    tldrCardRef.current.style.setProperty('--my', `${e.clientY - r.top}px`);
  };

  const totalReviewPages = Math.max(1, Math.ceil(activeProject.reviews.length / 2));
  const safeReviewPage = reviewPage % totalReviewPages;
  const visibleReviews =
    activeProject.reviews.length > 2
      ? activeProject.reviews.slice(safeReviewPage * 2, safeReviewPage * 2 + 2)
      : activeProject.reviews;

  return (
    <div
      ref={rootRef}
      className="wp-root"
      data-surface={surfaceId}
      data-reduced-motion={String(reducedMotion)}
    >
      <style>{WORK_PAGE_STYLES}</style>

      {/* ====================================================================
          STATE 1: WORK BROWSE SCREEN
         ==================================================================== */}
      {mode === 'browse' && (
        <section className="wp-browse" aria-label="Work browse">
          <div className="wp-browse-intro wp-reveal">
            <div className="wp-intro-copy">
              <h1>I&apos;m Palak. Product Designer &amp; Engineer.</h1>
              <p>I build things people (&amp; designers) actually enjoy using.</p>
            </div>

            <div className="wp-cat-tabs" role="tablist" aria-label="Project categories">
              {[
                {
                  id: 'uiux',
                  label: 'UI/UX',
                  icon: (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="3" width="7" height="7" rx="1.5" />
                      <rect x="14" y="3" width="7" height="7" rx="1.5" />
                      <rect x="14" y="14" width="7" height="7" rx="1.5" />
                      <rect x="3" y="14" width="7" height="7" rx="1.5" />
                    </svg>
                  )
                },
                {
                  id: 'graphic',
                  label: 'Graphic',
                  icon: (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 19l7-7 3 3-7 7-3-3z" />
                      <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
                      <path d="M2 2l7.586 7.586" />
                      <circle cx="11" cy="11" r="2" />
                    </svg>
                  )
                },
                {
                  id: 'fun',
                  label: 'Fun',
                  icon: (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 3l1.9 4.9L19 10l-5.1 2.1L12 17l-1.9-4.9L5 10l5.1-2.1L12 3z" />
                    </svg>
                  )
                }
              ].map(tab => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeCategory === tab.id}
                  className={`wp-cat-pill ${activeCategory === tab.id ? 'is-active' : ''}`}
                  onClick={() => {
                    setActiveCategory(tab.id);
                    setBrowseIdx(0);
                  }}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="wp-browse-stage">
            {filteredProjects.length === 0 ? (
              <div className="wp-empty-wrap wp-reveal">
                <div className="wp-empty-card">
                  <div className="wp-empty-title">{EMPTY_STATES[activeCategory]?.title}</div>
                  <p className="wp-empty-desc">{EMPTY_STATES[activeCategory]?.desc}</p>
                </div>
              </div>
            ) : browseView === 'row' ? (
              <div
                ref={browseTrackRef}
                className="wp-row-track wp-reveal"
                {...makeDragHandlers(browseTrackRef)}
                onScroll={() => {
                  const track = browseTrackRef.current;
                  if (!track) return;
                  const refLeft = track.scrollLeft + (window.innerWidth < 768 ? track.clientWidth / 2 : 80);
                  let best = 0;
                  let bestDist = Infinity;
                  Array.from(track.children).forEach((el, i) => {
                    const pos = window.innerWidth < 768 ? el.offsetLeft + el.clientWidth / 2 : el.offsetLeft;
                    const d = Math.abs(refLeft - pos);
                    if (d < bestDist) {
                      bestDist = d;
                      best = i;
                    }
                  });
                  setBrowseIdx(best);
                }}
              >
                {filteredProjects.map(p => (
                  <article
                    key={p.id}
                    className="wp-banner"
                    role="button"
                    tabIndex={0}
                    aria-label={`Open ${p.title} case study`}
                    onClick={() => {
                      if (!dragRef.current.moved) openCaseStudy(p.id);
                    }}
                    onKeyDown={e => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        openCaseStudy(p.id);
                      }
                    }}
                  >
                    <MediaSlot project={p} media={p.hero} surfaceId={surfaceId} />
                    <span className="wp-chip-title wp-glass">
                      {p.title} · {p.year}
                    </span>
                    <span className="wp-chip-arrow wp-glass">Open ↗</span>
                  </article>
                ))}
              </div>
            ) : (
              <div className="wp-grid wp-reveal">
                {filteredProjects.map(p => (
                  <button
                    key={p.id}
                    type="button"
                    className="wp-grid-card"
                    onClick={() => openCaseStudy(p.id)}
                  >
                    <div className="wp-grid-media">
                      <MediaSlot project={p} media={p.hero} surfaceId={surfaceId} />
                    </div>
                    <div className="wp-grid-caption">
                      <span className="wp-grid-title">{p.title}</span>
                      <span className="wp-grid-year wp-tabular">{p.year}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Floating Bottom Liquid-Glass Controls */}
          <div
            className="wp-browse-controls"
            style={{ visibility: filteredProjects.length === 0 ? 'hidden' : 'visible' }}
          >
            <button
              type="button"
              disabled={browseIdx <= 0}
              onClick={() => scrollBrowseRowTo(browseIdx - 1)}
              aria-label="Previous project"
              className={`wp-ctrl-circle wp-glass ${browseView !== 'row' || filteredProjects.length <= 1 ? 'is-hidden' : ''}`}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </button>

            <div className="wp-segmented wp-glass" data-view={browseView} role="group" aria-label="Layout view">
              <span className="wp-seg-thumb" aria-hidden="true" />
              <button
                type="button"
                aria-label="Row view"
                aria-pressed={browseView === 'row'}
                className={`wp-view-btn ${browseView === 'row' ? 'is-active' : ''}`}
                onClick={() => setBrowseView('row')}
              >
                <svg width="18" height="16" viewBox="0 0 20 16" fill="none">
                  <rect x="4.5" y="2.5" width="11" height="11" rx="2.5" fill="currentColor" />
                  <line x1="2" y1="4.5" x2="2" y2="11.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                  <line x1="18" y1="4.5" x2="18" y2="11.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
              </button>
              <button
                type="button"
                aria-label="Grid view"
                aria-pressed={browseView === 'grid'}
                className={`wp-view-btn ${browseView === 'grid' ? 'is-active' : ''}`}
                onClick={() => setBrowseView('grid')}
              >
                <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor">
                  <rect x="1.5" y="1.5" width="5.5" height="5.5" rx="1.4" />
                  <rect x="9" y="1.5" width="5.5" height="5.5" rx="1.4" />
                  <rect x="1.5" y="9" width="5.5" height="5.5" rx="1.4" />
                  <rect x="9" y="9" width="5.5" height="5.5" rx="1.4" />
                </svg>
              </button>
            </div>

            <button
              type="button"
              disabled={browseIdx >= filteredProjects.length - 1}
              onClick={() => scrollBrowseRowTo(browseIdx + 1)}
              aria-label="Next project"
              className={`wp-ctrl-circle wp-glass ${browseView !== 'row' || filteredProjects.length <= 1 ? 'is-hidden' : ''}`}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 18l6-6-6-6" />
              </svg>
            </button>
          </div>
        </section>
      )}

      {/* ====================================================================
          STATE 2: CASE STUDY READER SCREEN
         ==================================================================== */}
      {mode === 'reader' && (
        <section aria-label="Case study reader">
          {/* Discreet floating Back to Work pill when embedded under homepage header */}
          {showEmbedClose && (
            <button
              type="button"
              onClick={closeCaseStudy}
              className="wp-embed-back wp-glass"
              aria-label="Back to Work"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
              <span>Back to Work</span>
            </button>
          )}

          {/* Swipeable Hero Carousel */}
          <div className="wp-reader-hero">
            <div className="wp-reader-hero-wrap">
              <div className="wp-hero-nav">
                <button
                  type="button"
                  className="wp-mag-btn wp-glass"
                  onClick={() => switchReaderProject(activeProjectIdx - 1)}
                  aria-label="Previous project"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M15 18l-6-6 6-6" />
                  </svg>
                </button>
                <button
                  type="button"
                  className="wp-mag-btn wp-glass"
                  onClick={() => switchReaderProject(activeProjectIdx + 1)}
                  aria-label="Next project"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9 18l6-6-6-6" />
                  </svg>
                </button>
              </div>

              <div
                ref={readerTrackRef}
                className="wp-reader-track"
                {...makeDragHandlers(readerTrackRef)}
              >
                {WORK_PROJECTS.map((p, i) => {
                  const isAct = i === activeProjectIdx;
                  return (
                    <div
                      key={p.id}
                      className={`wp-reader-slide ${isAct ? 'is-active' : ''}`}
                      onClick={() => {
                        if (dragRef.current.moved) return;
                        if (isAct) setLightboxIdx(0);
                        else switchReaderProject(i);
                      }}
                    >
                      <MediaSlot project={p} media={p.hero} surfaceId={surfaceId} />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right-Edge Scroll-Only Section Indicator */}
          <nav
            className={`wp-rail ${railVisible ? 'is-visible' : ''}`}
            aria-label="Section indicator"
            onMouseEnter={() => setRailVisible(true)}
            onMouseLeave={() => setRailVisible(false)}
          >
            {SECTION_INDEX.map(s => (
              <button
                key={s.id}
                type="button"
                aria-label={`Jump to ${s.label}`}
                className={`wp-rail-btn ${activeSectionId === s.id ? 'is-active' : ''}`}
                onClick={() => document.getElementById(s.id)?.scrollIntoView({ behavior: 'smooth' })}
              >
                <span className="wp-rail-tick" />
              </button>
            ))}
          </nav>

          <div className={`wp-rail-pill wp-glass ${railVisible ? 'is-visible' : ''}`} aria-hidden="true">
            {SECTION_INDEX.find(s => s.id === activeSectionId)?.short || '00 · TLDR'}
          </div>

          {/* Two-Column Editorial Case Study Body */}
          <main className="wp-case-shell">
            <aside className="wp-index" aria-label="Case study index">
              <div className="wp-index-head">Index</div>
              <div className="wp-index-wrap">
                <div ref={glideBarRef} className="wp-index-bar" />
                <ul ref={indexListRef} className="wp-index-list">
                  {SECTION_INDEX.map(s => (
                    <li key={s.id}>
                      <a
                        href={`#${s.id}`}
                        data-index-id={s.id}
                        className={`wp-index-link ${activeSectionId === s.id ? 'is-active' : ''}`}
                        onClick={e => {
                          e.preventDefault();
                          document.getElementById(s.id)?.scrollIntoView({ behavior: 'smooth' });
                        }}
                      >
                        {s.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </aside>

            <article className="wp-article">
              {/* Intro Block: Title, Lead, Tags, Metadata & Headline Stats */}
              <div className="wp-intro-block">
                <header className="wp-title-block wp-reveal">
                  <div className="wp-title-row">
                    <h1 className="wp-title">{activeProject.title}</h1>
                    <span className="wp-year wp-tabular">{activeProject.year}</span>
                  </div>
                  <p className="wp-lead">{activeProject.lead}</p>
                  <div className="wp-tags">
                    {activeProject.tags.map(t => (
                      <span key={t} className="wp-tag">
                        {t}
                      </span>
                    ))}
                  </div>
                </header>

                {/* Row 1: Role / Timeline / Scope */}
                <section className="wp-meta-1 wp-reveal" aria-label="Project metadata">
                  <div>
                    <div className="wp-meta-label">Role</div>
                    <div className="wp-meta-val">{activeProject.meta.role}</div>
                  </div>
                  <div>
                    <div className="wp-meta-label">Timeline</div>
                    <div className="wp-meta-val wp-tabular">{activeProject.meta.timeline}</div>
                  </div>
                  <div>
                    <div className="wp-meta-label">Scope</div>
                    <div className="wp-meta-val">{activeProject.meta.scope}</div>
                  </div>
                </section>

                {/* Row 2: Separated SVG Tool Logos */}
                <section className="wp-tools-row wp-reveal" aria-label="Tools used">
                  <div className="wp-meta-label" style={{ marginBottom: 0 }}>
                    Tools
                  </div>
                  <div className="wp-tools-list">
                    {activeProject.tools.map(key => {
                      const tool = TOOL_LOGOS[key];
                      if (!tool) return null;
                      return (
                        <span
                          key={key}
                          tabIndex={0}
                          data-tool={tool.name}
                          aria-label={tool.name}
                          className="wp-tool-tile"
                        >
                          {tool.svg}
                        </span>
                      );
                    })}
                  </div>
                </section>

                {/* 3 Liquid-Glass Stat Cards */}
                <section ref={statsGridRef} className="wp-stats wp-reveal" aria-label="Headline outcomes">
                  {activeProject.stats.map(st => {
                    const v = st.count * statsProgress;
                    const formatted = st.decimals > 0 ? v.toFixed(st.decimals) : Math.round(v);
                    return (
                      <div key={st.desc} className="wp-stat-card wp-glass">
                        <div className="wp-stat-num wp-tabular">
                          {st.prefix}
                          {formatted}
                          {st.suffix}
                        </div>
                        <div className="wp-stat-desc">{st.desc}</div>
                      </div>
                    );
                  })}
                </section>
              </div>

              {/* 00 — TLDR Interactive Liquid-Glass Deck */}
              <section id="overview" className="wp-tldr wp-reveal" aria-label="TLDR summary">
                <div className="wp-tldr-head">
                  <div className="wp-tldr-title-group">
                    <h2 className="wp-tldr-title">00 — TLDR</h2>
                    <span className="wp-tldr-count wp-tabular">
                      {String(tldrIdx + 1).padStart(2, '0')} / 04
                    </span>
                  </div>
                  <button
                    type="button"
                    className="wp-tldr-toggle"
                    onClick={() => setTldrViewAll(v => !v)}
                  >
                    {tldrViewAll ? 'Card view' : 'View all'}
                  </button>
                </div>

                <div className="wp-tldr-frame" style={{ backgroundColor: activeTint }}>
                  <div
                    ref={tldrCardRef}
                    className="wp-tldr-card wp-glass"
                    onMouseMove={onTldrMouseMove}
                    onTouchStart={e => {
                      tldrTouchXRef.current = e.changedTouches[0].clientX;
                    }}
                    onTouchEnd={e => {
                      if (tldrViewAll) return;
                      const dx = e.changedTouches[0].clientX - tldrTouchXRef.current;
                      if (Math.abs(dx) > 40) changeTldr(dx < 0 ? 1 : -1);
                    }}
                  >
                    <div className="wp-sheen" />
                    <div
                      className="wp-tldr-body"
                      style={{
                        opacity: tldrDir ? 0 : 1,
                        transform: tldrDir ? `translateX(${tldrDir > 0 ? '-14px' : '14px'})` : 'translateX(0)'
                      }}
                    >
                      {tldrViewAll ? (
                        <div className="wp-tldr-stack">
                          {activeProject.tldr.map(item => (
                            <div key={item.q} className="wp-tldr-stack-item">
                              <h3 className="wp-tldr-q">{item.q}</h3>
                              <p className="wp-tldr-a">{item.a}</p>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <>
                          <h3 className="wp-tldr-q">{activeProject.tldr[tldrIdx].q}</h3>
                          <p className="wp-tldr-a">{activeProject.tldr[tldrIdx].a}</p>
                        </>
                      )}
                    </div>

                    {!tldrViewAll && (
                      <div className="wp-tldr-foot">
                        <div className="wp-tldr-segs">
                          {activeProject.tldr.map((_, i) => (
                            <span key={i} className={`wp-tldr-seg ${i === tldrIdx ? 'is-active' : ''}`} />
                          ))}
                        </div>
                        <div className="wp-tldr-nav">
                          <button
                            type="button"
                            className="wp-pill-icon"
                            onClick={() => changeTldr(-1)}
                            aria-label="Previous TLDR"
                          >
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                              <path d="M15 18l-6-6 6-6" />
                            </svg>
                          </button>
                          <button
                            type="button"
                            className="wp-pill-icon"
                            onClick={() => changeTldr(1)}
                            aria-label="Next TLDR"
                          >
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                              <path d="M9 18l6-6-6-6" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </section>

              {/* 01 — The Problem */}
              <section id="sec-01" className="wp-chapter wp-reveal">
                <div className="wp-chapter-head">
                  <span className="wp-chapter-num wp-tabular">01</span>
                  <h2 className="wp-chapter-title">The Problem</h2>
                </div>
                {activeProject.problem.map((p, i) => (
                  <p key={i} className="wp-p">
                    {p}
                  </p>
                ))}
                <div className="wp-callout wp-glass">
                  <div className="wp-callout-label">The Need</div>
                  <div className="wp-callout-text">{activeProject.theNeed}</div>
                </div>
              </section>

              {/* 02 — Constraints */}
              <section id="sec-02" className="wp-chapter wp-reveal">
                <div className="wp-chapter-head">
                  <span className="wp-chapter-num wp-tabular">02</span>
                  <h2 className="wp-chapter-title">Constraints</h2>
                </div>
                <div className="wp-rows">
                  {activeProject.constraints.map(c => (
                    <div key={c.title} className="wp-row">
                      <div className="wp-row-title">{c.title}</div>
                      <div className="wp-row-desc">{c.desc}</div>
                    </div>
                  ))}
                </div>
              </section>

              {/* 03 — Research & Audit */}
              <section id="sec-03" className="wp-chapter wp-reveal">
                <div className="wp-chapter-head">
                  <span className="wp-chapter-num wp-tabular">03</span>
                  <h2 className="wp-chapter-title">Research &amp; Audit</h2>
                </div>
                <p className="wp-p">{activeProject.researchText}</p>
                <blockquote className="wp-quote">
                  <p>{activeProject.quote.text}</p>
                  <cite>{activeProject.quote.cite}</cite>
                </blockquote>
                {activeProject.figjam && (
                  <FigJamEmbed figjam={activeProject.figjam} bgColor={activeTint} />
                )}
              </section>

              {/* 04 — The Decision */}
              <section id="sec-04" className="wp-chapter wp-reveal">
                <div className="wp-chapter-head">
                  <span className="wp-chapter-num wp-tabular">04</span>
                  <h2 className="wp-chapter-title">The Decision</h2>
                </div>
                <div className="wp-two-col">
                  <div className="wp-decision-card wp-glass">
                    <div className="wp-callout-label">Decision Taken</div>
                    <p>{activeProject.decisionTaken}</p>
                  </div>
                  <div className="wp-decision-card wp-glass">
                    <div className="wp-callout-label">What Happened</div>
                    <p>{activeProject.whatHappened}</p>
                  </div>
                </div>
              </section>

              {/* 05 — What I Built */}
              <section id="sec-05" className="wp-chapter wp-reveal">
                <div className="wp-chapter-head">
                  <span className="wp-chapter-num wp-tabular">05</span>
                  <h2 className="wp-chapter-title">What I Built</h2>
                </div>
                <div className="wp-built-stack">
                  <div className="wp-rows">
                    {activeProject.deliverables.map(d => (
                      <div key={d.name} className="wp-row">
                        <div className="wp-row-title">{d.name}</div>
                        <div className="wp-row-desc">{d.desc}</div>
                      </div>
                    ))}
                  </div>

                  {activeProject.id === 'mumbai-metro' ? (
                    <>
                      {/* Block 1 — Phone Flow #1 (5 steps) */}
                      <PhoneFlowWalkthrough
                        heading="Book ticket in 5 easy steps."
                        steps={METRO_BOOKING_STEPS}
                        reducedMotion={reducedMotion}
                        ariaLabel="Mumbai Metro Line 3 ticket booking flow"
                      />

                      {/* Block 2 — Visual Plate #1 */}
                      <figure className="wp-figure" onClick={() => setLightboxIdx(1)}>
                        <div className="wp-figure-frame">
                          <div className="wp-parallax-inner">
                            <MediaSlot project={activeProject} media={activeProject.plate1} surfaceId={surfaceId} />
                          </div>
                        </div>
                        <figcaption className="wp-figcaption">{activeProject.plate1.caption}</figcaption>
                      </figure>

                      {/* Block 3 — Phone Flow #2 (3 steps — Station Details) */}
                      <PhoneFlowWalkthrough
                        heading="Everything about a station, in one view."
                        steps={METRO_STATION_STEPS}
                        reducedMotion={reducedMotion}
                        ariaLabel="Mumbai Metro Line 3 station details flow"
                      />

                      {/* Block 4 — Visual Plate #2 */}
                      <figure className="wp-figure" onClick={() => setLightboxIdx(2)}>
                        <div className="wp-figure-frame">
                          <div className="wp-parallax-inner">
                            <MediaSlot project={activeProject} media={activeProject.plate2} surfaceId={surfaceId} />
                          </div>
                        </div>
                        <figcaption className="wp-figcaption">{activeProject.plate2.caption}</figcaption>
                      </figure>

                      {/* Block 5 — Phone Flow #3 (3 steps — Everyday Commute Essentials) */}
                      <PhoneFlowWalkthrough
                        heading="Built for daily underground commutes."
                        steps={METRO_EXTRAS_STEPS}
                        reducedMotion={reducedMotion}
                        ariaLabel="Mumbai Metro Line 3 daily commute essentials"
                      />
                    </>
                  ) : (
                    [
                      { plate: activeProject.plate1, idx: 1 },
                      { plate: activeProject.plate2, idx: 2 }
                    ].map(({ plate, idx }) => (
                      <figure key={idx} className="wp-figure" onClick={() => setLightboxIdx(idx)}>
                        <div className="wp-figure-frame">
                          <div className="wp-parallax-inner">
                            <MediaSlot project={activeProject} media={plate} surfaceId={surfaceId} />
                          </div>
                        </div>
                        <figcaption className="wp-figcaption">{plate.caption}</figcaption>
                      </figure>
                    ))
                  )}
                </div>
              </section>

              {/* 06 — The Result */}
              <section id="sec-06" className="wp-chapter wp-reveal">
                <div className="wp-chapter-head">
                  <span className="wp-chapter-num wp-tabular">06</span>
                  <h2 className="wp-chapter-title">The Result</h2>
                </div>
                <p className="wp-p wp-result-summary">{activeProject.resultText}</p>

                <div className="wp-reviews-wrap">
                  <div className="wp-two-col">
                    {visibleReviews.map((r, idx) => (
                      <div key={`${safeReviewPage}-${idx}`} className="wp-review-card wp-glass">
                        <p>{r.text}</p>
                        <cite>{r.cite}</cite>
                      </div>
                    ))}
                  </div>

                  {activeProject.reviews.length > 2 && (
                    <div className="wp-reviews-nav">
                      <button
                        type="button"
                        className="wp-pill-icon"
                        aria-label="Previous reviews"
                        onClick={() => setReviewPage(p => (p - 1 + totalReviewPages) % totalReviewPages)}
                      >
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                          <path d="M15 18l-6-6 6-6" />
                        </svg>
                      </button>
                      <button
                        type="button"
                        className="wp-pill-icon"
                        aria-label="Next reviews"
                        onClick={() => setReviewPage(p => (p + 1) % totalReviewPages)}
                      >
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                          <path d="M9 18l6-6-6-6" />
                        </svg>
                      </button>
                    </div>
                  )}
                </div>

                {activeProject.id !== 'mumbai-metro' && activeProject.plate3 && (
                  <figure className="wp-figure wp-result-plate" onClick={() => setLightboxIdx(3)}>
                    <div className="wp-figure-frame">
                      <div className="wp-parallax-inner">
                        <MediaSlot project={activeProject} media={activeProject.plate3} surfaceId={surfaceId} />
                      </div>
                    </div>
                    <figcaption className="wp-figcaption">{activeProject.plate3.caption}</figcaption>
                  </figure>
                )}
              </section>

              {/* 07 — What I Learned */}
              <section id="sec-07" className="wp-chapter wp-reveal">
                <div className="wp-chapter-head">
                  <span className="wp-chapter-num wp-tabular">07</span>
                  <h2 className="wp-chapter-title">What I Learned</h2>
                </div>
                {activeProject.takeaways.map(t => (
                  <div key={t.title} className="wp-takeaway">
                    <h3>{t.title}</h3>
                    <p className="wp-p">{t.text}</p>
                  </div>
                ))}
                <div className="wp-callout wp-glass">
                  <div className="wp-callout-label">Note from Future Palak</div>
                  <div className="wp-callout-text" style={{ fontWeight: 400 }}>
                    {activeProject.futureNote}
                  </div>
                </div>
              </section>

              {/* Next Project Card */}
              <button
                type="button"
                className="wp-next-card wp-glass wp-reveal"
                onClick={() => {
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                  setTimeout(() => switchReaderProject(activeProjectIdx + 1), 240);
                }}
              >
                <div>
                  <div className="wp-next-label">Next project</div>
                  <div className="wp-next-title">
                    {nextProject.title} · {nextProject.year}
                  </div>
                </div>
                <span className="wp-next-arrow" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </span>
              </button>
            </article>
          </main>
        </section>
      )}

      {/* ====================================================================
          FULLSCREEN LIQUID-GLASS LIGHTBOX
         ==================================================================== */}
      {lightboxIdx !== null && (
        <div
          className="wp-lightbox"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxIdx(null)}
        >
          <div className="wp-lb-top">
            <span className="wp-lb-count wp-tabular">
              {String(lightboxIdx + 1).padStart(2, '0')} / {String(lightboxMedia.length).padStart(2, '0')}
            </span>
            <button type="button" className="wp-lb-close" onClick={() => setLightboxIdx(null)}>
              Close
            </button>
          </div>
          <div className="wp-lb-stage" onClick={e => e.stopPropagation()}>
            <MediaSlot project={activeProject} media={lightboxMedia[lightboxIdx]} surfaceId={surfaceId} inLightbox />
          </div>
          <div className="wp-lb-bottom" onClick={e => e.stopPropagation()}>
            <div className="wp-lb-cap">
              {lightboxMedia[lightboxIdx]?.caption || lightboxMedia[lightboxIdx]?.alt || ''}
            </div>
            <div className="wp-lb-nav">
              <button
                type="button"
                aria-label="Previous media"
                onClick={() => setLightboxIdx(i => (i - 1 + lightboxMedia.length) % lightboxMedia.length)}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                  <path d="M15 18l-6-6 6-6" />
                </svg>
              </button>
              <button
                type="button"
                aria-label="Next media"
                onClick={() => setLightboxIdx(i => (i + 1) % lightboxMedia.length)}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                  <path d="M9 18l6-6-6-6" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   6. DEFAULT EXPORT: STANDALONE PREVIEW WITH EXACT HOMEPAGE FIXED MASTER HEADER
   ============================================================================ */
const SURFACE_OPTIONS = [
  { id: 'light', name: 'Studio Light', dot: '#F8F8F8' },
  { id: 'paper', name: 'Warm Paper', dot: '#F6F3EC' },
  { id: 'mist', name: 'Soft Mist', dot: '#F2F5F8' },
  { id: 'dark', name: 'Cozy Dark', dot: '#121316' }
];

export default function App() {
  const [surfaceId, setSurfaceId] = useState('light');
  const [reducedMotion, setReducedMotion] = useState(false);
  const [appearanceOpen, setAppearanceOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const [caseState, setCaseState] = useState({ open: false, title: null, year: null });

  const popoverRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!appearanceOpen) return undefined;
    const onDown = e => {
      if (popoverRef.current && !popoverRef.current.contains(e.target)) {
        setAppearanceOpen(false);
      }
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [appearanceOpen]);

  const navItems = [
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
      active: true,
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
  ];

  return (
    <div
      className="wp-shell"
      data-surface={surfaceId}
      data-reduced-motion={String(reducedMotion)}
    >
      {/* Fixed 64px Homepage Master Header */}
      <header className={`wp-header ${scrolled ? 'is-scrolled' : ''}`} role="banner">
        <div className="wp-header-inner">
          <div className="wp-header-left">
            <button
              type="button"
              className={`wp-circle-btn ${caseState.open ? 'is-reader' : ''}`}
              aria-label={caseState.open ? 'Close case study' : 'Home'}
              title={caseState.open ? 'Close case study' : 'Home'}
              onClick={() => {
                if (caseState.open) setResetKey(k => k + 1);
              }}
            >
              <svg className="wp-close-svg" width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <path d="M2.5 2.5L11.5 11.5M11.5 2.5L2.5 11.5" />
              </svg>
            </button>

            <div className={`wp-breadcrumb ${caseState.open && scrolled ? 'is-visible' : ''}`}>
              <span className="wp-breadcrumb-title">{caseState.title}</span>
              <span className="wp-breadcrumb-year wp-tabular">{caseState.year}</span>
            </div>
          </div>

          <nav className="wp-nav wp-glass" aria-label="Primary navigation">
            {navItems.map(item => (
              <button
                key={item.id}
                type="button"
                className={`wp-nav-item ${item.active ? 'is-active' : ''}`}
                aria-label={item.label}
                aria-current={item.active ? 'page' : undefined}
                onClick={() => {
                  if (item.id === 'work' && caseState.open) setResetKey(k => k + 1);
                }}
              >
                {item.icon}
                {item.active && <span>{item.label}</span>}
              </button>
            ))}
          </nav>

          <div className="wp-header-right" ref={popoverRef}>
            <button
              type="button"
              className="wp-appearance-btn"
              aria-label="Appearance settings"
              aria-expanded={appearanceOpen}
              onClick={() => setAppearanceOpen(v => !v)}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="3" width="15" height="6" rx="1.5" />
                <path d="M17 6h2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-7v3" />
                <rect x="10" y="15" width="4" height="6" rx="1" />
              </svg>
            </button>

            {appearanceOpen && (
              <div className="wp-popover wp-glass" role="menu">
                <div className="wp-popover-title">Appearance</div>
                {SURFACE_OPTIONS.map(opt => (
                  <button
                    key={opt.id}
                    type="button"
                    role="menuitemradio"
                    aria-checked={surfaceId === opt.id}
                    className={`wp-theme-opt ${surfaceId === opt.id ? 'is-selected' : ''}`}
                    onClick={() => setSurfaceId(opt.id)}
                  >
                    <span className="wp-theme-swatch">
                      <span className="wp-theme-dot" style={{ backgroundColor: opt.dot }} />
                      <span>{opt.name}</span>
                    </span>
                  </button>
                ))}
                <div className="wp-popover-div" />
                <button
                  type="button"
                  className="wp-motion-row"
                  aria-pressed={reducedMotion}
                  onClick={() => setReducedMotion(v => !v)}
                >
                  <span>Reduced motion</span>
                  <span className="wp-toggle-track" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* WorkPage body offset by the 64px fixed master header */}
      <div style={{ paddingTop: 64, flex: 1, display: 'flex', flexDirection: 'column' }}>
        <WorkPage
          surfaceId={surfaceId}
          resetKey={resetKey}
          reducedMotion={reducedMotion}
          showEmbedClose={false}
          onCaseStudyChange={setCaseState}
        />
      </div>
    </div>
  );
}
