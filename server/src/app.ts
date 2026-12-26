import express, { type Express, type NextFunction, type Request, type Response } from 'express';
import cookieParser from 'cookie-parser';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { config } from './config.js';
import { generateSitemapXml, getCreatorSeoMeta, injectSeoIntoHtml } from './services/seo.js';
import { errorHandler, notFoundHandler } from './middleware/error.js';
import { attachAuth } from './middleware/auth.js';
import { authRouter } from './routes/auth.js';
import { profileRouter } from './routes/profile.js';
import { linksRouter } from './routes/links.js';
import { contentRouter } from './routes/content.js';
import { productsRouter } from './routes/products.js';
import { statsRouter } from './routes/stats.js';
import { adminRouter } from './routes/admin.js';
import { aiRouter } from './routes/ai.js';
import { audienceRouter } from './routes/audience.js';
import { billingRouter } from './routes/billing.js';
import { mediaRouter } from './routes/media.js';
import { mediaKitRouter } from './routes/mediakit.js';
import { publicRouter } from './routes/public.js';
import { contactRouter } from './routes/contact.js';

const here = dirname(fileURLToPath(import.meta.url));

export function createApp(): Express {
  const app = express();

  if (config.trustProxy) app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use((req: Request, res: Response, next: NextFunction) => {
    const origin = req.get('origin');
    if (origin && config.corsOrigins.includes(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Vary', 'Origin');
    }
    if (req.method === 'OPTIONS') {
      res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
      res.sendStatus(204);
      return;
    }
    next();
  });

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');
    next();
  });

  app.use('/api/billing/webhook', express.text({ type: 'application/json', limit: '256kb' }));
  app.use('/api/media', express.json({ limit: '4mb' }));
  app.use(express.json({ limit: '256kb' }));
  app.use(cookieParser());
  app.use(attachAuth);

  // CSRF Origin check for cookie-authenticated state-changing requests.
  app.use((req: Request, res: Response, next: NextFunction) => {
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
    if (req.path === '/api/billing/webhook' || req.path.startsWith('/api/public/')) return next();
    const origin = req.get('origin');
    if (origin && !config.corsOrigins.includes(origin) && origin !== config.appBaseUrl) {
      res.status(403).json({ error: { code: 'csrf_blocked', message: 'Cross-origin request blocked.' } });
      return;
    }
    next();
  });

  app.get('/api/health', async (_req, res) => {
    try {
      const { getDb } = await import('./db/index.js');
      const db = await getDb();
      await db.query('select 1');
      res.json({ ok: true, db: 'ok', time: new Date().toISOString() });
    } catch {
      res.status(503).json({ ok: false, db: 'error', time: new Date().toISOString() });
    }
  });

  app.use('/api/auth', authRouter);
  app.use('/api/profile', profileRouter);
  app.use('/api/links', linksRouter);
  app.use('/api/content', contentRouter);
  app.use('/api/products', productsRouter);
  app.use('/api/stats', statsRouter);
  app.use('/api/admin', adminRouter);
  app.use('/api/ai', aiRouter);
  app.use('/api/audience', audienceRouter);
  app.use('/api/billing', billingRouter);
  app.use('/api/media', mediaRouter);
  app.use('/api/media-kit', mediaKitRouter);
  app.use('/uploads', express.static(join(process.cwd(), '.data', 'uploads')));
  app.use('/api/public', publicRouter);
app.use('/api/contact', contactRouter);

  app.use('/api', notFoundHandler);

  app.get('/sitemap.xml', async (_req, res, next) => {
    try {
      const xml = await generateSitemapXml();
      res.setHeader('Content-Type', 'application/xml; charset=utf-8');
      res.send(xml);
    } catch (err) {
      next(err);
    }
  });

  // In production, serve the built SPA from the same origin with dynamic SSR meta tags for /u/:username.
  const webDist = join(here, '..', '..', 'web', 'dist');
  if (existsSync(webDist)) {
    const indexPath = join(webDist, 'index.html');
    const indexHtml = existsSync(indexPath) ? readFileSync(indexPath, 'utf8') : null;
    app.use(express.static(webDist, { index: false }));
    app.get('*', async (req, res, next) => {
      try {
        if (!indexHtml) return res.sendFile(indexPath);
        const match = req.path.match(/^\/u\/([^/]+)(\/media-kit)?\/?$/i);
        if (match?.[1]) {
          const meta = await getCreatorSeoMeta(decodeURIComponent(match[1]), Boolean(match[2]));
          if (meta) {
            res.setHeader('Content-Type', 'text/html; charset=utf-8');
            return res.send(injectSeoIntoHtml(indexHtml, meta));
          }
        }
        res.sendFile(indexPath);
      } catch (err) {
        next(err);
      }
    });
  }

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
