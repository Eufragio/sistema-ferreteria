const test = require('node:test');
const assert = require('node:assert');
const express = require('express');
const jwt = require('jsonwebtoken');

process.env.JWT_SECRET = 'secreto-de-prueba';

// Controladores simulados: aquí solo importa quién puede llegar hasta ellos.
const ok = (req, res) => res.json({ ok: true });
const controlador = new Proxy({ uploadMiddleware: (req, res, next) => next() }, {
    get: (t, k) => t[k] || ok
});
const recursos = ['productos', 'categorias', 'proveedores', 'inventario', 'compras',
    'configuracion', 'clientes', 'ventas', 'cuentasPagar'];
for (const r of recursos) {
    const ruta = require.resolve(`../src/controllers/${r}Controller`);
    require.cache[ruta] = { id: ruta, filename: ruta, loaded: true, exports: controlador };
}

const app = express();
for (const r of recursos) app.use(`/${r}`, require(`../src/routes/${r}Routes`));

let base;
let servidor;
test.before(() => new Promise((listo) => {
    servidor = app.listen(0, () => { base = `http://127.0.0.1:${servidor.address().port}`; listo(); });
}));
test.after(() => servidor.close());

const estado = async (rol, metodo, url) => {
    const token = jwt.sign({ id: 1, rol }, process.env.JWT_SECRET);
    const res = await fetch(base + url, { method: metodo, headers: { Authorization: `Bearer ${token}` } });
    return res.status;
};

const soloAdmin = [
    ['PUT', '/configuracion'], ['DELETE', '/productos/1'], ['DELETE', '/categorias/1'],
    ['DELETE', '/proveedores/1'], ['DELETE', '/clientes/1'], ['PUT', '/ventas/1/anular'],
    ['POST', '/cuentasPagar/1/abonos']
];
const almacen = [
    ['POST', '/productos'], ['PUT', '/productos/1'], ['POST', '/categorias'], ['PUT', '/categorias/1'],
    ['POST', '/proveedores'], ['PUT', '/proveedores/1'], ['POST', '/inventario/ajustar'],
    ['POST', '/compras'], ['PUT', '/compras/1/recibir']
];
const caja = [
    ['GET', '/productos'], ['GET', '/configuracion'], ['POST', '/ventas'],
    ['POST', '/clientes'], ['PUT', '/clientes/1']
];

test('solo el administrador borra, anula, paga y configura', async () => {
    for (const [m, u] of soloAdmin) {
        assert.strictEqual(await estado('Cajero', m, u), 403, `Cajero ${m} ${u}`);
        assert.strictEqual(await estado('Almacenero', m, u), 403, `Almacenero ${m} ${u}`);
        assert.strictEqual(await estado('Administrador', m, u), 200, `Administrador ${m} ${u}`);
    }
});

test('el catálogo, las compras y el stock son de almacén, no de caja', async () => {
    for (const [m, u] of almacen) {
        assert.strictEqual(await estado('Cajero', m, u), 403, `Cajero ${m} ${u}`);
        assert.strictEqual(await estado('Almacenero', m, u), 200, `Almacenero ${m} ${u}`);
        assert.strictEqual(await estado('Administrador', m, u), 200, `Administrador ${m} ${u}`);
    }
});

test('el cajero sigue pudiendo vender y atender clientes', async () => {
    for (const [m, u] of caja) {
        assert.strictEqual(await estado('Cajero', m, u), 200, `Cajero ${m} ${u}`);
    }
});
