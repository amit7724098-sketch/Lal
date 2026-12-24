import express from 'express';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

dotenv.config();
const app = express();
const PORT = Number(process.env.PORT || 8080);
const DEMO_PASSWORD = process.env.DEMO_PASSWORD;
const SESSION_SECRET = process.env.DEMO_SESSION_SECRET;
const SESSION_MS = 24 * 60 * 60 * 1000;
const COOKIE_NAME = 'laals_demo_session';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distPath = path.join(__dirname, 'dist');

if (!DEMO_PASSWORD || !SESSION_SECRET || SESSION_SECRET.length < 32) {
  console.error('Set DEMO_PASSWORD and DEMO_SESSION_SECRET (at least 32 characters) before starting.');
  process.exit(1);
}
app.disable('x-powered-by');
// Hosts such as Render and Cloud Run sit behind one reverse proxy; without this every visitor shares one IP.
app.set('trust proxy', Number(process.env.TRUST_PROXY_HOPS || 1));
app.use(express.urlencoded({ extended: false, limit: '2kb' }));
app.use(express.json({ limit: '2kb' }));

// Lightweight per-process attempt limiter. Use a shared store for multi-instance production deployments.
const attempts = new Map();
function isLimited(ip) {
  const now = Date.now();
  const record = attempts.get(ip);
  if (!record || now - record.startedAt > 15 * 60 * 1000) {
    attempts.set(ip, { count: 0, startedAt: now });
    return false;
  }
  return record.count >= 10;
}
function recordFailure(ip) {
  const record = attempts.get(ip) || { count: 0, startedAt: Date.now() };
  record.count += 1;
  attempts.set(ip, record);
}
function sign(value) {
  return crypto.createHmac('sha256', SESSION_SECRET).update(value).digest('base64url');
}
function validSession(token) {
  if (!token || typeof token !== 'string') return false;
  const [expiresText, signature] = token.split('.');
  const expires = Number(expiresText);
  if (!expiresText || !signature || !Number.isFinite(expires) || Date.now() > expires) return false;
  const expected = sign(expiresText);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
function cookieOptions() {
  return { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', path: '/', maxAge: SESSION_MS };
}
function loginPage(message = '') {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Private Demo | Laal's Kitchen</title><style>*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;background:#241a15;color:#fff8ef;font-family:Arial,sans-serif;padding:20px}.panel{width:min(100%,410px);padding:34px 28px;border-radius:22px;background:#fff8ef;color:#241a15;text-align:center;box-shadow:0 20px 70px #0005}.mark{font-size:34px;margin-bottom:8px}.sub{color:#79695e;line-height:1.5}.tag{display:inline-block;margin:12px 0 22px;padding:7px 12px;border-radius:30px;background:#f3e4d3;color:#8a3d20;font-size:12px;font-weight:bold}input{width:100%;padding:15px;border:1px solid #d8c9bc;border-radius:10px;font-size:16px;margin:8px 0 12px}button{width:100%;padding:15px;border:0;border-radius:10px;background:#a83e20;color:white;font-size:16px;font-weight:bold;cursor:pointer}.error{color:#b42318;font-size:14px;min-height:20px}.foot{font-size:12px;color:#8c7d72;margin-top:20px}</style></head><body><main class="panel"><div class="mark">🍜</div><h1>Laal's Kitchen</h1><p class="sub">Private owner preview</p><div class="tag">24-HOUR TEST ACCESS</div><form method="post" action="/demo-unlock"><input type="password" name="password" placeholder="Enter demo password" autocomplete="current-password" required autofocus><button type="submit">Unlock Demo</button></form><p class="error">${message}</p><p class="foot">Private demonstration access only.</p></main></body></html>`;
}
app.get('/healthz', (_req, res) => res.status(200).send('ok'));
// Parse cookies before protected routes.
app.use((req, _res, next) => {
  const raw = req.headers.cookie || '';
  const decode = v => { try { return decodeURIComponent(v); } catch { return ''; } };
  req.cookies = Object.fromEntries(raw.split(';').map(v => v.trim()).filter(Boolean).map(v => {
    const i = v.indexOf('='); return [decode(v.slice(0, i)), decode(v.slice(i + 1))];
  }));
  next();
});
// Nothing behind (or in front of) the gate may be stored by shared caches or indexed.
app.use((_req, res, next) => {
  res.set({ 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow' });
  next();
});
app.post('/demo-unlock', (req, res) => {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  if (isLimited(ip)) return res.status(429).send(loginPage('Too many attempts. Try again in 15 minutes.'));
  const supplied = String(req.body.password || '');
  const a = Buffer.from(supplied);
  const b = Buffer.from(DEMO_PASSWORD);
  const matches = a.length === b.length && crypto.timingSafeEqual(a, b);
  if (!matches) {
    recordFailure(ip);
    return res.status(401).send(loginPage('Incorrect password. Please try again.'));
  }
  const expires = String(Date.now() + SESSION_MS);
  res.cookie(COOKIE_NAME, `${expires}.${sign(expires)}`, cookieOptions());
  return res.redirect(303, '/');
});
app.post('/demo-logout', (_req, res) => {
  res.clearCookie(COOKIE_NAME, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', path: '/' });
  res.redirect('/');
});

// Gate the HTML AND every static asset; unauthenticated visitors receive only the password page.
app.use((req, res, next) => {
  if (validSession(req.cookies?.[COOKIE_NAME])) return next();
  res.status(200).type('html').send(loginPage());
});

app.use(express.static(distPath, { index: false, dotfiles: 'deny', etag: true, cacheControl: false }));
app.get('*', (_req, res) => res.sendFile(path.join(distPath, 'index.html'), { cacheControl: false }));
app.listen(PORT, '0.0.0.0', () => console.log(`Laal's Kitchen private demo server listening on ${PORT}`));
