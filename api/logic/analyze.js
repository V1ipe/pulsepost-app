// Heuristic-based analytics and generation (no external APIs)
export function suggestBestTimes({ timezone = 'Asia/Riyadh', recentPosts = [] }) {
  // recentPosts: [{publishedAtISO: '2025-09-10T18:30:00+03:00', likes: 120, comments: 10, views: 2000}, ...]
  // If no data, fallback to generalized best times for GCC audiences
  if (!recentPosts || recentPosts.length === 0) {
    return [
      { day: 'Sat', slot: '18:00–21:00' },
      { day: 'Sun', slot: '19:00–22:00' },
      { day: 'Mon', slot: '12:00–14:00' },
      { day: 'Tue', slot: '18:00–20:00' },
      { day: 'Wed', slot: '18:00–21:00' },
      { day: 'Thu', slot: '14:00–16:00' },
      { day: 'Fri', slot: '13:00–15:00' }
    ];
  }
  // Score posts by engagement rate; find hour bins
  const buckets = new Map(); // key: day-hour => {sum, n}
  for (const p of recentPosts) {
    const d = new Date(p.publishedAtISO);
    const dow = d.toLocaleString('en-US', { weekday: 'short', timeZone: timezone });
    const hour = d.toLocaleString('en-US', { hour: '2-digit', hour12: false, timeZone: timezone });
    const er = ((p.likes || 0) + (p.comments || 0)*2) / Math.max(1, p.views || (p.likes||0)*10);
    const key = `${dow}-${hour}`;
    const v = buckets.get(key) || { sum:0, n:0 };
    v.sum += er; v.n += 1;
    buckets.set(key, v);
  }
  const ranked = [...buckets.entries()]
    .map(([k, v]) => ({ key: k, score: v.sum / v.n }))
    .sort((a,b)=>b.score - a.score)
    .slice(0, 7)
    .map(({key}) => {
      const [dow, hour] = key.split('-');
      const h = parseInt(hour, 10);
      const end = (h+2)%24;
      const pad = (x)=>String(x).padStart(2,'0');
      return { day: dow, slot: `${pad(h)}:00–${pad(end)}:00` };
    });
  return ranked;
}

const HASHBANK = {
  'fitness': ['#Fitness', '#Gym', '#Workout', '#BodyTransformation', '#SaudiFitness', '#HealthyHabits', '#Calisthenics', '#Strength', '#Cardio', '#FlexUp'],
  'crypto': ['#Crypto', '#Bitcoin', '#Altcoins', '#Bybit', '#Binance', '#CryptoTrading', '#CryptoArab', '#Web3', '#DeFi', '#HODL'],
  'psychology': ['#Psychology', '#Neuroscience', '#SelfHelp', '#Mindset', '#Behavior', '#MentalHealth', '#Cognitive', '#Learning', '#Habits', '#Growth'],
  'business': ['#Business', '#Startup', '#SaaS', '#Marketing', '#Sales', '#Entrepreneur', '#SideHustle', '#Ecommerce', '#DigitalProducts', '#ArabBusiness']
};

function pick(arr, n) {
  const a = [...arr];
  const out = [];
  while (a.length && out.length < n) {
    const i = Math.floor(Math.random() * a.length);
    out.push(a.splice(i,1)[0]);
  }
  return out;
}

export function suggestHashtags({ niche = 'business', language = 'ar', extraKeywords = [] }) {
  const base = HASHBANK[niche] || HASHBANK['business'];
  const cleanedExtras = (extraKeywords || []).filter(Boolean).map(k => (k.startsWith('#') ? k : `#${k}`));
  const pool = [...new Set([...base, ...cleanedExtras])];
  const n = language === 'ar' ? 12 : 15;
  return pick(pool, n);
}

export function generateCaption({ offer, tone = 'assertive', language = 'ar', cta = 'اضغط الرابط بالبايو' }) {
  // Simple templating
  const tones = {
    'assertive': language === 'ar' ? 
      `الفرص ما تنتظر. ${offer}. ابدأ اليوم—${cta}.` :
      `Opportunities don’t wait. ${offer}. Start today—${cta}.`,
    'friendly': language === 'ar' ?
      `ودك تبدأ بسهولة؟ ${offer} 👇 ${cta}` :
      `Want a simple start? ${offer} 👇 ${cta}`,
    'story': language === 'ar' ?
      `قبل فترة كنت ضايع… اليوم تغيّر كل شيء. ${offer}. ${cta}` :
      `I used to be stuck… then things changed. ${offer}. ${cta}`
  };
  return tones[tone] || tones['assertive'];
}
