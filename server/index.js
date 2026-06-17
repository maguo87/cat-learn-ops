const express = require("express");
const path = require("path");
const cors = require("cors");
const db = require("./db");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: "10mb" }));

// 静态文件 — 直接提供前端文件
app.use(express.static(path.join(__dirname, "..")));

// API 路由
app.use("/api/auth", require("./routes/auth"));
app.use("/api/diary", require("./routes/diary"));
app.use("/api/resources", require("./routes/resources"));
app.use("/api/topics", require("./routes/topics"));
app.use("/api/profile", require("./routes/profile"));

// 启动
db.init().then(() => {
  console.log("✅ 数据库初始化完成");
  app.listen(PORT, () => {
    console.log("🐱 小猫学运营服务器已启动 → http://localhost:" + PORT);
    console.log("   登录页: http://localhost:" + PORT + "/login.html");
    console.log("   注册页: http://localhost:" + PORT + "/register.html");
  });
}).catch(err => {
  console.error("❌ 数据库初始化失败:", err);
});
