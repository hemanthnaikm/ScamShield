import { NextResponse } from 'next/server';
import { cacheLife } from 'next/cache';
import * as cheerio from 'cheerio';
import { I4C_ACTIVE_ADVISORIES, CyberAdvisoryItem } from '@/lib/i4cThreats';

async function getLiveCyberNews(): Promise<CyberAdvisoryItem[]> {
  'use cache';
  cacheLife('minutes'); // Replaces `export const revalidate = 1800` in Next.js 16

  const liveItems: CyberAdvisoryItem[] = [];

  try {
    const rssUrl =
      'https://google.com';
    const response = await fetch(rssUrl);

    if (response.ok) {
      const xml = await response.text();
      const $ = cheerio.load(xml, { xmlMode: true });

      $('item')
        .slice(0, 6)
        .each((idx, el) => {
          const title = $(el).find('title').text().trim();
          const link = $(el).find('link').text().trim();
          const pubDate = $(el).find('pubDate').text().trim();
          const source = $(el).find('source').text().trim() || 'Indian Cyber News';

          if (title && link) {
            liveItems.push({
              id: `live-${idx}`,
              title,
              source,
              date: pubDate ? new Date(pubDate).toLocaleDateString('en-IN') : 'Recent',
              category: 'Phishing',
              summary: 'Live threat intelligence alert aggregated from Indian cybersecurity news feeds.',
              indicators: [],
              link,
            });
          }
        });
    }
  } catch {
    // Fallback smoothly to I4C_ACTIVE_ADVISORIES if RSS fetch is offline
  }

  return liveItems;
}

export async function GET() {
  const liveItems = await getLiveCyberNews();

  return NextResponse.json({
    advisories: [...I4C_ACTIVE_ADVISORIES, ...liveItems],
  });
}
