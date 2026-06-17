const initSqlJs = require("sql.js");
const path = require("path");
const fs = require("fs");

const DB_PATH = path.join(__dirname, "data.db");
let _SQL, _db;

class Statement {
  constructor(sql, saveFn) { this.sql = sql; this._save = saveFn; }

  get(...params) {
    const stmt = _db.prepare(this.sql);
    stmt.bind(params);
    if (stmt.step()) { const r = stmt.getAsObject(); stmt.free(); return r; }
    stmt.free(); return undefined;
  }

  all(...params) {
    const stmt = _db.prepare(this.sql); stmt.bind(params);
    const rows = []; while (stmt.step()) rows.push(stmt.getAsObject());
    stmt.free(); return rows;
  }

  run(...params) {
    const stmt = _db.prepare(this.sql); stmt.bind(params);
    stmt.step(); stmt.free();
    const r = { changes: _db.getRowsModified(), lastInsertRowid: this._lastId() };
    this._save();  // 每次写入自动保存到文件
    return r;
  }

  _lastId() {
    try { return _db.exec("SELECT last_insert_rowid()")[0]?.values[0][0]; }
    catch(e) { return null; }
  }
}

const db = {
  async init() {
    _SQL = await initSqlJs();
    if (fs.existsSync(DB_PATH)) {
      _db = new _SQL.Database(fs.readFileSync(DB_PATH));
    } else {
      _db = new _SQL.Database();
    }
    _db.run("PRAGMA foreign_keys=ON");
    this._createTables();
    this._save();
  },

  prepare(sql) { return new Statement(sql, () => this._save()); },
  exec(sql) { return _db.exec(sql); },

  transaction(fn) {
    return (...args) => {
      _db.run("BEGIN");
      try { fn(...args); _db.run("COMMIT"); this._save(); }
      catch(e) { _db.run("ROLLBACK"); throw e; }
    };
  },

  _saveTimer: null,
  _save() {
    if (this._saveTimer) clearTimeout(this._saveTimer);
    this._saveTimer = setTimeout(() => {
      fs.writeFileSync(DB_PATH, Buffer.from(_db.export()));
    }, 300);
  },

  _createTables() {
    _db.run("CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL, created_at DATETIME DEFAULT CURRENT_TIMESTAMP)");
    _db.run("CREATE TABLE IF NOT EXISTS diary (id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id), date TEXT NOT NULL, content TEXT NOT NULL, tag TEXT DEFAULT '产品运营', duration INTEGER DEFAULT 0, created_at DATETIME DEFAULT CURRENT_TIMESTAMP)");
    _db.run("CREATE TABLE IF NOT EXISTS resources (id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id), url TEXT NOT NULL, name TEXT NOT NULL, description TEXT DEFAULT '', stars INTEGER DEFAULT 0, language TEXT DEFAULT '未知', added_at TEXT NOT NULL, category TEXT DEFAULT '产品运营', difficulty TEXT DEFAULT '入门', status TEXT DEFAULT '未读', note TEXT DEFAULT '')");
    _db.run("CREATE TABLE IF NOT EXISTS learned_topics (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL REFERENCES users(id), topic_id TEXT NOT NULL, UNIQUE(user_id, topic_id))");
    _db.run("CREATE TABLE IF NOT EXISTS profile (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL REFERENCES users(id) UNIQUE, name TEXT DEFAULT '', role TEXT DEFAULT '', city TEXT DEFAULT '', email TEXT DEFAULT '', website TEXT DEFAULT '', bio TEXT DEFAULT '')");
  }
};

module.exports = db;
