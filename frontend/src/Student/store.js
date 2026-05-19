const KEYS = {
  theme: 'stagio_theme'
};

function emitUpdate() {
  window.dispatchEvent(new CustomEvent('stagio:update'));
}

export function getTheme() {
  return localStorage.getItem(KEYS.theme) || 'light';
}

export function applyTheme(theme) {
  document.body.classList.toggle('dark-mode', theme === 'dark');
}

export function setTheme(theme) {
  localStorage.setItem(KEYS.theme, theme);
  applyTheme(theme);
  emitUpdate();
}

export function toggleTheme() {
  const next = getTheme() === 'dark' ? 'light' : 'dark';
  setTheme(next);
  return next;
}