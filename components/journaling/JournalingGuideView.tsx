import Link from 'next/link'
import {
  ArrowRight,
  Check,
  Compass,
  Image as ImageIcon,
  Layers,
  MonitorSmartphone,
  Scissors,
  Smartphone,
  Sparkles,
  Sticker,
  Tablet,
  X,
} from 'lucide-react'
import { SiteNav } from '@/components/SiteNav'

type ComparisonRow = {
  feature: string
  noteful: string
  notefulType?: 'yes' | 'no' | 'text'
  goodnotes: string
  goodnotesType?: 'yes' | 'no' | 'text'
}

const COMPARISON_ROWS: ComparisonRow[] = [
  {
    feature: 'Layering',
    noteful: 'Yes',
    notefulType: 'yes',
    goodnotes: 'No',
    goodnotesType: 'no',
  },
  {
    feature: 'Image Opacity',
    noteful: 'Yes',
    notefulType: 'yes',
    goodnotes: 'No',
    goodnotesType: 'no',
  },
  {
    feature: 'Handwriting Search',
    noteful: 'No',
    notefulType: 'no',
    goodnotes: 'Yes',
    goodnotesType: 'yes',
  },
  {
    feature: 'Pen Engine',
    noteful: 'Vector ink up to 5mm',
    goodnotes: 'Smooth ink up to 2mm',
  },
  {
    feature: 'Zoom Box',
    noteful: 'Smooth auto-advance zoom',
    goodnotes: 'Standard zoom box',
  },
  {
    feature: 'Sticker Management',
    noteful: 'Built-in stickers',
    goodnotes: 'Widest sticker packs',
  },
  {
    feature: 'Extra Tools',
    noteful: 'Tape pen',
    goodnotes: 'Audio recording + AI tools',
  },
  {
    feature: 'Platforms',
    noteful: 'Apple only (iPad / Mac)',
    goodnotes: 'iPad + Android + Windows + Web',
  },
  {
    feature: 'Pricing',
    noteful: '~$4.99 one-time Pro',
    goodnotes: 'Free tier + subscription / Special Edition',
  },
]

const JUNK_JOURNAL_STEPS = [
  'Collect cozy Pinterest photos, textures, and aesthetic scraps into your camera roll.',
  'Open the Paper app for a fast, distraction-free sketchbook canvas.',
  'Use freehand crop to tear out photos like real paper clippings and tickets.',
  'Finish the spread with playful doodles, arrows, borders, and short handwritten thoughts.',
]

const TRAVEL_SPREAD_STEPS = [
  'Set up your canvas in Noteful on iPad Pro + Apple Pencil (Noteful is iPad/Mac only).',
  'Hand-letter or style bold custom titles for the city, date, and trip chapter.',
  'Layer cutouts and digital stickers using Noteful layers & image opacity for depth.',
  'Add color-coded highlight blocks for top memories, favorite cafés, and quick notes.',
]

function CellBadge({ value, type }: { value: string; type?: 'yes' | 'no' | 'text' }) {
  if (type === 'yes') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C9BFEF] bg-[#E6E0FF] px-3 py-1 text-xs font-bold text-[#4A3B7A]">
        <Check size={13} strokeWidth={2.5} className="text-[#4A3B7A]" />
        {value}
      </span>
    )
  }
  if (type === 'no') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E8D5D8] bg-[#E6E0FF] px-3 py-1 text-xs font-bold text-[#4A3B7A]">
        <X size={13} strokeWidth={2.5} />
        {value}
      </span>
    )
  }
  return <span className="text-xs font-semibold leading-5 text-[#6B5B9A] sm:text-sm">{value}</span>
}

