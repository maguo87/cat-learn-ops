const express = require('express');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');
const { requireOwner } = require('../middleware/owner');

const router = express.Router();
router.use(requireAuth, requireOwner);

router.get('/', (req, res) => {
  const rows = db.prepare('SELECT topic_id FROM learned_topics WHERE user_id = ?').all(req.userId);
  res.json(rows.map(r => r.topic_id));
});

router.post('/sync', (req, res) => {
  const { topics } = req.body;
  const del = db.prepare('DELETE FROM learned_topics WHERE user_id = ?');
  const ins = db.prepare('INSERT OR IGNORE INTO learned_topics (user_id, topic_id) VALUES (?, ?)');
  
  const tx = db.transaction(() => {
    del.run(req.userId);
    if (topics && topics.length > 0) {
      for (const t of topics) {
        ins.run(req.userId, t);
      }
    }
  });
  tx();
  res.json({ ok: true });
});

module.exports = router;
