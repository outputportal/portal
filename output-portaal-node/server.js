const express    = require('express');
const session    = require('express-session');
const SQLiteStore = require('connect-sqlite3')(session);
const bcrypt     = require('bcryptjs');
const multer     = require('multer');
const path       = require('path');
const fs         = require('fs');
const Database   = require('better-sqlite3');

// ── Config ──────────────────────────────────────────────────
const PORT       = process.env.PORT || 3000;
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@output.nl';
const SECRET     = process.env.SESSION_SECRET || 'verander-dit-in-een-geheim';
const MAX_MB     = 50;
const UPLOAD_DIR = path.join(__dirname, 'uploads');

if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// ── Database ─────────────────────────────────────────────────
const db = new Database(path.join(__dirname, 'portaal.db'));
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    email       TEXT NOT NULL UNIQUE,
    password    TEXT NOT NULL,
    name        TEXT NOT NULL,
    company     TEXT,
    is_admin    INTEGER DEFAULT 0,
    is_approved INTEGER DEFAULT 0,
    created_at  TEXT DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS files (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    filename      TEXT NOT NULL,
    original_name TEXT NOT NULL,
    label         TEXT,
    description   TEXT,
    category      TEXT DEFAULT 'Prijslijsten',
    uploaded_at   TEXT DEFAULT (datetime('now'))
  );
