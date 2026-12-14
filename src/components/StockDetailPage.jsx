import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  ArrowLeft,
  ArrowUpRight,
  ChevronRight,
  Clock,
  ExternalLink,
  Flame,
  Home,
  PauseCircle,
  Quote,
  TrendingDown,
  TrendingUp,
  Youtube,
} from 'lucide-react';

const STANCE_STYLE = {
  bull: {
    label: '看多',
    badge: 'border-[#FF2E5B]/45 bg-[#FF2E5B]/15 text-[#FF6B8A]',
    avatarBg: 'from-[#FF2E5B] to-[#9E0B2C]',
    quoteBg: 'border-[#FF2E5B]/30 bg-[#FF2E5B]/[0.07]',
    quoteIcon: 'text-[#FF4D73]',
    pointDot: 'bg-[#FF2E5B] text-white',
    accentText: 'text-[#FF5C7C]',
    Icon: TrendingUp,
  },
  bear: {
    label: '看空',
    badge: 'border-[#00E676]/45 bg-[#00E676]/12 text-[#4DFF9B]',
    avatarBg: 'from-[#00E676] to-[#007A3D]',
    quoteBg: 'border-[#00E676]/25 bg-[#00E676]/[0.06]',
    quoteIcon: 'text-[#00E676]',
    pointDot: 'bg-[#00E676] text-slate-950',
    accentText: 'text-[#00E676]',
    Icon: TrendingDown,
  },
  neutral: {
    label: '觀望',
    badge: 'border-amber-400/40 bg-amber-400/12 text-amber-300',
    avatarBg: 'from-amber-400 to-amber-700',
    quoteBg: 'border-amber-400/25 bg-amber-400/[0.06]',
    quoteIcon: 'text-amber-400',
    pointDot: 'bg-amber-400 text-slate-950',
    accentText: 'text-amber-300',
    Icon: PauseCircle,
  },
};

