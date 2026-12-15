// Moneda e impuesto del negocio, leídos de la tabla `configuracion`.
// Las funciones puras se testean; cargarMoneda() solo lee la base.

const SIMBOLO_DEFECTO = 'L';
const IMPUESTO_DEFECTO = 15; // ISV Honduras

function simboloDe(valor) {
    const s = String(valor ?? '').trim();
    return s || SIMBOLO_DEFECTO;
}

// Devuelve la fracción (15 -> 0.15). Valor ausente o inválido -> 15%.
function impuestoDe(valor) {
    if (valor === undefined || valor === null || String(valor).trim() === '') return IMPUESTO_DEFECTO / 100;
    const n = Number(valor);
    return Number.isFinite(n) && n >= 0 ? n / 100 : IMPUESTO_DEFECTO / 100;
}

// Formato numérico de Excel con el símbolo como texto literal.
function formatoExcel(simbolo) {
    return `"${String(simbolo).replace(/"/g, '')}"#,##0.00`;
}

async function cargarMoneda() {
    const Configuracion = require('../models/Configuracion');
    const filas = await Configuracion.findAll({ where: { clave: ['moneda_simbolo', 'igv_porcentaje'] } });
    const cfg = Object.fromEntries(filas.map(f => [f.clave, f.valor]));
    return { simbolo: simboloDe(cfg.moneda_simbolo), impuesto: impuestoDe(cfg.igv_porcentaje) };
}

module.exports = { simboloDe, impuestoDe, formatoExcel, cargarMoneda };