`);

// ── Multer (uploads) ─────────────────────────────────────────
const ALLOWED_EXT = ['.pdf','.xlsx','.xls','.docx','.doc','.zip','.rar','.csv'];
const storage = multer.diskStorage({
  destination: UPLOAD_DIR,
  filename: (req, file, cb) => cb(null, `file_${Date.now()}${path.extname(file.originalname).toLowerCase()}`),
});
const upload = multer({
  storage,
  limits: { fileSize: MAX_MB * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    ALLOWED_EXT.includes(ext) ? cb(null, true) : cb(new Error('Bestandstype niet toegestaan'));
  },
});

// ── Express ──────────────────────────────────────────────────
const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(session({
  store: new SQLiteStore({ db: 'sessions.db', dir: __dirname }),
  secret: SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 8 * 60 * 60 * 1000 }, // 8 uur
}));

// Inline HTML helper (geen template engine nodig)
const { layout, loginPage, registerPage, dashboardPage, adminPage } = require('./views/pages');

// ── Middleware helpers ───────────────────────────────────────
const requireLogin = (req, res, next) => req.session.userId ? next() : res.redirect('/');
const requireAdmin = (req, res, next) => req.session.isAdmin ? next() : res.redirect('/');

// ── Routes: Auth ─────────────────────────────────────────────

// GET /
app.get('/', (req, res) => {
  if (req.session.userId) return res.redirect(req.session.isAdmin ? '/admin' : '/dashboard');
  res.send(loginPage({ error: null, flash: req.session.flash?.success }));
  delete req.session.flash;
});

// POST /login
app.post('/login', (req, res) => {
  const { email, password } = req.body;
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email?.trim().toLowerCase());
  if (!user || !bcrypt.compareSync(password, user.password)) {
    return res.send(loginPage({ error: 'E-mailadres of wachtwoord is onjuist.' }));
  }
  if (!user.is_approved) {
    return res.send(loginPage({ error: 'Uw account wacht nog op goedkeuring.' }));
  }
  req.session.userId  = user.id;
  req.session.name    = user.name;
  req.session.isAdmin = !!user.is_admin;
  res.redirect(user.is_admin ? '/admin' : '/dashboard');
});

// GET /register
app.get('/register', (req, res) => {
  if (req.session.userId) return res.redirect('/dashboard');
  res.send(registerPage({ error: null, success: false, values: {} }));
});

// POST /register
app.post('/register', (req, res) => {
  const { name, company, email, password, password2 } = req.body;
  const e = email?.trim().toLowerCase();
  const send = (error) => res.send(registerPage({ error, success: false, values: req.body }));

  if (!name || !e || !password)       return send('Vul alle verplichte velden in.');
  if (!/\S+@\S+\.\S+/.test(e))        return send('Vul een geldig e-mailadres in.');
  if (password.length < 8)             return send('Wachtwoord moet minimaal 8 tekens zijn.');
  if (password !== password2)          return send('Wachtwoorden komen niet overeen.');
  if (db.prepare('SELECT id FROM users WHERE email=?').get(e)) return send('Dit e-mailadres is al geregistreerd.');

  const hash = bcrypt.hashSync(password, 10);
  db.prepare('INSERT INTO users (email,password,name,company) VALUES (?,?,?,?)').run(e, hash, name.trim(), company?.trim() || null);
  res.send(registerPage({ error: null, success: true, values: {} }));
});

// GET /logout
app.get('/logout', (req, res) => {
  req.session.destroy(() => res.redirect('/'));
});

// ── Routes: Klant ────────────────────────────────────────────

// GET /dashboard
app.get('/dashboard', requireLogin, (req, res) => {
  const files = db.prepare('SELECT * FROM files ORDER BY category, uploaded_at DESC').all();
  res.send(dashboardPage({ name: req.session.name, files }));
});

// GET /download/:id
app.get('/download/:id', requireLogin, (req, res) => {
  const file = db.prepare('SELECT * FROM files WHERE id=?').get(req.params.id);
  if (!file) return res.status(404).send('Bestand niet gevonden.');
  const filePath = path.join(UPLOAD_DIR, file.filename);
  if (!fs.existsSync(filePath)) return res.status(404).send('Bestand niet aanwezig.');
  res.download(filePath, file.original_name);
});

// ── Routes: Admin ────────────────────────────────────────────

// GET /admin
app.get('/admin', requireAdmin, (req, res) => {
  const pending   = db.prepare('SELECT * FROM users WHERE is_approved=0 AND is_admin=0 ORDER BY created_at DESC').all();
  const customers = db.prepare('SELECT * FROM users WHERE is_approved=1 AND is_admin=0 ORDER BY name').all();
  const files     = db.prepare('SELECT * FROM files ORDER BY uploaded_at DESC').all();
  const flash     = req.session.flash || {};
  delete req.session.flash;
  res.send(adminPage({ pending, customers, files, flash }));
});

// POST /admin/approve
app.post('/admin/approve', requireAdmin, (req, res) => {
  db.prepare('UPDATE users SET is_approved=1 WHERE id=?').run(req.body.user_id);
  req.session.flash = { ok: 'Gebruiker goedgekeurd.' };
  res.redirect('/admin');
});

// POST /admin/reject
app.post('/admin/reject', requireAdmin, (req, res) => {
  db.prepare('DELETE FROM users WHERE id=? AND is_admin=0').run(req.body.user_id);
  req.session.flash = { ok: 'Gebruiker verwijderd.' };
  res.redirect('/admin');
});

// POST /admin/upload
app.post('/admin/upload', requireAdmin, upload.single('file'), (req, res) => {
  if (!req.file) { req.session.flash = { err: 'Geen bestand ontvangen.' }; return res.redirect('/admin'); }
  const { label, description, category } = req.body;
  db.prepare('INSERT INTO files (filename,original_name,label,description,category) VALUES (?,?,?,?,?)')
    .run(req.file.filename, req.file.originalname, label || req.file.originalname, description || null, category || 'Prijslijsten');
  req.session.flash = { ok: 'Bestand succesvol geüpload.' };
  res.redirect('/admin');
}, (err, req, res, next) => {
  req.session.flash = { err: err.message };
  res.redirect('/admin');
});

// POST /admin/delete-file
app.post('/admin/delete-file', requireAdmin, (req, res) => {
  const file = db.prepare('SELECT filename FROM files WHERE id=?').get(req.body.file_id);
  if (file) {
    try { fs.unlinkSync(path.join(UPLOAD_DIR, file.filename)); } catch {}
    db.prepare('DELETE FROM files WHERE id=?').run(req.body.file_id);
  }
  req.session.flash = { ok: 'Bestand verwijderd.' };
  res.redirect('/admin');
});

// ── Setup: admin account aanmaken ────────────────────────────
app.get('/setup', (req, res) => {
  const existing = db.prepare('SELECT id FROM users WHERE is_admin=1').get();
  if (existing) return res.send('<p>Al ingesteld. Verwijder /setup route na gebruik.</p>');
  res.send(`<!DOCTYPE html><html lang="nl"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Setup</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css">
  <style>body{background:#111;color:#fff;display:flex;align-items:center;justify-content:center;min-height:100vh}
  .card{background:#1e1e1e;border:1px solid #333;border-radius:12px;padding:2.5rem;width:100%;max-width:440px}
  .form-control{background:#2a2a2a;border-color:#444;color:#fff}.form-control:focus{background:#2a2a2a;border-color:#e8500a;color:#fff;box-shadow:none}
  .btn-primary{background:#e8500a;border:none}.btn-primary:hover{background:#c8420a}</style></head>
  <body><div class="card"><h4 class="mb-4">Setup — Beheerderswachtwoord</h4>
  <p class="text-secondary">Admin e-mail: <strong>${ADMIN_EMAIL}</strong></p>
  <form method="post" action="/setup">
  <div class="mb-3"><label class="form-label">Wachtwoord</label><input type="password" name="password" class="form-control" required></div>
  <div class="mb-4"><label class="form-label">Herhaal</label><input type="password" name="password2" class="form-control" required></div>
  <button class="btn btn-primary w-100">Installeren</button></form></div></body></html>`);
});

app.post('/setup', (req, res) => {
  const existing = db.prepare('SELECT id FROM users WHERE is_admin=1').get();
  if (existing) return res.redirect('/');
  const { password, password2 } = req.body;
  if (!password || password.length < 8 || password !== password2) return res.redirect('/setup');
  const hash = bcrypt.hashSync(password, 10);
  db.prepare('INSERT OR REPLACE INTO users (email,password,name,is_admin,is_approved) VALUES (?,?,?,1,1)')
    .run(ADMIN_EMAIL, hash, 'Beheerder');
  res.redirect('/?setup=done');
});

app.listen(PORT, () => console.log(`Output portaal draait op http://localhost:${PORT}`));
