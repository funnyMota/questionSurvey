const express = require("express"); // 引入 express
const bodyParser = require("body-parser");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const config = require("./config");
const db = require("./db");
const { hashPassword, verifyPassword, signToken, authMiddleware, requireRole } = require("./auth");

const app = express();

// 统一响应体格式：{ code, message, data }，code 为 0 表示成功
function ok(res, data = null, message = "ok") {
  res.status(200).json({ code: 0, message, data });
}

// 设置 body-parser 选项，增加请求体大小限制
app.use(bodyParser.json({ limit: "50mb" })); // 允许最大 50MB 的 JSON 请求体
app.use(bodyParser.urlencoded({ limit: "50mb", extended: true })); // 允许最大 50MB 的 URL 编码请求体

// 内存降级存储（MySQL 不可用时使用）
let memUserSeq = 0;
const memUsers = new Map(); // username -> user
const memQuizzes = new Map(); // id -> { quizData, creatorId, createdAt, updatedAt }
const memAnswers = []; // [{ quizId, serialNo, answerValue, submittedAt }]

// 存储访问层：优先 MySQL，失败降级内存
const store = {
  async findUserByName(username) {
    if (db.isEnabled()) {
      const [rows] = await db.getPool().query("SELECT * FROM users WHERE username = ?", [username]);
      return rows[0] || null;
    }
    return memUsers.get(username) || null;
  },
  async createUser({ username, passwordHash, role }) {
    if (db.isEnabled()) {
      const [result] = await db.getPool().query(
        "INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)",
        [username, passwordHash, role]
      );
      return { id: result.insertId, username, role };
    }
    const user = { id: ++memUserSeq, username, password_hash: passwordHash, role };
    memUsers.set(username, user);
    return user;
  },
  async findUserById(id) {
    if (db.isEnabled()) {
      const [rows] = await db.getPool().query(
        "SELECT id, username, role, created_at FROM users WHERE id = ?",
        [id]
      );
      return rows[0] || null;
    }
    for (const user of memUsers.values()) {
      if (user.id === id) return user;
    }
    return null;
  },
  async saveQuiz(id, quizData, creatorId) {
    if (db.isEnabled()) {
      await db.getPool().query(
        `INSERT INTO quizzes (id, quiz_data, creator_id) VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE quiz_data = VALUES(quiz_data)`,
        [id, JSON.stringify(quizData), creatorId]
      );
      return;
    }
    const existed = memQuizzes.get(id);
    memQuizzes.set(id, {
      quizData,
      creatorId,
      createdAt: existed ? existed.createdAt : new Date(),
      updatedAt: new Date(),
    });
  },
  async getQuiz(id) {
    if (db.isEnabled()) {
      const [rows] = await db.getPool().query("SELECT quiz_data FROM quizzes WHERE id = ?", [id]);
      return rows.length ? rows[0].quiz_data : null;
    }
    const record = memQuizzes.get(id);
    return record ? record.quizData : null;
  },
  async listQuizzes(page, pageSize) {
    const offset = (page - 1) * pageSize;
    if (db.isEnabled()) {
      const pool = db.getPool();
      const [totalRows] = await pool.query("SELECT COUNT(*) AS total FROM quizzes");
      const [rows] = await pool.query(
        "SELECT id, creator_id, created_at, updated_at FROM quizzes ORDER BY created_at DESC LIMIT ? OFFSET ?",
        [pageSize, offset]
      );
      return { list: rows, total: totalRows[0].total };
    }
    const all = [...memQuizzes.entries()].map(([id, v]) => ({
      id,
      creator_id: v.creatorId,
      created_at: v.createdAt,
      updated_at: v.updatedAt,
    }));
    return { list: all.slice(offset, offset + pageSize), total: all.length };
  },
  async submitAnswers(quizId, answers) {
    // answers: { serialNo: value }，逐题展开成行记录，便于 SQL 分组统计
    const batchId = crypto.randomUUID(); // 同一次提交共享一个批次号
    const entries = Object.entries(answers).map(([serialNo, value]) => [Number(serialNo), String(value ?? "")]);
    if (db.isEnabled()) {
      const pool = db.getPool();
      const conn = await pool.getConnection();
      try {
        await conn.beginTransaction();
        for (const [serialNo, value] of entries) {
          await conn.query(
            "INSERT INTO answers (quiz_id, batch_id, serial_no, answer_value) VALUES (?, ?, ?, ?)",
            [quizId, batchId, serialNo, value]
          );
        }
        await conn.commit();
      } catch (err) {
        await conn.rollback();
        throw err;
      } finally {
        conn.release();
      }
      return;
    }
    for (const [serialNo, value] of entries) {
      memAnswers.push({ quizId, batchId, serialNo, answerValue: value, submittedAt: new Date() });
    }
  },
  async statsQuiz(quizId) {
    if (db.isEnabled()) {
      const pool = db.getPool();
      // 按题号 + 选项值分组计数，即简历中的「分组聚合统计查询」
      const [rows] = await pool.query(
        `SELECT serial_no, answer_value, COUNT(*) AS count
         FROM answers WHERE quiz_id = ? GROUP BY serial_no, answer_value
         ORDER BY serial_no, count DESC`,
        [quizId]
      );
      const [totalRows] = await pool.query(
        "SELECT COUNT(DISTINCT batch_id) AS total FROM answers WHERE quiz_id = ?",
        [quizId]
      );
      return { perQuestion: rows, totalSubmissions: totalRows[0].total };
    }
    const grouped = {};
    const sessions = new Set();
    for (const a of memAnswers.filter((x) => x.quizId === quizId)) {
      const key = `${a.serialNo}|||${a.answerValue}`;
      grouped[key] = (grouped[key] || 0) + 1;
      sessions.add(a.batchId);
    }
    const perQuestion = Object.entries(grouped).map(([key, count]) => {
      const [serial_no, answer_value] = key.split("|||");
      return { serial_no: Number(serial_no), answer_value, count };
    });
    return { perQuestion, totalSubmissions: sessions.size };
  },
};

