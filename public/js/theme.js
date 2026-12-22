// Apply saved theme, or fall back to the device setting
(function () {
  let saved = null;
  try { saved = localStorage.getItem('theme'); } catch (e) {}
  const preferred = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  document.documentElement.dataset.theme = saved || preferred;
})();

document.addEventListener('DOMContentLoaded', () => {
  const btn = document.getElementById('theme-toggle');
  const root = document.documentElement;

  const refreshIcon = () => {
    btn.textContent = root.dataset.theme === 'dark' ? '☀️' : '🌙';
  };

  btn.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) {}
    refreshIcon();
  });

  refreshIcon();
});