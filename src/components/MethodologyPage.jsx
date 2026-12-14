import {
  AlertTriangle,
  ArrowLeft,
  BrainCircuit,
  Calculator,
  Database,
  Flame,
  Gauge,
  Headphones,
  Radio,
  Scale,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';

const STANCE_LEVELS = [
  {
    scoreRange: '+60 ~ +100',
    camp: '紅牛看多（bull）',
    label: '強力看多',
    badgeClass: 'border-[#FF2E5B]/50 bg-[#FF2E5B]/15 text-[#FF6B8A]',
    criteria: '明確喊買、看好主升段、強調強烈反彈或底部翻多轉折，並積極提出做多操作方向。',
  },
  {
    scoreRange: '+11 ~ +59',
    camp: '紅牛看多（bull）',
    label: '謹慎偏多',
    badgeClass: 'border-rose-400/40 bg-rose-500/15 text-rose-300',
    criteria: '語氣雖謹慎但帶有明確偏多操作傾向，例如「拉回找買點」、「選股不選市」、「逢低佈局」、「長線看好」、「分批承接」。',
  },
  {
    scoreRange: '-10 ~ +10',
    camp: '中立（neutral）',
    label: '純觀望',
    badgeClass: 'border-amber-400/40 bg-amber-500/15 text-amber-300',
    criteria: '嚴格限縮條件：僅限「純財經教學、純新聞播報、完全沒有給出大盤或操作方向」，或超過有效發片天數（日更 3 天／週更 7 天）未發新片者。',
  },
  {
    scoreRange: '-59 ~ -11',
    camp: '綠熊看空（bear）',
    label: '謹慎偏空',
    badgeClass: 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300',
    criteria: '未全面翻空但偏向保守防禦，例如「居高思危」、「多留現金」、「減碼觀望」、「反彈找賣點」、「防範回檔」、「別急著追價」。',
  },
  {
    scoreRange: '-100 ~ -60',
    camp: '綠熊看空（bear）',
    label: '強力看空',
    badgeClass: 'border-[#00E676]/50 bg-[#00E676]/15 text-[#4DFF9B]',
    criteria: '明確喊空、看破底、警告逃命波或主張全面避險／放空操作。',
  },
];

const SENTIMENT_ZONES = [
  {
    range: '75% ~ 100%',
    name: '極端看多（市場過熱區）',
    signal: '潛在反指標警訊',
    badgeClass: 'border-[#FF2E5B]/50 bg-[#FF2E5B]/15 text-[#FF6B8A]',
    meaning:
      '超過四分之三的表態財經網紅同時偏多或強力喊多，代表市場樂觀情緒高度一致、融資與追價買盤往往趨於擁擠，容易出現利多鈍化或短線高檔震盪。',
    action: '留意乖離率過大與量價背離，嚴守停利紀律，避免在全面狂熱時盲目加槓桿追高。',
  },
  {
    range: '60% ~ 74%',
    name: '偏多順勢區',
    signal: '多頭健康主升段',
    badgeClass: 'border-rose-400/40 bg-rose-500/15 text-rose-300',
    meaning:
      '紅牛聲量佔優但市場仍保有適度警戒心（例如多數屬於「謹慎偏多」而非全面狂熱），通常是行情沿均線推升、類股輪動的常見結構。',
    action: '可順勢觀察主流強勢族群與法人籌碼延續度，聚焦具基本面支撐的標的。',
  },
  {
    range: '41% ~ 59%',
    name: '多空分歧均衡區',
    signal: '箱型整理 / 變盤前夕',
    badgeClass: 'border-amber-400/40 bg-amber-500/15 text-amber-300',
    meaning:
      '紅牛與綠熊勢均力敵，盤後解盤派與總經美股派常在此出現劇烈觀點碰撞，大盤多呈現區間震盪並等待關鍵催化劑表態。',
    action: '降低頻繁追高殺低，比對不同陣營針對同一檔熱門點名股的論點差異，等待方向明朗。',
  },
  {
    range: '26% ~ 39%',
    name: '偏空防禦區',
    signal: '空方佔優修正期',
    badgeClass: 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300',
    meaning:
      '市場開始反映總經逆風或技術面破線壓力，多數分析師轉為「謹慎偏空」，強調控管持股水位與現金為王。',
    action: '檢視持股防禦力與現金比例，觀察支撐區是否出現縮量止穩訊號。',
  },
  {
    range: '0% ~ 25%',
    name: '極端看空（恐慌反指標區）',
    signal: '潛在底部反轉觀察',
    badgeClass: 'border-[#00E676]/50 bg-[#00E676]/15 text-[#4DFF9B]',
    meaning:
      '市場瀰漫極度悲觀氛圍，連平時偏多的網紅都紛紛轉為保守或看空。當浮額與停損賣壓宣洩完畢後，往往醞釀中短期超跌反彈契機。',
    action: '不必跟隨極度恐慌殺在低點，可留意跌深績優股與外資空單回補跡象，分批觀察右側止穩。',
  },
];

export default function MethodologyPage({ onBack }) {
  return (
    <article className="mx-auto max-w-5xl space-y-6 pb-8">
      {/* Top Back Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-700/80 bg-slate-900 px-3.5 py-2 text-xs font-bold text-slate-200 transition-transform active:scale-95 hover:border-cyan-400/60 hover:bg-slate-800 hover:text-white sm:min-h-0"
        >
          <ArrowLeft className="h-4 w-4 shrink-0 text-cyan-400" />
          返回多空對決戰情室
        </button>
        <span className="font-esports rounded-full border border-cyan-400/35 bg-cyan-500/10 px-3 py-1 text-xs font-bold tracking-widest text-cyan-300">
          METHODOLOGY &amp; CONTRARIAN GUIDE
        </span>
      </div>

      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl sm:p-8">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#FF2E5B] via-cyan-400 to-[#00E676]" />
        <h1 className="text-2xl font-black tracking-tight text-white sm:text-3xl">
          指標計算方法論：三層語音 AI 採集、迫選評分與反指標解讀
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
          「台股 KOL 多空大亂鬥」是一套每日自動運行的<strong className="text-white">台股社群情緒量化實驗室</strong>。
          我們固定追蹤 15 位橫跨「盤後解盤派」、「總經美股派」與「實戰社群派」的代表性財經 YouTuber，透過<strong className="text-cyan-300">字幕＋原音雙層採集</strong>與<strong className="text-amber-300">嚴格迫選（-100 至 +100 分）模型</strong>，將影音觀點轉化為可驗證的多空血條、熱門點名股聲量榜、800 字總結日報與近 30 日加權指數對照曲線。
        </p>
      </section>

      {/* 4-Step Pipeline (Synced with latest 3-tier fetch_kols.py) */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6 sm:p-7">
        <div className="flex items-center gap-2.5">
          <BrainCircuit className="h-5 w-5 shrink-0 text-cyan-400" />
          <h2 className="text-xl font-black text-white">一、三層備援自動化採集管線（每日 08:30 / 19:00 更新）</h2>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-slate-400">
          台灣財經影片常有「關閉字幕」、「剛下播尚未生成字幕」或「聳動反問標題黨」三大痛點。為確保 AI 判讀的是講者真正的操作立場而非被標題誤導，系統採行以下四階段流程：
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
            <div className="flex items-center gap-2 text-sm font-bold text-cyan-300">
              <Radio className="h-4 w-4 shrink-0" />
              第一層：RSS 監測＋全中文軌字幕抓取
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              透過 YouTube 公開 RSS 取得最新長片（自動過濾 Shorts），並檢驗有效發片窗口（日更頻道 3 天、週更頻道 7 天）。系統會列出該片所有手動與自動生成字幕軌，只要語系為 <code className="text-slate-200">zh*</code>（繁中優先）即直接抓取逐字稿。
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
            <div className="flex items-center gap-2 text-sm font-bold text-[#FF5C7C]">
              <Headphones className="h-4 w-4 shrink-0" />
              第二層：Gemini 直接聆聽 YouTube 原音（終極備案）
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              若第一層遇到創作者關閉字幕、尚未生成字幕或 IP 限流，系統會直接將公開 YouTube 影片透過多模態介面傳給 Gemini Flash 聆聽前 10 分鐘核心語音（0.2 fps 專注音訊＋75 秒逾時防護），直接根據實際口述內容識破標題黨！
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
            <div className="flex items-center gap-2 text-sm font-bold text-amber-300">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              第三層：舊資料保底防呆機制
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              若某頻道同時遭遇雙層抓取失敗（例如 API 尖峰暫時性 503），系統會自動印出雙層錯誤日誌並沿用上次在 <code className="text-slate-200">kols.json</code> 的有效紀錄，確保全站樣本完整且絕不中斷排程。
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
            <div className="flex items-center gap-2 text-sm font-bold text-[#00E676]">
              <Database className="h-4 w-4 shrink-0" />
              第四步：彙整點名股、真實大盤與 800 字日報
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              更新完成後自動同步四份公開數據：15 位網紅摘要、今日 KOL 狂點名 TOP 5 聲量榜（<code className="text-slate-200">hot_stocks.json</code>）、Yahoo Finance <code className="text-slate-200">^TWII</code> / TWSE 真實加權指數歷史（<code className="text-slate-200">history.json</code>）與 800 字總結日報。
            </p>
          </div>
        </div>
      </section>

      {/* Forced-Choice Scoring & 5-Tier Stance Labels */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6 sm:p-7">
        <div className="flex items-center gap-2.5">
          <Scale className="h-5 w-5 shrink-0 text-amber-400" />
          <h2 className="text-xl font-black text-white">二、嚴格迫選機制與 5 級細分立場評分（-100 ~ +100）</h2>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-slate-300">
          過去傳統情緒分析常把「語氣保守、提醒風險」或「拉回找買點」通通歸為中立，導致中立派過度膨脹而失去參考價值。本站採用<strong className="text-white">有號多空分數（-100 至 +100）搭配嚴格迫選機制</strong>：只要網紅帶有隱含操作傾向，就必須明確歸類為偏多或偏空，再以 5 級細分標籤（<code className="text-slate-200">stance_label</code>）忠實呈現力道強弱，既精準又不顯極端。
        </p>

        <div className="mt-5 overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full min-w-[640px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950 text-slate-400">
                <th className="px-4 py-3 font-bold">有號分數區間</th>
                <th className="px-4 py-3 font-bold">細分立場標籤</th>
                <th className="px-4 py-3 font-bold">歸屬陣營</th>
                <th className="px-4 py-3 font-bold">AI 判定依據與常見話術</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 bg-slate-900/60">
              {STANCE_LEVELS.map((lvl) => (
                <tr key={lvl.label} className="transition hover:bg-white/[0.02]">
                  <td className="font-mono-num tabular-nums whitespace-nowrap px-4 py-3.5 font-extrabold text-white">
                    {lvl.scoreRange}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5">
                    <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-bold ${lvl.badgeClass}`}>
                      {lvl.label}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 font-semibold text-slate-300">{lvl.camp}</td>
                  <td className="px-4 py-3.5 text-sm leading-relaxed text-slate-300">{lvl.criteria}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Core Formulas */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6 sm:p-7">
        <div className="flex items-center gap-2.5">
          <Calculator className="h-5 w-5 shrink-0 text-cyan-400" />
          <h2 className="text-xl font-black text-white">三、紅牛看多比與陣營戰力計算公式</h2>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="rounded-xl border border-[#FF2E5B]/30 bg-[#FF2E5B]/[0.05] p-4">
            <h3 className="flex items-center gap-1.5 text-sm font-bold text-[#FF5C7C]">
              <TrendingUp className="h-4 w-4 shrink-0" />
              1. 紅牛看多比（Bull Ratio）
            </h3>
            <div className="font-mono-num tabular-nums mt-2.5 rounded-lg border border-slate-800 bg-slate-950 p-2.5 text-xs text-slate-200">
              看多比 = 看多人數 ÷ (看多人數 + 看空人數) × 100%
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
              「強力看多」與「謹慎偏多」計入紅牛陣營；「強力看空」與「謹慎偏空」計入綠熊陣營。僅有極少數純教學或逾時未發片的「純觀望」不納入分母，避免稀釋多空對決張力。
            </p>
          </div>

          <div className="rounded-xl border border-cyan-400/30 bg-cyan-500/[0.05] p-4">
            <h3 className="flex items-center gap-1.5 text-sm font-bold text-cyan-300">
              <Flame className="h-4 w-4 shrink-0" />
              2. 陣營平均戰力（強度絕對值）
            </h3>
            <div className="font-mono-num tabular-nums mt-2.5 rounded-lg border border-slate-800 bg-slate-950 p-2.5 text-xs text-slate-200">
              平均戰力 = Σ(|該陣營網紅有號分數|) ÷ 該陣營人數
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
              用來區分「全面強烈喊多（平均戰力 &gt; 70）」與「多數只是謹慎偏多（平均戰力約 30–40）」的市場溫度差異，幫助投資人判讀共識的狂熱程度。
            </p>
          </div>

          <div className="rounded-xl border border-[#00E676]/30 bg-[#00E676]/[0.05] p-4">
            <h3 className="flex items-center gap-1.5 text-sm font-bold text-[#00E676]">
              <TrendingDown className="h-4 w-4 shrink-0" />
              3. 跨派別 15 人樣本平衡
            </h3>
            <div className="font-mono-num mt-2.5 rounded-lg border border-slate-800 bg-slate-950 p-2.5 text-xs text-slate-200">
              盤後解盤派 ＋ 總經美股派 ＋ 實戰社群派
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
              橫跨投顧分析師、總體經濟學派與獨立實戰投資人三大光譜，並針對日更（3 天）與週更（7 天）設定差異化有效天數，避免單一風格或過期看法扭曲指標。
            </p>
          </div>
        </div>
      </section>

      {/* Contrarian Indicator Deep Dive */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6 sm:p-7">
        <div className="flex items-center gap-2.5">
          <Gauge className="h-5 w-5 shrink-0 text-[#FF5C7C]" />
          <h2 className="text-xl font-black text-white">四、如何解讀「極端看多／看空」的市場反指標現象？</h2>
        </div>

        <div className="mt-3 space-y-3 text-sm leading-relaxed text-slate-300">
          <p>
            在行為金融學中，市場情緒指標最大的價值往往不是「順著大家喊多就跟著追」，而是在<strong className="text-white">情緒走向極端一致</strong>時，提供冷靜的<strong className="text-amber-300">反指標（Contrarian Indicator）</strong>提醒。
          </p>
          <p>
            當台股連續大漲、紅牛看多比飆破 <strong className="font-mono-num tabular-nums text-[#FF5C7C]">75%</strong> 且平均戰力同步飆高時，往往代表場外潛在買盤已高度進場、籌碼趨於擁擠；反之，當市場重挫、看多比驟降至 <strong className="font-mono-num tabular-nums text-[#00E676]">25%</strong> 以下時，往往代表恐慌停損盤大幅清洗。透過首頁「近 30 日網紅多空情緒 vs 加權指數走勢圖」，即可直接對照情緒極值與大盤轉折的歷史軌跡。
          </p>
        </div>

        {/* 5-Level Market Sentiment Table */}
        <div className="mt-6 overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full min-w-[680px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950 text-slate-400">
                <th className="px-4 py-3 font-bold">看多比區間</th>
                <th className="px-4 py-3 font-bold">情緒狀態</th>
                <th className="px-4 py-3 font-bold">市場涵義解析</th>
                <th className="px-4 py-3 font-bold">實戰觀察建議</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 bg-slate-900/60">
              {SENTIMENT_ZONES.map((zone) => (
                <tr key={zone.range} className="transition hover:bg-white/[0.02]">
                  <td className="font-mono-num tabular-nums whitespace-nowrap px-4 py-3.5 font-extrabold text-white">
                    {zone.range}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5">
                    <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-bold ${zone.badgeClass}`}>
                      {zone.name}
                    </span>
                    <div className="mt-1 text-xs text-slate-500">{zone.signal}</div>
                  </td>
                  <td className="px-4 py-3.5 text-sm leading-relaxed text-slate-300">{zone.meaning}</td>
                  <td className="px-4 py-3.5 text-sm leading-relaxed text-slate-200">{zone.action}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Important Caveat Callout */}
        <div className="mt-5 flex items-start gap-3 rounded-xl border border-amber-400/35 bg-amber-500/[0.07] p-4">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
          <div className="text-sm leading-relaxed text-amber-100/90">
            <strong className="text-amber-300">反指標使用提醒：切勿「純粹逆勢盲目對作」！</strong>
            極端情緒可能在高檔鈍化一段時間，因此情緒指標最適合用來「調整部位大小與風險意識」，並搭配加權指數均線結構、成交量能與外資期現貨籌碼綜合判斷，而非單憑單日數字反向重押。
          </div>
        </div>
      </section>

      {/* Disclaimer & CTA */}
      <section className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:flex-row sm:p-6">
        <div className="text-xs leading-relaxed text-slate-400">
          <strong className="text-slate-200">資料透明度與免責聲明：</strong>
          本站 AI 摘要僅供快速掌握公開財經影音觀點與市場情緒統計之研究用途，所有原始觀點版權歸各創作者所有，請點擊卡片內的 YouTube 連結支持原創影片。本站數據不構成任何證券買賣建議，投資人應獨立判斷並自負盈虧。
        </div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-[#FF2E5B] to-rose-600 px-5 py-2.5 text-xs font-black text-white shadow-lg shadow-[#FF2E5B]/25 transition-transform active:scale-95 hover:brightness-110 sm:min-h-0"
        >
          回到戰情室看今日對決
        </button>
      </section>
    </article>
  );
}
