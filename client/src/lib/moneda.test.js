import { describe, it, expect } from 'vitest';
import { simboloDe, impuestoPct, impuestoIncluido, monedaDesde } from './moneda';

describe('simboloDe', () => {
    it('usa el símbolo configurado', () => {
        expect(simboloDe({ moneda_simbolo: 'L' })).toBe('L');
    });
    it('cae a L si falta o viene vacío', () => {
        expect(simboloDe({})).toBe('L');
        expect(simboloDe({ moneda_simbolo: '  ' })).toBe('L');
        expect(simboloDe(undefined)).toBe('L');
    });
});

describe('impuestoPct', () => {
    it('lee el porcentaje configurado', () => {
        expect(impuestoPct({ igv_porcentaje: '15' })).toBe(15);
    });
    it('cae a 15 si falta o no es un número válido', () => {
        expect(impuestoPct({})).toBe(15);
        expect(impuestoPct({ igv_porcentaje: 'abc' })).toBe(15);
        expect(impuestoPct({ igv_porcentaje: '-3' })).toBe(15);
    });
    it('acepta 0 (negocio exento)', () => {
        expect(impuestoPct({ igv_porcentaje: '0' })).toBe(0);
    });
});

describe('impuestoIncluido', () => {
    it('extrae el impuesto de un total que ya lo incluye', () => {
        expect(impuestoIncluido(115, 15)).toBe(15);
        expect(impuestoIncluido(118, 18)).toBe(18);
    });
    it('redondea a 2 decimales', () => {
        expect(impuestoIncluido(100, 15)).toBe(13.04);
    });
    it('con 0% no hay impuesto', () => {
        expect(impuestoIncluido(100, 0)).toBe(0);
    });
});

describe('monedaDesde', () => {
    it('arma símbolo, porcentaje y nombre del impuesto de una sola vez', () => {
        expect(monedaDesde({ moneda_simbolo: 'L', igv_porcentaje: '15' })).toEqual({
            simbolo: 'L',
            pct: 15,
            impuesto: 'ISV',
        });
    });
});
