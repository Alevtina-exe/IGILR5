const mongoose = require('mongoose');

/**
 * Подключение к MongoDB с информативным логированием.
 * @param {string} uri - строка подключения, например mongodb://localhost:27017/cinema
 */
async function connectDB(uri) {
  try {
    const conn = await mongoose.connect(uri);
    console.log(`[db] MongoDB подключена: ${conn.connection.host}:${conn.connection.port}/${conn.connection.name}`);
    return conn;
  } catch (error) {
    console.error(`[db] Ошибка подключения к MongoDB: ${error.message}`);
    console.error('[db] Убедитесь, что MongoDB запущена, либо поднимите её через docker compose up -d mongo');
    process.exit(1);
  }
}

module.exports = connectDB;