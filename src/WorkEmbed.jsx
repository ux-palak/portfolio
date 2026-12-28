import { useEffect, useRef } from 'react';

export default function WorkEmbed({
  projectId = '',
  resetKey = 0,
  theme = 'light',
  headerHeight = 68,
  onCaseStudyChange
}) {
  const iframeRef = useRef(null);
  const base = import.meta.env?.BASE_URL || '/';
  const hash = projectId ? `#${projectId}` : '';
  const src = `${base}work.html?embedded=1${hash}`;

  // Keep Light / Warm / Dark theme in sync with your homepage Appearance menu
  useEffect(() => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    win.postMessage({ type: 'PALAK_SET_THEME', theme }, window.location.origin);
  }, [theme]);

  // Listen when a visitor opens or closes a case study inside Work
  useEffect(() => {
    const onMessage = (e) => {
      if (e.data && e.data.type === 'PALAK_CASE_STUDY_STATE') {
        onCaseStudyChange?.(e.data);
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [onCaseStudyChange]);

  return (
    <iframe
      key={`${projectId}-${resetKey}`}
      ref={iframeRef}
      src={src}
      title="Work — Palak Pitroda"
      className="block w-full border-0"
      style={{
        height: `calc(100dvh - ${headerHeight}px)`,
        minHeight: '560px',
        background: 'transparent'
      }}
      onLoad={() => {
        const win = iframeRef.current?.contentWindow;
        if (win) {
          win.postMessage({ type: 'PALAK_SET_THEME', theme }, window.location.origin);
        }
      }}
    />
  );
}
