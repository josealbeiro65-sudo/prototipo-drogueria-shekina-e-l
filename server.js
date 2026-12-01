// Servidor Node.js + Express - Droguería Shekina E-L
const express = require('express');
const fs = require('fs/promises');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, 'data');

app.use(express.json({ limit: '10kb' }));
app.use(express.static(path.join(__dirname, 'public')));

// GET /api/productos?q=texto&categoria=Vitaminas
app.get('/api/productos', async (req, res) => {
    try {
        let productos = JSON.parse(await fs.readFile(path.join(DATA_DIR, 'productos.json'), 'utf8'));
        const q = (req.query.q || '').toString().toLowerCase();
        const categoria = (req.query.categoria || '').toString();
        if (q) productos = productos.filter(p => p.name.toLowerCase().includes(q));
        if (categoria) productos = productos.filter(p => p.cat === categoria);
        res.json(productos);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'No se pudo leer el catálogo.' });
    }
});

// POST /api/contacto  -> valida y guarda el mensaje en data/mensajes.json
app.post('/api/contacto', async (req, res) => {
    const { name, email, phone, subject, message, terms } = req.body || {};
    const errores = {};
    if (typeof name !== 'string' || name.trim().length < 3) errores.name = 'Nombre inválido.';
    if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errores.email = 'Correo inválido.';
    if (typeof phone !== 'string' || !/^3\d{9}$/.test(phone.trim())) errores.phone = 'Celular inválido.';
    if (typeof subject !== 'string' || !subject) errores.subject = 'Seleccione un asunto.';
    if (typeof message !== 'string' || message.trim().length < 10 || message.length > 500) errores.message = 'Mensaje inválido.';
    if (terms !== true) errores.terms = 'Debe autorizar el tratamiento de datos.';
    if (Object.keys(errores).length) return res.status(400).json({ errores });

    try {
        const file = path.join(DATA_DIR, 'mensajes.json');
        let mensajes = [];
        try { mensajes = JSON.parse(await fs.readFile(file, 'utf8')); } catch { /* archivo aún no existe */ }
        mensajes.push({
            id: Date.now(), fecha: new Date().toISOString(),
            name: name.trim(), email: email.trim(), phone: phone.trim(), subject, message: message.trim()
        });
        await fs.writeFile(file, JSON.stringify(mensajes, null, 2));
        res.status(201).json({ ok: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'No se pudo guardar el mensaje.' });
    }
});

// Rutas /api desconocidas y JSON mal formado
app.use('/api', (req, res) => res.status(404).json({ error: 'Ruta no encontrada.' }));
app.use((err, req, res, next) => res.status(400).json({ error: 'Solicitud inválida.' }));

app.listen(PORT, () => console.log(`Servidor listo en http://localhost:${PORT}`));