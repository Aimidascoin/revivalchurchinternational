import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import nodemailer from 'nodemailer';
import type { IncomingMessage, ServerResponse } from 'node:http';
import cors from 'cors';
import express, { type NextFunction, type Request, type Response } from 'express';
import helmet from 'helmet';

/* SITE_DATA_BEGIN — generated from src/data/churchData.ts via `npm run sync:api`.
   The Vercel function must be self-contained: imports outside api/ are not
   bundled into the lambda, so the shared content is embedded here. */
const SITE_DATA = {
  "campuses": [
    {
      "id": "paarl",
      "name": "Paarl Campus",
      "city": "Paarl, Western Cape",
      "country": "South Africa",
      "tagline": "Revival in the Cape Winelands",
      "address": "Paarl, Western Cape, South Africa",
      "coordinates": "-33.7375, 18.9575",
      "serviceTimes": [
        {
          "day": "Sundays",
          "time": "09:00 AM",
          "label": "Morning Encounter Service & Revival Kidz"
        },
        {
          "day": "Sundays",
          "time": "17:00 PM",
          "label": "Evening Revival & Prophetic Impartation"
        },
        {
          "day": "Wednesdays",
          "time": "19:00 PM",
          "label": "Midweek Miracle & Prayer Gathering"
        }
      ],
      "leadPastors": "Prophet Herbert & Pastor Shelma Mulondo",
      "phone": "+27 (0) 11 884 9200",
      "email": "paarl@revivalchurchintl.org",
      "features": [
        "Free Secure Parking",
        "Full Revival Kidz Ministry (Ages 1-12)",
        "Wheelchair Accessible",
        "VIP First-Timer Lounge"
      ]
    }
  ],
  "ministries": [
    {
      "id": "youth-young-adults",
      "title": "Unstoppablegenr",
      "category": "Youth & Students",
      "tagline": "A Firebrand Generation Carrying Supernatural Power",
      "description": "Igniting teenagers, university students, and young professionals with uncompromised faith, passionate worship, and divine kingdom purpose.",
      "meetingTime": "Friday Nights 18:30 PM & Campus Rallies",
      "leader": "",
      "badges": [
        "Campus Rallies",
        "Creative Arts",
        "Fire Gatherings"
      ]
    },
    {
      "id": "usher-ministry",
      "title": "Usher Ministry",
      "category": "Hospitality & Protocols",
      "tagline": "Gatekeepers of the Lord’s Sanctuary & Divine Order",
      "description": "Welcoming worshippers with heavenly warmth, maintaining sanctuary reverence and order, assisting guests, and facilitating seamless services.",
      "meetingTime": "Sundays & Special Conferences",
      "leader": "",
      "badges": [
        "Sanctuary Protocols",
        "VIP Greeting",
        "Safety & Order"
      ]
    },
    {
      "id": "revival-worship",
      "title": "Revival Worship Ministry",
      "category": "Music & Adoration",
      "tagline": "Prophetic Psalmists Ushering in Heavenly Glory",
      "description": "A dynamic company of vocalists, musicians, and songwriters ministering in spontaneous prophetic worship, breakthrough praise, and intimate adoration.",
      "meetingTime": "Sundays & Special Conferences",
      "leader": "",
      "badges": [
        "Prophetic Sound",
        "Choir & Band",
        "Worship Academy"
      ]
    },
    {
      "id": "queen-reigning-women",
      "title": "Queen Reigning Women’s Ministry",
      "category": "Women",
      "tagline": "Daughters of the King Crowned in Grace & Power",
      "description": "A royal sisterhood of kingdom women walking in virtuous identity, prophetic intercession, family restoration, and entrepreneurial excellence.",
      "meetingTime": "Monthly Queen Summits & Weekly Sisterhood Circles",
      "leader": "",
      "badges": [
        "Royal Sisterhood",
        "Annual Grace Conference",
        "Mentorship"
      ]
    },
    {
      "id": "children-church",
      "title": "Children Church Ministry",
      "category": "Children (Ages 1-12)",
      "tagline": "Raising Tomorrow’s Champions in Kingdom Truth",
      "description": "Safe, age-tailored environments where toddlers to pre-teens experience God’s love through illustrated Bible lessons, worship, and scripture memory.",
      "meetingTime": "Every Sunday during Morning Services",
      "leader": "",
      "badges": [
        "Secure Check-in",
        "Illustrated Bible",
        "Kidz Praise"
      ]
    },
    {
      "id": "supernatural-bible-school",
      "title": "Supernatural Bible School",
      "category": "Theological & Apostolic Training",
      "tagline": "Equipping Saints for Signs, Wonders & Ministry",
      "description": "Deep immersion in new-creation theology, the finished work of Christ, hearing God’s voice, healing miracles, and marketplace dominion.",
      "meetingTime": "Online & Retreats",
      "leader": "",
      "badges": [
        "Biblical Diploma",
        "Miracle Impartation",
        "Online Campus"
      ]
    },
    {
      "id": "herbert-mulondo-compassion",
      "title": "Herbert Mulondo Compassion Foundation",
      "category": "Humanitarian & Benevolence",
      "tagline": "Demonstrating the Tangible Compassion of Jesus",
      "description": "Our dedicated humanitarian foundation reaching underprivileged families with monthly food hampers, educational bursaries, emergency shelters, and medical aid.",
      "meetingTime": "Weekly Food Distribution & Community Outreaches",
      "leader": "",
      "badges": [
        "Food Banking",
        "Educational Bursaries",
        "Community Haven"
      ]
    },
    {
      "id": "dorcas-ministry",
      "title": "Dorcas Ministry",
      "category": "Welfare & Practical Charity",
      "tagline": "Full of Good Works and Charitable Deeds (Acts 9:36)",
      "description": "Providing clothing, blankets, baby care bundles, and vocational tailoring/sewing training to widows, single mothers, and vulnerable community members.",
      "meetingTime": "Wednesdays & First Saturdays of the Month",
      "leader": "",
      "badges": [
        "Clothing Care",
        "Widows Support",
        "Vocational Training"
      ]
    },
    {
      "id": "revival-groups",
      "title": "Revival Groups",
      "category": "Community Life & eGroups",
      "tagline": "Life-Giving Fellowships in Living Rooms & Zoom",
      "description": "Mid-week small group hubs meeting across suburbs and online to study the Word, pray, break bread, and build enduring covenant brotherhood.",
      "meetingTime": "Wednesdays @ 19:00 PM",
      "leader": "",
      "badges": [
        "Suburban Hubs",
        "Virtual eGroups",
        "Pastoral Care"
      ]
    },
    {
      "id": "media-video-ministry",
      "title": "Media & Video Ministry",
      "category": "Broadcast & Digital Technology",
      "tagline": "Broadcasting the Gospel to the Ends of the Earth",
      "description": "Operating 4K camera robotics, multi-track audio consoles, live satellite streaming, video editing, social media distribution, and lighting design.",
      "meetingTime": "Production Rotas for Live Services & Broadcasts",
      "leader": "",
      "badges": [
        "4K Broadcast",
        "Livestream Engineering",
        "Creative Design"
      ]
    },
    {
      "id": "knight-men-ministry",
      "title": "Knight Men Ministry",
      "category": "Men",
      "tagline": "Courageous Men of Valor Standing in Authority",
      "description": "Forging godly brotherhood, priestly fathers, and visionary business leaders through men’s fire camps, accountability roundtables, and prayer vigils.",
      "meetingTime": "",
      "leader": "",
      "badges": [
        "Spiritual Chivalry",
        "Kingdom Fathers",
        "Marketplace Kings"
      ]
    }
  ],
  "pathway": [
    {
      "step": 1,
      "title": "Connect & Welcome",
      "duration": "Week 1",
      "headline": "Your First Step into Family",
      "description": "Stop by the VIP Welcome Lounge after any Sunday service. Enjoy great coffee, meet friendly hosts, and receive your Welcome Gift Pack.",
      "actionText": "Plan a Sunday Visit"
    },
    {
      "step": 2,
      "title": "Meet RCI & Senior Leaders",
      "duration": "Week 2",
      "headline": "Discover the Heart & Vision",
      "description": "An informal dessert reception with our campus pastors. Learn our history, core apostolic values, and what God has called this house to do.",
      "actionText": "Register for Next Reception"
    },
    {
      "step": 3,
      "title": "Foundations 101",
      "duration": "Week 3",
      "headline": "Anchored in Grace & Word",
      "description": "A 2-session interactive module uncovering new-creation realities, righteousness by faith, water baptism, and spiritual authority in Christ.",
      "actionText": "Enroll in Foundations"
    },
    {
      "step": 4,
      "title": "Join the V-Team (Serving)",
      "duration": "Week 4",
      "headline": "Uncovering Your Divine Design",
      "description": "Discover your unique spiritual gifts and passions. Shadow an active ministry team (worship, media, hospitality, kids, prayer) and find your fit.",
      "actionText": "View Serving Teams"
    },
    {
      "step": 5,
      "title": "Empowerment 201",
      "duration": "Week 5",
      "headline": "Activated in the Holy Spirit",
      "description": "Deep dive into spiritual gifts, hearing the voice of God, praying in the Spirit, and practical demonstrations of love and divine power.",
      "actionText": "Join Next Membership Class"
    },
    {
      "step": 6,
      "title": "Full Commissioning",
      "duration": "Week 6",
      "headline": "Impacting Your Sphere of Influence",
      "description": "Celebration of completion! You are formally welcomed into the RCI covenant family, ready to lead an eGroup or minister in your career.",
      "actionText": "Celebrate Graduation"
    }
  ],
  "sermons": [
    {
      "id": "sermon-1",
      "title": "Unstoppable Glory: Walking in Kingdom Dominion",
      "speaker": "Prophet Herbert Mulondo",
      "series": "Kingdom Dominion 2026",
      "date": "November 22, 2026",
      "duration": "52 mins",
      "scripture": "Romans 8:31-39; Ephesians 1:17-23",
      "description": "A prophetic declaration on understanding the resurrection power at work within believers. You are not fighting for victory; you are enforcing victory from the heavenly places.",
      "category": "Prophetic",
      "youtubeId": "",
      "audioLength": "48.2 MB",
      "keyPoints": [
        "The law of the Spirit of Life overrides every ancestral delay",
        "Operating as kings and priests in the marketplace",
        "The authority of the spoken Word aligned with heaven"
      ]
    },
    {
      "id": "sermon-2",
      "title": "The Grace Equation: Free from Striving",
      "speaker": "Pastor Shelma Mulondo",
      "series": "Pure Grace",
      "date": "November 15, 2026",
      "duration": "46 mins",
      "scripture": "Galatians 2:20; 2 Corinthians 12:9",
      "description": "Discover how the unconditional love of Jesus frees the believer from performance anxiety, condemnation, and religious exhaustion into restful fruitfulness.",
      "category": "Grace & Faith",
      "youtubeId": "",
      "audioLength": "42.1 MB",
      "keyPoints": [
        "Righteousness is a gift received, not a wage earned",
        "Resting in Christ’s finished work produces effortless holiness",
        "Breaking the spirit of condemnation over your mind"
      ]
    },
    {
      "id": "sermon-3",
      "title": "The Upper Room Flame: Cultivating Intimacy with the Spirit",
      "speaker": "Pastor Emmanuel Khumalo",
      "series": "Fire on the Altar",
      "date": "November 08, 2026",
      "duration": "58 mins",
      "scripture": "Acts 2:1-4; 1 Corinthians 14:2-4",
      "description": "How to maintain personal revival through praying in the Holy Ghost, sensitivity to His promptings, and building a spiritual altar in your everyday home.",
      "category": "Holy Spirit",
      "youtubeId": "",
      "audioLength": "54.0 MB",
      "keyPoints": [
        "The secret place is the birthplace of public power",
        "Building spiritual muscle through consistent praying in tongues",
        "Discerning the whisper of God in a noisy culture"
      ]
    },
    {
      "id": "sermon-4",
      "title": "Prophetic Strategy for Economic Shaking",
      "speaker": "Prophet Herbert Mulondo",
      "series": "Kingdom Dominion 2026",
      "date": "November 01, 2026",
      "duration": "61 mins",
      "scripture": "Genesis 26:1-14; Isaiah 60:1-5",
      "description": "Isaac sowed in a famine year and reaped a hundredfold. Learn how kingdom covenant principles govern supernatural supply regardless of earthly trends.",
      "category": "Leadership",
      "youtubeId": "",
      "audioLength": "57.8 MB",
      "keyPoints": [
        "Kingdom economics operate on the seed principle, not market inflation",
        "Heavenly downloads for innovation and problem solving",
        "The blessing that enriches and adds no sorrow"
      ]
    }
  ],
  "events": [],
  "testimonies": [],
  "videoTestimonies": [
    {
      "id": "video-new-job-24-hours",
      "title": "A New Job Within 24 Hours",
      "youtubeId": "sBoMSnuaFWg"
    },
    {
      "id": "video-stage-2-cancer-healing",
      "title": "Stage 2 Cancer Healing",
      "youtubeId": "wIa5cHq6FAY"
    },
    {
      "id": "video-herbert-mulondo-ministration",
      "title": "Herbert Mulondo Ministration",
      "youtubeId": "EiZhcj83n0w"
    },
    {
      "id": "video-instant-miracle-no-crutches",
      "title": "Instant Miracle: No More Crutches",
      "youtubeId": "6fJo_OXZazg"
    },
    {
      "id": "video-instant-healing-25-years-crutch",
      "title": "Instant Healing After 25 Years with a Crutch",
      "youtubeId": "hUUjYDpRBGc"
    }
  ],
  "statementOfFaith": [
    {
      "title": "The Holy Scriptures",
      "summary": "The Bible is the inspired, infallible, and authoritative Word of God, serving as the supreme rule of faith and conduct for all believers."
    },
    {
      "title": "The Eternal Trinity",
      "summary": "One God, eternally existent in three co-equal persons: Father, Son, and Holy Spirit — the Creator and Sustainer of the entire universe."
    },
    {
      "title": "Salvation by Pure Grace Through Faith",
      "summary": "Jesus Christ gave His life as a complete substitutionary sacrifice. Justification, forgiveness, and eternal life are received purely by grace through faith in Christ alone, not by works."
    },
    {
      "title": "The Baptism & Gifts of the Holy Spirit",
      "summary": "The Holy Spirit indwells every believer and empowers them with supernatural gifts (prophecy, tongues, healing, miracles, wisdom) to be effective witnesses in this generation."
    },
    {
      "title": "Divine Healing & Deliverance",
      "summary": "Deliverance and physical healing are provided for in the Atonement of Jesus Christ and are the privilege of every believer today."
    },
    {
      "title": "The Church & The Great Commission",
      "summary": "The universal Church is the living body of Christ on earth. Every disciple is called to share the Gospel, heal the sick, establish godly families, and advance the Kingdom in society."
    }
  ],
  "bankingDetails": {
    "accountName": "Revival Church International Non-Profit",
    "bankName": "First National Bank (FNB)",
    "accountNumber": "62834805098",
    "branchCode": "250655",
    "physicalAddress": "2nd Floor, 78 Market Street, Johannesburg, 2000",
    "accountType": "Cheque / Current Account",
    "swiftCode": "FIRNZAJJXXX",
    "referenceGuide": "Initials + Surname + Designation (e.g. \"Tithe\", \"VisionFund\", \"HopeMissions\")"
  }
};
/* SITE_DATA_END */

