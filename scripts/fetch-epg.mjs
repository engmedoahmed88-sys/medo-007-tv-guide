/**
 * Zero-dependency Node 20/24 Cloud EPG Aggregator
 * Runs on GitHub Actions every 6 hours (.github/workflows/update-epg.yml)
 *
 * 1. Fetches 12 channels directly from elCinema (MBC 2, MBC 3, beIN Movies 1-4,
 *    OSN Premiere/Action/Hollywood/Family/Comedy, Mix One).
 * 2. Fetches the 6 protected/official-site channels (TCM, Discovery, Spacetoon,
 *    Cartoon Network, National Geographic AD, Al Jazeera Documentary) from open
 *    MENA XMLTV (.xml.gz) feeds — bypassing website 403 & browser CORS cleanly.
 * 3. Outputs a single unified public/epg-live.json consumed by the Android APK & Web app.
 */

import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const ELCINEMA_CHANNELS = [
  { channelId: 'mbc2', elCinemaId: '1128', category: 'movies', color: '#1E293B', accent: '#F59E0B' },
  { channelId: 'bein-movies-1', elCinemaId: '1322', category: 'movies', color: '#5C0B1B', accent: '#FFFFFF' },
  { channelId: 'bein-movies-2', elCinemaId: '1323', category: 'movies', color: '#69091B', accent: '#FFFFFF' },
  { channelId: 'bein-movies-3', elCinemaId: '1324', category: 'movies', color: '#330812', accent: '#FFFFFF' },
  { channelId: 'bein-movies-4', elCinemaId: '1325', category: 'movies', color: '#59081A', accent: '#FFFFFF' },
  { channelId: 'osn-premiere', elCinemaId: '1213', category: 'movies', color: '#450A0A', accent: '#FF1744' },
  { channelId: 'osn-action', elCinemaId: '1211', category: 'movies', color: '#7F1D1D', accent: '#FF1744' },
  { channelId: 'osn-hollywood', elCinemaId: '1391', category: 'movies', color: '#2D0A14', accent: '#FF4066' },
  { channelId: 'osn-family', elCinemaId: '1392', category: 'movies', color: '#4C1D95', accent: '#FB7185' },
  { channelId: 'osn-comedy', elCinemaId: '1257', category: 'movies', color: '#3B0A1A', accent: '#F43F5E' },
  { channelId: 'mix-one', elCinemaId: '1373', category: 'movies', color: '#064E3B', accent: '#34D399' },
  { channelId: 'mbc3', elCinemaId: '1241', category: 'kids', color: '#9A3412', accent: '#FACC15' },
];

// Open MENA XMLTV feeds covering the 6 protected official-site channels (and backups)
const XMLTV_FEEDS = [
  'https://epgshare01.online/epgshare01/epg_ripper_AE1.xml.gz',
  'https://epgshare01.online/epgshare01/epg_ripper_SA1.xml.gz',
  'https://epgshare01.online/epgshare01/epg_ripper_QA1.xml.gz',
  'https://epgshare01.online/epgshare01/epg_ripper_EG1.xml.gz',
];

const XMLTV_TARGETS = [
  {
    channelId: 'osn-tcm',
    category: 'movies',
    color: '#292524',
    accent: '#FFFFFF',
    patterns: ['tcm', 'turner classic'],
  },
  {
    channelId: 'discovery-osn',
    category: 'documentaries',
    color: '#0C4A6E',
    accent: '#38BDF8',
    patterns: ['discovery channel', 'discovery.ae', 'discovery.me', 'discovery hd'],
  },
  {
    channelId: 'spacetoon',
    category: 'kids',
    color: '#1E3A8A',
    accent: '#FACC15',
    patterns: ['spacetoon'],
  },
  {
    channelId: 'cartoon-network',
    category: 'kids',
    color: '#0F172A',
    accent: '#38BDF8',
    patterns: ['cartoon network'],
  },
  {
    channelId: 'natgeo-ad',
    category: 'documentaries',
    color: '#422006',
    accent: '#FACC15',
    patterns: ['national geographic abu dhabi', 'nat geo abu dhabi', 'natgeo'],
  },
  {
    channelId: 'aljazeera-doc',
    category: 'documentaries',
    color: '#451A03',
    accent: '#F59E0B',
    patterns: ['al jazeera doc', 'aljazeera doc', 'الجزيرة الوثائقية'],
  },
  {
    channelId: 'baraem',
    category: 'kids',
    color: '#0369A1',
    accent: '#F97316',
    patterns: ['baraem', 'براعم'],
  },
];

