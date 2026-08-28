const line = "stroke-current fill-none stroke-[1.8]";

/** Small line-art glyphs (same visual weight). Import as `Glyph.browser` etc. */
export const Icons = {
  browser: (
    <svg viewBox="0 0 48 48" width="24" height="24" className={line}>
      <rect x="4" y="4" width="40" height="26" rx="6" />
      <line x1="4" y1="12" x2="44" y2="12" />
      <circle cx="10" cy="11.2" r="1.1" />
      <circle cx="15" cy="11.2" r="1.1" />
      <circle cx="20" cy="11.2" r="1.1" />
    </svg>
  ),
  upload: (
    <svg viewBox="0 0 24 24" width="24" height="24" className={line}>
      <rect x="3" y="3" width="18" height="18" rx="3" />
      <path d="M12 16V8" />
      <path d="M6 11l4.5-4.5 4.5 4.5" />
    </svg>
  ),
  keys: (
    <svg viewBox="0 0 24 24" width="24" height="24" className={line}>
      <circle cx="9" cy="6" r="2.6" />
      <path d="M13 8a4 4 0 0 1 0 7.5L7 20" />
    </svg>
  ),
  vault: (
    <svg viewBox="0 0 40 30" width="28" height="20" className="stroke-current fill-none stroke-[1.8]">
      <rect x="3" y="5" width="26" height="19" rx="2" />
      <path d="M12 19v6" />
      <path d="M9 12h6.5M14 16h6.5" className="stroke-[1.3]" />
    </svg>
  ),
  auth: (
    <svg viewBox="0 0 24 24" width="24" height="24" className={line}>
      <rect x="4" y="10" width="16" height="11" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0" />
    </svg>
  ),
  ai: (
    <svg viewBox="0 0 24 24" width="24" height="24" className={line}>
      <rect x="3" y="6" width="8" height="12" rx="2" />
      <rect x="13" y="3" width="8" height="18" rx="2" />
    </svg>
  ),
  code: (
    <svg viewBox="0 0 24 24" width="24" height="24" className={line}>
      <path d="M6 8l-3.5 4L6 12" />
      <path d="M18 8l3.5 4L18 12" />
      <path d="M12 8l4.5 2L12 12l-4.5 2L12 8z" />
    </svg>
  ),
};
