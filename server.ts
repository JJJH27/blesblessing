import express, { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const DATA_DIR = path.resolve(__dirname, 'data');
const UPLOADS_DIR = path.resolve(__dirname, 'uploads');
const PUBLIC_DIR = path.resolve(__dirname, 'public');
const PUBLIC_UPLOADS_DIR = path.join(PUBLIC_DIR, 'uploads');
const CONFIG_FILE = path.join(DATA_DIR, 'site-config.json');
const PUBLIC_CONFIG_FILE = path.join(PUBLIC_DIR, 'site-config.json');
const AUTH_FILE = path.join(DATA_DIR, 'admin-auth.json');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });
fs.mkdirSync(PUBLIC_DIR, { recursive: true });
fs.mkdirSync(PUBLIC_UPLOADS_DIR, { recursive: true });

// Signing key held strictly in memory (or from env), never written to disk
const SESSION_SECRET =
  process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

// Active server-side sessions: sessionId -> expiresAt timestamp
const activeSessions = new Map<string, number>();

// Basic IP-based login rate limiter: ip -> timestamps[]
const loginAttempts = new Map<string, number[]>();
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX = 15;

interface StoredAuth {
  salt: string;
  hash: string;
  createdAt: string;
  updatedAt: string;
}

function getEnvAdminPassword(): string {
  return (process.env.ADMIN_PASSWORD || '').trim();
}

function readStoredAuth(): StoredAuth | null {
  try {
    if (!fs.existsSync(AUTH_FILE)) return null;
    const raw = fs.readFileSync(AUTH_FILE, 'utf8');
    const parsed = JSON.parse(raw) as StoredAuth;
    if (
      typeof parsed?.salt === 'string' &&
      typeof parsed?.hash === 'string' &&
      parsed.salt.length > 0 &&
      parsed.hash.length > 0
    ) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function hashPassword(password: string, salt?: string): { salt: string; hash: string } {
  const actualSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, actualSalt, 64).toString('hex');
  return { salt: actualSalt, hash: derived };
}

function timingSafeCompareStrings(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function verifyPassword(password: string): boolean {
  const envPw = getEnvAdminPassword();
  if (envPw.length > 0) {
    return timingSafeCompareStrings(password, envPw);
  }
  const stored = readStoredAuth();
  if (!stored) return false;
  const candidate = hashPassword(password, stored.salt).hash;
  const bufA = Buffer.from(candidate, 'hex');
  const bufB = Buffer.from(stored.hash, 'hex');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function issueSessionToken(): { token: string; expiresAt: number } {
  const sid = crypto.randomBytes(24).toString('hex');
  const expiresAt = Date.now() + SESSION_TTL_MS;
  activeSessions.set(sid, expiresAt);

  // Opportunistic cleanup of expired sessions
  const now = Date.now();
  for (const [k, exp] of activeSessions.entries()) {
    if (exp <= now) activeSessions.delete(k);
  }

  const payload = `${sid}.${expiresAt}`;
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('hex');
  return { token: `${payload}.${sig}`, expiresAt };
}

function verifySessionToken(authHeader: string | undefined): { valid: boolean; sid?: string } {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { valid: false };
  }
  const token = authHeader.slice(7).trim();
  const parts = token.split('.');
  if (parts.length !== 3) return { valid: false };
  const [sid, expStr, sig] = parts;
  const expiresAt = Number(expStr);
  if (!sid || !Number.isFinite(expiresAt) || expiresAt <= Date.now()) {
    return { valid: false };
  }
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(`${sid}.${expStr}`)
    .digest('hex');
  const sigBuf = Buffer.from(sig, 'hex');
  const expBuf = Buffer.from(expectedSig, 'hex');
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return { valid: false };
  }
  const storedExp = activeSessions.get(sid);
  if (!storedExp || storedExp <= Date.now()) {
    return { valid: false };
  }
  return { valid: true, sid };
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const check = verifySessionToken(req.headers.authorization);
  if (!check.valid) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  next();
}

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const prev = (loginAttempts.get(ip) || []).filter(
    (ts) => now - ts < RATE_LIMIT_WINDOW_MS
  );
  if (prev.length >= RATE_LIMIT_MAX) {
    loginAttempts.set(ip, prev);
    return false;
  }
  prev.push(now);
  loginAttempts.set(ip, prev);
  return true;
}