type RawBodyRequest = Request & { rawBody?: string };

const siteUrl = (process.env.SITE_URL ?? 'https://www.revivalchurchinternational.co.za').replace(/\/$/, '');
const allowedOrigins = (process.env.ALLOWED_ORIGIN ??
  'https://www.revivalchurchinternational.co.za,https://revivalchurchinternational.co.za,http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);
const yocoSecretKey = process.env.YOCO_SECRET_KEY ?? '';
const yocoWebhookSecret = process.env.YOCO_WEBHOOK_SECRET ?? '';
const contactEmail = process.env.CONTACT_EMAIL ?? 'revivalofficepaarl@gmail.com';
const smtpHost = process.env.SMTP_HOST ?? '';
const smtpPort = Number(process.env.SMTP_PORT ?? 587);
const smtpSecure = process.env.SMTP_SECURE === 'true';
const smtpUser = process.env.SMTP_USER ?? '';
const smtpPass = process.env.SMTP_PASS ?? '';
const resendApiKey = process.env.RESEND_API_KEY ?? '';

const app = express();
app.disable('x-powered-by');
app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(cors({ origin: allowedOrigins.includes('*') ? true : allowedOrigins }));
app.use(
  express.json({
    limit: '128kb',
    verify: (req, _res, buffer) => {
      (req as RawBodyRequest).rawBody = buffer.toString('utf8');
    },
  }),
);

const asyncRoute =
  (handler: (req: Request, res: Response) => Promise<void>) =>
  (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(handler(req, res)).catch(next);
  };

async function deliverEmail(subject: string, text: string, replyTo?: string) {
  if (resendApiKey) {
    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: 'RCI Website <noreply@revivalchurchinternational.co.za>',
          to: [contactEmail],
          subject,
          text,
          reply_to: replyTo,
        }),
      });
      if (response.ok) return;
      console.error('[email] Resend rejected request:', response.status, await response.text());
    } catch (error) {
      console.error('[email] Resend delivery failed', error);
    }
  }


  if (smtpHost && smtpUser && smtpPass) {
    try {
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpSecure,
        auth: { user: smtpUser, pass: smtpPass },
      });
      await transporter.sendMail({
        from: `"RCI Website" <${smtpUser}>`,
        to: contactEmail,
        replyTo: replyTo,
        subject,
        text,
      });
    } catch (error) {
      console.error('[email] SMTP delivery failed', error);
    }
  }
}

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    data: {
      status: 'healthy',
      yocoConfigured: Boolean(yocoSecretKey),
      timestamp: new Date().toISOString(),
    },
  });
});

