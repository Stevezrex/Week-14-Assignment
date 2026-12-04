export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// The Bright Day mark and wordmark. mode is 'dark' on light backgrounds and 'light' on dark ones.
export const logo = (mode) => {
  const dark = mode === 'dark';
  const ink = dark ? '#0E3B3F' : '#FBF4E6', arch = dark ? '#165A5E' : '#FBF4E6';
  return `<svg class="logo" viewBox="0 0 230 60" role="img" aria-label="Bright Day Events"><path d="M6 56V30a21 21 0 0 1 42 0V56" fill="none" stroke="${arch}" stroke-width="4"/><path d="M13 56a14 14 0 0 1 28 0Z" fill="#F2A900"/><path d="M27 18v6M16 22l4 4M38 22l-4 4" stroke="#F2A900" stroke-width="2.4" stroke-linecap="round"/><text x="60" y="35" font-family="Fraunces, Georgia, serif" font-weight="600" font-size="28" fill="${ink}">Bright Day</text><text x="61" y="52" font-family="Plus Jakarta Sans, system-ui, sans-serif" font-weight="700" font-size="11" letter-spacing="5" fill="#F2A900">EVENTS</text></svg>`;
};
