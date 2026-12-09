// 演示数据种子脚本：创建用户、示例问卷和模拟答卷
// 用法：先确保 .env / 环境变量已配置数据库连接，然后 node seed.js
// 可重复执行：已存在的数据会跳过或覆盖（问卷为 UPSERT，用户为跳过）
const crypto = require("crypto");
const db = require("./db");
const { hashPassword } = require("./auth");

// 构造一个单选题组件（结构与前端 SingleSelect 默认状态一致，存库时 type/editCom 由前端还原）
function makeSingleSelectQuestion(title, desc, options) {
  return {
    type: null, // 存库为 null，前端 restoreComponentStatus 时按 name 还原组件
    name: "single-select",
    id: crypto.randomUUID(),
    status: {
      title: { id: crypto.randomUUID(), status: title, isShow: true, name: "title-editor" },
      desc: { id: crypto.randomUUID(), status: desc, isShow: true, name: "desc-editor" },
      options: {
        id: crypto.randomUUID(),
        status: options,
        currentStatus: 0,
        isShow: true,
        name: "options-editor",
      },
      position: { id: crypto.randomUUID(), currentStatus: 0, status: ["左对齐", "居中对齐"], isShow: true, name: "position-editor" },
      titleSize: { id: crypto.randomUUID(), currentStatus: 0, status: ["22", "20", "18"], isShow: true, name: "size-editor" },
      descSize: { id: crypto.randomUUID(), currentStatus: 0, status: ["16", "14", "12"], isShow: true, name: "size-editor" },
      titleWeight: { id: crypto.randomUUID(), currentStatus: 1, status: ["加粗", "正常"], isShow: true, name: "weight-editor" },
      descWeight: { id: crypto.randomUUID(), currentStatus: 1, status: ["加粗", "正常"], isShow: true, name: "weight-editor" },
      titleItalic: { id: crypto.randomUUID(), currentStatus: 1, status: ["斜体", "正常"], isShow: true, name: "italic-editor" },
      descItalic: { id: crypto.randomUUID(), currentStatus: 1, status: ["斜体", "正常"], isShow: true, name: "italic-editor" },
      titleColor: { id: crypto.randomUUID(), status: "#000", isShow: true, name: "color-editor" },
      descColor: { id: crypto.randomUUID(), status: "#909399", isShow: true, name: "color-editor" },
    },
  };
}

// 按权重随机选一个选项（weights 与 options 等长）
function pickWeighted(options, weights) {
  const total = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < options.length; i++) {
    r -= weights[i];
    if (r <= 0) return options[i];
  }
  return options[options.length - 1];
}

async function seed() {
  const enabled = await db.init();
  if (!enabled) {
    console.error("[seed] 数据库不可用，无法灌入演示数据（内存模式重启即失）");
    process.exit(1);
  }
  const pool = db.getPool();

  // 1. 用户：管理员 + 普通用户（已存在则跳过）
  const users = [
    { username: "admin", password: "admin123", role: "admin" },
    { username: "demo", password: "123456", role: "user" },
  ];
  let adminId = null;
  for (const u of users) {
    const [rows] = await pool.query("SELECT id FROM users WHERE username = ?", [u.username]);
    if (rows.length) {
      console.log(`[seed] 用户已存在，跳过: ${u.username}`);
      if (u.role === "admin") adminId = rows[0].id;
      continue;
    }
    const [result] = await pool.query(
      "INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)",
      [u.username, hashPassword(u.password), u.role]
    );
    console.log(`[seed] 用户创建: ${u.username} / ${u.password}`);
    if (u.role === "admin") adminId = result.insertId;
  }

  // 2. 两份示例问卷
  const quizzes = [
    {
      id: "course-survey-2026",
      title: "课程满意度调查",
      questions: [
        ["您对本期课程的总体满意度？", "请根据真实感受选择", ["非常满意", "满意", "一般", "不满意"]],
        ["课程内容的难度如何？", "", ["偏难", "适中", "偏易"]],
        ["您是否愿意向同学推荐本课程？", "", ["愿意", "不愿意"]],
      ],
    },
    {
      id: "club-signup-2026",
      title: "社团招新报名表",
      questions: [
        ["您想加入哪个部门？", "", ["技术部", "宣传部", "活动部", "外联部"]],
        ["您每周可投入多少时间？", "", ["5小时以下", "5-10小时", "10小时以上"]],
      ],
    },
  ];

  const answerWeights = [
    [50, 30, 15, 5], // 第一题：满意居多
    [20, 60, 20],
    [80, 20],
  ];

  for (const q of quizzes) {
    const coms = q.questions.map(([t, d, opts]) => makeSingleSelectQuestion(t, d, opts));
    const quizData = { coms: JSON.stringify(coms), surveyCount: coms.length };
    await pool.query(
      `INSERT INTO quizzes (id, quiz_data, creator_id) VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE quiz_data = VALUES(quiz_data), creator_id = VALUES(creator_id)`,
      [q.id, JSON.stringify(quizData), adminId]
    );

    // 3. 模拟答卷：150 份课程调查、60 份社团报名（重新执行时先清空旧答案，保持数据干净）
    await pool.query("DELETE FROM answers WHERE quiz_id = ?", [q.id]);
    const submissionCount = q.id === "course-survey-2026" ? 150 : 60;
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      for (let s = 0; s < submissionCount; s++) {
        const batchId = crypto.randomUUID();
        for (let i = 0; i < q.questions.length; i++) {
          const options = q.questions[i][2];
          const weights = answerWeights[i % answerWeights.length].slice(0, options.length);
          const value = pickWeighted(options, weights);
          await conn.query(
            "INSERT INTO answers (quiz_id, batch_id, serial_no, answer_value) VALUES (?, ?, ?, ?)",
            [q.id, batchId, i + 1, value]
          );
        }
      }
      await conn.commit();
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
    console.log(`[seed] 问卷已就绪: ${q.title} (${q.id})，模拟答卷 ${submissionCount} 份`);
  }

  console.log("[seed] 完成。登录账号：admin/admin123 或 demo/123456");
  process.exit(0);
}

seed().catch((err) => {
  console.error("[seed] 失败:", err.message);
  process.exit(1);
});