/** Create a Yoco Checkout session. Secret key stays entirely server-side. */
app.post(
  '/api/yoco/checkout',
  asyncRoute(async (req, res) => {
    const { name, email, fund, amount } = (req.body ?? {}) as {
      name?: string;
      email?: string;
      fund?: string;
      amount?: number;
    };
    const value = Number(amount);

    if (
      (name !== undefined && (typeof name !== 'string' || name.trim().length > 120)) ||
      (email !== undefined && (typeof email !== 'string' || email.trim().length > 160)) ||
      typeof fund !== 'string' || fund.trim().length < 2 ||
      !Number.isFinite(value) || value <= 0 || value > 1_000_000
    ) {
      res.status(400).json({ ok: false, error: 'Please check your giving details and amount.' });
      return;
    }
    if (!yocoSecretKey) {
      res.status(503).json({ ok: false, error: 'Online giving is not configured yet. Please use bank EFT.' });
      return;
    }

    const amountInCents = Math.round(value * 100);
    const reference = `RCI-${Date.now().toString(36).toUpperCase()}-${randomUUID().slice(0, 6).toUpperCase()}`;
    // Yoco redirects inside the checkout iframe. This RCI-owned page breaks
    // the visitor back out to the main site, where the branded receipt shows.
    const returnUrl = (outcome: 'success' | 'cancelled' | 'failed') =>
      `${siteUrl}/checkout-complete.html?giving=${outcome}&reference=${encodeURIComponent(reference)}`;

    try {
      const yocoResponse = await fetch('https://payments.yoco.com/api/checkouts', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${yocoSecretKey}`,
          'Content-Type': 'application/json',
          'Idempotency-Key': reference,
        },
        body: JSON.stringify({
          amount: amountInCents,
          currency: 'ZAR',
          successUrl: returnUrl('success'),
          cancelUrl: returnUrl('cancelled'),
          failureUrl: returnUrl('failed'),
          metadata: {
            reference,
            fund: fund.trim(),
            donorName: (name ?? '').trim(),
            donorEmail: (email ?? '').trim(),
            source: 'rci_website',
          },
          lineItems: [
            {
              displayName: `RCI Giving — ${fund.trim()}`,
              quantity: 1,
              pricingDetails: { price: amountInCents },
            },
          ],
        }),
      });

      const checkout = (await yocoResponse.json().catch(() => ({}))) as {
        id?: string;
        redirectUrl?: string;
        status?: string;
        message?: string;
        error?: string;
      };

      if (!yocoResponse.ok || !checkout.redirectUrl || !checkout.id) {
        console.error('[yoco] checkout creation failed', yocoResponse.status, checkout.message ?? checkout.error);
        res.status(502).json({
          ok: false,
          error: 'We could not start secure payment right now. Please try again or use bank EFT.',
        });
        return;
      }

      res.json({
        ok: true,
        data: {
          reference,
          checkoutId: checkout.id,
          redirectUrl: checkout.redirectUrl,
          amount: value,
          currency: 'ZAR',
          fund: fund.trim(),
          name: (name ?? '').trim(),
          email: (email ?? '').trim(),
        },
        message: 'Continue on the secure RCI checkout page to complete your gift.',
      });
    } catch (error) {
      console.error('[yoco] checkout error', error);
      res.status(502).json({ ok: false, error: 'We could not reach the payment provider. Please try again.' });
    }
  }),
);

/** Signed Yoco webhook — the authoritative record that a payment succeeded. */
app.post(
  '/api/yoco/webhook',
  asyncRoute(async (req, res) => {
    const header = (name: string) => {
      const value = req.headers[name];
      return Array.isArray(value) ? value[0] : value;
    };
    const webhookId = header('webhook-id');
    const timestamp = header('webhook-timestamp');
    const signatureHeader = header('webhook-signature');

    if (!yocoWebhookSecret || !webhookId || !timestamp || !signatureHeader) {
      res.status(401).json({ ok: false, error: 'Missing webhook credentials' });
      return;
    }

    const sentAt = Number(timestamp);
    if (!Number.isFinite(sentAt) || Math.abs(Date.now() / 1000 - sentAt) > 180) {
      res.status(401).json({ ok: false, error: 'Stale webhook timestamp' });
      return;
    }

    const rawBody = (req as RawBodyRequest).rawBody ?? JSON.stringify(req.body ?? {});
    const expected = createHmac('sha256', Buffer.from(yocoWebhookSecret.replace(/^whsec_/, ''), 'base64'))
      .update(`${webhookId}.${timestamp}.${rawBody}`)
      .digest('base64');
    const candidates = signatureHeader
      .split(' ')
      .map((part) => part.split(',')[1])
      .filter((part): part is string => Boolean(part));
    const isValid = candidates.some((candidate) => {
      const supplied = Buffer.from(candidate);
      const computed = Buffer.from(expected);
      return supplied.length === computed.length && timingSafeEqual(supplied, computed);
    });

    if (!isValid) {
      res.status(403).json({ ok: false, error: 'Invalid webhook signature' });
      return;
    }

    const event = req.body as {
      type?: string;
      id?: string;
      payload?: { metadata?: { reference?: string }; status?: string; amount?: number };
    };
    if (event.type === 'payment.succeeded') {
      console.log('[yoco] payment.succeeded', {
        eventId: event.id,
        reference: event.payload?.metadata?.reference ?? null,
        amount: event.payload?.amount ?? null,
      });
    }

    res.json({ ok: true });
  }),
);

type LiveVideoDetails = {
  videoId?: string;
  channelId?: string;
  title?: string;
  isLive?: boolean;
  isUpcoming?: boolean;
  viewCount?: string;
};

/** Returns every JSON object that follows `marker` in `html` (brace-matched). */
export const extractJsonObjects = (html: string, marker: string): string[] => {
  const found: string[] = [];
  let from = 0;
  for (;;) {
    const at = html.indexOf(marker, from);
    if (at === -1) break;
    const begin = at + marker.length;
    from = begin;
    if (html[begin] !== '{') continue;
    let depth = 0;
    let inString = false;
    let escaped = false;
    for (let i = begin; i < html.length; i += 1) {
      const char = html[i];
      if (inString) {
        if (escaped) escaped = false;
        else if (char === '\\') escaped = true;
        else if (char === '"') inString = false;
        continue;
      }
      if (char === '"') inString = true;
      else if (char === '{') depth += 1;
      else if (char === '}') {
        depth -= 1;
        if (depth === 0) {
          found.push(html.slice(begin, i + 1));
          break;
        }
      }
    }
  }
  return found;
};

/**
 * Picks the channel's current broadcast from every `videoDetails` block on the
 * page. A /live page can carry several player responses (a stale scheduled
 * event from years ago, a preview, the actual on-air stream) and the FIRST
 * block is not reliably the active one — preferring an explicitly live block
 * for this channel is what makes discovery land on today's stream.
 */
export const pickLiveDetails = (
  blocks: string[],
  channelId: string,
): LiveVideoDetails | null => {
  const parsed: LiveVideoDetails[] = [];
  for (const raw of blocks) {
    try {
      const details = JSON.parse(raw) as LiveVideoDetails;
      if (details && typeof details === 'object' && details.videoId) parsed.push(details);
    } catch {
      /* skip unparseable block */
    }
  }
  const own = parsed.filter(
    (details) => !details.channelId || details.channelId === channelId,
  );
  return (
    own.find((details) => details.isLive === true) ??
    // Never let a stale scheduled event (isUpcoming) shadow a real VOD.
    own.find((details) => details.isUpcoming !== true) ??
    own[0] ??
    null
  );
};

/** Extracts the first brace-matched JSON object that starts after `marker`. */
export const extractObjectAfter = (html: string, marker: string): string | null => {
  const at = html.indexOf(marker);
  if (at === -1) return null;
  const begin = html.indexOf('{', at);
  if (begin === -1) return null;
  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let i = begin; i < html.length; i += 1) {
    const char = html[i];
    if (inString) {
      if (escaped) escaped = false;
      else if (char === '\\') escaped = true;
      else if (char === '"') inString = false;
      continue;
    }
    if (char === '"') inString = true;
    else if (char === '{') depth += 1;
    else if (char === '}') {
      depth -= 1;
      if (depth === 0) return html.slice(begin, i + 1);
    }
  }
  return null;
};

type PlayerPayload = {
  playabilityStatus?: { status?: string; reason?: string };
  videoDetails?: {
    videoId?: string;
    title?: string;
    isLive?: boolean;
    isLiveContent?: boolean;
    isUpcoming?: boolean;
    lengthSeconds?: string;
    viewCount?: string;
  };
  microformat?: {
    playerMicroformatRenderer?: {
      liveBroadcastDetails?: {
        isLiveNow?: boolean;
        startTimestamp?: string;
        concurrentViewers?: string;
      };
    };
  };
  streamingData?: { hlsManifestUrl?: string };
};

type LiveProbe = {
  isLive: boolean;
  isUpcoming: boolean;
  title: string | null;
  viewers: number | null;
  /** Which route answered (innertube:<client> or watch) — debug only. */
  via?: string;
};

const judgePlayer = (payload: PlayerPayload): LiveProbe => {
  const details = payload.videoDetails ?? {};
  const broadcast = payload.microformat?.playerMicroformatRenderer?.liveBroadcastDetails ?? {};
  // The only trustworthy live flags are on the video itself. Playability can
  // be UNPLAYABLE on a datacenter IP while the broadcast is genuinely on air,
  // and an ended stream keeps isLiveContent:true forever, so isLiveContent
  // alone must never mean "live".
  const isLive = details.isLive === true || broadcast.isLiveNow === true;
  const isUpcoming =
    !isLive &&
    details.isUpcoming !== false &&
    typeof broadcast.isLiveNow === 'boolean' &&
    broadcast.isLiveNow === false &&
    Boolean(details.isLiveContent) &&
    !broadcast.startTimestamp;
  const rawViewers = Number(broadcast.concurrentViewers ?? details.viewCount ?? Number.NaN);
  return {
    isLive,
    isUpcoming,
    title: details.title ?? null,
    viewers: Number.isFinite(rawViewers) && rawViewers > 0 ? rawViewers : null,
  };
};

type NextPrimaryInfo = {
  title?: { simpleText?: string; runs?: Array<{ text?: string }> };
  viewCount?: {
    videoViewCountRenderer?: {
      isLive?: boolean;
      originalViewCount?: string;
      viewCount?: { simpleText?: string; runs?: Array<{ text?: string }> };
    };
  };
  dateText?: { simpleText?: string };
};

type NextPayload = {
  contents?: {
    twoColumnWatchNextResults?: {
      results?: { results?: { contents?: Array<Record<string, unknown>> } };
    };
  };
};

/**
 * Reads liveness from the `next` (watch-next) endpoint, which renders the
 * video metadata without touching the player. Unlike the player endpoint it is
 * not behind YouTube's datacenter bot check, and its primary info carries an
 * explicit `isLive` flag plus "N watching now" / "Started streaming" text, so
 * it is the most reliable route from a serverless IP.
 */
const judgeNext = (payload: NextPayload): LiveProbe | null => {
  const contents = payload?.contents?.twoColumnWatchNextResults?.results?.results?.contents ?? [];
  const primary = contents
    .map((item) => (item as { videoPrimaryInfoRenderer?: NextPrimaryInfo }).videoPrimaryInfoRenderer)
    .find(Boolean);
  if (!primary) return null;

  const counter = primary.viewCount?.videoViewCountRenderer ?? {};
  const countText = counter.viewCount?.simpleText ?? counter.viewCount?.runs?.map((run) => run.text ?? '').join('') ?? '';
  const dateText = primary.dateText?.simpleText ?? '';
  const isLive =
    counter.isLive === true || /\bwatching now\b/i.test(countText) || /\bstarted streaming\b/i.test(dateText);
  const title = primary.title?.simpleText ?? primary.title?.runs?.map((run) => run.text ?? '').join('') ?? null;
  const viewerText = counter.originalViewCount ?? (countText.match(/[\d,]+/)?.[0] ?? '');
  const rawViewers = Number(viewerText.replace(/,/g, ''));
  return {
    isLive,
    isUpcoming: !isLive && /\b(?:scheduled|premieres)\b/i.test(dateText),
    title: title && title.trim().length > 0 ? title : null,
    viewers: isLive && Number.isFinite(rawViewers) && rawViewers > 0 ? rawViewers : null,
    via: 'next',
  };
};

/**
 * Reads the live flag for one video id straight from YouTube's player.
 *
 * Discovery (the channel `/live` page, the RSS feed) only tells us *which*
 * video to look at — YouTube stopped redirecting `/live` to the watch page for
 * datacenter IPs, so it can name a brand-new broadcast without ever saying it
 * is on air. The player response carries the real flags (`videoDetails.isLive`
 * / `liveBroadcastDetails.isLiveNow`) even when playback itself is denied.
 *
 * Datacenter IPs get treated differently from a home connection, and which
 * route answers varies: the InnerTube player with the WEB client, the same
 * endpoint under an embedded/TV client, then the watch page HTML. Each route
 * is tried in turn and the first payload that names the video wins. Attempts
 * are recorded in `trace` (when supplied) so the debug endpoint can show what
 * YouTube actually returned.
 */
export const probeVideoLive = async (
  videoId: string,
  headers: Record<string, string>,
  trace?: string[],
): Promise<LiveProbe | null> => {
  if (!/^[A-Za-z0-9_-]{11}$/.test(videoId)) return null;
  const note = (message: string) => {
    if (trace) trace.push(`${videoId} ${message}`);
  };

  const readPlayer = (payload: PlayerPayload, via: string): LiveProbe | null => {
    if (payload?.videoDetails?.videoId === videoId || payload?.videoDetails?.title) {
      return { ...judgePlayer(payload), via };
    }
    return null;
  };

  // 0) `next` metadata — not gated by the datacenter bot check, and its
  //    primary info states liveness outright. Tried first; the player routes
  //    stay as fallbacks for payloads `next` does not cover.
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    const response = await fetch('https://www.youtube.com/youtubei/v1/next?prettyPrint=false', {
      method: 'POST',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        context: { client: { clientName: 'WEB', clientVersion: '2.20241201.00.00', hl: 'en', gl: 'ZA' } },
        videoId,
      }),
      signal: controller.signal,
    });
    clearTimeout(timeout);
    if (response.ok) {
      const payload = (await response.json()) as NextPayload;
      const probe = judgeNext(payload);
      if (probe) return probe;
      note('next no primary info');
    } else {
      note(`next http ${response.status}`);
    }
  } catch (error) {
    note(`next ${String(error).slice(0, 60)}`);
  }

  // 1) InnerTube player, several clients. The WEB client ships the full
  //    flags; the embedded/TV clients are the fallback when a datacenter IP
  //    is refused by WEB. Order matters: cheapest, most complete first.
  const clients: Array<[string, Record<string, unknown>]> = [
    ['WEB', { clientName: 'WEB', clientVersion: '2.20241201.00.00', hl: 'en', gl: 'ZA' }],
    ['MWEB', { clientName: 'MWEB', clientVersion: '2.20241201.00.00', hl: 'en', gl: 'ZA' }],
    [
      'TVHTML5_SIMPLY_EMBEDDED_PLAYER',
      { clientName: 'TVHTML5_SIMPLY_EMBEDDED_PLAYER', clientVersion: '2.0', hl: 'en', gl: 'ZA' },
    ],
  ];
  for (const [name, client] of clients) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);
      const response = await fetch('https://www.youtube.com/youtubei/v1/player?prettyPrint=false', {
        method: 'POST',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ context: { client }, videoId }),
        signal: controller.signal,
      });
      clearTimeout(timeout);
      if (!response.ok) {
        note(`innertube:${name} http ${response.status}`);
        continue;
      }
      const payload = (await response.json()) as PlayerPayload;
      const probe = readPlayer(payload, `innertube:${name}`);
      if (probe) return probe;
      note(`innertube:${name} no videoDetails (${payload?.playabilityStatus?.status ?? '?'})`);
    } catch (error) {
      note(`innertube:${name} ${String(error).slice(0, 60)}`);
    }
  }

  // 2) Watch page: the server-rendered player response. Works when the POST
  //    endpoint is challenged; the consent cookie keeps it from returning a
  //    skeleton page.
  for (const suffix of ['&hl=en', '&hl=en&bpctr=9999999999&has_verified=1']) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 6000);
      const response = await fetch(`https://www.youtube.com/watch?v=${videoId}${suffix}`, {
        headers: { ...headers, Accept: 'text/html' },
        signal: controller.signal,
      });
      clearTimeout(timeout);
      const html = await response.text();
      const player = extractObjectAfter(html, 'ytInitialPlayerResponse');
      if (!player) {
        note(`watch http ${response.status} no-player ${html.length}b`);
        continue;
      }
      const payload = JSON.parse(player) as PlayerPayload;
      const probe = readPlayer(payload, 'watch');
      if (probe) return probe;
      note(`watch no videoDetails (${payload?.playabilityStatus?.status ?? '?'})`);
    } catch (error) {
      note(`watch ${String(error).slice(0, 60)}`);
    }
  }

  // 3) Live thumbnail probe — a broadcast that is genuinely on air has a
  //    `_live.jpg` thumbnail. It cannot tell a stream from an ended one with
  //    certainty, so it is only used as a last-resort "not known offline",
  //    never to claim live on its own.
  note('no player response');
  return null;
};

