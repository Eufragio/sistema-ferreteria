const { test, beforeEach } = require('node:test');
const assert = require('node:assert');

// Base simulada: las escrituras se ven al hacer commit y un SELECT ... FOR UPDATE
// espera a que la transacción que tiene la fila termine, como en MySQL.
let db, locks, open, ventaEstado;

const tick = () => new Promise((resolve) => setImmediate(resolve));

const lockRow = async (t, key) => {
    if (!t || t.held.has(key)) return;
    const previous = locks.get(key) || Promise.resolve();
    let release;
    locks.set(key, new Promise((resolve) => { release = resolve; }));
    await previous;
    t.held.set(key, release);
};

const transaction = async () => {
    const t = { LOCK: { UPDATE: 'UPDATE' }, held: new Map(), writes: [] };
    const finish = () => { t.held.forEach((release) => release()); open--; };
    t.commit = async () => { t.writes.forEach((write) => write()); finish(); };
    t.rollback = async () => finish();
    open++;
    return t;
};

const Producto = {
    findByPk: async (id, { transaction: t, lock } = {}) => {
        if (lock) await lockRow(t, `producto:${id}`);
        await tick();
        const own = t?.pending?.[id];
        const row = { id, nombre: 'Martillo', stock: own ?? db.stock };
        row.update = async ({ stock }) => {
            (t.pending ||= {})[id] = stock;
            t.writes.push(() => { db.stock = stock; });
        };
        return row;
    }
};

const Venta = {
    create: async () => ({ id: 1, numero_comprobante: 'B001-00000001' }),
    findByPk: async (id, { transaction: t, lock } = {}) => {
        if (lock) await lockRow(t, `venta:${id}`);
        await tick();
        if (!t) return { id, estado: ventaEstado, detalles: [{ producto_id: 7, cantidad: 1 }] };
        return {
            id,
            estado: ventaEstado,
            detalles: [{ producto_id: 7, cantidad: 1 }],
            update: async ({ estado }) => t.writes.push(() => { ventaEstado = estado; })
        };
    }
};

const noop = { create: async () => ({}), findOne: async () => null, update: async () => [1] };
const models = { Venta, Producto, DetalleVenta: noop, Cliente: {}, Usuario: {}, InventarioMovimiento: noop, Configuracion: noop, CuentaCobrar: noop };

const stub = (path, exports) => {
    const id = require.resolve(path);
    require.cache[id] = { id, filename: id, loaded: true, exports };
};
stub('../src/config/db', { transaction });
stub('../src/models', models);
const { create, anular } = require('../src/controllers/ventasController');

const call = async (handler, req) => {
    const res = { code: 200, status(code) { this.code = code; return this; }, json(body) { this.body = body; return this; } };
    await handler(req, res);
    return res;
};

const vender = (...cantidades) => call(create, {
    user: { id: 1 },
    body: { tipo_pago: 'Efectivo', items: cantidades.map((cantidad) => ({ producto_id: 7, cantidad, precio_unitario: 10 })) }
});

beforeEach(() => {
    db = { stock: 1 };
    locks = new Map();
    open = 0;
    ventaEstado = 'Completada';
});

test('dos ventas simultáneas no venden dos veces la última unidad', async () => {
    const results = await Promise.all([vender(1), vender(1)]);
    assert.deepStrictEqual(results.map((r) => r.code).sort(), [201, 500]);
    assert.strictEqual(db.stock, 0);
});

test('un producto repetido en el carrito no puede superar el stock', async () => {
    const res = await vender(1, 1);
    assert.match(res.body.msg, /Stock insuficiente/);
    assert.strictEqual(db.stock, 1);
});

test('rechaza cantidades que no sean enteros positivos', async () => {
    for (const cantidad of [0, -3, 1.5, 'abc']) {
        const res = await vender(cantidad);
        assert.match(res.body.msg, /Cantidad inválida/);
    }
    assert.strictEqual(db.stock, 1);
});

test('dos anulaciones simultáneas devuelven el stock una sola vez', async () => {
    db.stock = 0;
    const req = { params: { id: 1 } };
    const results = await Promise.all([call(anular, req), call(anular, req)]);
    assert.deepStrictEqual(results.map((r) => r.code).sort(), [200, 400]);
    assert.strictEqual(db.stock, 1);
    assert.strictEqual(open, 0, 'no deben quedar transacciones abiertas');
});

test('una venta vacía no deja la transacción abierta', async () => {
    const res = await call(create, { user: { id: 1 }, body: { items: [] } });
    assert.strictEqual(res.code, 400);
    assert.strictEqual(open, 0);
});
