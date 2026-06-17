// ===== 数据隔离中间件 =====
// 【核心】所有业务接口通过这个中间件强制注入 user_id 过滤
// 无论前端怎么篡改请求参数，后端都只操作当前登录用户的数据
//
// 用法：
//   router.get('/', requireOwner, (req, res) => { ... });
//   在路由处理函数中，使用 req.userId 作为当前用户 ID

function requireOwner(req, res, next) {
  // req.user 由 auth.js 的 requireAuth 注入
  if (!req.user || !req.user.id) {
    return res.status(401).json({ error: '未登录' });
  }
  req.userId = req.user.id;
  next();
}

module.exports = { requireOwner };