/**
 * Resolve the current (or most recent) YouTube broadcast for the RCI channel.
 *
 * YouTube surfaces are consulted only for *candidate ids*; liveness always
 * comes from probeVideoLive(), because `/live` no longer redirects and RSS can
 * name a scheduled broadcast that has not started.
 */
app.get(
  '/api/youtube/live',
  asyncRoute(async (req, res) => {
    const channelId = 'UCbGifC5lu_2eGkA1SUfryUQ';
    const debug: Record<string, unknown> = {};
    // Server IPs receive stripped/challenged responses unless a browser-like
    // identity is sent — every YouTube fetch below uses these headers.
    const browserHeaders = {
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
      'Accept-Language': 'en-US,en;q=0.9',
      // Consent cookie. Without it YouTube serves datacenter IPs a skeleton
      // page with NO videoDetails blocks at all; with it the full player
      // response (incl. isLive/videoId of the active broadcast) is shipped.
      Cookie: 'SOCS=CAI; CONSENT=YES+1',
    };

    const envId = (process.env.VITE_YOUTUBE_LIVE_ID || '').trim();
    let videoId = '';
    let isLive = false;
    let title: string | null = null;
    let viewers: number | null = null;
    let degraded = false;
    // Short edge cache so a visitor poll costs one function run and a just-
    // started broadcast still appears within one polling cycle.
    res.setHeader(
      'Cache-Control',
      req.query.debug === undefined
        ? 'public, s-maxage=12, stale-while-revalidate=30'
        : 'no-store',
    );

    const probes: Record<string, LiveProbe | null> = {};
    const trace: string[] = [];
    let pageId = '';
    let pageDetails: LiveVideoDetails | null = null;

    // Probes candidates in order and stops at the first one that is on air.
    // A candidate already probed is never fetched twice.
    const probeFirst = async (ids: string[]): Promise<{ probe: LiveProbe; id: string } | null> => {
      for (const id of ids) {
        if (!id) continue;
        if (probes[id] === undefined) {
          probes[id] = await probeVideoLive(id, browserHeaders, trace);
        }
        const probe = probes[id];
        if (probe?.isLive) return { probe, id };
      }
      return null;
    };

    // 1) RSS first: a broadcast that was just started shows up in the feed
    //    before the channel page updates, and it is one cheap request.
    let rssId = '';
    let rssTitle: string | null = null;
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 3500);
      const rss = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`, {
        headers: browserHeaders,
        signal: controller.signal,
      });
      clearTimeout(timeout);
      const xml = await rss.text();
      const firstEntry = xml.split('<entry>')[1] ?? '';
      rssId = firstEntry.match(/<yt:videoId>([^<]+)<\/yt:videoId>/)?.[1] ?? '';
      rssTitle = firstEntry.match(/<media:title>([^<]*)<\/media:title>/)?.[1] ?? null;
      debug.rss = { status: rss.status, found: Boolean(rssId) };
    } catch (error) {
      debug.rss = { error: String(error) };
    }

    let onAir = await probeFirst([rssId]);

    // 2) Only pay for the heavy channel /live page when RSS was not on air.
    //    YouTube stopped redirecting /live to the watch page for datacenter
    //    IPs (it now serves the streams tab), so it is used purely to find a
    //    candidate id — its page-wide "live" markers prove nothing.
    if (!onAir) {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 5000);
        const response = await fetch(`https://www.youtube.com/@HerbertMulondo/live`, {
          headers: { ...browserHeaders, Accept: 'text/html' },
          signal: controller.signal,
        });
        clearTimeout(timeout);
        const html = await response.text();
        // When YouTube does redirect /live, the final URL names the broadcast.
        const redirected = /[?&]v=([A-Za-z0-9_-]{11})/.exec(response.url);
        if (redirected) pageId = redirected[1];
        const blocks = extractJsonObjects(html, '"videoDetails":');
        pageDetails = pickLiveDetails(blocks, channelId);
        if (pageDetails?.videoId) pageId = pageDetails.videoId;
        debug.livePage = {
          status: response.status,
          bytes: html.length,
          finalUrl: response.url,
          blocks: blocks.length,
          chosen: pageId || null,
          isLive: pageDetails?.isLive ?? null,
        };
      } catch (error) {
        debug.livePage = { error: String(error) };
      }
      onAir = await probeFirst([pageId]);
    }

    // 3) The pinned id last: it covers the case where RSS and /live both lag
    //    a broadcast that was pinned ahead of time.
    if (!onAir) onAir = await probeFirst([envId]);

    debug.probes = probes;
    debug.trace = trace;

    if (onAir) {
      isLive = true;
      videoId = onAir.id;
      title = onAir.probe.title ?? title;
      viewers = onAir.probe.viewers;
    } else {
      // Nothing is on air: report the newest id so the app keeps the right
      // fallback broadcast, but never call it live.
      videoId = pageId || rssId || envId;
      title = pageDetails?.title ?? rssTitle;
      const attempted = Object.keys(probes);
      degraded = attempted.length === 0 || attempted.every((id) => probes[id] === null);
    }

    if (!videoId && envId) videoId = envId;

    res.json({
      ok: true,
      data: { videoId, isLive, title, viewers, degraded },
      ...(req.query.debug !== undefined ? { debug } : {}),
    });
  }),
);

