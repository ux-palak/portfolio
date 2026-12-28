import { useEffect, useRef } from 'react';

/**
 * Displays your Work case-studies page (public/work.html) directly underneath
 * your existing homepage Header — keeping one single master header across the site.
 */
export default function WorkEmbed({ projectId = '', theme = 'light' }) {
  const iframeRef = useRef(null);
  const base = import.meta.env?.BASE_URL || '/';
  const hash = projectId ? `#${projectId}` : '';
  const src = `${base}work.html?embedded=1${hash}`;

  // Sync theme changes from your homepage Appearance popover into the Work page
  useEffect(() => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    win.postMessage({ type: 'PALAK_SET_THEME', theme }, '*');
  }, [theme]);

  return (
    <iframe
      ref={iframeRef}
      src={src}
      title="Work — Palak Pitroda"
      className="w-full border-0 block"
      style={{ height: 'calc(100vh - 64px)', background: 'transparent' }}
      onLoad={() => {
        const win = iframeRef.current?.contentWindow;
        if (win) win.postMessage({ type: 'PALAK_SET_THEME', theme }, '*');
      }}
    />
  );
}
