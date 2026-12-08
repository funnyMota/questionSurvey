// 用户鉴权：scrypt 密码哈希 + JWT 签发/校验 + Express 中间件
const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const config = require("./config");

// scrypt 加盐哈希，格式：salt:hash
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const candidate = crypto.scryptSync(password, salt, 64).toString("hex");
  return crypto.timingSafeEqual(Buffer.from(hash, "hex"), Buffer.from(candidate, "hex"));
}

// 签发 JWT，载荷包含用户 id、用户名与角色
function signToken(user) {
  return jwt.sign(
    { uid: user.id, username: user.username, role: user.role },
    config.jwtSecret,
    { expiresIn: config.tokenExpiresIn }
  );
}

// 鉴权中间件：校验 Authorization: Bearer <token>
function authMiddleware(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) {
    return res.status(401).json({ code: 401, message: "未登录" });
  }
  try {
    req.user = jwt.verify(token, config.jwtSecret);
    next();
  } catch (err) {
    return res.status(401).json({ code: 401, message: "登录已过期，请重新登录" });
  }
}

// 角色中间件：限制接口只允许指定角色访问（区分管理员与普通用户权限）
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ code: 403, message: "无权限执行该操作" });
    }
    next();
  };
}

module.exports = { hashPassword, verifyPassword, signToken, authMiddleware, requireRole };
