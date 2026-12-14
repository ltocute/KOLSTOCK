import { useMemo } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  ArrowLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Flame,
  Home,
  PauseCircle,
  Quote,
  Sparkles,
  Tag,
  TrendingDown,
  TrendingUp,
  Users,
  Youtube,
} from 'lucide-react';

const STANCE_THEME = {
  bull: {
    label: '看多',
    enLabel: 'BULLISH',
    badge: 'border-[#FF2E5B]/45 bg-[#FF2E5B]/15 text-[#FF6B8A]',
    avatarBg: 'from-[#FF2E5B] to-[#9E0B2C]',
    barFill: 'from-[#B80D36] to-[#FF2E5B]',
    quoteBg: 'border-[#FF2E5B]/30 bg-[#FF2E5B]/[0.07]',
    quoteIcon: 'text-[#FF4D73]',
    pointDot: 'bg-[#FF2E5B] text-white',
    accentText: 'text-[#FF5C7C]',
    Icon: TrendingUp,
  },
  bear: {
    label: '看空',
    enLabel: 'BEARISH',
    badge: 'border-[#00E676]/45 bg-[#00E676]/12 text-[#4DFF9B]',
    avatarBg: 'from-[#00E676] to-[#007A3D]',
    barFill: 'from-[#007A3D] to-[#00E676]',
    quoteBg: 'border-[#00E676]/25 bg-[#00E676]/[0.06]',
    quoteIcon: 'text-[#00E676]',
    pointDot: 'bg-[#00E676] text-slate-950',
    accentText: 'text-[#00E676]',
    Icon: TrendingDown,
  },
  neutral: {
    label: '觀望',
    enLabel: 'NEUTRAL',
    badge: 'border-amber-400/40 bg-amber-400/12 text-amber-300',
    avatarBg: 'from-amber-400 to-amber-700',
    barFill: 'from-amber-600 to-amber-400',
    quoteBg: 'border-amber-400/25 bg-amber-400/[0.06]',
    quoteIcon: 'text-amber-400',
    pointDot: 'bg-amber-400 text-slate-950',
    accentText: 'text-amber-300',
    Icon: PauseCircle,
  },
};

function buildShortDescription(kol) {
  const raw = (kol.points && kol.points[0]) || kol.quote || kol.videoTitle || '';
  const cleaned = raw.replace(/\s+/g, ' ').trim();
  if (cleaned.length <= 50) return cleaned;
  return `${cleaned.slice(0, 48)}...`;
}

