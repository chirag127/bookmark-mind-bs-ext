(() => {
  const root = document.documentElement;
  const media = matchMedia('(prefers-color-scheme: dark)');
  let preference = 'system';
  const apply = () => root.classList.toggle('dark', preference === 'dark' || (preference === 'system' && media.matches));
  apply();
  media.addEventListener('change', apply);
  document.addEventListener('DOMContentLoaded', () => {
    const control = document.getElementById('theme-choice');
    control.addEventListener('change', () => {
      preference = control.value;
      apply();
    });
  });
})();