function decodeHtml(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/<[^>]+>/g, '')
    .trim();
}

function parseXmltvDate(raw) {
  // Format: YYYYMMDDHHMMSS +HHMM
  const m = raw.match(/^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})\s*([+-]\d{4})?/);
  if (!m) return null;
  const [, y, mo, d, h, mi, s, tz] = m;
  const tzFormatted = tz ? `${tz.slice(0, 3)}:${tz.slice(3)}` : '+00:00';
  const iso = `${y}-${mo}-${d}T${h}:${mi}:${s}${tzFormatted}`;
  const dt = new Date(iso);
  return Number.isNaN(dt.getTime()) ? null : dt;
}

async function fetchElCinemaChannel(ch) {
  const url = `https://elcinema.com/en/tvguide/${ch.elCinemaId}/`;
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; MoviesGuideEPG/1.0)' },
    });
    if (!res.ok) return [];
    const html = await res.text();

    // Extract time + work title pairs from elCinema channel guide page
    const items = [];
    const blockRegex =
      /(\d{1,2}:\d{2}\s*[AP]M)[\s\S]{0,600}?href="\/en\/work\/\d+\/"[^>]*>([^<]+)<\/a>/gi;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let match;
    let idx = 0;
    const seen = new Set();
    while ((match = blockRegex.exec(html)) !== null && idx < 18) {
      const timeStr = match[1].trim();
      const title = decodeHtml(match[2]);
      const key = `${timeStr}-${title}`;
      if (!title || seen.has(key)) continue;
      seen.add(key);

      const tm = timeStr.match(/(\d{1,2}):(\d{2})\s*([AP]M)/i);
      if (!tm) continue;
      let hour = parseInt(tm[1], 10);
      const min = parseInt(tm[2], 10);
      const ampm = tm[3].toUpperCase();
      if (ampm === 'PM' && hour < 12) hour += 12;
      if (ampm === 'AM' && hour === 12) hour = 0;

      const start = new Date(today);
      start.setHours(hour, min, 0, 0);
      const duration = ch.category === 'movies' ? 120 : 60;
      const end = new Date(start.getTime() + duration * 60 * 1000);

      items.push({
        id: `live-${ch.channelId}-${idx}`,
        channelId: ch.channelId,
        category: ch.category,
        title,
        year: new Date().getFullYear(),
        genre: [ch.category === 'movies' ? 'Cinema' : 'Kids'],
        rating: 7.5,
        ageRating: ch.category === 'kids' ? 'G' : 'PG-13',
        durationMinutes: duration,
        startTime: start.toISOString(),
        endTime: end.toISOString(),
        synopsis: `Scheduled broadcast on elCinema TV Guide (${timeStr}).`,
        posterColor: ch.color,
        posterAccent: ch.accent,
        cast: [],
        director: 'Live Broadcast',
        source: 'elcinema-live',
      });
      idx++;
    }
    return items;
  } catch (err) {
    console.warn(`[elCinema] ${ch.channelId} failed:`, err.message);
    return [];
  }
}