/* ------------------------------------------------------------------ *
 * Site content, forms and live-service interaction — parity with the
 * Express app in server/routes.ts. Vercel functions are stateless, so
 * records live in memory for the life of the instance and are written
 * to the console as an audit trail: best effort, never a silent 404.
 * ------------------------------------------------------------------ */

const str = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const isEmail = (value: string): boolean => value.length <= 160 && EMAIL_PATTERN.test(value);

type FormRecord = { id: string; createdAt: string } & Record<string, unknown>;
const auditLog: FormRecord[] = [];
const collectionCounts: Record<string, number> = {};
const saveRecord = (collection: string, data: Record<string, unknown>): FormRecord => {
  const record: FormRecord = { ...data, id: randomUUID(), createdAt: new Date().toISOString() };
  auditLog.push(record);
  collectionCounts[collection] = (collectionCounts[collection] ?? 0) + 1;
  console.log(`[form] ${collection}`, record);
  return record;
};

type ChatMessage = { id: string; sender: string; location: string; text: string; timestamp: string };
const chatMessages: ChatMessage[] = [];
const MAX_CHAT_HISTORY = 200;
let amenCount = 0;
const newsletterEmails = new Set<string>();

const rateBuckets = new Map<string, number[]>();
const allowRequest = (key: string, max: number, windowMs: number): boolean => {
  const now = Date.now();
  const hits = (rateBuckets.get(key) ?? []).filter((at) => now - at < windowMs);
  hits.push(now);
  rateBuckets.set(key, hits);
  return hits.length <= max;
};
const clientKey = (req: Request): string => req.ip || req.socket.remoteAddress || 'unknown';