function normalizeSafeUrl(value: string, allowAssetScheme = false): string {
  const trimmed = value.trim();
  if (trimmed === '' || trimmed === '#') return trimmed;
  if (allowAssetScheme && trimmed.startsWith('asset:')) return trimmed;
  if (allowAssetScheme && /^(?:\.?\/)?public\//i.test(trimmed)) {
    const stripped = trimmed.replace(/^(?:\.?\/)?public\//i, '').replace(/^\/+/, '');
    if (stripped && !stripped.includes('..')) {
      return `/${stripped}`;
    }
  }
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return trimmed;
  if (trimmed.startsWith('./') && !trimmed.includes('..')) {
    return allowAssetScheme ? `/${trimmed.slice(2).replace(/^\/+/, '')}` : trimmed;
  }
  if (
    allowAssetScheme &&
    !trimmed.includes('..') &&
    /^[a-zA-Z0-9_./-]+\.(png|jpe?g|webp|gif|svg|ico)(\?.*)?$/i.test(trimmed)
  ) {
    return `/${trimmed.replace(/^\/+/, '')}`;
  }
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return trimmed;
      }
    } catch {
      return '';
    }
    return '';
  }
  // Normalize domain-like strings without explicit protocol (e.g. t.me/foo -> https://t.me/foo)
  if (/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}(\/.*)?$/.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return '';
}

function sanitizeConfigDeep(obj: unknown, keyName = ''): unknown {
  if (typeof obj === 'string') {
    const lowerKey = keyName.toLowerCase();
    const isImageKey =
      lowerKey === 'image' ||
      lowerKey === 'heroimage' ||
      lowerKey === 'background' ||
      lowerKey === 'utilityhero' ||
      lowerKey === 'gameshero' ||
      lowerKey === 'exchangehero' ||
      lowerKey === 'exchangepreview' ||
      lowerKey.includes('img') ||
      lowerKey.includes('logo') ||
      lowerKey.includes('backdrop') ||
      lowerKey.includes('iconimage');
    const isUrlField =
      lowerKey.includes('url') ||
      lowerKey.includes('href') ||
      lowerKey === 'link' ||
      isImageKey;
    if (isUrlField) {
      const allowAsset = isImageKey || lowerKey.includes('image');
      return normalizeSafeUrl(obj, allowAsset).slice(0, 8000);
    }
    return obj.slice(0, 8000);
  }
  if (Array.isArray(obj)) {
    return obj.slice(0, 250).map((item) => sanitizeConfigDeep(item, keyName));
  }
  if (obj && typeof obj === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
      out[k] = sanitizeConfigDeep(v, k);
    }
    return out;
  }
  return obj;
}

function detectImageExtension(buffer: Buffer): 'png' | 'jpg' | 'webp' | 'gif' | null {
  if (buffer.length < 12) return null;
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return 'png';
  }
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'jpg';
  }
  // GIF: 47 49 46 38
  if (
    buffer[0] === 0x47 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x38
  ) {
    return 'gif';
  }
  // WEBP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'webp';
  }
  return null;
}