export default function StockDetailPage({ hotStocks, latestDate }) {
  const { slug } = useParams();

  const stock = useMemo(() => {
    if (!slug || !Array.isArray(hotStocks)) return null;
    const normalized = slug.toLowerCase();
    return hotStocks.find((s) => s.slug.toLowerCase() === normalized) || null;
  }, [hotStocks, slug]);

  const otherHotStocks = useMemo(() => {
    if (!stock || !Array.isArray(hotStocks)) return [];
    return hotStocks.filter((s) => s.slug !== stock.slug).slice(0, 8);
  }, [hotStocks, stock]);

  if (!stock) {
    return (
      <section className="mx-auto max-w-3xl py-16 text-center">
        <Helmet>
          <title>找不到該標的聲量資料 - 台股KOL多空大亂鬥</title>
          <meta name="robots" content="noindex" />
        </Helmet>
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8">
          <h1 className="text-xl font-black text-white">找不到指定的個股／ETF 聲量頁面</h1>
          <p className="mt-2 text-sm text-slate-400">
            標的代碼 <code className="text-slate-200">{slug}</code> 今日暫無網紅點名紀錄。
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

  const displayDate = latestDate || new Date().toISOString().slice(0, 10);
  const isoDateModified = `${displayDate}T19:00:00+08:00`;
  const siteOrigin = typeof window !== 'undefined' ? window.location.origin : 'https://kolstock.vercel.app';
  const pageUrl = `${siteOrigin}/stock/${stock.slug}`;

  const seoTitle = `${stock.stock_name} 財經網紅最新看法：今日 ${stock.mention_count} 位 KOL 點名（${stock.bullish_count}多/${stock.bearish_count}空）`;
  const kolNames = (stock.kols || []).slice(0, 4).map((k) => k.name).join('、');
  const seoDescription = `今日共有 ${stock.mention_count} 位台灣財經網紅點名 ${stock.stock_name}（${stock.bullish_count} 位看多、${stock.bearish_count} 位看空、${stock.neutral_count} 位觀望），包含 ${kolNames} 等最新 AI 重點摘要。`;

  const activeVotes = stock.bullish_count + stock.bearish_count;
  const bullPct = activeVotes > 0 ? Math.round((stock.bullish_count / activeVotes) * 100) : 50;
  const bearPct = activeVotes > 0 ? 100 - bullPct : 50;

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
    publisher: {
      '@type': 'Organization',
      name: '台股 KOL 多空大亂鬥',
      url: `${siteOrigin}/`,
    },
    keywords: `${stock.stock_name}, 台股, 財經網紅, 多空看法, ${kolNames}`,
    image: `${siteOrigin}/og-cover.svg`,
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: '首頁', item: `${siteOrigin}/` },
      { '@type': 'ListItem', position: 2, name: '今日熱門點名股', item: `${siteOrigin}/` },
      { '@type': 'ListItem', position: 3, name: stock.stock_name, item: pageUrl },
    ],
  };

  return (
    <article className="mx-auto max-w-5xl space-y-6 pb-8">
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

      {/* Breadcrumb Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
          <Link to="/" className="inline-flex items-center gap-1 font-semibold text-slate-400 transition hover:text-white">
            <Home className="h-3.5 w-3.5" />
            首頁
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-slate-600" />
          <Link to="/" className="font-semibold text-slate-400 transition hover:text-white">
            今日熱門點名股
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-slate-600" />
          <span className="font-bold text-slate-100" aria-current="page">
            {stock.stock_name}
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

      {/* Hero Stock Sentiment Summary */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl sm:p-7">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#FF2E5B] via-amber-400/70 to-[#00E676]" />

        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full border border-[#FF2E5B]/40 bg-[#FF2E5B]/15 px-2.5 py-0.5 text-xs font-bold text-[#FF6B8A]">
                <Flame className="h-3.5 w-3.5" />
                今日熱門點名股
              </span>
              <span className="font-mono-num tabular-nums text-xs text-slate-400">
                {displayDate} 戰情彙整
              </span>
            </div>
            <h1 className="mt-2.5 text-2xl font-black tracking-tight text-white sm:text-3xl">
              {stock.stock_name} — 財經網紅最新多空看法
            </h1>
            <p className="mt-1.5 text-sm text-slate-400">
              今日共有 <strong className="font-mono-num tabular-nums text-white">{stock.mention_count}</strong> 位台灣財經 KOL 在最新影片中點名討論此標的
            </p>
          </div>

          {/* 3-Box Counters */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-3 text-center sm:px-4">
              <div className="text-xs font-medium text-slate-400">紅牛看多</div>
              <div className="font-mono-num tabular-nums mt-1 text-2xl font-black text-[#FF5C7C]">
                {stock.bullish_count}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-3 text-center sm:px-4">
              <div className="text-xs font-medium text-slate-400">中立觀望</div>
              <div className="font-mono-num tabular-nums mt-1 text-2xl font-black text-amber-300">
                {stock.neutral_count}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-3 text-center sm:px-4">
              <div className="text-xs font-medium text-slate-400">綠熊看空</div>
              <div className="font-mono-num tabular-nums mt-1 text-2xl font-black text-[#00E676]">
                {stock.bearish_count}
              </div>
            </div>
          </div>
        </div>

        {/* Stock Bull vs Bear Ratio Bar */}
        <div className="mt-6">
          <div className="mb-1.5 flex items-center justify-between text-xs font-bold">
            <span className="font-mono-num tabular-nums text-[#FF5C7C]">看多佔比 {bullPct}%</span>
            <span className="text-slate-400">表態多空對決比（不含觀望）</span>
            <span className="font-mono-num tabular-nums text-[#00E676]">看空佔比 {bearPct}%</span>
          </div>
          <div className="flex h-4 w-full overflow-hidden rounded-lg border border-slate-800 bg-slate-950 p-0.5">
            <div
              style={{ width: `${bullPct}%` }}
              className="h-full rounded-l bg-gradient-to-r from-[#B80D36] to-[#FF2E5B] transition-all duration-500"
            />
            <div
              style={{ width: `${bearPct}%` }}
              className="h-full rounded-r bg-gradient-to-l from-[#008F4C] to-[#00E676] transition-all duration-500"
            />
          </div>
        </div>
      </section>

      {/* Mentioning KOL Cards List */}
      <section aria-label="點名此標的的網紅觀點清單" className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-black text-white sm:text-lg">
            點名「{stock.stock_name}」的 {stock.kols.length} 位網紅完整摘要
          </h2>
          <span className="text-xs text-slate-400">點擊網紅名稱可進入專屬分析頁</span>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {stock.kols.map((kol) => {
            const theme = STANCE_STYLE[kol.sentiment] || STANCE_STYLE.neutral;
            const StanceIcon = theme.Icon;
            return (
              <div
                key={kol.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900 p-5 transition hover:border-slate-700"
              >
                <div>
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${theme.avatarBg} text-base font-black text-white`}
                      >
                        {kol.avatarInitials}
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            to={`/kol/${kol.id}`}
                            className="truncate text-base font-bold text-white transition hover:text-cyan-300"
                          >
                            {kol.name}
                          </Link>
                          <span className="rounded border border-slate-800 bg-slate-950 px-1.5 py-0.5 text-xs font-medium text-slate-400">
                            {kol.styleTag}
                          </span>
                        </div>
                        <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-400">
                          <span className="truncate">{kol.channel}</span>
                          <span>•</span>
                          <span className="inline-flex shrink-0 items-center gap-1 tabular-nums">
                            <Clock className="h-3 w-3" />
                            {kol.publishedAt}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className={`font-mono-num tabular-nums inline-flex shrink-0 items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-extrabold ${theme.badge}`}>
                      <StanceIcon className="h-3.5 w-3.5" />
                      {kol.stance_label || theme.label} {kol.score > 0 ? `+${kol.score}` : kol.score}
                    </div>
                  </div>

                  {/* Video Title */}
                  <p className="mt-3 break-words text-sm font-semibold text-slate-100">「{kol.videoTitle}」</p>

                  {/* Golden Quote */}
                  {kol.key_quote && (
                    <div className={`mt-3 rounded-xl border p-3 ${theme.quoteBg}`}>
                      <Quote className={`mb-1 h-3.5 w-3.5 shrink-0 ${theme.quoteIcon}`} />
                      <p className="break-words text-sm font-bold leading-relaxed text-white">「{kol.key_quote}」</p>
                    </div>
                  )}

                  {/* 3 Summary Points */}
                  {Array.isArray(kol.summary) && kol.summary.length > 0 && (
                    <ul className="mt-3.5 space-y-2">
                      {kol.summary.map((point, i) => (
                        <li key={i} className="flex min-w-0 items-start gap-2.5 text-sm leading-relaxed text-slate-300">
                          <span
                            className={`font-mono-num tabular-nums mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded text-xs font-extrabold ${theme.pointDot}`}
                          >
                            {i + 1}
                          </span>
                          <span className="min-w-0 break-words">{point}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Footer Links */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-3.5">
                  <Link
                    to={`/kol/${kol.id}`}
                    className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs font-bold text-cyan-300 transition-transform active:scale-95 hover:border-slate-600 hover:text-white sm:min-h-0"
                  >
                    網紅專屬頁
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                  </Link>
                  <a
                    href={kol.youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-red-500/40 bg-red-600/20 px-3 py-1.5 text-xs font-bold text-red-200 transition-transform active:scale-95 hover:border-red-400 hover:bg-red-600/35 hover:text-white sm:min-h-0"
                  >
                    <Youtube className="h-4 w-4 shrink-0 text-red-400" />
                    觀看 YouTube 原影片
                    <ExternalLink className="h-3 w-3 shrink-0 opacity-80" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Other Hot Stocks Internal Links */}
      {otherHotStocks.length > 0 && (
        <section aria-label="其他今日熱門點名股" className="rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6">
          <h2 className="text-sm font-black text-white sm:text-base">查看其他今日熱門點名股</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {otherHotStocks.map((item) => (
              <Link
                key={item.slug}
                to={`/stock/${item.slug}`}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-300 transition-transform active:scale-95 hover:border-slate-600 hover:text-white sm:min-h-0"
              >
                <span>{item.stock_name}</span>
                <span className="font-mono-num tabular-nums text-xs text-slate-400">
                  {item.mention_count}位 ({item.bullish_count}多/{item.bearish_count}空)
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
