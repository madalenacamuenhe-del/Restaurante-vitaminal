import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

const DATA_DIR = path.resolve(__dirname, 'data');
const UPLOADS_DIR = path.resolve(__dirname, 'uploads');
const AUTH_FILE = path.resolve(DATA_DIR, 'manager-auth.json');
const PHOTOS_FILE = path.resolve(DATA_DIR, 'photos.json');
const THEME_FILE = path.resolve(DATA_DIR, 'theme.json');
const RESERVATIONS_FILE = path.resolve(DATA_DIR, 'reservations.json');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const SESSION_SECRET =
  process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours
const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // 4 MB

const ALLOWED_SLOTS = new Set<string>([
  'logo',
  'hero',
  'about',
  'gallery:salao-balcao',
  'gallery:esplanada-rua',
  'gallery:equipa-cozinha',
  'gallery:empratamento',
  'gallery:convivio-clientes',
  'gallery:leitao-prato',
  'gallery:pastelaria-bolo',
  'gallery:bar-ngola',
  'menu:cafe-delta',
  'menu:bolos-pastelaria',
  'menu:paes-artesanais',
  'menu:rissois-casa',
  'menu:buffet-salgados',
  'menu:leitao-sabado',
  'menu:bife-panado',
  'menu:empadao-assados',
  'menu:hamburgueres-pizzas',
  'menu:cerveja-ngola',
  'menu:cocktails-sumos',
]);

interface StoredAuth {
  salt: string;
  hash: string;
  createdAt: string;
}

interface LoginAttemptRecord {
  count: number;
  resetAt: number;
}

const loginAttempts = new Map<string, LoginAttemptRecord>();

function getEnvPasscode(): string {
  return process.env.MANAGER_PASSCODE?.trim() || '';
}

function readStoredAuth(): StoredAuth | null {
  try {
    if (!fs.existsSync(AUTH_FILE)) return null;
    const raw = fs.readFileSync(AUTH_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoredAuth>;
    if (
      typeof parsed.salt === 'string' &&
      typeof parsed.hash === 'string' &&
      parsed.salt.length > 0 &&
      parsed.hash.length > 0
    ) {
      return {
        salt: parsed.salt,
        hash: parsed.hash,
        createdAt: typeof parsed.createdAt === 'string' ? parsed.createdAt : '',
      };
    }
    return null;
  } catch {
    return null;
  }
}

function readPhotosMap(): Record<string, string> {
  try {
    if (!fs.existsSync(PHOTOS_FILE)) return {};
    const raw = fs.readFileSync(PHOTOS_FILE, 'utf8');
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {};
    }
    const clean: Record<string, string> = {};
    for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (
        ALLOWED_SLOTS.has(key) &&
        typeof value === 'string' &&
        /^\/uploads\/[a-f0-9-]+\.(jpg|png|webp)$/.test(value)
      ) {
        clean[key] = value;
      }
    }
    return clean;
  } catch {
    return {};
  }
}

function writePhotosMap(map: Record<string, string>): void {
  const tempPath = `${PHOTOS_FILE}.${crypto.randomUUID()}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(map, null, 2), 'utf8');
  fs.renameSync(tempPath, PHOTOS_FILE);
}

interface StoredBrandTheme {
  primary: string;
  accent: string;
  highlight: string;
}

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

function readBrandTheme(): StoredBrandTheme | null {
  try {
    if (!fs.existsSync(THEME_FILE)) return null;
    const raw = fs.readFileSync(THEME_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoredBrandTheme>;
    if (
      typeof parsed.primary === 'string' &&
      HEX_COLOR_RE.test(parsed.primary) &&
      typeof parsed.accent === 'string' &&
      HEX_COLOR_RE.test(parsed.accent) &&
      typeof parsed.highlight === 'string' &&
      HEX_COLOR_RE.test(parsed.highlight)
    ) {
      return {
        primary: parsed.primary.toUpperCase(),
        accent: parsed.accent.toUpperCase(),
        highlight: parsed.highlight.toUpperCase(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

function writeBrandTheme(theme: StoredBrandTheme): void {
  const tempPath = `${THEME_FILE}.${crypto.randomUUID()}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(theme, null, 2), 'utf8');
  fs.renameSync(tempPath, THEME_FILE);
}