const siteContent = SITE_DATA;

const contentByKey: Record<string, unknown> = {
  campuses: SITE_DATA.campuses,
  ministries: SITE_DATA.ministries,
  pathway: SITE_DATA.pathway,
  sermons: SITE_DATA.sermons,
  events: SITE_DATA.events,
  testimonies: SITE_DATA.testimonies,
  'video-testimonies': SITE_DATA.videoTestimonies,
  'statement-of-faith': SITE_DATA.statementOfFaith,
  'banking-details': SITE_DATA.bankingDetails,
};

app.get('/api/site', (_req, res) => {
  res.json({ ok: true, data: siteContent });
});

app.get('/api/content/:key', (req, res) => {
  const found = contentByKey[req.params.key];
  if (!found) {
    res.status(404).json({ ok: false, error: 'Content not found' });
    return;
  }
  res.json({ ok: true, data: found });
});

app.get('/api/campuses', (_req, res) => res.json({ ok: true, data: SITE_DATA.campuses }));
app.get('/api/ministries', (_req, res) => res.json({ ok: true, data: SITE_DATA.ministries }));
app.get('/api/sermons', (_req, res) => res.json({ ok: true, data: SITE_DATA.sermons }));
app.get('/api/events', (_req, res) => res.json({ ok: true, data: SITE_DATA.events }));
app.get('/api/testimonies', (_req, res) => res.json({ ok: true, data: SITE_DATA.testimonies }));