export function JournalingGuideView() {
  return (
    <div className="min-h-screen bg-[#F3F0FF] text-[#4A3B7A]">
      <SiteNav active="none" maxWidthClass="max-w-[1360px]" />

      <main className="mx-auto max-w-[1080px] px-4 py-10 sm:px-6 lg:px-8">
        {/* Hero */}
        <section className="text-center">
          <div className="inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-[#DDD5F7] bg-[#FFFFFF] px-4 py-1.5 text-xs font-bold text-[#6B5B9A]">
            <Tablet size={14} className="text-[#B8A9E6]" />
            <span>iPad &amp; Android Friendly · Digital Junk Journaling Guide</span>
          </div>

          <h1 className="font-serif-brand mt-4 text-[28px] font-bold leading-tight tracking-[-0.02em] text-[#4A3B7A]">
            Digital Journaling on iPad
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm font-medium leading-6 text-[#6B5B9A]">
            Two beloved visual journaling styles, an honest Noteful vs Goodnotes breakdown, and how
            to recreate the exact same spreads on both iPad and Android — or right inside My Haven
            Story.
          </p>
        </section>

        {/* Section 1: Two Styles */}
        <section aria-labelledby="styles-heading" className="mt-10">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="eyebrow">Section 1 · Pick Your Aesthetic</p>
              <h2
                id="styles-heading"
                className="font-serif-brand mt-1 text-[20px] font-bold leading-snug text-[#4A3B7A]"
              >
                Two Digital Journaling Styles
              </h2>
            </div>
            <span className="rounded-full border border-[#DDD5F7] bg-[#E6E0FF] px-3 py-1 text-xs font-bold text-[#4A3B7A]">
              Beginner-friendly &amp; creative
            </span>
          </div>

          <div className="mt-5 grid gap-6 md:grid-cols-2">
            {/* Style 1: Quick Junk Journal */}
            <article className="flex flex-col rounded-2xl border border-[#DDD5F7] bg-[#FFFFFF] p-6 shadow-[0_8px_24px_rgba(74,59,122,0.05)]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6E0FF] px-3 py-1 text-[11px] font-bold text-[#4A3B7A]">
                  <Scissors size={13} className="text-[#B8A9E6]" />
                  Style 1 · Flourish Planner Style
                </span>
                <span className="rounded-full border border-[#DDD5F7] bg-[#F3F0FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#6B5B9A]">
                  Paper app
                </span>
              </div>

              <h3 className="font-serif-brand mt-4 text-[20px] font-bold leading-snug text-[#4A3B7A]">
                1. Quick Junk Journal
              </h3>
              <p className="mt-2 text-sm font-medium leading-6 text-[#6B5B9A]">
                A relaxed, collage-first spread inspired by the{' '}
                <strong className="text-[#4A3B7A]">Flourish Planner</strong> workflow — ideal when
                you want to capture a mood or memory in 10 minutes using the{' '}
                <strong className="text-[#4A3B7A]">Paper app</strong>.
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                {['Flourish Planner style', 'Paper app', 'Pinterest photos', 'Freehand crop', 'Doodles'].map(
                  (chip) => (
                    <span
                      key={chip}
                      className="inline-flex items-center gap-1 rounded-full border border-[#DDD5F7] bg-[#F3F0FF] px-2.5 py-1 text-[11px] font-bold text-[#6B5B9A]"
                    >
                      <ImageIcon size={11} className="text-[#B8A9E6]" />
                      {chip}
                    </span>
                  )
                )}
              </div>

              <ul className="mt-5 flex-1 space-y-2.5 text-sm font-medium leading-6 text-[#6B5B9A]">
                {JUNK_JOURNAL_STEPS.map((step) => (
                  <li key={step} className="flex items-start gap-2.5">
                    <Check size={15} className="mt-1 shrink-0 text-[#B8A9E6]" />
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </article>

            {/* Style 2: Travel Highlight Spread */}
            <article className="flex flex-col rounded-2xl border border-[#DDD5F7] bg-[#FFFFFF] p-6 shadow-[0_8px_24px_rgba(74,59,122,0.05)]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#4A3B7A] px-3 py-1 text-[11px] font-bold text-[#FFFFFF]">
                  <Compass size={13} className="text-[#B8A9E6]" />
                  Style 2 · HappyDownloads Style
                </span>
                <span className="rounded-full border border-[#E8D5D8] bg-[#E6E0FF] px-2.5 py-0.5 text-[11px] font-bold text-[#4A3B7A]">
                  Noteful · iPad/Mac only
                </span>
              </div>

              <h3 className="font-serif-brand mt-4 text-[20px] font-bold leading-snug text-[#4A3B7A]">
                2. Travel Highlight Spread
              </h3>
              <p className="mt-2 text-sm font-medium leading-6 text-[#6B5B9A]">
                A crisp, magazine-like memory page inspired by{' '}
                <strong className="text-[#4A3B7A]">HappyDownloads</strong> — built in the{' '}
                <strong className="text-[#4A3B7A]">Noteful app</strong> with{' '}
                <strong className="text-[#4A3B7A]">iPad Pro + Apple Pencil</strong> for layered
                storytelling.
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                {[
                  'HappyDownloads style',
                  'Noteful app',
                  'iPad Pro + Apple Pencil',
                  'Custom titles',
                  'Stickers',
                  'Cutouts',
                  'Highlight blocks',
                ].map((chip) => (
                  <span
                    key={chip}
                    className="inline-flex items-center gap-1 rounded-full border border-[#DDD5F7] bg-[#F3F0FF] px-2.5 py-1 text-[11px] font-bold text-[#6B5B9A]"
                  >
                    <Sticker size={11} className="text-[#B8A9E6]" />
                    {chip}
                  </span>
                ))}
              </div>

              <ul className="mt-5 flex-1 space-y-2.5 text-sm font-medium leading-6 text-[#6B5B9A]">
                {TRAVEL_SPREAD_STEPS.map((step) => (
                  <li key={step} className="flex items-start gap-2.5">
                    <Check size={15} className="mt-1 shrink-0 text-[#B8A9E6]" />
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </article>
          </div>
        </section>

        {/* Section 2: Noteful vs Goodnotes Comparison Table */}
        <section aria-labelledby="comparison-heading" className="mt-12">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="eyebrow">Section 2 · App Breakdown</p>
              <h2
                id="comparison-heading"
                className="font-serif-brand mt-1 text-[20px] font-bold leading-snug text-[#4A3B7A]"
              >
                Noteful vs Goodnotes Comparison
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DDD5F7] bg-[#FFFFFF] px-3 py-1 text-xs font-semibold text-[#6B5B9A]">
              <Layers size={13} className="text-[#B8A9E6]" />
              9 key journaling features compared
            </span>
          </div>

          <div className="mt-5 overflow-hidden rounded-2xl border border-[#DDD5F7] bg-[#FFFFFF] shadow-[0_8px_24px_rgba(74,59,122,0.05)]">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#DDD5F7] bg-[#F5EFE7]">
                    <th
                      scope="col"
                      className="w-[24%] px-6 py-4 text-xs font-bold uppercase tracking-[0.12em] text-[#6B5B9A]"
                    >
                      Feature
                    </th>
                    <th scope="col" className="w-[38%] px-6 py-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-[#4A3B7A]">Noteful</span>
                        <span className="rounded-full bg-[#E6E0FF] px-2.5 py-0.5 text-[10px] font-bold text-[#4A3B7A]">
                          Apple only · ~$4.99 Pro
                        </span>
                      </div>
                    </th>
                    <th scope="col" className="w-[38%] px-6 py-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-[#4A3B7A]">Goodnotes</span>
                        <span className="rounded-full border border-[#C9BFEF] bg-[#FFFFFF] px-2.5 py-0.5 text-[10px] font-bold text-[#4A3B7A]">
                          iPad + Android + Windows + Web
                        </span>
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6E0FF]">
                  {COMPARISON_ROWS.map((row, idx) => (
                    <tr
                      key={row.feature}
                      className={idx % 2 === 0 ? 'bg-[#FFFFFF]' : 'bg-[#F3F0FF]/60'}
                    >
                      <th
                        scope="row"
                        className="px-6 py-4 text-xs font-bold text-[#4A3B7A] sm:text-sm"
                      >
                        {row.feature}
                      </th>
                      <td className="px-6 py-4">
                        <CellBadge value={row.noteful} type={row.notefulType} />
                      </td>
                      <td className="px-6 py-4">
                        <CellBadge value={row.goodnotes} type={row.goodnotesType} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Section 3: Works on BOTH iPad and Android */}
        <section
          aria-labelledby="platforms-heading"
          className="mt-12 rounded-2xl border border-[#DDD5F7] bg-[#FFFFFF] p-6 shadow-[0_8px_24px_rgba(74,59,122,0.05)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="eyebrow">Section 3 · Cross-Platform Guide</p>
              <h2
                id="platforms-heading"
                className="font-serif-brand mt-1 text-[20px] font-bold leading-snug text-[#4A3B7A]"
              >
                Works for Both iPad &amp; Android
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6E0FF] px-3.5 py-1 text-xs font-bold text-[#4A3B7A]">
              <MonitorSmartphone size={14} className="text-[#B8A9E6]" />
              Same steps · Any tablet
            </span>
          </div>

          {/* Direct Android Callout */}
          <div className="mt-5 rounded-2xl border border-[#E8D5D8] bg-[#E6E0FF]/65 p-5 text-[#4A3B7A]">
            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#DDD5F7] bg-[#FFFFFF] text-[#4A3B7A]">
                <Smartphone size={19} />
              </span>
              <div>
                <p className="text-sm font-bold leading-6 sm:text-base">
                  On Android? Use Goodnotes (works on Android too) or Samsung Notes / Penly. Same
                  steps, same junk journal style.
                </p>
                <p className="mt-1.5 text-xs font-semibold leading-5 text-[#6B5B9A]">
                  Note: <strong className="text-[#4A3B7A]">Noteful is iPad/Mac only</strong> (not
                  available on Android). If you journal on a Galaxy Tab or Android tablet,
                  Goodnotes, Samsung Notes, or Penly give you the exact same freehand crops,
                  stickers, custom titles, and highlight blocks.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {/* iPad / Apple Card */}
            <div className="rounded-2xl border border-[#DDD5F7] bg-[#F3F0FF] p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-sm font-bold text-[#4A3B7A]">
                  <Tablet size={17} className="text-[#B8A9E6]" />
                  On iPad (Apple)
                </span>
                <span className="rounded-full border border-[#DDD5F7] bg-[#FFFFFF] px-2.5 py-0.5 text-[11px] font-bold text-[#6B5B9A]">
                  iPadOS &amp; Mac
                </span>
              </div>
              <ul className="mt-3 space-y-2 text-xs font-semibold leading-5 text-[#6B5B9A]">
                <li className="flex items-start gap-2">
                  <Check size={14} className="mt-0.5 shrink-0 text-[#B8A9E6]" />
                  <span>
                    <strong className="text-[#4A3B7A]">Paper app</strong> for fast Flourish
                    Planner-style junk journals.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <Check size={14} className="mt-0.5 shrink-0 text-[#B8A9E6]" />
                  <span>
                    <strong className="text-[#4A3B7A]">Noteful</strong> (<em>iPad/Mac only</em>) for
                    layers, image opacity, tape pen, and ~$4.99 one-time Pro.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <Check size={14} className="mt-0.5 shrink-0 text-[#B8A9E6]" />
                  <span>
                    <strong className="text-[#4A3B7A]">Goodnotes</strong> for handwriting search,
                    audio recording, and huge sticker packs.
                  </span>
                </li>
              </ul>
            </div>

            {/* Android Card */}
            <div className="rounded-2xl border border-[#DDD5F7] bg-[#F3F0FF] p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-sm font-bold text-[#4A3B7A]">
                  <Smartphone size={17} className="text-[#B8A9E6]" />
                  On Android Tablets
                </span>
                <span className="rounded-full border border-[#DDD5F7] bg-[#FFFFFF] px-2.5 py-0.5 text-[11px] font-bold text-[#6B5B9A]">
                  Galaxy Tab &amp; Android
                </span>
              </div>
              <ul className="mt-3 space-y-2 text-xs font-semibold leading-5 text-[#6B5B9A]">
                <li className="flex items-start gap-2">
                  <Check size={14} className="mt-0.5 shrink-0 text-[#B8A9E6]" />
                  <span>
                    <strong className="text-[#4A3B7A]">Goodnotes</strong> works on Android, Windows,
                    Web, and iPad.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <Check size={14} className="mt-0.5 shrink-0 text-[#B8A9E6]" />
                  <span>
                    <strong className="text-[#4A3B7A]">Samsung Notes</strong> or{' '}
                    <strong className="text-[#4A3B7A]">Penly</strong> for stickers, cutouts, custom
                    titles, and S Pen doodles.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <Check size={14} className="mt-0.5 shrink-0 text-[#B8A9E6]" />
                  <span>
                    Skip Noteful (Apple-only) — follow the exact same junk journal &amp; travel
                    spread steps above.
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* Section 4: Bottom CTA — Solid dark brown card with cream button */}
        <section
          aria-labelledby="cta-heading"
          className="mt-12 rounded-2xl border border-[#4A3B7A] bg-[#4A3B7A] p-7 text-center text-[#FFFFFF] shadow-[0_18px_44px_rgba(74,59,122,0.2)] sm:p-8"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6E0FF] px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.08em] text-[#4A3B7A]">
            <Sparkles size={13} className="text-[#B8A9E6]" />
            My Haven Story · One-Time Founder Deal
          </span>
          <h2
            id="cta-heading"
            className="font-serif-brand mt-4 text-[24px] font-bold leading-snug text-[#FFFFFF]"
          >
            Bring Your Digital Journal &amp; Story Boards Together
          </h2>
          <p className="mx-auto mt-2.5 max-w-xl text-sm font-medium leading-6 text-[#DDD5F7]">
            Journal with Stylus Notes, unlimited Draw Mode boards, images, stickies, and PDF/PNG
            export — pay once, yours forever, on iPad, Android, or desktop.
          </p>

          <div className="mt-7 flex justify-center">
            <Link
              href="/founders"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#FFFFFF] px-6 text-sm font-bold text-[#4A3B7A] shadow-sm transition hover:bg-[#E6E0FF]"
            >
              <span>Try this in My Haven Story - Claim Founder $39</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        </section>
      </main>
    </div>
  )
}
