import Link from 'next/link'
import {
  ArrowRight,
  BookOpen,
  Check,
  Compass,
  Image as ImageIcon,
  Layers,
  LayoutGrid,
  Library,
  MonitorSmartphone,
  PenLine,
  Scissors,
  Smartphone,
  Sparkles,
  Sticker,
  Store,
  Tablet,
  Tag,
  X,
} from 'lucide-react'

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
      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#86EFAC] bg-[#DCFCE7] px-3 py-1 text-xs font-extrabold text-[#14532D]">
        <Check size={13} strokeWidth={2.6} />
        {value}
      </span>
    )
  }
  if (type === 'no') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F9A8D4] bg-[#FCE7F3] px-3 py-1 text-xs font-extrabold text-[#831843]">
        <X size={13} strokeWidth={2.6} />
        {value}
      </span>
    )
  }
  return <span className="text-xs font-bold leading-5 text-[#3e3157] sm:text-sm">{value}</span>
}

export function JournalingGuideView() {
  return (
    <div className="min-h-screen bg-[#fdfbff] text-[#2a1a4a]">
      {/* Top Nav — matches HaVen site navigation */}
      <header className="sticky top-0 z-30 border-b border-[#e7def3] bg-[#fdfbff]/95 px-4 py-3 backdrop-blur-md sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-4">
          <Link href="/library" className="flex shrink-0 items-center gap-2 text-left">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#ede6f7] text-[#7c5cd6]">
              <BookOpen size={24} strokeWidth={1.8} />
            </span>
            <span className="leading-none">
              <strong className="block text-[19px] font-extrabold tracking-[-0.03em] text-[#2a1a4a]">
                HaVen
              </strong>
              <span className="text-[12px] font-bold tracking-[0.08em] text-[#7c5cd6]">
                JOURNALING
              </span>
            </span>
          </Link>

          <nav className="flex items-center gap-1" aria-label="Primary navigation">
            <Link href="/library" className="nav-tab">
              <Library size={17} strokeWidth={1.8} />
              <span className="hidden sm:inline">My Books</span>
            </Link>
            <Link href="/store" className="nav-tab">
              <Store size={17} strokeWidth={1.8} />
              <span className="hidden sm:inline">Store</span>
            </Link>
            <Link href="/write" className="nav-tab">
              <PenLine size={17} strokeWidth={1.8} />
              <span className="hidden sm:inline">Write</span>
            </Link>
            <Link href="/boards" className="nav-tab">
              <LayoutGrid size={17} strokeWidth={1.8} />
              <span className="hidden sm:inline">Boards</span>
            </Link>
            <Link href="/journaling" className="nav-tab nav-tab-active">
              <Sparkles size={17} strokeWidth={1.8} />
              <span className="hidden md:inline">Journaling</span>
            </Link>
            <Link href="/pricing" className="nav-tab">
              <Tag size={17} strokeWidth={1.8} />
              <span>Pricing</span>
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-[1080px] px-4 py-10 sm:px-6 lg:px-8">
        {/* Hero */}
        <section className="text-center">
          <div className="inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-[#dbc7f2] bg-[#f4ecfd] px-4 py-1.5 text-xs font-extrabold text-[#5b3bb3]">
            <Tablet size={14} className="text-[#7c5cd6]" />
            <span>iPad &amp; Android Friendly · Digital Junk Journaling Guide</span>
          </div>

          <h1 className="mt-4 text-3xl font-extrabold tracking-[-0.04em] text-[#2a1a4a] sm:text-5xl">
            Digital Journaling on iPad
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm font-bold leading-6 text-[#5a5566] sm:text-base">
            Two beloved visual journaling styles, an honest Noteful vs Goodnotes breakdown, and how
            to recreate the exact same spreads on both iPad and Android — or right inside My Haven
            Story.
          </p>
        </section>

        {/* Section 1: Two Styles */}
        <section aria-labelledby="styles-heading" className="mt-10">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="eyebrow !text-[#7c5cd6]">Section 1 · Pick Your Aesthetic</p>
              <h2
                id="styles-heading"
                className="mt-1 text-2xl font-extrabold tracking-[-0.03em] text-[#2a1a4a] sm:text-3xl"
              >
                Two Digital Journaling Styles
              </h2>
            </div>
            <span className="rounded-full bg-[#EDE9FE] px-3 py-1 text-xs font-extrabold text-[#4C1D95]">
              Beginner-friendly &amp; creative
            </span>
          </div>

          <div className="mt-5 grid gap-6 md:grid-cols-2">
            {/* Style 1: Quick Junk Journal */}
            <article className="flex flex-col rounded-3xl border-2 border-[#C4B5FD] bg-white p-6 shadow-[0_14px_38px_rgba(124,92,214,0.09)] sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EDE9FE] px-3 py-1 text-[11px] font-extrabold text-[#4C1D95]">
                  <Scissors size={13} className="text-[#8B5CF6]" />
                  Style 1 · Flourish Planner Style
                </span>
                <span className="rounded-full bg-[#FAF5FF] px-2.5 py-0.5 text-[11px] font-bold text-[#7c5cd6]">
                  Paper app
                </span>
              </div>

              <h3 className="mt-4 text-xl font-extrabold tracking-[-0.03em] text-[#2a1a4a] sm:text-2xl">
                1. Quick Junk Journal
              </h3>
              <p className="mt-2 text-sm font-semibold leading-6 text-[#5a5566]">
                A relaxed, collage-first spread inspired by the{' '}
                <strong className="text-[#4C1D95]">Flourish Planner</strong> workflow — ideal when
                you want to capture a mood or memory in 10 minutes using the{' '}
                <strong className="text-[#2a1a4a]">Paper app</strong>.
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                {['Flourish Planner style', 'Paper app', 'Pinterest photos', 'Freehand crop', 'Doodles'].map(
                  (chip) => (
                    <span
                      key={chip}
                      className="inline-flex items-center gap-1 rounded-xl border border-[#e4dced] bg-[#faf7ff] px-2.5 py-1 text-[11px] font-extrabold text-[#5b3bb3]"
                    >
                      <ImageIcon size={11} className="text-[#8B5CF6]" />
                      {chip}
                    </span>
                  )
                )}
              </div>

              <ul className="mt-5 flex-1 space-y-2.5 text-xs font-bold leading-5 text-[#4e435c] sm:text-sm">
                {JUNK_JOURNAL_STEPS.map((step) => (
                  <li key={step} className="flex items-start gap-2.5">
                    <Check size={15} className="mt-0.5 shrink-0 text-[#8B5CF6]" />
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </article>

            {/* Style 2: Travel Highlight Spread */}
            <article className="flex flex-col rounded-3xl border-2 border-[#a78bfa] bg-gradient-to-b from-[#faf6ff] to-white p-6 shadow-[0_14px_38px_rgba(124,92,214,0.12)] sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#7c5cd6] px-3 py-1 text-[11px] font-extrabold text-white">
                  <Compass size={13} />
                  Style 2 · HappyDownloads Style
                </span>
                <span className="rounded-full border border-[#F9A8D4] bg-[#FCE7F3] px-2.5 py-0.5 text-[11px] font-extrabold text-[#831843]">
                  Noteful · iPad/Mac only
                </span>
              </div>

              <h3 className="mt-4 text-xl font-extrabold tracking-[-0.03em] text-[#2a1a4a] sm:text-2xl">
                2. Travel Highlight Spread
              </h3>
              <p className="mt-2 text-sm font-semibold leading-6 text-[#5a5566]">
                A crisp, magazine-like memory page inspired by{' '}
                <strong className="text-[#4C1D95]">HappyDownloads</strong> — built in the{' '}
                <strong className="text-[#2a1a4a]">Noteful app</strong> with{' '}
                <strong className="text-[#2a1a4a]">iPad Pro + Apple Pencil</strong> for layered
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
                    className="inline-flex items-center gap-1 rounded-xl border border-[#C4B5FD] bg-white px-2.5 py-1 text-[11px] font-extrabold text-[#4C1D95]"
                  >
                    <Sticker size={11} className="text-[#7c5cd6]" />
                    {chip}
                  </span>
                ))}
              </div>

              <ul className="mt-5 flex-1 space-y-2.5 text-xs font-bold leading-5 text-[#4e435c] sm:text-sm">
                {TRAVEL_SPREAD_STEPS.map((step) => (
                  <li key={step} className="flex items-start gap-2.5">
                    <Check size={15} className="mt-0.5 shrink-0 text-[#7c5cd6]" />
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
              <p className="eyebrow !text-[#7c5cd6]">Section 2 · App Breakdown</p>
              <h2
                id="comparison-heading"
                className="mt-1 text-2xl font-extrabold tracking-[-0.03em] text-[#2a1a4a] sm:text-3xl"
              >
                Noteful vs Goodnotes Comparison
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e4dced] bg-white px-3 py-1 text-xs font-bold text-[#6b5f7e]">
              <Layers size={13} className="text-[#7c5cd6]" />
              9 key journaling features compared
            </span>
          </div>

          <div className="mt-5 overflow-hidden rounded-3xl border-2 border-[#e4dced] bg-white shadow-[0_14px_38px_rgba(42,26,74,0.06)]">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#e7def3] bg-[#f7f2fd]">
                    <th
                      scope="col"
                      className="w-[24%] px-5 py-4 text-xs font-black uppercase tracking-[0.12em] text-[#6848c2]"
                    >
                      Feature
                    </th>
                    <th scope="col" className="w-[38%] px-5 py-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-extrabold text-[#2a1a4a]">Noteful</span>
                        <span className="rounded-full bg-[#FCE7F3] px-2.5 py-0.5 text-[10px] font-extrabold text-[#831843]">
                          Apple only · ~$4.99 Pro
                        </span>
                      </div>
                    </th>
                    <th scope="col" className="w-[38%] px-5 py-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-extrabold text-[#2a1a4a]">Goodnotes</span>
                        <span className="rounded-full bg-[#D1FAE5] px-2.5 py-0.5 text-[10px] font-extrabold text-[#065F46]">
                          iPad + Android + Windows + Web
                        </span>
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f0e9f8]">
                  {COMPARISON_ROWS.map((row, idx) => (
                    <tr
                      key={row.feature}
                      className={idx % 2 === 0 ? 'bg-white' : 'bg-[#fdfbff]'}
                    >
                      <th
                        scope="row"
                        className="px-5 py-4 text-xs font-extrabold text-[#2a1a4a] sm:text-sm"
                      >
                        {row.feature}
                      </th>
                      <td className="px-5 py-4">
                        <CellBadge value={row.noteful} type={row.notefulType} />
                      </td>
                      <td className="px-5 py-4">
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
          className="mt-12 rounded-3xl border-2 border-[#6EE7B7] bg-white p-6 shadow-[0_14px_38px_rgba(16,185,129,0.08)] sm:p-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="eyebrow !text-[#059669]">Section 3 · Cross-Platform Guide</p>
              <h2
                id="platforms-heading"
                className="mt-1 text-2xl font-extrabold tracking-[-0.03em] text-[#2a1a4a] sm:text-3xl"
              >
                Works for Both iPad &amp; Android
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D1FAE5] px-3.5 py-1 text-xs font-extrabold text-[#065F46]">
              <MonitorSmartphone size={14} />
              Same steps · Any tablet
            </span>
          </div>

          {/* Direct Android Callout */}
          <div className="mt-5 rounded-2xl border-2 border-[#6EE7B7] bg-[#ECFDF5] p-5 text-[#065F46]">
            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-[#059669] shadow-sm">
                <Smartphone size={20} />
              </span>
              <div>
                <p className="text-sm font-extrabold leading-6 sm:text-base">
                  On Android? Use Goodnotes (works on Android too) or Samsung Notes / Penly. Same
                  steps, same junk journal style.
                </p>
                <p className="mt-1.5 text-xs font-bold leading-5 text-[#047857]">
                  Note: <strong>Noteful is iPad/Mac only</strong> (not available on Android). If
                  you journal on a Galaxy Tab or Android tablet, Goodnotes, Samsung Notes, or Penly
                  give you the exact same freehand crops, stickers, custom titles, and highlight
                  blocks.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {/* iPad / Apple Card */}
            <div className="rounded-2xl border border-[#e4dced] bg-[#faf7ff] p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-sm font-extrabold text-[#2a1a4a]">
                  <Tablet size={17} className="text-[#7c5cd6]" />
                  On iPad (Apple)
                </span>
                <span className="rounded-full bg-[#EDE9FE] px-2.5 py-0.5 text-[11px] font-extrabold text-[#4C1D95]">
                  iPadOS &amp; Mac
                </span>
              </div>
              <ul className="mt-3 space-y-2 text-xs font-bold leading-5 text-[#4e435c]">
                <li className="flex items-start gap-2">
                  <Check size={14} className="mt-0.5 shrink-0 text-[#7c5cd6]" />
                  <span>
                    <strong>Paper app</strong> for fast Flourish Planner-style junk journals.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <Check size={14} className="mt-0.5 shrink-0 text-[#7c5cd6]" />
                  <span>
                    <strong>Noteful</strong> (<em>iPad/Mac only</em>) for layers, image opacity,
                    tape pen, and ~$4.99 one-time Pro.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <Check size={14} className="mt-0.5 shrink-0 text-[#7c5cd6]" />
                  <span>
                    <strong>Goodnotes</strong> for handwriting search, audio recording, and huge
                    sticker packs.
                  </span>
                </li>
              </ul>
            </div>

            {/* Android Card */}
            <div className="rounded-2xl border border-[#A7F3D0] bg-[#f4fdf8] p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-sm font-extrabold text-[#2a1a4a]">
                  <Smartphone size={17} className="text-[#059669]" />
                  On Android Tablets
                </span>
                <span className="rounded-full bg-[#D1FAE5] px-2.5 py-0.5 text-[11px] font-extrabold text-[#065F46]">
                  Galaxy Tab &amp; Android
                </span>
              </div>
              <ul className="mt-3 space-y-2 text-xs font-bold leading-5 text-[#4e435c]">
                <li className="flex items-start gap-2">
                  <Check size={14} className="mt-0.5 shrink-0 text-[#059669]" />
                  <span>
                    <strong>Goodnotes</strong> works on Android, Windows, Web, and iPad.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <Check size={14} className="mt-0.5 shrink-0 text-[#059669]" />
                  <span>
                    <strong>Samsung Notes</strong> or <strong>Penly</strong> for stickers, cutouts,
                    custom titles, and S Pen doodles.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <Check size={14} className="mt-0.5 shrink-0 text-[#059669]" />
                  <span>
                    Skip Noteful (Apple-only) — follow the exact same junk journal &amp; travel
                    spread steps above.
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* Section 4: Bottom CTA matching Founders card */}
        <section
          aria-labelledby="cta-heading"
          className="mt-12 rounded-3xl border-2 border-[#5f42b5] bg-gradient-to-b from-[#7c5cd6] to-[#5837b0] p-7 text-center text-white shadow-[0_24px_54px_rgba(124,92,214,0.32)] sm:p-10"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#5b3bb3]">
            <Sparkles size={13} />
            HaVen Writer Studio · One-Time Founder Deal
          </span>
          <h2
            id="cta-heading"
            className="mt-4 text-2xl font-extrabold tracking-[-0.04em] text-white sm:text-4xl"
          >
            Bring Your Digital Journal &amp; Story Boards Together
          </h2>
          <p className="mx-auto mt-2.5 max-w-xl text-sm font-semibold leading-6 text-[#ede3fc]">
            Journal with Stylus Notes, unlimited Draw Mode boards, images, stickies, and PDF/PNG
            export — pay once, yours forever, on iPad, Android, or desktop.
          </p>

          <div className="mt-7 flex justify-center">
            <Link
              href="/founders"
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-7 py-4 text-sm font-extrabold text-[#5b3bb3] shadow-[0_12px_28px_rgba(42,26,74,0.28)] transition hover:-translate-y-0.5 hover:bg-[#f6effe] sm:text-base"
            >
              <span>Try this in My Haven Story - Claim Founder $39</span>
              <ArrowRight size={18} />
            </Link>
          </div>
        </section>
      </main>
    </div>
  )
}
