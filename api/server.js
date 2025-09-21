import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import bodyParser from 'body-parser';
import path from 'path';
import { fileURLToPath } from 'url';
import Stripe from 'stripe';
import { suggestBestTimes, suggestHashtags, generateCaption } from './logic/analyze.js';

dotenv.config();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(bodyParser.json({limit: '1mb'}));

// Serve static frontend
app.use('/', express.static(path.join(__dirname, '..', 'web')));

app.post('/api/analyze', (req, res) => {
  const { timezone, recentPosts, niche, language, extraKeywords, offer, tone, cta } = req.body || {};
  const times = suggestBestTimes({ timezone, recentPosts });
  const tags = suggestHashtags({ niche, language, extraKeywords });
  const caption = generateCaption({ offer, tone, language, cta });
  res.json({ ok: true, times, tags, caption });
});

// Stripe (optional)
const stripeSecret = process.env.STRIPE_SECRET_KEY;
const stripe = stripeSecret ? new Stripe(stripeSecret) : null;

app.post('/api/checkout/create', async (req, res) => {
  try {
    if (!stripe) return res.status(400).json({ ok:false, error: 'Stripe not configured' });
    const priceId = process.env.STRIPE_PRICE_ID_MONTHLY;
    if (!priceId) return res.status(400).json({ ok:false, error: 'Missing STRIPE_PRICE_ID_MONTHLY' });
    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: req.headers.origin + '/success.html',
      cancel_url: req.headers.origin + '/',
    });
    res.json({ ok: true, url: session.url });
  } catch (e) {
    console.error(e);
    res.status(500).json({ ok:false, error: 'Stripe error' });
  }
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`PulsePost API running on http://localhost:${PORT}`);
});
