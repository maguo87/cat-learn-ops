const express = require('express');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');
const { requireOwner } = require('../middleware/owner');

const router = express.Router();
router.use(requireAuth, requireOwner);

router.get('/', (req, res) => {
  const row = db.prepare('SELECT * FROM profile WHERE user_id = ?').get(req.userId);
  res.json(row || {});
});

router.put('/', (req, res) => {
  const { name, role, city, email, website, bio } = req.body;
  db.prepare(`INSERT INTO profile (user_id, name, role, city, email, website, bio) VALUES (?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(user_id) DO UPDATE SET name=excluded.name, role=excluded.role, city=excluded.city,
    email=excluded.email, website=excluded.website, bio=excluded.bio`)
    .run(req.userId, name||'', role||'', city||'', email||'', website||'', bio||'');
  res.json({ ok: true });
});

module.exports = router;
