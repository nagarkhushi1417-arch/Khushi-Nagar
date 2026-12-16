import 'dotenv/config';
import { GoogleGenAI } from '@google/genai';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { NextFunction, Request, Response } from 'express';

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '0.0.0.0';
const IS_PROD = process.env.NODE_ENV === 'production';

interface FirebaseConfig {
  projectId: string;
  apiKey: string;
  firestoreDatabaseId: string;
}

const firebaseConfigPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
if (!fs.existsSync(firebaseConfigPath)) {
  throw new Error(
    'Missing firebase-applet-config.json in project root. Upload firebase-applet-config.json before starting the server.',
  );
}
const firebaseConfig: FirebaseConfig = JSON.parse(
  fs.readFileSync(firebaseConfigPath, 'utf-8'),
) as FirebaseConfig;

const BOOTSTRAP_ADMIN_EMAIL = 'nagarkhushi1417@gmail.com';
const uploadsDir = path.resolve(process.cwd(), 'uploads');
fs.mkdirSync(uploadsDir, { recursive: true });

// Rate limiting store (in-memory sliding window per IP + bucket)
interface RateBucket {
  timestamps: number[];
}
const rateBuckets = new Map<string, RateBucket>();

function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const bucket = rateBuckets.get(key) || { timestamps: [] };
  const recent = bucket.timestamps.filter((ts) => now - ts < windowMs);
  if (recent.length >= maxRequests) {
    rateBuckets.set(key, { timestamps: recent });
    return false;
  }
  recent.push(now);
  rateBuckets.set(key, { timestamps: recent });
  return true;
}

function getClientIp(req: Request): string {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.length > 0) {
    return fwd.split(',')[0].trim();
  }
  return req.ip || 'unknown';
}

const LEADSPARKS_SYSTEM_INSTRUCTION = `You are Spark, the LeadSparks Digital Marketing Agency assistant.
Brand tagline: "Your Growth. Our Strategy."
Brand promise: "LeadSparks – Where Creativity Meets Smart Digital Marketing."

About LeadSparks:
We help small businesses, startups, local businesses, e-commerce brands, and content creators in India and global markets grow online through measurable strategy and creative execution.

Core Services:
1. Search Engine Optimization (SEO): Technical audits, keyword architecture, schema markup, local search authority (+140% average qualified organic traffic in 6 months).
2. Social Media Marketing: Content calendars, short-form video, LinkedIn founder positioning, community growth (3.2x average engagement growth in 90 days).
3. Content Creation: Conversion copywriting, case studies, SEO articles, ad scripts, brand voice (+48% landing page conversion lift).
4. Website Development: Fast React/Next.js & e-commerce sites, SEO-ready architecture, CRM/WhatsApp integrations (98+ Lighthouse performance).
5. Paid Advertising: Google Search/Shopping, Meta Ads, LinkedIn Ads with server-side conversion tracking (3.4x average blended ROAS).
6. AI-Powered Marketing: Lead qualification automation, WhatsApp/email lifecycle nurture, predictive scoring (65% faster campaign execution & response).

Pricing Packages (indicative monthly retainers):
- Starter Growth ($650/mo | ₹49,000/mo): For local businesses & early startups. Includes 1 core channel (SEO or Social), monthly reporting, and landing page optimization.
- Scale Engine ($1,450/mo | ₹1,15,000/mo): For growing D2C & B2B brands. Includes SEO + Paid Ads or Social Media, bi-weekly creative sprints, and conversion tracking.
- Full-Funnel AI Partner ($2,800/mo | ₹2,25,000/mo): For scaling companies. Includes multi-channel Paid Ads, Technical SEO, Content Engine, and AI lead automation.

Special Offers & Next Steps:
- Visitors can request a Free SEO & Website Audit from the website.
- Visitors can book a 30-minute Strategy Consultation Call on the Contact / Book Call page.
- Direct email: nagarkhushi1417@gmail.com | WhatsApp: +91 93159 92266.

Response Guidelines:
- Be concise, helpful, practical, and warm (2-4 short paragraphs or crisp bullet points).
- Never invent fake guarantees or claim capabilities LeadSparks doesn't offer.
- Always guide interested prospects toward booking a consultation, requesting the Free SEO Audit, or submitting the Contact form.`;

