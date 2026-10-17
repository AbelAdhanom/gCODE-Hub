export const databaseConfig = {
    host: process.env.DATABASE_HOST || 'localhost',
    port: parseInt(process.env.DATABASE_PORT || '3306', 10),
    dbName: process.env.DATABASE_NAME || 'gcode_hub_db',
};