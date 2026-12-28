// Sequelize (underscored) entrega `createdAt`, pero el cliente lee `created_at`.
const { Model } = require('sequelize');

function conCreatedAt(valor) {
    if (Array.isArray(valor)) return valor.map(conCreatedAt);
    if (!valor || Object.getPrototypeOf(valor) !== Object.prototype) return valor;

    const salida = {};
    for (const [clave, v] of Object.entries(valor)) salida[clave] = conCreatedAt(v);
    if (salida.createdAt !== undefined && salida.created_at === undefined) {
        salida.created_at = salida.createdAt;
    }
    return salida;
}

const toJSONOriginal = Model.prototype.toJSON;
Model.prototype.toJSON = function toJSON() {
    return conCreatedAt(toJSONOriginal.call(this));
};
