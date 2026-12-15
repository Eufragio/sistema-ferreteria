const test = require('node:test');
const assert = require('node:assert');
const { simboloDe, impuestoDe, formatoExcel } = require('../src/utils/moneda');

test('simboloDe: usa el configurado y cae a L', () => {
    assert.strictEqual(simboloDe('Lps'), 'Lps');
    assert.strictEqual(simboloDe(undefined), 'L');
    assert.strictEqual(simboloDe('   '), 'L');
});

test('impuestoDe: devuelve fracción y cae a 15%', () => {
    assert.strictEqual(impuestoDe('15'), 0.15);
    assert.strictEqual(impuestoDe(undefined), 0.15);
    assert.strictEqual(impuestoDe('xyz'), 0.15);
    assert.strictEqual(impuestoDe('0'), 0);
});

test('formatoExcel: símbolo entre comillas', () => {
    assert.strictEqual(formatoExcel('L'), '"L"#,##0.00');
});

test('formatoExcel: escapa comillas del símbolo', () => {
    assert.strictEqual(formatoExcel('a"b'), '"ab"#,##0.00');
});
