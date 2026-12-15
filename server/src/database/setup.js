// Prepara la base de datos desde los modelos. Es seguro ejecutarlo en cada arranque:
// crea solo lo que falta y no modifica ni borra datos existentes.
require('dotenv').config();
const bcrypt = require('bcryptjs');
const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');
require('../models');

const { Rol, Usuario, Categoria, Cliente, Configuracion } = sequelize.models;

const ADMIN_EMAIL = 'admin@ferreteria.com';

const ROLES = [
    ['Administrador', 'Acceso completo al sistema'],
    ['Cajero', 'Acceso al POS y ventas'],
    ['Almacenero', 'Acceso a inventario y compras'],
];

const CATEGORIAS = [
    'Herramientas Manuales', 'Herramientas Eléctricas', 'Plomería', 'Electricidad',
    'Pintura', 'Ferretería General', 'Seguridad', 'Construcción',
];

const CONFIGURACION = {
    empresa_nombre: 'Ferretería El Maestro',
    empresa_ruc: '20123456789',
    empresa_direccion: 'Col. Centro, Tegucigalpa',
    empresa_telefono: '01-234-5678',
    empresa_email: 'ventas@ferreteria.com',
    empresa_logo: '',
    igv_porcentaje: '15',
    moneda_simbolo: 'L',
    moneda_nombre: 'Lempiras',
    serie_boleta: 'B001',
    serie_factura: 'F001',
    numero_correlativo: '1',
};

async function setup() {
    await sequelize.sync();

    // Bases creadas con ferreteria_db.sql no tienen esta columna
    const queryInterface = sequelize.getQueryInterface();
    const compras = await queryInterface.describeTable('compras');
    if (!compras.tipo_pago) {
        await queryInterface.addColumn('compras', 'tipo_pago', {
            type: DataTypes.STRING(30),
            defaultValue: 'Efectivo',
        });
    }

    for (const [nombre, descripcion] of ROLES) {
        await Rol.findOrCreate({ where: { nombre }, defaults: { descripcion } });
    }

    for (const [clave, valor] of Object.entries(CONFIGURACION)) {
        await Configuracion.findOrCreate({ where: { clave }, defaults: { valor } });
    }

    if ((await Categoria.count()) === 0) {
        await Categoria.bulkCreate(CATEGORIAS.map(nombre => ({ nombre })));
    }

    if ((await Cliente.count()) === 0) {
        await Cliente.create({ nombre: 'Cliente General', numero_documento: '00000000' });
    }

    if (!(await Usuario.findOne({ where: { email: ADMIN_EMAIL } }))) {
        if (!process.env.ADMIN_PASSWORD) {
            console.warn('⚠️ Admin NO creado: definí ADMIN_PASSWORD y volvé a ejecutar el setup.');
        } else {
            const rol = await Rol.findOne({ where: { nombre: 'Administrador' } });
            await Usuario.create({
                nombre: 'Administrador',
                email: ADMIN_EMAIL,
                password_hash: await bcrypt.hash(process.env.ADMIN_PASSWORD, 10),
                rol_id: rol.id,
            });
            console.log(`👤 Usuario admin creado: ${ADMIN_EMAIL}`);
        }
    }

    console.log('✅ Base de datos lista');
}

setup()
    .then(() => sequelize.close())
    .catch(error => {
        console.error('❌ Error preparando la base de datos:', error.message);
        process.exit(1);
    });
