// Moneda e impuesto del negocio. Funciones puras: lo que viene de la
// configuración (tabla `configuracion`) manda; si falta, valores de Honduras.

const SIMBOLO_DEFECTO = 'L';
const IMPUESTO_DEFECTO = 15; // ISV

export function simboloDe(cfg) {
    const s = String(cfg?.moneda_simbolo ?? '').trim();
    return s || SIMBOLO_DEFECTO;
}

export function impuestoPct(cfg) {
    const raw = cfg?.igv_porcentaje;
    if (raw === undefined || raw === null || String(raw).trim() === '') return IMPUESTO_DEFECTO;
    const n = Number(raw);
    return Number.isFinite(n) && n >= 0 ? n : IMPUESTO_DEFECTO;
}

// Impuesto contenido en un total que ya lo incluye (precios con impuesto incluido).
export function impuestoIncluido(total, pct) {
    const p = pct / 100;
    return parseFloat(((total * p) / (1 + p)).toFixed(2));
}

export function monedaDesde(cfg) {
    return { simbolo: simboloDe(cfg), pct: impuestoPct(cfg), impuesto: 'ISV' };
}
