import {
  AlertTriangle,
  ArrowLeft,
  BrainCircuit,
  Calculator,
  Database,
  Flame,
  Gauge,
  Radio,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';

const SENTIMENT_ZONES = [
  {
    range: '75% ~ 100%',
    name: '極端看多（市場過熱區）',
    signal: '潛在反指標警訊',
    badgeClass: 'border-[#FF2E5B]/50 bg-[#FF2E5B]/15 text-[#FF6B8A]',
    meaning:
      '超過四分之三的財經意見領袖同時強力喊多，代表市場樂觀情緒高度一致、融資與追價買盤往往趨於擁擠。歷史經驗中，此區間容易出現利多鈍化或短線高檔震盪回檔。',
    action: '留意乖離率過大與量價背離，嚴守停利紀律，避免在全面狂熱時盲目加槓桿追高。',
  },
  {
    range: '60% ~ 74%',
    name: '偏多順勢區',
    signal: '多頭健康主升段',
    badgeClass: 'border-rose-400/40 bg-rose-500/15 text-rose-300',
    meaning:
      '多方聲量佔優但市場仍保有適度警戒心，未達一面倒的瘋狂共識。這通常是行情沿著均線穩健推升、類股健康輪動的典型結構。',
    action: '可順勢觀察主流強勢族群與法人籌碼延續度，聚焦具基本面支撐的標的。',
  },
  {
    range: '41% ~ 59%',
    name: '多空分歧均衡區',
    signal: '箱型整理 / 變盤前夕',
    badgeClass: 'border-amber-400/40 bg-amber-500/15 text-amber-300',
    meaning:
      '紅牛與綠熊勢均力敵，總經派與技術派往往在此出現劇烈觀點碰撞。大盤常見高檔橫盤或區間震盪，市場正在等待下一個關鍵催化劑（如聯準會會議、權值股法說會）。',
    action: '降低頻繁追高殺低，比對不同陣營針對同一檔股票的核心論點差異，等待方向表態。',
  },
  {
    range: '26% ~ 39%',
    name: '偏空防禦區',
    signal: '空方佔優修正期',
    badgeClass: 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300',
    meaning:
      '市場開始反映總經逆風或技術面破線壓力，多數分析師轉趨保守並強調控管持股水位。',
    action: '檢視持股防禦力與現金比例，觀察支撐區是否出現縮量止穩訊號。',
  },
  {
    range: '0% ~ 25%',
    name: '極端看空（恐慌反指標區）',
    signal: '潛在底部反轉觀察',
    badgeClass: 'border-[#00E676]/50 bg-[#00E676]/15 text-[#4DFF9B]',
    meaning:
      '市場瀰漫「台股沒救了」的極度悲觀氛圍，連平時偏多的網紅都紛紛轉空或保守。當籌碼經過大幅清洗、停損賣壓宣洩完畢後，往往醞釀中短期超跌反彈契機。',
    action: '不必跟隨極度恐慌殺在地板，可開始留意跌深績優股與外資空單回補跡象，分批觀察右側止穩。',
  },
];

export default function MethodologyPage({ onBack }) {
  return (
    <article className="mx-auto max-w-5xl space-y-8 pb-8">
      {/* Top Back Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-700/80 bg-[#0F1422] px-3.5 py-2 text-xs font-bold text-slate-200 transition hover:border-cyan-400/60 hover:bg-slate-800 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4 text-cyan-400" />
          返回多空對決戰情室
        </button>
        <span className="font-esports rounded-full border border-cyan-400/35 bg-cyan-500/10 px-3 py-1 text-xs font-bold tracking-widest text-cyan-300">
          METHODOLOGY &amp; CONTRARIAN GUIDE
        </span>
      </div>

      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-800/90 bg-gradient-to-br from-[#121829] via-[#0C101B] to-[#080B12] p-6 shadow-2xl sm:p-8">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#FF2E5B] via-cyan-400 to-[#00E676]" />
        <h1 className="text-2xl font-black tracking-tight text-white sm:text-3xl">
          指標計算方法論：如何用 AI 量化台股社群情緒，並讀懂「市場反指標」？
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
          「台股 KOL 多空大亂鬥」並非單純的影音整理站，而是一套持續演進的<strong className="text-white">台股社群情緒量化實驗室</strong>。
          我們每天定時透過自動化管線，將台灣最具代表性的盤後解盤、總經美股與實戰社群派財經 YouTuber 最新觀點，轉化為可追蹤、可驗證的結構化多空數據，並與台灣加權指數（TAIEX）並排對照，建立全網獨家的歷史情緒曲線。
        </p>
      </section>

      {/* 4-Step Pipeline */}
      <section className="rounded-2xl border border-slate-800/90 bg-[#0D121F]/90 p-6 sm:p-7">
        <div className="flex items-center gap-2.5">
          <BrainCircuit className="h-5 w-5 text-cyan-400" />
          <h2 className="text-xl font-black text-white">一、自動化 AI 量化資料管線（每日兩次更新）</h2>
        </div>
        <p className="mt-2 text-sm text-slate-400">
          為確保數據客觀、即時且可重現，本站於每個交易日台灣時間 08:30（開盤前）與 19:00（盤後解盤高峰）透過 GitHub Actions 自動執行四階段處理流程：
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-slate-800 bg-[#080C15] p-4">
            <div className="flex items-center gap-2 text-sm font-bold text-cyan-300">
              <Radio className="h-4 w-4" />
              步驟 1：YouTube RSS 即時監測
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              針對涵蓋「盤後解盤派」、「總經美股派」與「實戰社群派」的代表性頻道，以 RSS 抓取最新完整長片（自動過濾短影音 Shorts），避免片面斷章取義。
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#080C15] p-4">
            <div className="flex items-center gap-2 text-sm font-bold text-amber-300">
              <ShieldCheck className="h-4 w-4" />
              步驟 2：繁中字幕擷取與防呆備援
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              自動提取影片繁體中文／中文字幕逐字稿。若遇直播剛結束尚未生成字幕或暫時無法取得，系統會觸發防呆機制，自動保留該位網紅上次的有效紀錄，確保整體樣本數穩定不中斷。
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#080C15] p-4">
            <div className="flex items-center gap-2 text-sm font-bold text-[#FF5C7C]">
              <BrainCircuit className="h-4 w-4" />
              步驟 3：Gemini AI 結構化情緒評分
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              透過 Google Gemini Flash 模型搭配嚴格的 JSON Schema 約束，讀取完整脈絡後輸出多空立場（<code className="text-slate-200">bull / bear / neutral</code>）、0–100 戰力信心分數（<code className="text-slate-200">score</code>）、核心金句、3 點投資論點與關鍵標的標籤。
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#080C15] p-4">
            <div className="flex items-center gap-2 text-sm font-bold text-[#00E676]">
              <Database className="h-4 w-4" />
              步驟 4：每日歷史多空比累積與大盤對照
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              每次更新完成後，系統會自動計算當日多空百分比並同步擷取台灣加權指數收盤點數，寫入 <code className="text-slate-200">history.json</code> 持續累積成近 30 日對照走勢圖。
            </p>
          </div>
        </div>
      </section>

      {/* Formula & Definitions */}
      <section className="rounded-2xl border border-slate-800/90 bg-[#0D121F]/90 p-6 sm:p-7">
        <div className="flex items-center gap-2.5">
          <Calculator className="h-5 w-5 text-amber-400" />
          <h2 className="text-xl font-black text-white">二、核心指標計算公式與設計邏輯</h2>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="rounded-xl border border-[#FF2E5B]/30 bg-[#FF2E5B]/[0.05] p-4">
            <h3 className="flex items-center gap-1.5 text-sm font-bold text-[#FF5C7C]">
              <TrendingUp className="h-4 w-4" />
              1. 紅牛看多比（Bull Ratio）
            </h3>
            <div className="font-mono-num mt-2.5 rounded-lg border border-slate-800 bg-[#070A12] p-2.5 text-xs text-slate-200">
              看多比 = 看多人數 ÷ (看多人數 + 看空人數) × 100%
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-slate-300">
              為了真實呈現「明確表態陣營」的對決張力，多空血條與歷史看多比刻意將「中立觀望派」獨立計算於下方專區，避免大量中性評論稀釋極端多空轉折的訊號強度。
            </p>
          </div>

          <div className="rounded-xl border border-cyan-400/30 bg-cyan-500/[0.05] p-4">
            <h3 className="flex items-center gap-1.5 text-sm font-bold text-cyan-300">
              <Flame className="h-4 w-4" />
              2. 戰力信心指數（Score: 0–100）
            </h3>
            <div className="font-mono-num mt-2.5 rounded-lg border border-slate-800 bg-[#070A12] p-2.5 text-xs text-slate-200">
              平均戰力 = Σ(該陣營單一網紅分數) ÷ 該陣營人數
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-slate-300">
              AI 會依據影片用詞強度、是否提出明確進出操作建議（如「全力作多」、「跌破月線立刻減碼」）評定 0–100 分。分數越高代表立場越鮮明；若語氣保留則落在 50–65 分。
            </p>
          </div>

          <div className="rounded-xl border border-[#00E676]/30 bg-[#00E676]/[0.05] p-4">
            <h3 className="flex items-center gap-1.5 text-sm font-bold text-[#00E676]">
              <TrendingDown className="h-4 w-4" />
              3. 跨派別樣本平衡設計
            </h3>
            <div className="font-mono-num mt-2.5 rounded-lg border border-slate-800 bg-[#070A12] p-2.5 text-xs text-slate-200">
              盤後解盤派 ＋ 總經美股派 ＋ 實戰社群派
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-slate-300">
              單一類型網紅容易偏向特定立場（例如部分解盤節目天然偏多）。我們刻意橫跨投顧解盤、宏觀總經與獨立實戰投資人三大光譜，讓指標能更全面反映整體散戶與社群溫度。
            </p>
          </div>
        </div>
      </section>

      {/* Contrarian Indicator Deep Dive */}
      <section className="rounded-2xl border border-slate-800/90 bg-[#0D121F]/90 p-6 sm:p-7">
        <div className="flex items-center gap-2.5">
          <Gauge className="h-5 w-5 text-[#FF5C7C]" />
          <h2 className="text-xl font-black text-white">三、如何解讀「極端看多／看空」的市場反指標現象？</h2>
        </div>

        <div className="mt-3 space-y-3 text-sm leading-relaxed text-slate-300">
          <p>
            在行為金融學中，市場情緒指標最大的價值往往不是「順著大家喊多就跟著追」，而是在<strong className="text-white">情緒走向極端一致</strong>時，提供冷靜的<strong className="text-amber-300">反指標（Contrarian Indicator）</strong>提醒。
          </p>
          <p>
            當台股連續大漲、媒體與財經頻道一面倒喊出「上看某某萬點」、「拉回就是送分題」導致看多比飆破 <strong className="font-mono-num text-[#FF5C7C]">75%</strong> 時，意味著場外潛在買盤大多已經進場，邊際買力逐漸枯竭——這正是華爾街俗稱的「擦鞋童效應」與籌碼擁擠現象，此時只要出現一點不如預期的總經數據或法人獲利了結，就容易引發劇烈震盪。
          </p>
          <p>
            反之，當市場歷經連續重挫、看多比驟降至 <strong className="font-mono-num text-[#00E676]">25%</strong> 以下、連多頭派網紅都轉為極度悲觀時，往往代表浮額與融資已大幅清洗，賣壓接近尾聲。透過本站的「近 30 日網紅多空情緒 vs 加權指數走勢圖」，你可以直觀對照每次情緒跌入極端區後，大盤在隨後 5 至 15 個交易日的表現。
          </p>
        </div>

        {/* 5-Level Sentiment Table */}
        <div className="mt-6 overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full min-w-[680px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-[#080B13] text-slate-400">
                <th className="px-4 py-3 font-bold">看多比區間</th>
                <th className="px-4 py-3 font-bold">情緒狀態</th>
                <th className="px-4 py-3 font-bold">市場涵義解析</th>
                <th className="px-4 py-3 font-bold">實戰觀察建議</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 bg-[#0B101C]">
              {SENTIMENT_ZONES.map((zone) => (
                <tr key={zone.range} className="transition hover:bg-white/[0.02]">
                  <td className="font-mono-num whitespace-nowrap px-4 py-3.5 font-extrabold text-white">
                    {zone.range}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5">
                    <span className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${zone.badgeClass}`}>
                      {zone.name}
                    </span>
                    <div className="mt-1 text-[11px] text-slate-500">{zone.signal}</div>
                  </td>
                  <td className="px-4 py-3.5 leading-relaxed text-slate-300">{zone.meaning}</td>
                  <td className="px-4 py-3.5 leading-relaxed text-slate-200">{zone.action}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Important Caveat Callout */}
        <div className="mt-5 flex items-start gap-3 rounded-xl border border-amber-400/35 bg-amber-500/[0.07] p-4">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
          <div className="text-xs leading-relaxed text-amber-100/90">
            <strong className="text-amber-300">反指標使用提醒：切勿「純粹逆勢盲目對作」！</strong>
            極端情緒可能在高檔鈍化一段時間（例如多頭噴出末段看多比連續一週維持 80% 以上），因此情緒指標最適合用來「調整部位大小與風險意識」，並搭配加權指數的均線結構、成交量能與外資期現貨籌碼綜合判斷，而非單憑單日數字反向重押。
          </div>
        </div>
      </section>

      {/* Disclaimer & CTA */}
      <section className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-slate-800/80 bg-[#090D16] p-5 sm:flex-row sm:p-6">
        <div className="text-xs leading-relaxed text-slate-400">
          <strong className="text-slate-200">資料透明度與免責聲明：</strong>
          本站 AI 摘要僅供快速掌握公開財經影音觀點與市場情緒統計之研究用途，所有原始觀點版權歸各創作者所有，請點擊卡片內的 YouTube 連結支持原創影片。本站數據不構成任何證券買賣建議，投資人應獨立判斷並自負盈虧。
        </div>
        <button
          type="button"
          onClick={onBack}
          className="shrink-0 rounded-xl bg-gradient-to-r from-[#FF2E5B] to-rose-600 px-5 py-2.5 text-xs font-black text-white shadow-lg shadow-[#FF2E5B]/25 transition hover:brightness-110"
        >
          回到戰情室看今日對決
        </button>
      </section>
    </article>
  );
}
