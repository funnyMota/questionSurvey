// 数据库连接与表结构初始化（MySQL 8 + mysql2/promise）
// 连接失败时启用内存降级模式，服务仍然可用，便于无数据库环境开发调试
const mysql = require("mysql2/promise");
const config = require("./config");

let pool = null;
let enabled = false;

async function init() {
  try {
    // 先连上不指定数据库的连接，确保库存在
    const admin = await mysql.createConnection({
      host: config.db.host,
      port: config.db.port,
      user: config.db.user,
      password: config.db.password,
    });
    await admin.query(
      `CREATE DATABASE IF NOT EXISTS \`${config.db.name}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
    await admin.end();

    pool = mysql.createPool({
      host: config.db.host,
      port: config.db.port,
      user: config.db.user,
      password: config.db.password,
      database: config.db.name,
      waitForConnections: true,
      connectionLimit: 10,
    });

    // users：用户表，role 区分管理员与普通用户
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(50) NOT NULL UNIQUE,
        password_hash VARCHAR(200) NOT NULL,
        role ENUM('admin', 'user') NOT NULL DEFAULT 'user',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);

    // quizzes：问卷表，quiz_data 为 JSON 完整问卷内容
    await pool.query(`
      CREATE TABLE IF NOT EXISTS quizzes (
        id VARCHAR(64) NOT NULL PRIMARY KEY,
        quiz_data JSON NOT NULL,
        creator_id INT UNSIGNED NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        CONSTRAINT fk_quizzes_creator FOREIGN KEY (creator_id) REFERENCES users(id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);

    // answers：答题记录按「问卷-提交批次-题号-选项值」行式存储，便于 GROUP BY 分组统计
    // batch_id 标识同一次提交，用于统计有效答卷份数
    await pool.query(`
      CREATE TABLE IF NOT EXISTS answers (
        id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        quiz_id VARCHAR(64) NOT NULL,
        batch_id VARCHAR(36) NOT NULL,
        serial_no INT UNSIGNED NOT NULL,
        answer_value TEXT,
        submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_quiz_serial (quiz_id, serial_no),
        INDEX idx_quiz_batch (quiz_id, batch_id),
        CONSTRAINT fk_answers_quiz FOREIGN KEY (quiz_id) REFERENCES quizzes(id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);

    await pool.query("SELECT 1");
    enabled = true;
    console.log(`[db] MySQL connected, database: ${config.db.name}`);
  } catch (err) {
    enabled = false;
    console.warn(`[db] MySQL unavailable (${err.message}), fallback to in-memory storage`);
  }
  return enabled;
}

function isEnabled() {
  return enabled;
}

function getPool() {
  if (!pool) throw new Error("database not initialized");
  return pool;
}

module.exports = { init, isEnabled, getPool };
