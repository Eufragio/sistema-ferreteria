const test = require('node:test');
const assert = require('node:assert');
const { Sequelize, DataTypes } = require('sequelize');
require('../src/utils/fechas');

const sequelize = new Sequelize('db', 'u', 'p', { dialect: 'mysql', logging: false });
const opciones = { timestamps: true, underscored: true };
const Venta = sequelize.define('venta', { total: DataTypes.INTEGER }, opciones);
const Abono = sequelize.define('abono', { monto: DataTypes.INTEGER }, opciones);
Venta.hasMany(Abono);

test('el JSON expone created_at, que es lo que lee el cliente', () => {
    const fecha = new Date('2026-12-28T10:00:00Z');
    const venta = Venta.build(
        { total: 10, createdAt: fecha, abonos: [{ monto: 5, createdAt: fecha }] },
        { raw: true, include: [Abono] }
    );
    const json = JSON.parse(JSON.stringify(venta));
    assert.strictEqual(json.created_at, fecha.toISOString());
    assert.strictEqual(json.createdAt, fecha.toISOString());
    assert.strictEqual(json.abonos[0].created_at, fecha.toISOString());
});