// ---------- 用户与鉴权 ----------

// 注册（普通用户）
app.post("/api/register", async (req, res, next) => {
  try {
    const { username, password } = req.body;
    if (!username || username.length < 3 || username.length > 20) {
      return res.status(400).json({ code: 400, message: "用户名长度需为 3-20 个字符" });
    }
    if (!password || password.length < 6) {
      return res.status(400).json({ code: 400, message: "密码长度至少 6 位" });
    }
    const existed = await store.findUserByName(username);
    if (existed) {
      return res.status(409).json({ code: 409, message: "用户名已存在" });
    }
    const user = await store.createUser({ username, passwordHash: hashPassword(password), role: "user" });
    ok(res, { token: signToken(user), user: { id: user.id, username: user.username, role: user.role } }, "注册成功");
  } catch (err) {
    next(err);
  }
});

// 登录
app.post("/api/login", async (req, res, next) => {
  try {
    const { username, password } = req.body;
    const user = await store.findUserByName(username);
    if (!user || !verifyPassword(password, user.password_hash)) {
      return res.status(401).json({ code: 401, message: "用户名或密码错误" });
    }
    ok(res, { token: signToken(user), user: { id: user.id, username: user.username, role: user.role } }, "登录成功");
  } catch (err) {
    next(err);
  }
});

// 当前登录用户信息
app.get("/api/me", authMiddleware, async (req, res, next) => {
  try {
    const user = await store.findUserById(req.user.uid);
    if (!user) return res.status(401).json({ code: 401, message: "用户不存在" });
    ok(res, { id: user.id, username: user.username, role: user.role });
  } catch (err) {
    next(err);
  }
});

// ---------- 问卷接口 ----------

// 存储问卷（需登录）
app.post("/api/saveQuiz", authMiddleware, async (req, res, next) => {
  try {
    const { id, quizData } = req.body;
    if (!id || !quizData) {
      return res.status(400).json({ code: 400, message: "缺少问卷 id 或内容" });
    }
    await store.saveQuiz(id, quizData, req.user.uid);
    ok(res, null, "Quiz saved");
  } catch (err) {
    next(err);
  }
});

