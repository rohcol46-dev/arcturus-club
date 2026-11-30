const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Pause or play the background, and remember the choice on this device */
const motionButton = document.getElementById('motion');
if (motionButton && !reducedMotion) {
  const update = () => {
    motionButton.setAttribute('aria-label',
      motionPaused() ? 'Play background motion' : 'Pause background motion');
  };
  motionButton.hidden = false;
  update();
  motionButton.addEventListener('click', () => {
    const off = document.documentElement.classList.toggle('motion-off');
    try { localStorage.setItem('motion', off ? 'off' : 'on'); } catch (error) { /* storage is blocked */ }
    update();
    dispatchEvent(new Event('motionchange'));
  });
}

/* After an error, go to the first field that needs fixing */
const firstError = document.querySelector('[data-focus], [aria-invalid="true"]');
if (firstError) firstError.focus();

/* Show or hide passwords */
document.querySelectorAll('[data-show-passwords]').forEach(box => {
  const fields = box.form.querySelectorAll('input[type="password"]');
  box.addEventListener('change', () => {
    fields.forEach(field => { field.type = box.checked ? 'text' : 'password'; });
  });
});

/* Check that the passwords match before sending */
const password = document.getElementById('password');
const confirmField = document.getElementById('confirm');
if (password && confirmField) {
  const check = () => confirmField.setCustomValidity(
    confirmField.value && confirmField.value !== password.value ? "The passwords don't match." : ''
  );
  password.addEventListener('input', check);
  confirmField.addEventListener('input', check);
}

/* Show progress, stop double submits, and send the portfolio's stars into warp */
document.querySelectorAll('form').forEach(form => {
  form.addEventListener('submit', () => {
    const button = form.querySelector('button[type="submit"]');
    button.dataset.label = button.textContent;
    button.textContent = button.dataset.busy || button.textContent;
    button.disabled = true;
    form.setAttribute('aria-busy', 'true');
    if (!reducedMotion && !motionPaused() && window.SPACE) window.SPACE.setWarp(0.4);
  });
});

/* Reset when someone comes back with the browser's Back button */
addEventListener('pageshow', event => {
  if (!event.persisted) return;
  document.querySelectorAll('button[type="submit"]').forEach(button => {
    if (button.dataset.label) button.textContent = button.dataset.label;
    button.disabled = false;
    button.form.removeAttribute('aria-busy');
  });
  if (window.SPACE) window.SPACE.setWarp(0);
});