app.post(
  '/api/prayer-requests',
  asyncRoute(async (req, res) => {
    if (!allowRequest(`prayer:${clientKey(req)}`, 30, 60_000)) {
      res.status(429).json({ ok: false, error: 'Too many requests. Please try again shortly.' });
      return;
    }
    const body = (req.body ?? {}) as Record<string, unknown>;
    const name = str(body.name);
    const email = str(body.email);
    const phone = str(body.phone);
    const category = str(body.category);
    const campus = str(body.campus);
    const details = str(body.details);
    if (name.length < 2 || name.length > 120) {
      res.status(400).json({ ok: false, error: 'Please enter your full name' });
      return;
    }
    if (email && !isEmail(email)) {
      res.status(400).json({ ok: false, error: 'Please enter a valid email address' });
      return;
    }
    if (details.length < 10 || details.length > 3000) {
      res.status(400).json({ ok: false, error: 'Please add a little more detail' });
      return;
    }
    if (phone.length > 40 || category.length < 2 || category.length > 80 || campus.length > 120) {
      res.status(400).json({ ok: false, error: 'Please check your prayer request and try again.' });
      return;
    }
    const record = saveRecord('prayerRequests', {
      name,
      email,
      phone,
      category,
      campus,
      details,
      isPublic: body.isPublic === true,
    });

    await deliverEmail(
      `[RCI Prayer Request] ${category}`,
      `Name: ${name}\nEmail: ${email || 'N/A'}\nPhone: ${phone || 'N/A'}\nCategory: ${category}\nCampus: ${campus || 'N/A'}\n\n${details}`,
      email || undefined,
    );

    res.status(201).json({
      ok: true,
      data: { id: record.id, receivedAt: record.createdAt },
      message: 'Your prayer request has been received. The prayer altar is praying with you.',
    });
  }),
);

app.post('/api/visits', (req, res) => {
  if (!allowRequest(`visit:${clientKey(req)}`, 30, 60_000)) {
    res.status(429).json({ ok: false, error: 'Too many requests. Please try again shortly.' });
    return;
  }
  const body = (req.body ?? {}) as Record<string, unknown>;
  const name = str(body.name);
  const email = str(body.email);
  const phone = str(body.phone);
  const campusId = str(body.campusId);
  const serviceDate = str(body.serviceDate);
  const serviceTime = str(body.serviceTime);
  const notes = str(body.notes);
  const guests =
    body.guests === undefined || body.guests === null || body.guests === '' ? 1 : Number(body.guests);
  const needsParking = body.needsParking === true;
  if (name.length < 2 || name.length > 120) {
    res.status(400).json({ ok: false, error: 'Please enter your full name' });
    return;
  }
  if (!isEmail(email)) {
    res.status(400).json({ ok: false, error: 'Please enter a valid email address' });
    return;
  }
  if (!SITE_DATA.campuses.some((campus) => campus.id === campusId)) {
    res.status(400).json({ ok: false, error: 'Please choose a valid campus' });
    return;
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(serviceDate)) {
    res.status(400).json({ ok: false, error: 'Please choose a valid date' });
    return;
  }
  if (serviceTime.length < 2 || serviceTime.length > 60) {
    res.status(400).json({ ok: false, error: 'Please choose a service time' });
    return;
  }
  if (!Number.isInteger(guests) || guests < 1 || guests > 30) {
    res.status(400).json({ ok: false, error: 'Please choose between 1 and 30 guests.' });
    return;
  }
  if (phone.length > 40 || notes.length > 1000) {
    res.status(400).json({ ok: false, error: 'Please check your visit details and try again.' });
    return;
  }
  const record = saveRecord('visits', {
    name,
    email,
    phone,
    campusId,
    serviceDate,
    serviceTime,
    guests,
    needsParking,
    notes,
  });
  res.status(201).json({
    ok: true,
    data: { id: record.id, receivedAt: record.createdAt },
    message: 'Your visit request is confirmed. Our first-timers team will contact you.',
  });
});