// 根据 id 获取问卷内容（公开，供答题页使用）
app.get("/api/getQuiz/:id", async (req, res, next) => {
  try {
    const quizData = await store.getQuiz(req.params.id);
    if (!quizData) {
      return res.status(404).json({ code: 404, message: "问卷不存在" });
    }
    ok(res, quizData);
  } catch (err) {
    next(err);
  }
});

// 问卷列表（需登录且为管理员），支持分页查询
app.get("/api/quizzes", authMiddleware, requireRole("admin"), async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(req.query.pageSize) || 10));
    const result = await store.listQuizzes(page, pageSize);
    ok(res, { ...result, page, pageSize });
  } catch (err) {
    next(err);
  }
});

// 提交答案（公开），兼容 /api/submitAnswers 与 /api/submitAnswers/:quizId 两种路径
async function handleSubmitAnswers(req, res, next) {
  try {
    const quizId = req.params.quizId || req.body.quizId;
    const userAnswers = req.body.answers;
    if (!quizId || !userAnswers || typeof userAnswers !== "object") {
      return res.status(400).json({ code: 400, message: "缺少问卷 id 或答案内容" });
    }
    await store.submitAnswers(quizId, userAnswers);
    ok(res, null, "Answers submitted");
  } catch (err) {
    next(err);
  }
}
app.post("/api/submitAnswers", handleSubmitAnswers);
app.post("/api/submitAnswers/:quizId", handleSubmitAnswers);

// 答题统计（需登录且为管理员）：按题号 + 选项值分组计数
app.get("/api/stats/:quizId", authMiddleware, requireRole("admin"), async (req, res, next) => {
  try {
    const result = await store.statsQuiz(req.params.quizId);
    ok(res, result);
  } catch (err) {
    next(err);
  }
});

// ---------- 文件上传（保持不变） ----------

// 设置 multer 存储引擎
const storage = multer.diskStorage({
  // 上传的文件要存储到哪里
  destination: function (req, file, cb) {
    // 上传的文件夹路径，需要在项目根目录下创建 uploads 子文件夹
    const uploadDir = path.join(__dirname, "uploads");
    // 如果 uploads 子文件夹不存在，则创建它
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir);
    }
    // 上传的文件夹路径
    cb(null, "uploads");
  },
  // 上传的文件名字如何命名
  filename: function (req, file, cb) {
    // 给上传的文件一个唯一的后缀来保证不重名
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(
      null,
      file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname)
    );
  },
});

const upload = multer({ storage: storage });

// 添加上传图片的路由接口
app.post("/api/upload", upload.single("image"), (req, res) => {
  try {
    res.status(200).send({
      message: "图片上传成功",
      imageUrl: `/uploads/${req.file.filename}`,
    });
  } catch (error) {
    res.status(500).send({ message: "图片上传失败" });
  }
});

// 提供静态资源服务
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ---------- 全局异常处理与 404 ----------

app.use((req, res) => {
  res.status(404).json({ code: 404, message: "接口不存在" });
});

// 全局异常处理中间件：统一错误响应格式
app.use((err, req, res, next) => {
  console.error("[error]", err);
  res.status(500).json({ code: 500, message: "服务器内部错误" });
});

// ---------- 启动 ----------

async function start() {
  await db.init();

  // 预置管理员账号，便于演示角色权限（生产环境务必修改密码）
  const adminName = process.env.ADMIN_USERNAME || "admin";
  const adminPassword = process.env.ADMIN_PASSWORD || "admin123";
  const existed = await store.findUserByName(adminName);
  if (!existed) {
    await store.createUser({ username: adminName, passwordHash: hashPassword(adminPassword), role: "admin" });
    console.log(`[auth] admin account created: ${adminName} / ${adminPassword}`);
  }

  app.listen(config.port, () => {
    console.log(`server is running at ${config.port}`);
  });
}

start();