interface StoredReservation {
  id: string;
  code: string;
  guestName: string;
  phone: string;
  guests: string;
  date: string;
  time: string;
  area: string;
  notes: string;
  createdAt: string;
}

const reservationAttempts = new Map<string, LoginAttemptRecord>();

function isReservationRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = reservationAttempts.get(ip);
  if (!entry || entry.resetAt <= now) {
    reservationAttempts.set(ip, { count: 1, resetAt: now + 10 * 60 * 1000 });
    return false;
  }
  entry.count += 1;
  return entry.count > 12;
}

function readReservations(): StoredReservation[] {
  try {
    if (!fs.existsSync(RESERVATIONS_FILE)) return [];
    const raw = fs.readFileSync(RESERVATIONS_FILE, 'utf8');
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as StoredReservation[]) : [];
  } catch {
    return [];
  }
}

function writeReservations(list: StoredReservation[]): void {
  const tempPath = `${RESERVATIONS_FILE}.${crypto.randomUUID()}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(list, null, 2), 'utf8');
  fs.renameSync(tempPath, RESERVATIONS_FILE);
}

function safeUnlinkUpload(relativeUrl: string | undefined): void {
  if (!relativeUrl || !relativeUrl.startsWith('/uploads/')) return;
  const filename = path.basename(relativeUrl);
  const targetPath = path.resolve(UPLOADS_DIR, filename);
  if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) return;
  if (fs.existsSync(targetPath)) {
    fs.unlinkSync(targetPath);
  }
}

function verifyEnvPasscode(candidate: string, expected: string): boolean {
  const candidateDigest = crypto.createHash('sha256').update(candidate).digest();
  const expectedDigest = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(candidateDigest, expectedDigest);
}

function verifyScryptPassword(candidate: string, stored: StoredAuth): boolean {
  try {
    const derived = crypto.scryptSync(candidate, stored.salt, 64);
    const expected = Buffer.from(stored.hash, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

function issueToken(): { token: string; expiresAt: number } {
  const expiresAt = Date.now() + TOKEN_TTL_MS;
  const payload = Buffer.from(
    JSON.stringify({ role: 'manager', exp: expiresAt, nonce: crypto.randomUUID() })
  ).toString('base64url');
  const signature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return { token: `${payload}.${signature}`, expiresAt };
}

function verifyToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, signature] = parts;
  if (!payload || !signature) return false;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');

  const sigBuf = Buffer.from(signature);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return false;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return false;

  try {
    const decoded = JSON.parse(
      Buffer.from(payload, 'base64url').toString('utf8')
    ) as { role?: string; exp?: number };
    return (
      decoded.role === 'manager' &&
      typeof decoded.exp === 'number' &&
      decoded.exp > Date.now()
    );
  } catch {
    return false;
  }
}

function requireManagerAuth(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Autenticação de gerente necessária.' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!verifyToken(token)) {
    res.status(401).json({ error: 'Sessão expirada ou inválida.' });
    return;
  }
  next();
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || entry.resetAt <= now) {
    return false;
  }
  return entry.count >= 10;
}

function recordFailedLogin(ip: string): void {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || entry.resetAt <= now) {
    loginAttempts.set(ip, { count: 1, resetAt: now + 15 * 60 * 1000 });
    return;
  }
  entry.count += 1;
}

function clearFailedLogin(ip: string): void {
  loginAttempts.delete(ip);
}

function detectImageType(buffer: Buffer): 'jpg' | 'png' | 'webp' | null {
  if (buffer.length < 12) return null;
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'jpg';
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return 'png';
  }
  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'webp';
  }
  return null;
}

async function createServer(): Promise<void> {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '6mb' }));

  app.use(
    '/uploads',
    express.static(UPLOADS_DIR, {
      setHeaders: (res) => {
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.setHeader('Cache-Control', 'public, max-age=3600');
      },
    })
  );

  // Public photos map
  app.get('/api/photos', (_req, res) => {
    res.json({ photos: readPhotosMap() });
  });

  // Public brand theme
  app.get('/api/theme', (_req, res) => {
    res.json({ theme: readBrandTheme() });
  });

  // Manager auth status (never returns secrets)
  app.get('/api/manager/status', (_req, res) => {
    const envPasscode = getEnvPasscode();
    const stored = readStoredAuth();
    res.json({
      configured: Boolean(envPasscode || stored),
      envManaged: Boolean(envPasscode),
    });
  });

  // One-time bootstrap claim when MANAGER_PASSCODE is unset and no hash exists yet
  app.post('/api/manager/claim', (req, res) => {
    const envPasscode = getEnvPasscode();
    if (envPasscode) {
      res.status(403).json({
        error: 'A senha de gerente é gerida pela configuração do servidor.',
      });
      return;
    }

    if (readStoredAuth()) {
      res.status(409).json({
        error: 'O acesso de gerente já foi configurado.',
      });
      return;
    }

    const body = req.body as { password?: unknown };
    const password = typeof body?.password === 'string' ? body.password : '';
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({
        error: 'A senha deve ter entre 6 e 128 caracteres.',
      });
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto.scryptSync(password, salt, 64).toString('hex');
    const record: StoredAuth = {
      salt,
      hash,
      createdAt: new Date().toISOString(),
    };

    try {
      fs.writeFileSync(AUTH_FILE, JSON.stringify(record, null, 2), {
        encoding: 'utf8',
        flag: 'wx',
      });
    } catch {
      res.status(409).json({
        error: 'O acesso de gerente já foi configurado.',
      });
      return;
    }

    const session = issueToken();
    res.status(201).json(session);
  });

  // Manager login
  app.post('/api/manager/login', (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (isRateLimited(clientIp)) {
      res.status(429).json({
        error: 'Muitas tentativas falhadas. Aguarde alguns minutos.',
      });
      return;
    }

    const body = req.body as { password?: unknown };
    const password = typeof body?.password === 'string' ? body.password : '';
    if (!password || password.length > 128) {
      res.status(400).json({ error: 'Indique a senha de gerente.' });
      return;
    }

    const envPasscode = getEnvPasscode();
    let valid = false;

    if (envPasscode) {
      valid = verifyEnvPasscode(password, envPasscode);
    } else {
      const stored = readStoredAuth();
      if (!stored) {
        res.status(400).json({
          error: 'Configure primeiro a senha de gerente.',
        });
        return;
      }
      valid = verifyScryptPassword(password, stored);
    }

    if (!valid) {
      recordFailedLogin(clientIp);
      res.status(401).json({ error: 'Senha de gerente incorreta.' });
      return;
    }

    clearFailedLogin(clientIp);
    const session = issueToken();
    res.json(session);
  });

  // Verify active token
  app.get('/api/manager/verify', requireManagerAuth, (_req, res) => {
    res.json({ ok: true });
  });

  // Upload or replace a photo slot (Manager only)
  app.post('/api/manager/photos', requireManagerAuth, (req, res) => {
    const body = req.body as { slotId?: unknown; dataUrl?: unknown };
    const slotId = typeof body?.slotId === 'string' ? body.slotId.trim() : '';
    const dataUrl = typeof body?.dataUrl === 'string' ? body.dataUrl : '';

    if (!ALLOWED_SLOTS.has(slotId)) {
      res.status(400).json({ error: 'Espaço de fotografia inválido.' });
      return;
    }

    const match = /^data:image\/(jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(
      dataUrl
    );
    if (!match) {
      res.status(400).json({
        error: 'Formato inválido. Utilize uma imagem JPG, PNG ou WebP.',
      });
      return;
    }

    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length === 0 || buffer.length > MAX_UPLOAD_BYTES) {
      res.status(400).json({
        error: 'A imagem deve ter no máximo 4 MB.',
      });
      return;
    }

    const detectedExt = detectImageType(buffer);
    if (!detectedExt) {
      res.status(400).json({
        error: 'O ficheiro enviado não corresponde a uma imagem JPG, PNG ou WebP válida.',
      });
      return;
    }

    const fileName = `${crypto.randomUUID()}.${detectedExt}`;
    const targetPath = path.resolve(UPLOADS_DIR, fileName);
    if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Caminho de ficheiro inválido.' });
      return;
    }

    fs.writeFileSync(targetPath, buffer);

    const photosMap = readPhotosMap();
    const previousUrl = photosMap[slotId];
    const newUrl = `/uploads/${fileName}`;
    photosMap[slotId] = newUrl;
    writePhotosMap(photosMap);

    if (previousUrl && previousUrl !== newUrl) {
      safeUnlinkUpload(previousUrl);
    }

    res.json({ slotId, url: newUrl, photos: photosMap });
  });

  // Reset a photo slot to original default (Manager only)
  app.delete('/api/manager/photos/:slotId', requireManagerAuth, (req, res) => {
    const rawSlotId = req.params.slotId;
    const slotId = Array.isArray(rawSlotId) ? rawSlotId[0] : rawSlotId;
    if (!slotId || !ALLOWED_SLOTS.has(slotId)) {
      res.status(400).json({ error: 'Espaço de fotografia inválido.' });
      return;
    }

    const photosMap = readPhotosMap();
    const previousUrl = photosMap[slotId];
    delete photosMap[slotId];
    writePhotosMap(photosMap);
    safeUnlinkUpload(previousUrl);

    res.json({ slotId, photos: photosMap });
  });

  // Update brand theme colors (Manager only)
  app.post('/api/manager/theme', requireManagerAuth, (req, res) => {
    const body = req.body as {
      primary?: unknown;
      accent?: unknown;
      highlight?: unknown;
    };
    const primary = typeof body?.primary === 'string' ? body.primary.trim() : '';
    const accent = typeof body?.accent === 'string' ? body.accent.trim() : '';
    const highlight =
      typeof body?.highlight === 'string' ? body.highlight.trim() : '';

    if (
      !HEX_COLOR_RE.test(primary) ||
      !HEX_COLOR_RE.test(accent) ||
      !HEX_COLOR_RE.test(highlight)
    ) {
      res.status(400).json({ error: 'Formato de cor hexadecimal inválido.' });
      return;
    }

    const saved: StoredBrandTheme = {
      primary: primary.toUpperCase(),
      accent: accent.toUpperCase(),
      highlight: highlight.toUpperCase(),
    };
    writeBrandTheme(saved);
    res.json({ theme: saved });
  });

  // Reset brand theme to default (Manager only)
  app.delete('/api/manager/theme', requireManagerAuth, (_req, res) => {
    if (fs.existsSync(THEME_FILE)) {
      fs.unlinkSync(THEME_FILE);
    }
    res.json({ theme: null });
  });

  // Create a table reservation
  app.post('/api/reservations', (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (isReservationRateLimited(clientIp)) {
      res.status(429).json({
        error: 'Muitos pedidos seguidos. Aguarde alguns minutos ou ligue diretamente.',
      });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const guestName = typeof body?.guestName === 'string' ? body.guestName.trim() : '';
    const phone = typeof body?.phone === 'string' ? body.phone.trim() : '';
    const guests = typeof body?.guests === 'string' ? body.guests.trim() : '';
    const date = typeof body?.date === 'string' ? body.date.trim() : '';
    const time = typeof body?.time === 'string' ? body.time.trim() : '';
    const area = typeof body?.area === 'string' ? body.area.trim() : 'Sem preferência';
    const notes = typeof body?.notes === 'string' ? body.notes.trim().slice(0, 300) : '';

    if (guestName.length < 2 || guestName.length > 100) {
      res.status(400).json({ error: 'Indique o seu nome completo.' });
      return;
    }
    const phoneDigits = phone.replace(/\D/g, '');
    if (phoneDigits.length < 9 || phoneDigits.length > 15) {
      res.status(400).json({ error: 'Indique um número de telefone ou WhatsApp válido.' });
      return;
    }
    if (!guests || guests.length > 40) {
      res.status(400).json({ error: 'Selecione o número de pessoas.' });
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      res.status(400).json({ error: 'Selecione uma data válida para a reserva.' });
      return;
    }
    if (!/^\d{2}:\d{2}$/.test(time) || time < '07:30' || time > '22:30') {
      res.status(400).json({ error: 'Escolha um horário entre as 07:30 e as 22:30.' });
      return;
    }

    const code = `VIT-${crypto.randomInt(1000, 9999)}`;
    const record: StoredReservation = {
      id: crypto.randomUUID(),
      code,
      guestName,
      phone,
      guests,
      date,
      time,
      area: area || 'Sem preferência',
      notes,
      createdAt: new Date().toISOString(),
    };

    const existing = readReservations();
    const updated = [record, ...existing].slice(0, 200);
    writeReservations(updated);

    res.status(201).json({ reservation: record });
  });

  // List reservations (Manager only)
  app.get('/api/reservations', requireManagerAuth, (_req, res) => {
    res.json({ reservations: readReservations() });
  });

  if (IS_PRODUCTION) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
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
    console.log(`Vitaminal server listening on http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