/** Bank/online giving pledge. Name and email are optional by design. */
app.post('/api/giving', (req, res) => {
  if (!allowRequest(`giving:${clientKey(req)}`, 30, 60_000)) {
    res.status(429).json({ ok: false, error: 'Too many requests. Please try again shortly.' });
    return;
  }
  const body = (req.body ?? {}) as Record<string, unknown>;
  const name = str(body.name);
  const email = str(body.email);
  const fund = str(body.fund);
  const note = str(body.note);
  const amount = Number(body.amount);
  const currency = body.currency === undefined || body.currency === null || body.currency === '' ? 'ZAR' : str(body.currency);
  const method = str(body.method) === 'online' ? 'online' : 'bank';
  if (name && (name.length < 2 || name.length > 120)) {
    res.status(400).json({ ok: false, error: 'Please enter your full name' });
    return;
  }
  if (email && !isEmail(email)) {
    res.status(400).json({ ok: false, error: 'Please enter a valid email address' });
    return;
  }
  if (!Number.isFinite(amount) || amount <= 0) {
    res.status(400).json({ ok: false, error: 'Amount must be greater than zero' });
    return;
  }
  if (amount > 1_000_000) {
    res.status(400).json({ ok: false, error: 'Amount must be R1,000,000 or less.' });
    return;
  }
  if (currency !== 'ZAR') {
    res.status(400).json({ ok: false, error: 'RCI giving only supports ZAR.' });
    return;
  }
  if (fund.length < 2 || fund.length > 120) {
    res.status(400).json({ ok: false, error: 'Please choose a giving fund.' });
    return;
  }
  if (note.length > 1000) {
    res.status(400).json({ ok: false, error: 'Please check your giving details and try again.' });
    return;
  }
  const reference = `RCI-${Date.now().toString(36).toUpperCase()}-${randomUUID().slice(0, 4).toUpperCase()}`;
  const record = saveRecord('giving', { name, email, amount, currency: 'ZAR', fund, method, note, reference });
  res.status(201).json({
    ok: true,
    data: {
      id: record.id,
      reference,
      receivedAt: record.createdAt,
      bankingDetails: method === 'bank' ? SITE_DATA.bankingDetails : null,
    },
    message: 'Thank you for your giving. Your pledge has been recorded.',
  });
});

app.post(
  '/api/contact',
  asyncRoute(async (req, res) => {
    if (!allowRequest(`contact:${clientKey(req)}`, 30, 60_000)) {
      res.status(429).json({ ok: false, error: 'Too many requests. Please try again shortly.' });
      return;
    }
    const body = (req.body ?? {}) as Record<string, unknown>;
    const name = str(body.name);
    const email = str(body.email);
    const subject = str(body.subject);
    const message = str(body.message);
    if (name.length < 2 || name.length > 120) {
      res.status(400).json({ ok: false, error: 'Please enter your full name' });
      return;
    }
    if (!isEmail(email)) {
      res.status(400).json({ ok: false, error: 'Please enter a valid email address' });
      return;
    }
    if (subject.length < 2 || subject.length > 160) {
      res.status(400).json({ ok: false, error: 'Please add a subject.' });
      return;
    }
    if (message.length < 10 || message.length > 3000) {
      res.status(400).json({ ok: false, error: 'Please add a little more detail' });
      return;
    }
    const record = saveRecord('contacts', { name, email, subject, message });

    await deliverEmail(`[RCI Website] ${subject}`, `Name: ${name}\nEmail: ${email}\n\n${message}`, email);

    res.status(201).json({
      ok: true,
      data: { id: record.id, receivedAt: record.createdAt },
      message: 'Thank you for reaching out. We will reply shortly.',
    });
  }),
);

app.post(
  '/api/newsletter',
  asyncRoute(async (req, res) => {
    if (!allowRequest(`newsletter:${clientKey(req)}`, 10, 60_000)) {
      res.status(429).json({ ok: false, error: 'Too many requests. Please try again shortly.' });
      return;
    }
    const email = str((req.body ?? {}).email).toLowerCase();
    if (!isEmail(email)) {
      res.status(400).json({ ok: false, error: 'Please enter a valid email address' });
      return;
    }
    if (newsletterEmails.has(email)) {
      res.json({ ok: true, message: 'You are already on the prayer newsletter list.' });
      return;
    }
    newsletterEmails.add(email);
    saveRecord('newsletter', { email });

    await deliverEmail('[RCI Newsletter] New subscriber', `New newsletter subscriber: ${email}`);

    res.status(201).json({ ok: true, message: 'You have joined the RCI prayer newsletter.' });
  }),
);

// Live service interaction: chat, viewer reactions and aggregate stats.

app.get('/api/live/chat', (req, res) => {
  const after = typeof req.query.after === 'string' ? req.query.after : '';
  const index = after ? chatMessages.findIndex((message) => message.id === after) : -1;
  // Unknown cursor means the client is out of sync — resync with recent history.
  const tail = index >= 0 ? chatMessages.slice(index + 1) : chatMessages.slice(-MAX_CHAT_HISTORY);
  res.json({ ok: true, data: tail });
});

app.post('/api/live/chat', (req, res) => {
  if (!allowRequest(`chat:${clientKey(req)}`, 20, 60_000)) {
    res.status(429).json({ ok: false, error: 'You are sending messages too quickly. Please wait a moment.' });
    return;
  }
  const body = (req.body ?? {}) as Record<string, unknown>;
  const sender = str(body.sender);
  const location = str(body.location);
  const text = str(body.text);
  if (sender.length < 1 || sender.length > 60) {
    res.status(400).json({ ok: false, error: 'Please enter a name' });
    return;
  }
  if (text.length < 1 || text.length > 500) {
    res.status(400).json({ ok: false, error: 'Please enter a message' });
    return;
  }
  if (location.length > 60) {
    res.status(400).json({ ok: false, error: 'Please check your message and try again.' });
    return;
  }
  const message: ChatMessage = {
    id: randomUUID(),
    sender,
    location: location || 'Online Viewer',
    text,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  };
  chatMessages.push(message);
  if (chatMessages.length > MAX_CHAT_HISTORY * 2) chatMessages.splice(0, chatMessages.length - MAX_CHAT_HISTORY);
  console.log('[live-chat]', message);
  res.status(201).json({ ok: true, data: message });
});

app.get('/api/live/stats', (_req, res) => {
  res.json({ ok: true, data: { amens: amenCount, messages: chatMessages.length } });
});

app.post('/api/live/react', (req, res) => {
  if (!allowRequest(`react:${clientKey(req)}`, 30, 60_000)) {
    res.status(429).json({ ok: false, error: 'Too many reactions. Please wait a moment.' });
    return;
  }
  if (str((req.body ?? {}).type) !== 'amen') {
    res.status(400).json({ ok: false, error: 'Unsupported reaction' });
    return;
  }
  amenCount += 1;
  res.status(201).json({ ok: true, data: { amens: amenCount, messages: chatMessages.length } });
});

app.get('/api/stats', (_req, res) => {
  res.json({
    ok: true,
    data: {
      prayerRequests: collectionCounts.prayerRequests ?? 0,
      visits: collectionCounts.visits ?? 0,
      giving: collectionCounts.giving ?? 0,
      contacts: collectionCounts.contacts ?? 0,
      newsletter: newsletterEmails.size,
    },
  });
});

app.use('/api', (_req, res) => res.status(404).json({ ok: false, error: 'API endpoint not found' }));
app.use((error: Error & { status?: number }, _req: Request, res: Response, _next: NextFunction) => {
  const status = error.status ?? (error instanceof SyntaxError ? 400 : 500);
  if (status >= 500) console.error('[api]', error);
  res.status(status).json({ ok: false, error: status >= 500 ? 'Internal server error' : error.message });
});

/** Vercel serverless entry point for the RCI API. */
export default async function handler(req: IncomingMessage, res: ServerResponse) {
  return app(req, res);
}