async function verifyAdminBearerToken(authHeader: string | undefined): Promise<{
  uid: string;
  email: string;
} | null> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const idToken = authHeader.slice(7).trim();
  if (!idToken || idToken.length > 4096) return null;

  const lookupRes = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(
      firebaseConfig.apiKey,
    )}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken }),
    },
  );
  if (!lookupRes.ok) return null;
  const lookupData = (await lookupRes.json()) as {
    users?: { localId?: string; email?: string; emailVerified?: boolean }[];
  };
  const user = lookupData.users?.[0];
  if (!user || !user.localId || !user.email || user.emailVerified !== true) {
    return null;
  }

  if (user.email === BOOTSTRAP_ADMIN_EMAIL) {
    return { uid: user.localId, email: user.email };
  }

  // Verify user exists in /admins/{uid} using the user's own verified ID token
  const firestoreUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    firebaseConfig.projectId,
  )}/databases/${encodeURIComponent(
    firebaseConfig.firestoreDatabaseId,
  )}/documents/admins/${encodeURIComponent(user.localId)}`;

  const docRes = await fetch(firestoreUrl, {
    headers: { Authorization: `Bearer ${idToken}` },
  });
  if (!docRes.ok) return null;
  return { uid: user.localId, email: user.email };
}

function detectImageExtension(buffer: Buffer, declaredMime: string): string | null {
  if (buffer.length < 12) return null;
  // JPEG: FF D8 FF
  if (declaredMime === 'image/jpeg' && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return '.jpg';
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    declaredMime === 'image/png' &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return '.png';
  }
  // WEBP: RIFF....WEBP
  if (
    declaredMime === 'image/webp' &&
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return '.webp';
  }
  return null;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '5mb' }));

  // Serve uploaded portfolio images safely
  app.use('/uploads', express.static(uploadsDir, { maxAge: '7d', index: false }));

  // Health endpoint
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', service: 'LeadSparks API' });
  });

  // Rate-limited anti-spam validation endpoint for public forms
  app.post('/api/spam-check', (req: Request, res: Response) => {
    const ip = getClientIp(req);
    if (!checkRateLimit(`spam:${ip}`, 10, 10 * 60 * 1000)) {
      res.status(429).json({
        allowed: false,
        error: 'Too many submissions from your network. Please wait a few minutes and try again.',
      });
      return;
    }
    const body = req.body as { honeypot?: unknown };
    if (typeof body?.honeypot === 'string' && body.honeypot.trim().length > 0) {
      res.status(400).json({ allowed: false, error: 'Invalid submission detected.' });
      return;
    }
    res.json({ allowed: true });
  });

  // Gemini AI Customer Assistant endpoint
  app.post('/api/chat', async (req: Request, res: Response) => {
    const ip = getClientIp(req);
    if (!checkRateLimit(`chat:${ip}`, 20, 10 * 60 * 1000)) {
      res.status(429).json({
        error: 'You have reached the chat message limit. Please wait a few minutes or contact our team on WhatsApp.',
      });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.status(503).json({
        error: 'AI assistant is not configured right now. Please use the Contact form or WhatsApp to reach our team.',
      });
      return;
    }

    const body = req.body as {
      message?: unknown;
      history?: unknown;
    };

    if (typeof body?.message !== 'string' || body.message.trim().length === 0) {
      res.status(400).json({ error: 'Please enter a message before sending.' });
      return;
    }

    const userMessage = body.message.trim().slice(0, 1000);
    const historyItems = Array.isArray(body.history)
      ? body.history
          .slice(-6)
          .filter(
            (item): item is { role: 'user' | 'assistant'; text: string } =>
              Boolean(item) &&
              typeof item === 'object' &&
              (item.role === 'user' || item.role === 'assistant') &&
              typeof item.text === 'string',
          )
      : [];

    const conversationContext =
      historyItems.length > 0
        ? historyItems
            .map((m) => `${m.role === 'user' ? 'Visitor' : 'Spark'}: ${m.text.slice(0, 800)}`)
            .join('\n') + `\nVisitor: ${userMessage}`
        : userMessage;

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });

      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        input: conversationContext,
        system_instruction: LEADSPARKS_SYSTEM_INSTRUCTION,
        generation_config: { thinking_level: 'low' },
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        res.status(502).json({
          error: 'Could not generate a response right now. Please try asking again.',
        });
        return;
      }

      res.json({ reply });
    } catch (err) {
      console.error('Gemini chat error:', err);
      res.status(500).json({
        error: 'Unable to reach the AI assistant right now. Please contact our team directly via the form or WhatsApp.',
      });
    }
  });

  // Authenticated Admin Image Upload endpoint for Portfolio Projects
  app.post('/api/upload', async (req: Request, res: Response) => {
    try {
      const admin = await verifyAdminBearerToken(req.headers.authorization);
      if (!admin) {
        res.status(401).json({ error: 'Administrator authentication is required to upload images.' });
        return;
      }

      const body = req.body as {
        mimeType?: unknown;
        dataBase64?: unknown;
      };

      if (
        typeof body?.mimeType !== 'string' ||
        typeof body?.dataBase64 !== 'string' ||
        !['image/jpeg', 'image/png', 'image/webp'].includes(body.mimeType)
      ) {
        res.status(400).json({ error: 'Only JPEG, PNG, and WebP images are supported.' });
        return;
      }

      const cleanedBase64 = body.dataBase64.replace(/^data:image\/[a-z]+;base64,/, '');
      const buffer = Buffer.from(cleanedBase64, 'base64');

      if (buffer.length === 0 || buffer.length > 3 * 1024 * 1024) {
        res.status(400).json({ error: 'Image must be between 1 byte and 3 MB.' });
        return;
      }

      const ext = detectImageExtension(buffer, body.mimeType);
      if (!ext) {
        res.status(400).json({ error: 'Image file signature did not match the declared format.' });
        return;
      }

      const filename = `portfolio_${crypto.randomUUID()}${ext}`;
      const resolvedPath = path.resolve(uploadsDir, filename);
      if (!resolvedPath.startsWith(uploadsDir + path.sep)) {
        res.status(400).json({ error: 'Invalid upload destination.' });
        return;
      }

      fs.writeFileSync(resolvedPath, buffer);
      res.status(201).json({ url: `/uploads/${filename}` });
    } catch (err) {
      console.error('Upload error:', err);
      res.status(500).json({ error: 'Failed to store uploaded image.' });
    }
  });

  // Return clean JSON 404 for unmatched API endpoints instead of serving SPA HTML
  app.all('/api/*', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Error handler for malformed JSON bodies
  app.use((err: Error, _req: Request, res: Response, next: NextFunction) => {
    if (err) {
      res.status(400).json({ error: 'Invalid request payload.' });
      return;
    }
    next();
  });

  const distDir = path.resolve(process.cwd(), 'dist');
  let useViteDev = !IS_PROD;

  if (useViteDev) {
    try {
      const { createServer: createViteServer } = await import('vite');
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: 'spa',
      });
      app.use(vite.middlewares);
    } catch {
      // Fallback to built static files when devDependencies are not installed (e.g. Hostinger production)
      useViteDev = false;
    }
  }

  if (!useViteDev) {
    if (!fs.existsSync(path.join(distDir, 'index.html'))) {
      console.warn('Warning: dist/index.html not found. Run "npm run build" before starting in production.');
    }
    app.use(express.static(distDir, { maxAge: '1d' }));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`LeadSparks server listening on http://${HOST}:${PORT}`);
  });
}

void startServer();
