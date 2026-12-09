// 服务配置：优先读取环境变量，便于部署时覆盖
module.exports = {
  port: Number(process.env.PORT || 3001),
  jwtSecret: process.env.JWT_SECRET || "wenjuan-dev-secret-change-me",
  tokenExpiresIn: process.env.TOKEN_EXPIRES_IN || "24h",
  db: {
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    name: process.env.DB_NAME || "wenjuan",
  },
};