async function fetchXmltvChannels() {
  const results = [];
  const matchedChannelIds = new Set();
  const nowMs = Date.now();
  const minMs = nowMs - 12 * 3600 * 1000;
  const maxMs = nowMs + 48 * 3600 * 1000;

  for (const feedUrl of XMLTV_FEEDS) {
    if (matchedChannelIds.size >= XMLTV_TARGETS.length) break;
    try {
      console.log(`[XMLTV] Fetching ${feedUrl}...`);
      const res = await fetch(feedUrl, {
        headers: { 'User-Agent': 'MoviesGuideEPG/1.0' },
      });
      if (!res.ok) continue;

      const buf = Buffer.from(await res.arrayBuffer());
      const xml = feedUrl.endsWith('.gz')
        ? zlib.gunzipSync(buf).toString('utf8')
        : buf.toString('utf8');

      // Map XMLTV channel id -> our target
      const xmlIdToTarget = new Map();
      const chRegex = /<channel\s+id="([^"]+)"[^>]*>([\s\S]*?)<\/channel>/gi;
      let cm;
      while ((cm = chRegex.exec(xml)) !== null) {
        const rawId = cm[1];
        const body = cm[2].toLowerCase();
        const combined = `${rawId.toLowerCase()} ${body}`;

        for (const target of XMLTV_TARGETS) {
          if (matchedChannelIds.has(target.channelId)) continue;
          if (target.patterns.some((p) => combined.includes(p))) {
            xmlIdToTarget.set(rawId, target);
          }
        }
      }

      if (xmlIdToTarget.size === 0) continue;

      const progRegex =
        /<programme\s+start="([^"]+)"\s+stop="([^"]+)"\s+channel="([^"]+)"[^>]*>([\s\S]*?)<\/programme>/gi;
      let pm;
      let countPerChannel = new Map();

      while ((pm = progRegex.exec(xml)) !== null) {
        const target = xmlIdToTarget.get(pm[3]);
        if (!target) continue;

        const start = parseXmltvDate(pm[1]);
        const end = parseXmltvDate(pm[2]);
        if (!start || !end) continue;
        if (end.getTime() < minMs || start.getTime() > maxMs) continue;

        const titleMatch = pm[4].match(/<title[^>]*>([\s\S]*?)<\/title>/i);
        const descMatch = pm[4].match(/<desc[^>]*>([\s\S]*?)<\/desc>/i);
        const title = titleMatch ? decodeHtml(titleMatch[1]) : '';
        if (!title) continue;

        const c = (countPerChannel.get(target.channelId) || 0) + 1;
        if (c > 24) continue;
        countPerChannel.set(target.channelId, c);
        matchedChannelIds.add(target.channelId);

        const durationMinutes = Math.max(
          20,
          Math.round((end.getTime() - start.getTime()) / 60000)
        );

        results.push({
          id: `xmltv-${target.channelId}-${c}`,
          channelId: target.channelId,
          category: target.category,
          title,
          year: new Date().getFullYear(),
          genre: [
            target.category === 'movies'
              ? 'Classic Cinema'
              : target.category === 'kids'
              ? 'Kids'
              : 'Documentary',
          ],
          rating: 7.8,
          ageRating: target.category === 'kids' ? 'G' : 'PG',
          durationMinutes,
          startTime: start.toISOString(),
          endTime: end.toISOString(),
          synopsis: descMatch
            ? decodeHtml(descMatch[1])
            : `Live XMLTV broadcast schedule on ${target.channelId}.`,
          posterColor: target.color,
          posterAccent: target.accent,
          cast: [],
          director: 'Live XMLTV Feed',
          source: 'elcinema-live',
        });
      }
    } catch (err) {
      console.warn(`[XMLTV] Feed failed (${feedUrl}):`, err.message);
    }
  }

  return results;
}

async function main() {
  console.log('=== Starting Cloud EPG Aggregation ===');
  const elCinemaResults = (
    await Promise.all(ELCINEMA_CHANNELS.map(fetchElCinemaChannel))
  ).flat();
  const xmltvResults = await fetchXmltvChannels();

  const allShowtimes = [...elCinemaResults, ...xmltvResults].sort(
    (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
  );

  const uniqueChannels = new Set(allShowtimes.map((s) => s.channelId));
  const payload = {
    lastUpdated: new Date().toISOString(),
    channelsLiveCount: uniqueChannels.size,
    channelsLive: [...uniqueChannels].sort(),
    showtimes: allShowtimes,
  };

  const outDir = path.resolve('public');
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, 'epg-live.json');
  fs.writeFileSync(outPath, JSON.stringify(payload, null, 2), 'utf8');

  // Mirror into dist/ if web build exists locally
  if (fs.existsSync(path.resolve('dist'))) {
    fs.writeFileSync(
      path.resolve('dist', 'epg-live.json'),
      JSON.stringify(payload, null, 2),
      'utf8'
    );
  }

  console.log(
    `Done! Saved ${allShowtimes.length} programs across ${uniqueChannels.size} live channels to ${outPath}`
  );
  console.log('Live channels:', [...uniqueChannels].sort().join(', '));
}

main();