export default function KolDetailPage({ kols, latestDate, onSelectTicker, onSelectCategory }) {
  const { id } = useParams();
  const navigate = useNavigate();

  const kol = useMemo(() => {
    if (!id || !Array.isArray(kols)) return null;
    const normalizedId = id.toLowerCase();
    return (
      kols.find((k) => k.id.toLowerCase() === normalizedId) ||
      kols.find((k) => k.id.toLowerCase().replace(/^kol-/, '') === normalizedId) ||
      null
    );
  }, [kols, id]);

  const sameCategoryPeers = useMemo(() => {
    if (!kol) return [];
    return kols.filter((k) => k.id !== kol.id && k.styleTag === kol.styleTag);
  }, [kols, kol]);

  if (!kol) {
    return (
      <section className="mx-auto max-w-3xl py-16 text-center">
        <Helmet>
          <title>找不到該位網紅資料 - 台股KOL多空大亂鬥</title>
          <meta name="robots" content="noindex" />
        </Helmet>
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8">
          <h1 className="text-xl font-black text-white">找不到指定的財經網紅頁面</h1>
          <p className="mt-2 text-sm text-slate-400">
            代碼 <code className="text-slate-200">{id}</code> 目前尚未收錄或網址已變更。
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#FF2E5B] px-4 py-2 text-xs font-bold text-white transition hover:brightness-110"
          >
            <ArrowLeft className="h-4 w-4" />
            返回台股 KOL 多空戰情室
          </Link>
        </div>
      </section>
    );
  }

  const theme = STANCE_THEME[kol.stance] || STANCE_THEME.neutral;
  const StanceIcon = theme.Icon;
  const displayLabel = kol.stanceLabel || theme.label;
  const signedDisplay = kol.signedScore > 0 ? `+${kol.signedScore}` : `${kol.signedScore ?? kol.confidence}`;
  const displayDate = latestDate || new Date().toISOString().slice(0, 10);
  const isoDateModified = `${displayDate}T19:00:00+08:00`;
  const siteOrigin = typeof window !== 'undefined' ? window.location.origin : 'https://kolstock.vercel.app';
  const pageUrl = `${siteOrigin}/kol/${kol.id}`;
  const seoTitle = `${kol.name}最新看法：${displayLabel}｜${displayDate} 台股大盤摘要 - 台股KOL多空大亂鬥`;
  const seoDescription = buildShortDescription(kol);

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'AnalysisNewsArticle',
    headline: seoTitle,
    description: seoDescription,
    inLanguage: 'zh-Hant',
    datePublished: isoDateModified,
    dateModified: isoDateModified,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': pageUrl,
    },
    author: {
      '@type': 'Person',
      name: kol.name,
    },
    publisher: {
      '@type': 'Organization',
      name: '台股 KOL 多空大亂鬥',
      url: `${siteOrigin}/`,
    },
    keywords: [kol.name, kol.styleTag, theme.label, ...(kol.tickers || [])].join(', '),
    articleSection: kol.styleTag,
    image: `${siteOrigin}/og-cover.svg`,
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: '首頁', item: `${siteOrigin}/` },
      { '@type': 'ListItem', position: 2, name: kol.styleTag, item: `${siteOrigin}/` },
      { '@type': 'ListItem', position: 3, name: kol.name, item: pageUrl },
    ],
  };

  return (
    <article className="mx-auto max-w-4xl space-y-6 pb-8">
      {/* Dynamic Programmatic SEO Meta Tags + Schema.org JSON-LD */}
      <Helmet>
        <title>{seoTitle}</title>
        <meta name="description" content={seoDescription} />
        <link rel="canonical" href={pageUrl} />
        <meta property="og:title" content={seoTitle} />
        <meta property="og:description" content={seoDescription} />
        <meta property="og:type" content="article" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={`${siteOrigin}/og-cover.svg`} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={seoTitle} />
        <meta name="twitter:description" content={seoDescription} />
        <meta name="twitter:image" content={`${siteOrigin}/og-cover.svg`} />
        <script type="application/ld+json">{JSON.stringify(articleSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumbSchema)}</script>
      </Helmet>

      {/* Breadcrumb Navigation: 首頁 > 派別 > 網紅名稱 */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
          <Link to="/" className="inline-flex items-center gap-1 font-semibold text-slate-400 transition hover:text-white">
            <Home className="h-3.5 w-3.5" />
            首頁
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-slate-600" />
          <button
            type="button"
            onClick={() => {
              if (onSelectCategory) onSelectCategory(kol.styleTag);
              navigate('/');
            }}
            className="font-semibold text-slate-400 transition hover:text-white"
          >
            {kol.styleTag}
          </button>
          <ChevronRight className="h-3.5 w-3.5 text-slate-600" />
          <span className="font-bold text-slate-100" aria-current="page">
            {kol.name}
          </span>
        </nav>

        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-300 transition hover:border-slate-700 hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          返回多空戰情室
        </Link>
      </div>

      {/* Hero Profile & Latest Sentiment Score Card */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl sm:p-7">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#FF2E5B] via-amber-400/70 to-[#00E676]" />

        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div
              className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${theme.avatarBg} text-2xl font-black text-white shadow-lg ring-2 ring-white/10`}
            >
              {kol.avatarInitials}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-black tracking-tight text-white sm:text-3xl">{kol.name}</h1>
                <span className="rounded-md border border-slate-800 bg-slate-950 px-2 py-0.5 text-xs font-semibold text-slate-400">
                  {kol.styleTag}
                </span>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                <span>頻道：{kol.channel}</span>
                <span>•</span>
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <Clock className="h-3.5 w-3.5" />
                  {kol.publishedAt}（{displayDate} 戰情更新）
                </span>
              </div>
            </div>
          </div>

          {/* Stance & Score Highlight Box */}
          <div className="flex items-center gap-4 rounded-xl border border-slate-800 bg-slate-950 px-5 py-3.5">
            <div>
              <div className="text-xs font-medium text-slate-400">最新多空立場</div>
              <div className={`mt-1 inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-sm font-black ${theme.badge}`}>
                <StanceIcon className="h-4 w-4 shrink-0" />
                {displayLabel}
              </div>
            </div>
            <div className="h-10 w-px bg-slate-800" />
            <div className="text-right">
              <div className="inline-flex items-center gap-1 text-xs font-medium text-slate-400">
                <Flame className={`h-3.5 w-3.5 shrink-0 ${theme.accentText}`} />
                情緒分數
              </div>
              <div className={`font-mono-num tabular-nums text-2xl font-black ${theme.accentText}`}>
                {signedDisplay}
              </div>
            </div>
          </div>
        </div>

        {/* Confidence Energy Bar */}
        <div className="mt-5">
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-950">
            <div
              style={{ width: `${kol.confidence}%` }}
              className={`h-full rounded-full bg-gradient-to-r ${theme.barFill} transition-all duration-700`}
            />
          </div>
        </div>
      </section>

      {/* Latest Video AI Summary Section */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-xl sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-bold text-cyan-300">
            <Sparkles className="h-3.5 w-3.5" />
            最新影片 AI 重點摘要
          </div>
          <span className="font-esports text-xs font-semibold tracking-widest text-slate-500">
            {theme.enLabel} REPORT
          </span>
        </div>

        <h2 className="mt-3 break-words text-lg font-black leading-snug text-white sm:text-xl">
          「{kol.videoTitle}」
        </h2>

        {/* Golden Quote */}
        <div className={`mt-4 rounded-xl border p-4 ${theme.quoteBg}`}>
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400">
            <Quote className={`h-4 w-4 shrink-0 ${theme.quoteIcon}`} />
            核心代表金句
          </div>
          <p className="mt-1.5 break-words text-base font-bold leading-relaxed text-white">「{kol.quote}」</p>
        </div>

        {/* 3 Key Points */}
        <div className="mt-5">
          <h3 className="mb-3 text-xs font-bold tracking-wider text-slate-400">AI 精煉 3 點核心觀點</h3>
          <ul className="space-y-3">
            {(kol.points || []).map((point, index) => (
              <li key={index} className="flex min-w-0 items-start gap-3 rounded-xl border border-slate-800/80 bg-slate-950/60 p-3.5 text-sm leading-relaxed text-slate-200">
                <span
                  className={`font-mono-num tabular-nums mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-extrabold ${theme.pointDot}`}
                >
                  {index + 1}
                </span>
                <span className="min-w-0 break-words">{point}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Tickers & YouTube CTA */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-800 pt-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-400">提及標的標籤：</span>
            {(kol.tickers || []).map((ticker) => (
              <button
                key={ticker}
                type="button"
                onClick={() => {
                  if (onSelectTicker) onSelectTicker(ticker);
                  navigate('/');
                }}
                className="inline-flex items-center gap-1 rounded-md border border-slate-800 bg-slate-950 px-2.5 py-1 text-xs font-semibold text-slate-300 transition hover:border-slate-600 hover:text-white"
              >
                <Tag className="h-3 w-3 opacity-70" />
                {ticker}
              </button>
            ))}
          </div>

          <a
            href={kol.youtubeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg border border-red-500/40 bg-red-600/20 px-4 py-2.5 text-xs font-bold text-red-200 transition hover:border-red-400 hover:bg-red-600/35 hover:text-white"
          >
            <Youtube className="h-4 w-4 text-red-400" />
            前往 YouTube 觀看原影片
            <ExternalLink className="h-3.5 w-3.5 opacity-80" />
          </a>
        </div>
      </section>

      {/* Internal Linking Module: Same-Category Peers */}
      {sameCategoryPeers.length > 0 && (
        <section aria-label="查看其他同派別網紅" className="rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-xl">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-base font-black text-white sm:text-lg">
              <Users className="h-5 w-5 text-cyan-400" />
              查看其他「{kol.styleTag}」網紅最新看法
            </h2>
            <span className="font-mono-num tabular-nums text-xs text-slate-400">
              共 {sameCategoryPeers.length} 位同派別
            </span>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {sameCategoryPeers.map((peer) => {
              const pTheme = STANCE_THEME[peer.stance] || STANCE_THEME.neutral;
              return (
                <Link
                  key={peer.id}
                  to={`/kol/${peer.id}`}
                  className="group flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-950 p-4 transition-transform active:scale-95 hover:border-slate-600"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <div
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${pTheme.avatarBg} text-sm font-black text-white`}
                        >
                          {peer.avatarInitials}
                        </div>
                        <div className="min-w-0">
                          <div className="truncate text-sm font-bold text-white group-hover:text-cyan-300">
                            {peer.name}
                          </div>
                          <div className="truncate text-xs text-slate-400">{peer.publishedAt}</div>
                        </div>
                      </div>
                      <span className={`font-mono-num tabular-nums shrink-0 rounded-md border px-2 py-0.5 text-xs font-bold ${pTheme.badge}`}>
                        {peer.stanceLabel || pTheme.label} {peer.signedScore > 0 ? `+${peer.signedScore}` : peer.signedScore}
                      </span>
                    </div>
                    <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-slate-400 group-hover:text-slate-300">
                      {peer.videoTitle}
                    </p>
                  </div>
                  <div className="mt-3 flex items-center justify-end text-xs font-semibold text-cyan-400">
                    查看專屬分析頁
                    <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </article>
  );
}
