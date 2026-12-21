// Sample reach per platform, shown when no account is connected. All values are fictional.
export const SAMPLE_REACH = {
  instagram: { followers:12480, growth:2.8,  impressions:184000, engagement:4.6, reach:96500,  clicks:2310 },
  tiktok:    { followers:8730,  growth:6.4,  impressions:402000, engagement:8.9, reach:258000, clicks:5120 },
  youtube:   { followers:5190,  growth:1.9,  impressions:91000,  engagement:5.7, reach:61000,  clicks:1480 },
  twitter:   { followers:3340,  growth:-0.6, impressions:47500,  engagement:2.2, reach:29800,  clicks:760  },
  bluesky:   { followers:1870,  growth:3.3,  impressions:12900,  engagement:6.1, reach:8800,   clicks:190  },
  linkedin:  { followers:940,   growth:1.1,  impressions:15200,  engagement:3.8, reach:11700,  clicks:420  },
};

const KEY = { TikTok: 'tiktok', Instagram: 'instagram', YouTube: 'youtube', X: 'twitter', Bluesky: 'bluesky', LinkedIn: 'linkedin' }

/** Average engagement rate of the platforms a format is written for, e.g. "TikTok, Instagram". */
export function formatEngagement(on, reach = SAMPLE_REACH) {
  const rates = on.split(/,\s*/).map(n => reach[KEY[n]]?.engagement).filter(r => r != null)
  return rates.length ? rates.reduce((a, r) => a + r, 0) / rates.length : 0
}