function atomicWriteFile(filePath: string, content: string): void {
  const tmpPath = `${filePath}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  fs.writeFileSync(tmpPath, content, { encoding: 'utf8', mode: 0o600 });
  fs.renameSync(tmpPath, filePath);
}

async function startServer(): Promise<void> {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '8mb' }));

  // Serve uploaded media safely (check runtime uploads/ and bundled public/uploads/)
  app.get('/uploads/:filename', (req: Request, res: Response) => {
    const rawFilename = req.params.filename;
    const filename = Array.isArray(rawFilename) ? rawFilename[0] : rawFilename;
    if (typeof filename !== 'string' || !/^[a-f0-9]{32}\.(png|jpg|jpeg|webp|gif)$/i.test(filename)) {
      res.status(400).send('Invalid filename');
      return;
    }
    const primaryPath = path.resolve(UPLOADS_DIR, filename);
    const publicPath = path.resolve(PUBLIC_UPLOADS_DIR, filename);
    let resolved = '';
    if (primaryPath.startsWith(UPLOADS_DIR + path.sep) && fs.existsSync(primaryPath)) {
      resolved = primaryPath;
    } else if (publicPath.startsWith(PUBLIC_UPLOADS_DIR + path.sep) && fs.existsSync(publicPath)) {
      resolved = publicPath;
    }
    if (!resolved) {
      res.status(404).send('Not found');
      return;
    }
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Security-Policy', "default-src 'none'");
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.sendFile(resolved);
  });

  // Public site configuration read (never cached)
  app.get('/api/site-config', (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    try {
      const sourceFile = fs.existsSync(CONFIG_FILE)
        ? CONFIG_FILE
        : fs.existsSync(PUBLIC_CONFIG_FILE)
        ? PUBLIC_CONFIG_FILE
        : null;
      if (!sourceFile) {
        res.json({ config: null });
        return;
      }
      const raw = fs.readFileSync(sourceFile, 'utf8');
      const parsed = JSON.parse(raw);
      res.json({ config: parsed && typeof parsed === 'object' ? parsed : null });
    } catch {
      res.json({ config: null });
    }
  });

  // Admin auth status
  app.get('/api/admin/status', (req: Request, res: Response) => {
    const envManaged = getEnvAdminPassword().length > 0;
    const hasStored = readStoredAuth() !== null;
    const authCheck = verifySessionToken(req.headers.authorization);
    res.json({
      envManaged,
      needsSetup: !envManaged && !hasStored,
      authenticated: authCheck.valid,
    });
  });

  // One-time first-run admin password claim (locked once claimed or if env-managed)
  app.post('/api/admin/setup', (req: Request, res: Response) => {
    const envManaged = getEnvAdminPassword().length > 0;
    if (envManaged || readStoredAuth() !== null) {
      res.status(403).json({ error: 'Administrator password is already configured.' });
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Password must be between 8 and 128 characters.' });
      return;
    }
    const { salt, hash } = hashPassword(password);
    const now = new Date().toISOString();
    const record: StoredAuth = { salt, hash, createdAt: now, updatedAt: now };
    try {
      // Atomic exclusive creation prevents concurrent first-run claims
      fs.writeFileSync(AUTH_FILE, JSON.stringify(record, null, 2), {
        encoding: 'utf8',
        mode: 0o600,
        flag: 'wx',
      });
    } catch {
      res.status(403).json({ error: 'Administrator password is already configured.' });
      return;
    }
    const session = issueSessionToken();
    res.status(201).json({ token: session.token, expiresAt: session.expiresAt });
  });

  // Admin login
  app.post('/api/admin/login', (req: Request, res: Response) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkRateLimit(ip)) {
      res.status(429).json({ error: 'Too many login attempts. Please wait a few minutes.' });
      return;
    }
    const envManaged = getEnvAdminPassword().length > 0;
    if (!envManaged && !readStoredAuth()) {
      res.status(400).json({ error: 'Administrator setup required.' });
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!password || !verifyPassword(password)) {
      res.status(401).json({ error: 'Invalid credentials.' });
      return;
    }
    const session = issueSessionToken();
    res.json({ token: session.token, expiresAt: session.expiresAt });
  });

  // Admin logout
  app.post('/api/admin/logout', (req: Request, res: Response) => {
    const check = verifySessionToken(req.headers.authorization);
    if (check.valid && check.sid) {
      activeSessions.delete(check.sid);
    }
    res.json({ ok: true });
  });

  // Change admin password (when not env-managed)
  app.post('/api/admin/change-password', requireAdmin, (req: Request, res: Response) => {
    if (getEnvAdminPassword().length > 0) {
      res.status(400).json({
        error: 'Password is managed via environment settings and cannot be modified here.',
      });
      return;
    }
    const currentPassword =
      typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const newPassword =
      typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
    if (!verifyPassword(currentPassword)) {
      res.status(401).json({ error: 'Current password is incorrect.' });
      return;
    }
    if (newPassword.length < 8 || newPassword.length > 128) {
      res.status(400).json({ error: 'New password must be between 8 and 128 characters.' });
      return;
    }
    const existing = readStoredAuth();
    const { salt, hash } = hashPassword(newPassword);
    const now = new Date().toISOString();
    const record: StoredAuth = {
      salt,
      hash,
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    };
    atomicWriteFile(AUTH_FILE, JSON.stringify(record, null, 2));
    res.json({ ok: true });
  });

  // Save site config (protected — persists to both data/ and public/ for build & GitHub sync)
  app.put('/api/site-config', requireAdmin, (req: Request, res: Response) => {
    const config = req.body?.config;
    if (!config || typeof config !== 'object' || Array.isArray(config)) {
      res.status(400).json({ error: 'Invalid site configuration payload.' });
      return;
    }
    const sanitized = sanitizeConfigDeep(config);
    const serialized = JSON.stringify(sanitized, null, 2);
    atomicWriteFile(CONFIG_FILE, serialized);
    atomicWriteFile(PUBLIC_CONFIG_FILE, serialized);
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      try {
        atomicWriteFile(path.join(distDir, 'site-config.json'), serialized);
      } catch {
        // Best-effort sync to dist
      }
    }

    // Ensure all uploaded images also exist in public/uploads/ for static & GitHub builds
    try {
      for (const file of fs.readdirSync(UPLOADS_DIR)) {
        if (!/^[a-f0-9]{32}\.(png|jpg|jpeg|webp|gif)$/i.test(file)) continue;
        const src = path.join(UPLOADS_DIR, file);
        const dst = path.join(PUBLIC_UPLOADS_DIR, file);
        if (fs.existsSync(src) && !fs.existsSync(dst)) {
          fs.copyFileSync(src, dst);
        }
      }
    } catch {
      // Best-effort sync
    }

    res.setHeader('Cache-Control', 'no-store');
    res.json({ ok: true, config: sanitized });
  });

  // Reset site config to defaults (protected)
  app.post('/api/admin/reset-config', requireAdmin, (_req: Request, res: Response) => {
    try {
      if (fs.existsSync(CONFIG_FILE)) {
        fs.unlinkSync(CONFIG_FILE);
      }
      if (fs.existsSync(PUBLIC_CONFIG_FILE)) {
        atomicWriteFile(PUBLIC_CONFIG_FILE, 'null');
      }
      res.json({ ok: true });
    } catch {
      res.status(500).json({ error: 'Failed to reset configuration.' });
    }
  });

  // Upload image file (protected — saved directly inside public/ so Vite/Vercel serve it at /<filename>)
  app.post('/api/admin/upload', requireAdmin, (req: Request, res: Response) => {
    const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
    const match = /^data:image\/(png|jpeg|jpg|webp|gif);base64,([A-Za-z0-9+/=]+)$/.exec(
      dataUrl
    );
    if (!match) {
      res.status(400).json({ error: 'Unsupported image format. Use PNG, JPG, WEBP, or GIF.' });
      return;
    }
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length === 0 || buffer.length > 5 * 1024 * 1024) {
      res.status(400).json({ error: 'Image size must be under 5MB.' });
      return;
    }
    const detectedExt = detectImageExtension(buffer);
    if (!detectedExt) {
      res.status(400).json({ error: 'Invalid image file signature.' });
      return;
    }

    const rawFileName = typeof req.body?.fileName === 'string' ? req.body.fileName : '';
    const baseName = rawFileName
      .replace(/\.[^/.]+$/, '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/-{2,}/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 32);
    const shortId = crypto.randomBytes(6).toString('hex');
    const filename = `${baseName || 'img'}-${shortId}.${detectedExt}`;

    const publicDirectPath = path.resolve(PUBLIC_DIR, filename);
    if (!publicDirectPath.startsWith(PUBLIC_DIR + path.sep)) {
      res.status(403).json({ error: 'Invalid path.' });
      return;
    }

    fs.writeFileSync(publicDirectPath, buffer, { mode: 0o644 });

    // Also sync to dist/ if a production build folder exists
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      try {
        const distFilePath = path.resolve(distDir, filename);
        if (distFilePath.startsWith(distDir + path.sep)) {
          fs.writeFileSync(distFilePath, buffer, { mode: 0o644 });
        }
      } catch {
        // Best-effort sync
      }
    }

    res.status(201).json({ url: `/${filename}` });
  });

  if (IS_PROD) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(PUBLIC_DIR));
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Blessing server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
