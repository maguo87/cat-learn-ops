const express = require('express');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');
const { requireOwner } = require('../middleware/owner');

const router = express.Router();

// 所有接口先过 auth → owner → 自动注入 req.userId
router.use(requireAuth, requireOwner);

// 【数据隔离】GET /api/diary - 只返回当前用户的日记
router.get('/', (req, res) => {
  const rows = db.prepare('SELECT * FROM diary WHERE user_id = ? ORDER BY date DESC, id DESC').all(req.userId);
  res.json(rows);
});

// 【数据隔离】POST /api/diary - 强制 user_id = 当前用户
router.post('/', (req, res) => {
  const { id, date, content, tag, duration } = req.body;
  db.prepare('INSERT OR REPLACE INTO diary (id, user_id, date, content, tag, duration) VALUES (?, ?, ?, ?, ?, ?)')
    .run(id || Date.now(), req.userId, date, content, tag || '产品运营', duration || 0);
  res.json({ ok: true });
});

// 【数据隔离】POST /api/diary/sync - 全量同步（替换当前用户所有日记）
router.post('/sync', (req, res) => {
  const { entries } = req.body;
  const del = db.prepare('DELETE FROM diary WHERE user_id = ?');
  const ins = db.prepare('INSERT INTO diary (id, user_id, date, content, tag, duration) VALUES (?, ?, ?, ?, ?, ?)');
  
  const tx = db.transaction(() => {
    del.run(req.userId);
    if (entries && entries.length > 0) {
      for (const e of entries) {
        ins.run(e.id || Date.now(), req.userId, e.date, e.content, e.tag || '产品运营', e.duration || 0);
      }
    }
  });
  tx();
  res.json({ ok: true });
});

// 【数据隔离】DELETE /api/diary/:id - 只能删自己的（WHERE 含 user_id）
router.delete('/:id', (req, res) => {
  const result = db.prepare('DELETE FROM diary WHERE id = ? AND user_id = ?').run(req.params.id, req.userId);
  res.json({ deleted: result.changes > 0 });
});

module.exports = router;
