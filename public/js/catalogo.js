const WHATSAPP = '573000000000'; // Cambiar por el número real de la droguería
const PRODUCTS = [
  { id: 1, name: 'Acetaminofén 500 mg x 20 tab', cat: 'Analgésicos', price: 6500, rx: false, icon: '💊' },
  { id: 2, name: 'Ibuprofeno 400 mg x 10 tab', cat: 'Analgésicos', price: 7200, rx: false, icon: '💊' },
  { id: 3, name: 'Amoxicilina 500 mg x 12 cáps', cat: 'Antibióticos', price: 14000, rx: true, icon: '💊' },
  { id: 4, name: 'Vitamina C 1 g x 10 efervescentes', cat: 'Vitaminas', price: 9800, rx: false, icon: '🍊' },
  { id: 5, name: 'Multivitamínico x 30 tab', cat: 'Vitaminas', price: 22000, rx: false, icon: '🍊' },
  { id: 6, name: 'Crema hidratante 200 ml', cat: 'Cuidado personal', price: 18500, rx: false, icon: '🧴' },
  { id: 7, name: 'Protector solar FPS 50', cat: 'Cuidado personal', price: 32000, rx: false, icon: '☀️' },
  { id: 8, name: 'Crema para la piel 30 g', cat: 'Dermatológicos', price: 15500, rx: false, icon: '🧴' },
  { id: 9, name: 'Alcohol antiséptico 350 ml', cat: 'Primeros auxilios', price: 5200, rx: false, icon: '🩹' },
  { id: 10, name: 'Gasas estériles x 10', cat: 'Primeros auxilios', price: 4800, rx: false, icon: '🩹' }
];
const $ = id => document.getElementById(id);
const fmt = n => '$' + n.toLocaleString('es-CO');
let cart = JSON.parse(localStorage.getItem('shekina_cart') || '[]');

[...new Set(PRODUCTS.map(p => p.cat))].forEach(c => $('filter').add(new Option(c, c)));

function toast(msg) {
  const t = $('toast'); t.textContent = msg; t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2200);
}

function renderProducts() {
  const q = $('search').value.trim().toLowerCase(), cat = $('filter').value;
  const list = PRODUCTS.filter(p => p.name.toLowerCase().includes(q) && (!cat || p.cat === cat));
  $('products').innerHTML = list.map(p => `
    <article class="card prod">
      <span class="ico" aria-hidden="true">${p.icon}</span>
      <h3>${p.name}</h3>
      <p class="muted">${p.cat}</p>
      ${p.rx ? '<span class="tag">Requiere fórmula médica</span>' : ''}
      <p class="price">${fmt(p.price)}</p>
      <button class="btn btn-primary btn-sm" data-add="${p.id}" aria-label="Agregar ${p.name} al pedido">Agregar</button>
    </article>`).join('');
  $('empty').hidden = list.length > 0;
  $('count').textContent = list.length + ' producto(s) encontrado(s)';
}

function renderCart() {
  $('cartList').innerHTML = cart.map(i => `
    <li><span>${i.qty} × ${i.name}</span>
    <button data-del="${i.id}" aria-label="Quitar ${i.name}">✕</button></li>`).join('');
  $('cartEmpty').hidden = cart.length > 0;
  $('cartTotal').textContent = fmt(cart.reduce((s, i) => s + i.qty * i.price, 0));
  localStorage.setItem('shekina_cart', JSON.stringify(cart));
}

$('products').addEventListener('click', e => {
  const id = +e.target.dataset.add; if (!id) return;
  const p = PRODUCTS.find(x => x.id === id), item = cart.find(x => x.id === id);
  item ? item.qty++ : cart.push({ id, name: p.name, price: p.price, qty: 1 });
  renderCart(); toast('Agregado al pedido');
});
$('cartList').addEventListener('click', e => {
  const id = +e.target.dataset.del; if (!id) return;
  cart = cart.filter(i => i.id !== id); renderCart();
});
$('clearBtn').onclick = () => { cart = []; renderCart(); };
$('search').oninput = renderProducts;
$('filter').onchange = renderProducts;

$('waBtn').addEventListener('click', e => {
  e.preventDefault();
  const name = $('clientName').value.trim();
  $('nameError').textContent = '';
  if (!cart.length) { toast('Agrega al menos un producto'); return; }
  if (name.length < 3) { $('nameError').textContent = 'Escribe tu nombre para enviar el pedido.'; $('clientName').focus(); return; }
  const lines = cart.map(i => `- ${i.qty} x ${i.name}`).join('\n');
  const total = fmt(cart.reduce((s, i) => s + i.qty * i.price, 0));
  const msg = `Hola, soy ${name}. Quiero hacer este pedido:\n${lines}\nTotal aproximado: ${total}`;
  window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
});
renderProducts(); renderCart();
