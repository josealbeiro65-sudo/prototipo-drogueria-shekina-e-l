const $ = id => document.getElementById(id);
const rules = {
  name:    v => v.trim().length >= 3 || 'Escribe tu nombre completo (mínimo 3 caracteres).',
  email:   v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || 'Ingresa un correo válido, por ejemplo: nombre@correo.com.',
  phone:   v => /^3\d{9}$/.test(v.trim()) || 'Ingresa un celular de 10 dígitos que empiece por 3.',
  subject: v => !!v || 'Selecciona un asunto.',
  message: v => v.trim().length >= 10 || 'Cuéntanos un poco más (mínimo 10 caracteres).'
};
function validate(id) {
  const r = rules[id]($(id).value), ok = r === true;
  $(id + 'Error').textContent = ok ? '' : r;
  $(id).classList.toggle('invalid', !ok);
  return ok;
}
Object.keys(rules).forEach(id => $(id).addEventListener('blur', () => validate(id)));
$('message').addEventListener('input', e => $('counter').textContent = e.target.value.length + '/500');

$('contactForm').addEventListener('submit', e => {
  e.preventDefault();
  const results = Object.keys(rules).map(validate);
  const termsOk = $('terms').checked;
  $('termsError').textContent = termsOk ? '' : 'Debes autorizar el tratamiento de datos para continuar.';
  if (results.every(Boolean) && termsOk) {
    $('contactForm').reset(); $('counter').textContent = '0/500';
    $('ok').hidden = false; $('ok').focus();
  } else {
    $('ok').hidden = true;
    const first = document.querySelector('.invalid'); if (first) first.focus();
  }
});
