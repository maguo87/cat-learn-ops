const express = require('express');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');
const { requireOwner } = require('../middleware/owner');

const router = express.Router();
router.use(requireAuth, requireOwner);

router.get('/', (req, res) => {
  const rows = db.prepare('SELECT * FROM resources WHERE user_id = ? ORDER BY added_at DESC').all(req.userId);
  res.json(rows);
});

router.post('/sync', (req, res) => {
  const { resources } = req.body;
  const del = db.prepare('DELETE FROM resources WHERE user_id = ?');
  const ins = db.prepare(`INSERT INTO resources (id, user_id, url, name, description, stars, language, added_at, category, difficulty, status, note)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
  
  const tx = db.transaction(() => {
    del.run(req.userId);
    if (resources && resources.length > 0) {
      for (const r of resources) {
        ins.run(r.id || Date.now(), req.userId, r.url, r.name, r.description||'', r.stars||0, r.language||'未知',
          r.addedAt||new Date().toISOString().split('T')[0], r.category||'产品运营', r.difficulty||'入门', r.status||'未读', r.note||'');
      }
    }
  });
  tx();
  res.json({ ok: true });
});

router.delete('/:id', (req, res) => {
  const result = db.prepare('DELETE FROM resources WHERE id = ? AND user_id = ?').run(req.params.id, req.userId);
  res.json({ deleted: result.changes > 0 });
});

module.exports = router;
