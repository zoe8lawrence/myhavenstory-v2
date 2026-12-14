import { NextRequest, NextResponse } from 'next/server'

type PinterestPinResult = {
  id: string
  title: string
  category: string
  tags: string[]
  width: number
  height: number
  src: string
  sourceLabel: string
}

function svgData(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`
}

const CURATED_PINTEREST_CATALOG: PinterestPinResult[] = [
  {
    id: 'pin-washi-lav',
    title: 'Lavender Grid Washi Tape Strip',
    category: 'washi tape',
    tags: ['washi', 'tape', 'lavender', 'purple', 'grid', 'junk journal', 'flourish'],
    width: 190,
    height: 38,
    sourceLabel: 'Pinterest • Aesthetic Stationery',
    src: svgData(`
      <svg xmlns="http://www.w3.org/2000/svg" width="190" height="38" viewBox="0 0 190 38">
        <defs><pattern id="pw1" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M12 0H0v12" fill="none" stroke="#8C77D4" stroke-opacity="0.35"/></pattern></defs>
        <path d="M6 2 L184 2 L188 10 L183 19 L188 28 L184 36 L6 36 L2 28 L7 19 L2 10 Z" fill="#E6E0FF"/>
        <path d="M6 2 L184 2 L188 10 L183 19 L188 28 L184 36 L6 36 L2 28 L7 19 L2 10 Z" fill="url(#pw1)"/>
      </svg>
    `),
  },
  {
    id: 'pin-washi-botanical',
    title: 'Pressed Wildflower Washi Tape',
    category: 'washi tape',
    tags: ['washi', 'tape', 'flowers', 'botanical', 'floral', 'sticker', 'scrapbook'],
    width: 190,
    height: 40,
    sourceLabel: 'Pinterest • Botanical Collage',
    src: svgData(`
      <svg xmlns="http://www.w3.org/2000/svg" width="190" height="40" viewBox="0 0 190 40">
        <path d="M5 3 L185 3 L189 12 L184 20 L189 29 L185 37 L5 37 L1 29 L6 20 L1 12 Z" fill="#FDF8EE" stroke="#E6D7BE"/>
        <circle cx="32" cy="20" r="6" fill="#B8A9E6"/><circle cx="32" cy="20" r="2.4" fill="#FFF"/>
        <circle cx="76" cy="21" r="5" fill="#FFDAB9"/><circle cx="76" cy="21" r="2" fill="#6B3410"/>
        <circle cx="120" cy="19" r="6" fill="#9E8DE0"/><circle cx="120" cy="19" r="2.2" fill="#FFF"/>
        <circle cx="160" cy="20" r="5" fill="#86EFAC"/><circle cx="160" cy="20" r="2" fill="#14532D"/>
      </svg>
    `),
  },
  {
    id: 'pin-photo-paris',
    title: 'Parisian Bookshop Window',
    category: 'photos',
    tags: ['travel', 'paris', 'books', 'photo', 'aesthetic', 'collage', 'vintage'],
    width: 210,
    height: 250,
    sourceLabel: 'Pinterest • Travel Aesthetic',
    src: svgData(`
      <svg xmlns="http://www.w3.org/2000/svg" width="210" height="250" viewBox="0 0 210 250">
        <rect width="210" height="250" rx="8" fill="#FFFFFF" stroke="#DDD5F7" stroke-width="2"/>
        <rect x="14" y="14" width="182" height="186" rx="4" fill="#EAE4FA"/>
        <rect x="26" y="42" width="158" height="158" rx="8" fill="#4A3B7A"/>
        <rect x="38" y="64" width="60" height="84" rx="4" fill="#F8F5FF"/>
        <rect x="110" y="64" width="60" height="84" rx="4" fill="#FFF6EC"/>
        <rect x="46" y="114" width="12" height="30" fill="#B8A9E6"/>
        <rect x="61" y="108" width="12" height="36" fill="#FFDAB9"/>
        <rect x="76" y="118" width="14" height="26" fill="#7DD3FC"/>
        <text x="105" y="56" text-anchor="middle" font-family="Georgia,serif" font-size="11" fill="#E6E0FF" letter-spacing="2">LIBRAIRIE</text>
        <text x="105" y="226" text-anchor="middle" font-family="Georgia,serif" font-size="13" font-style="italic" fill="#4A3B7A">afternoon in paris</text>
      </svg>
    `),
  },
  {
    id: 'pin-photo-matcha',
    title: 'Iced Matcha & Sketchbook',
    category: 'photos',
    tags: ['coffee', 'matcha', 'cafe', 'photo', 'journal', 'cozy', 'aesthetic'],
    width: 210,
    height: 240,
    sourceLabel: 'Pinterest • Cozy Desk',
    src: svgData(`
      <svg xmlns="http://www.w3.org/2000/svg" width="210" height="240" viewBox="0 0 210 240">
        <rect width="210" height="240" rx="8" fill="#FFFFFF" stroke="#DDD5F7" stroke-width="2"/>
        <rect x="14" y="14" width="182" height="176" rx="4" fill="#F5EFE6"/>
        <rect x="34" y="40" width="90" height="122" rx="8" fill="#FFFFFF" stroke="#DDD5F7" stroke-width="2"/>
        <path d="M138 66 L176 66 L170 154 L144 154 Z" fill="#BBF7D0" stroke="#4A3B7A" stroke-width="2.5"/>
        <path d="M141 112 L173 112 L170 154 L144 154 Z" fill="#86EFAC"/>
        <line x1="158" y1="66" x2="164" y2="44" stroke="#4A3B7A" stroke-width="3" stroke-linecap="round"/>
        <text x="105" y="218" text-anchor="middle" font-family="Georgia,serif" font-size="13" font-style="italic" fill="#4A3B7A">matcha &amp; morning notes</text>
      </svg>
    `),
  },
  {
    id: 'pin-sticker-ticket',
    title: 'Vintage Train Ticket Stub',
    category: 'stickers',
    tags: ['ticket', 'travel', 'vintage', 'sticker', 'junk journal', 'paper', 'scrap'],
    width: 175,
    height: 92,
    sourceLabel: 'Pinterest • Junk Journal Ephemera',
    src: svgData(`
      <svg xmlns="http://www.w3.org/2000/svg" width="175" height="92" viewBox="0 0 175 92">
        <rect width="175" height="92" fill="#FFFFFF"/>
        <path d="M12 10 H163 V34 A10 10 0 0 0 163 58 V82 H12 V58 A10 10 0 0 0 12 34 Z" fill="#FFE6CF" stroke="#6B3410" stroke-width="2.5"/>
        <line x1="56" y1="12" x2="56" y2="80" stroke="#6B3410" stroke-dasharray="4 4"/>
        <text x="110" y="38" text-anchor="middle" font-family="Georgia,serif" font-size="14" font-weight="bold" fill="#6B3410">ADMIT ONE</text>
        <text x="110" y="58" text-anchor="middle" font-family="monospace" font-size="10" fill="#6B3410">NO. 0428 • EXPRESS</text>
      </svg>
    `),
  },
  {
    id: 'pin-sticker-butterfly',
    title: 'Lavender Butterfly Cutout',
    category: 'stickers',
    tags: ['butterfly', 'sticker', 'lavender', 'purple', 'cutout', 'nature', 'doodle'],
    width: 130,
    height: 112,
    sourceLabel: 'Pinterest • Journal Cutouts',
    src: svgData(`
      <svg xmlns="http://www.w3.org/2000/svg" width="130" height="112" viewBox="0 0 130 112">
        <rect width="130" height="112" fill="#FFFFFF"/>
        <path d="M65 56 C44 18 14 22 18 52 C22 72 44 68 65 56 Z" fill="#B8A9E6" stroke="#4A3B7A" stroke-width="2.5"/>
        <path d="M65 56 C86 18 116 22 112 52 C108 72 86 68 65 56 Z" fill="#B8A9E6" stroke="#4A3B7A" stroke-width="2.5"/>
        <path d="M65 58 C46 66 28 84 40 94 C52 102 62 82 65 58 Z" fill="#E6E0FF" stroke="#4A3B7A" stroke-width="2.5"/>
        <path d="M65 58 C84 66 102 84 90 94 C78 102 68 82 65 58 Z" fill="#E6E0FF" stroke="#4A3B7A" stroke-width="2.5"/>
        <rect x="62" y="34" width="6" height="44" rx="3" fill="#4A3B7A"/>
      </svg>
    `),
  },
  {
    id: 'pin-sticker-moon',
    title: 'Celestial Crescent & Stars',
    category: 'stickers',
    tags: ['moon', 'stars', 'celestial', 'sticker', 'doodle', 'night', 'dreamy'],
    width: 120,
    height: 120,
    sourceLabel: 'Pinterest • Dreamy Doodles',
    src: svgData(`
      <svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120">
        <rect width="120" height="120" fill="#FFFFFF"/>
        <path d="M72 20 A36 36 0 1 0 96 84 A28 28 0 1 1 72 20 Z" fill="#E6E0FF" stroke="#4A3B7A" stroke-width="3" stroke-linejoin="round"/>
        <path d="M84 30 L87 38 L95 41 L87 44 L84 52 L81 44 L73 41 L81 38 Z" fill="#FFDAB9" stroke="#4A3B7A" stroke-width="1.8"/>
      </svg>
    `),
  },
  {
    id: 'pin-photo-beach',
    title: 'Mediterranean Blue Sea',
    category: 'photos',
    tags: ['travel', 'beach', 'sea', 'summer', 'photo', 'italy', 'happydownloads'],
    width: 220,
    height: 170,
    sourceLabel: 'Pinterest • Summer Travel',
    src: svgData(`
      <svg xmlns="http://www.w3.org/2000/svg" width="220" height="170" viewBox="0 0 220 170">
        <defs><linearGradient id="sea1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#BAE6FD"/><stop offset="52%" stop-color="#E6E0FF"/><stop offset="100%" stop-color="#38BDF8"/></linearGradient></defs>
        <rect width="220" height="170" rx="10" fill="url(#sea1)"/>
        <circle cx="52" cy="40" r="18" fill="#FEF3C7"/>
        <path d="M0 108 Q55 96 110 108 T220 108 L220 170 L0 170 Z" fill="#0284C7" fill-opacity="0.72"/>
        <path d="M138 96 L154 60 L170 96 Z" fill="#FFFFFF"/>
        <path d="M132 98 H176 L168 106 H140 Z" fill="#4A3B7A"/>
      </svg>
    `),
  },
  {
    id: 'pin-scrap-polaroid',
    title: 'Blank Polaroid Frame Cutout',
    category: 'paper scraps',
    tags: ['polaroid', 'frame', 'scrap', 'photo', 'collage', 'junk journal'],
    width: 185,
    height: 215,
    sourceLabel: 'Pinterest • Paper Scraps',
    src: svgData(`
      <svg xmlns="http://www.w3.org/2000/svg" width="185" height="215" viewBox="0 0 185 215">
        <rect x="4" y="4" width="177" height="207" rx="6" fill="#FFFFFF" stroke="#C9BFEF" stroke-width="2.5"/>
        <rect x="18" y="18" width="149" height="142" rx="3" fill="#F3F0FF" stroke="#DDD5F7"/>
        <text x="92" y="191" text-anchor="middle" font-family="Georgia,serif" font-size="13" font-style="italic" fill="#7E6DB0">memory snapshot</text>
      </svg>
    `),
  },
  {
    id: 'pin-sticker-books',
    title: 'Stack of Cozy Books Sticker',
    category: 'stickers',
    tags: ['books', 'reading', 'sticker', 'library', 'haven', 'cozy', 'doodle'],
    width: 145,
    height: 118,
    sourceLabel: 'Pinterest • Bookish Stickers',
    src: svgData(`
      <svg xmlns="http://www.w3.org/2000/svg" width="145" height="118" viewBox="0 0 145 118">
        <rect width="145" height="118" fill="#FFFFFF"/>
        <rect x="16" y="74" width="112" height="26" rx="6" fill="#B8A9E6" stroke="#4A3B7A" stroke-width="2.5"/>
        <rect x="24" y="48" width="100" height="25" rx="6" fill="#FFDAB9" stroke="#4A3B7A" stroke-width="2.5"/>
        <rect x="20" y="24" width="96" height="23" rx="6" fill="#E6E0FF" stroke="#4A3B7A" stroke-width="2.5"/>
        <line x1="36" y1="87" x2="108" y2="87" stroke="#FFFFFF" stroke-width="2"/>
        <line x1="42" y1="60" x2="104" y2="60" stroke="#6B3410" stroke-width="2"/>
      </svg>
    `),
  },
]

function isAllowedRemoteUrl(raw: string): URL | null {
  try {
    const parsed = new URL(raw)
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null
    const host = parsed.hostname.toLowerCase()
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      host.endsWith('.local')
    ) {
      return null
    }
    return parsed
  } catch {
    return null
  }
}

async function fetchImageAsDataUrl(imageUrl: string): Promise<string | null> {
  const valid = isAllowedRemoteUrl(imageUrl)
  if (!valid) return null
  try {
    const res = await fetch(valid.toString(), {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; MyHavenStoryBot/1.0)',
        Accept: 'image/*,*/*;q=0.8',
      },
      signal: AbortSignal.timeout(6000),
    })
    if (!res.ok) return null
    const contentType = res.headers.get('content-type') || 'image/jpeg'
    if (!contentType.startsWith('image/')) return null
    const buf = Buffer.from(await res.arrayBuffer())
    if (buf.byteLength > 4 * 1024 * 1024) return null
    return `data:${contentType.split(';')[0]};base64,${buf.toString('base64')}`
  } catch {
    return null
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const rawLink = (searchParams.get('url') || '').trim()
  const q = (searchParams.get('q') || '').trim().toLowerCase()

  // Mode 1: Import from pasted Pinterest URL (or direct image URL)
  if (rawLink) {
    const parsed = isAllowedRemoteUrl(rawLink)
    if (!parsed) {
      return NextResponse.json(
        { ok: false, error: 'Please paste a valid https:// Pinterest or image link.' },
        { status: 400 }
      )
    }

    // If it already points directly to an image (e.g. i.pinimg.com/...jpg)
    if (/\.(png|jpe?g|webp|gif)(\?.*)?$/i.test(parsed.pathname)) {
      const dataUrl = await fetchImageAsDataUrl(parsed.toString())
      return NextResponse.json({
        ok: true,
        pin: {
          id: `pin-import-${Date.now().toString(36)}`,
          title: 'Imported Pinterest Image',
          src: dataUrl || parsed.toString(),
          width: 240,
          height: 280,
          sourceLabel: parsed.hostname,
        },
      })
    }

    // Fetch Pinterest page HTML & extract og:image + og:title
    try {
      const pageRes = await fetch(parsed.toString(), {
        redirect: 'follow',
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
          Accept: 'text/html,application/xhtml+xml',
        },
        signal: AbortSignal.timeout(6500),
      })

      if (pageRes.ok) {
        const html = await pageRes.text()
        const imgMatch =
          html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i) ||
          html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i) ||
          html.match(/https:\/\/i\.pinimg\.com\/(?:originals|736x|564x)\/[a-zA-Z0-9/_-]+\.(?:jpg|jpeg|png|webp)/i)
        const titleMatch =
          html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i) ||
          html.match(/<title>([^<]+)<\/title>/i)

        const extractedUrl = imgMatch ? (imgMatch[1] || imgMatch[0]) : ''
        const title = (titleMatch?.[1] || 'Pinterest Pin').replace(/\s*\|\s*Pinterest.*$/i, '').trim()

        if (extractedUrl) {
          const dataUrl = await fetchImageAsDataUrl(extractedUrl)
          return NextResponse.json({
            ok: true,
            pin: {
              id: `pin-import-${Date.now().toString(36)}`,
              title: title || 'Pinterest Pin',
              src: dataUrl || extractedUrl,
              width: 240,
              height: 280,
              sourceLabel: 'Pinterest Link Import',
            },
          })
        }
      }
    } catch {
      // Fallback below
    }

    return NextResponse.json(
      {
        ok: false,
        error:
          'Pinterest blocked direct scraping for that link — try copying the direct image link (i.pinimg.com) or upload the photo from your device.',
      },
      { status: 422 }
    )
  }

  // Mode 2: Search curated Pinterest journal grid inside the app
  if (!q) {
    return NextResponse.json({ ok: true, results: CURATED_PINTEREST_CATALOG })
  }

  const tokens = q.split(/\s+/).filter(Boolean)
  const scored = CURATED_PINTEREST_CATALOG.map((item) => {
    const haystack = `${item.title} ${item.category} ${item.tags.join(' ')}`.toLowerCase()
    let score = 0
    for (const token of tokens) {
      if (haystack.includes(token)) score += 2
    }
    return { item, score }
  })

  const matched = scored
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.item)

  return NextResponse.json({
    ok: true,
    query: q,
    results: matched.length > 0 ? matched : CURATED_PINTEREST_CATALOG,
    exactMatchCount: matched.length,
  })
}
