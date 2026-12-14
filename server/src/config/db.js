require('dotenv').config();
const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(
    process.env.MYSQL_DATABASE || process.env.MYSQLDATABASE || process.env.DB_NAME,
    process.env.MYSQL_USER     || process.env.MYSQLUSER     || process.env.DB_USER,
    process.env.MYSQL_PASSWORD || process.env.MYSQLPASSWORD || process.env.DB_PASSWORD,
    {
        host: process.env.MYSQL_HOST || process.env.MYSQLHOST || process.env.DB_HOST,
        port: process.env.MYSQL_PORT || process.env.MYSQLPORT || process.env.DB_PORT || 3306,
        dialect: 'mysql',
        logging: false,
        timezone: '-05:00',
        // Las bases administradas (ej. Aiven) exigen SSL; DB_CA es su certificado
        dialectOptions: process.env.DB_SSL === 'true'
            ? { ssl: { ca: process.env.DB_CA, rejectUnauthorized: true } }
            : {},
        pool: { max: 10, min: 0, acquire: 30000, idle: 10000 }
    }
);

module.exports = sequelize;
