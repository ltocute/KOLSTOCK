import { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Info,
  Lock,
  Mail,
  MessageSquare,
  Scale,
  Send,
  ShieldAlert,
} from 'lucide-react';

const PAGE_TABS = [
  { id: 'about', label: '關於我們' },
  { id: 'privacy', label: '隱私權政策' },
  { id: 'disclaimer', label: '免責聲明' },
  { id: 'contact', label: '聯絡我們' },
];

export default function LegalPages({ page, onNavigate, onBack }) {
  const [formState, setFormState] = useState({ name: '', email: '', topic: '建議新增頻道', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <article className="mx-auto max-w-4xl space-y-6 pb-8">
      {/* Top Bar: Back + Quick Legal Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-700/80 bg-[#0F1422] px-3.5 py-2 text-xs font-bold text-slate-200 transition hover:border-cyan-400/60 hover:bg-slate-800 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4 text-cyan-400" />
          返回多空對決戰情室
        </button>

        <div className="inline-flex flex-wrap rounded-lg border border-slate-800 bg-[#0B0F1A] p-1">
          {PAGE_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setSubmitted(false);
                onNavigate(tab.id);
              }}
              className={`rounded-md px-3 py-1.5 text-xs font-bold transition ${
                page === tab.id
                  ? 'bg-cyan-500 text-slate-950 shadow-sm shadow-cyan-500/30'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* 1. 關於我們 */}
      {page === 'about' && (
        <section className="relative overflow-hidden rounded-2xl border border-slate-800/90 bg-[#0D121F]/95 p-6 shadow-2xl sm:p-8">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#FF2E5B] via-cyan-400 to-[#00E676]" />
          <div className="flex items-center gap-2.5 text-cyan-300">
            <Info className="h-5 w-5" />
            <span className="font-esports text-xs font-bold tracking-widest">ABOUT US</span>
          </div>
          <h1 className="mt-2 text-2xl font-black text-white sm:text-3xl">關於我們｜台股 KOL 多空大亂鬥</h1>

          <div className="mt-5 space-y-4 text-sm leading-relaxed text-slate-300">
            <p>
              「<strong className="text-white">台股 KOL 多空大亂鬥</strong>」是一個專注於台灣股市社群情緒量化的獨立數據實驗專案。每天台股盤前與盤後，YouTube 上總有數十小時的財經解盤、總經評論與實戰分享，一般投資人難以在有限時間內全面掌握市場上的多空分歧。
            </p>
            <p>
              我們透過自動化技術整合「盤後解盤派」、「總經美股派」與「實戰社群派」等具代表性的財經創作者最新公開影片，運用大型語言模型（Gemini AI）將非結構化的影音觀點轉化為客觀的多空陣營分布、核心 3 點論點與標的標籤，並每日累積「歷史多空比」與台股加權指數（TAIEX）進行交叉對照，打造具研究價值的原創情緒溫度計。
            </p>

            <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-3">
              <div className="rounded-xl border border-slate-800 bg-[#080B13] p-4">
                <h2 className="text-sm font-bold text-[#FF5C7C]">原創情緒數據</h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                  每日自動累積歷史多空比與大盤點數，追蹤極端看多／看空後的市場反指標現象。
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#080B13] p-4">
                <h2 className="text-sm font-bold text-cyan-300">尊重原創版權</h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                  僅呈現精簡 AI 摘要與關鍵標籤，每張卡片皆明確附上 YouTube 原影片連結，導流支持原創作者。
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#080B13] p-4">
                <h2 className="text-sm font-bold text-[#00E676]">透明公開方法論</h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                  完整揭露指標計算公式、有效天數（valid_days）與防呆備援邏輯，拒絕黑箱操作。
                </p>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => onNavigate('methodology')}
                className="inline-flex items-center gap-2 rounded-lg border border-cyan-400/40 bg-cyan-500/10 px-4 py-2 text-xs font-bold text-cyan-200 transition hover:border-cyan-300 hover:bg-cyan-500/20 hover:text-white"
              >
                <BookOpen className="h-4 w-4" />
                深入了解我們的「指標計算方法論」
              </button>
            </div>
          </div>
        </section>
      )}

      {/* 2. 隱私權政策（Privacy Policy） */}
      {page === 'privacy' && (
        <section className="relative overflow-hidden rounded-2xl border border-slate-800/90 bg-[#0D121F]/95 p-6 shadow-2xl sm:p-8">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-cyan-400 via-sky-500 to-indigo-400" />
          <div className="flex items-center gap-2.5 text-cyan-300">
            <Lock className="h-5 w-5" />
            <span className="font-esports text-xs font-bold tracking-widest">PRIVACY POLICY</span>
          </div>
          <h1 className="mt-2 text-2xl font-black text-white sm:text-3xl">隱私權政策（Privacy Policy）</h1>
          <p className="mt-1.5 text-xs text-slate-500">最後更新日期：2026 年 12 月 14 日</p>

          <div className="mt-6 space-y-5 text-sm leading-relaxed text-slate-300">
            <div>
              <h2 className="text-base font-bold text-white">一、政策適用範圍</h2>
              <p className="mt-1.5">
                本隱私權政策適用於您瀏覽與使用「台股 KOL 多空大亂鬥」（以下簡稱「本站」）時所涉及的個人資料蒐集、處理與保護方式。本政策不適用於本站以外之相關連結網站（例如 YouTube 外部影片頁面），也不適用於非本站所委託或參與管理之人員。
              </p>
            </div>

            <div>
              <h2 className="text-base font-bold text-white">二、資料蒐集與使用方式</h2>
              <ul className="mt-1.5 list-disc space-y-1.5 pl-5">
                <li>
                  <strong className="text-slate-100">一般瀏覽免註冊：</strong>本站無需登入或註冊帳號即可瀏覽所有多空數據與分析摘要，我們不會主動要求您提供身分證字號、金融帳戶或敏感個人資料。
                </li>
                <li>
                  <strong className="text-slate-100">伺服器連線紀錄：</strong>當您瀏覽本站時，託管平台可能會自動記錄標準連線資訊（如 IP 位址、瀏覽器類型、使用時間與瀏覽頁面），僅作為系統穩定度維護、資安防護與流量統計分析之用，絕不對外販售。
                </li>
                <li>
                  <strong className="text-slate-100">主動聯絡資料：</strong>當您透過「聯絡我們」頁面回報問題或寄送電子郵件時，我們僅會使用您提供的聯絡方式回覆您的詢問。
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-base font-bold text-white">三、Cookie 與第三方服務聲明</h2>
              <p className="mt-1.5">
                為提供最佳瀏覽體驗與未來可能的流量分析或廣告服務（如 Google Analytics、Google AdSense），本站或第三方合作夥伴可能會於您的瀏覽器寫入並讀取 Cookie。Google 等第三方廣告供應商可能依據您造訪本站與其他網站的紀錄放送個人化廣告。您隨時可透過瀏覽器設定停用 Cookie，或前往 Google 廣告設定頁面管理個人化廣告偏好。
              </p>
            </div>

            <div>
              <h2 className="text-base font-bold text-white">四、資料安全與政策修訂</h2>
              <p className="mt-1.5">
                本站採用 HTTPS 加密傳輸確保瀏覽安全。本隱私權政策將因應法規變動或網站功能擴充隨時進行修訂，修正後的條款將直接刊登於本頁面，不另行個別通知。若您對本政策有任何疑問，歡迎隨時透過「聯絡我們」頁面與我們聯繫。
              </p>
            </div>
          </div>
        </section>
      )}

      {/* 3. 免責聲明（非投資建議） */}
      {page === 'disclaimer' && (
        <section className="relative overflow-hidden rounded-2xl border border-amber-500/35 bg-[#0D121F]/95 p-6 shadow-2xl sm:p-8">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#FF2E5B] via-amber-400 to-[#FF2E5B]" />
          <div className="flex items-center gap-2.5 text-amber-300">
            <Scale className="h-5 w-5" />
            <span className="font-esports text-xs font-bold tracking-widest">DISCLAIMER</span>
          </div>
          <h1 className="mt-2 text-2xl font-black text-white sm:text-3xl">免責聲明（非投資建議）</h1>

          <div className="mt-5 flex items-start gap-3 rounded-xl border border-[#FF2E5B]/40 bg-[#FF2E5B]/10 p-4">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#FF5C7C]" />
            <p className="text-xs font-semibold leading-relaxed text-rose-100 sm:text-sm">
              重要警語：本站所有資訊、多空情緒統計、歷史走勢圖及 AI 自動摘要均僅供財經資訊整理與行為金融研究參考，絕不構成任何形式之證券投資建議、買賣邀約或獲利保證。
            </p>
          </div>

          <div className="mt-6 space-y-5 text-sm leading-relaxed text-slate-300">
            <div>
              <h2 className="text-base font-bold text-white">一、非專業投資顧問聲明</h2>
              <p className="mt-1.5">
                本站並非證券投資顧問事業（投顧），亦未持有任何金融監理機關核發之投資顧問執照。頁面中呈現之「看多（紅牛）」、「看空（綠熊）」、「觀望」分類與「戰力信心分數」，均為自動化程式依據公開影片內容進行語意量化之統計結果，不代表本站對大盤或任何個股（如台積電、ETF 等）之漲跌預測或操作建議。
              </p>
            </div>

            <div>
              <h2 className="text-base font-bold text-white">二、AI 摘要正確性與延遲免責</h2>
              <p className="mt-1.5">
                本站影片觀點摘要由大型語言模型（AI）自動生成，可能因語音辨識字幕誤差、反諷語氣或上下文截斷而與創作者原意有所出入；此外，加權指數（TAIEX）與頻道最新影片均透過網路公開 API 定時同步，可能存在資料延遲、中斷或誤差。如需完整精確內容，請務必點擊卡片內的 YouTube 連結觀看原影片。
              </p>
            </div>

            <div>
              <h2 className="text-base font-bold text-white">三、投資風險自負</h2>
              <p className="mt-1.5">
                金融市場波動劇烈，任何投資皆涉及本金虧損風險（包括槓桿商品與衍生性金融商品之超額損失風險）。使用者依據本站資訊所為之任何投資決策，應自行審慎評估自身風險承受能力並獨立判斷，本站及專案維護者對任何直接或間接之投資損益概不負任何法律或賠償責任。
              </p>
            </div>

            <div>
              <h2 className="text-base font-bold text-white">四、第三方智慧財產權聲明</h2>
              <p className="mt-1.5">
                本站所引用之 YouTube 頻道名稱、影片標題與外部連結，其著作權與商標權均歸原創作者及所屬機構所有。若您為財經創作者或版權方，對本站收錄或摘要呈現有任何疑問或下架需求，請透過「聯絡我們」告知，我們將於確認後儘速配合處理。
              </p>
            </div>
          </div>
        </section>
      )}

      {/* 4. 聯絡我們 */}
      {page === 'contact' && (
        <section className="relative overflow-hidden rounded-2xl border border-slate-800/90 bg-[#0D121F]/95 p-6 shadow-2xl sm:p-8">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#00E676] via-cyan-400 to-sky-500" />
          <div className="flex items-center gap-2.5 text-[#00E676]">
            <Mail className="h-5 w-5" />
            <span className="font-esports text-xs font-bold tracking-widest">CONTACT US</span>
          </div>
          <h1 className="mt-2 text-2xl font-black text-white sm:text-3xl">聯絡我們</h1>
          <p className="mt-2 text-sm text-slate-400">
            歡迎推薦優質台灣財經 YouTube 頻道、回報數據或字幕解析誤差、提出創作者收錄調整申請，或洽談數據與專案合作。
          </p>

          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-5">
            {/* Direct Channels */}
            <div className="space-y-4 md:col-span-2">
              <div className="rounded-xl border border-slate-800 bg-[#080B13] p-4">
                <div className="flex items-center gap-2 text-xs font-bold text-cyan-300">
                  <MessageSquare className="h-4 w-4" />
                  公開問題回報（推薦）
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                  若您想建議新增頻道、回報網頁 Bug 或討論指標演算法，歡迎直接於 GitHub Issues 留言：
                </p>
                <a
                  href="https://github.com/ltocute/KOLSTOCK/issues"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-bold text-slate-200 transition hover:border-cyan-400/60 hover:text-white"
                >
                  前往 GitHub Issues
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>

              <div className="rounded-xl border border-slate-800 bg-[#080B13] p-4">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                  <AlertTriangle className="h-4 w-4" />
                  創作者版權與收錄調整
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                  如您為頻道官方代表，希望更正流派標籤、更新週期（valid_days）或申請移除收錄，請註明頻道網址，我們將在 48 小時內處理完成。
                </p>
              </div>
            </div>

            {/* Contact Form */}
            <div className="rounded-xl border border-slate-800 bg-[#080B13] p-5 md:col-span-3">
              {submitted ? (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <CheckCircle2 className="h-11 w-11 text-[#00E676]" />
                  <h2 className="mt-3 text-lg font-bold text-white">感謝你的留言！</h2>
                  <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-slate-400">
                    我們已記錄你的意見摘要。由於本站為純靜態前端架構，若需加速處理，建議同步點擊下方按鈕前往 GitHub Issues 建立追蹤單。
                  </p>
                  <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                    <a
                      href={`https://github.com/ltocute/KOLSTOCK/issues/new?title=${encodeURIComponent(
                        `[${formState.topic}] ${formState.name || '訪客回饋'}`
                      )}&body=${encodeURIComponent(
                        `聯絡信箱：${formState.email}\n\n內容：\n${formState.message}`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#00E676] px-4 py-2 text-xs font-black text-slate-950 transition hover:brightness-110"
                    >
                      帶入內容開啟 GitHub Issue
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(false);
                        setFormState({ name: '', email: '', topic: '建議新增頻道', message: '' });
                      }}
                      className="rounded-lg border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800"
                    >
                      再寫一則
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-3.5">
                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-300">稱呼</label>
                      <input
                        type="text"
                        required
                        value={formState.name}
                        onChange={(e) => setFormState((s) => ({ ...s, name: e.target.value }))}
                        placeholder="您的稱呼或頻道名稱"
                        className="min-h-[44px] w-full rounded-lg border border-slate-700/80 bg-[#0D121F] px-3 py-2 text-base text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none sm:min-h-0 sm:text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-300">電子信箱</label>
                      <input
                        type="email"
                        required
                        value={formState.email}
                        onChange={(e) => setFormState((s) => ({ ...s, email: e.target.value }))}
                        placeholder="name@example.com"
                        className="min-h-[44px] w-full rounded-lg border border-slate-700/80 bg-[#0D121F] px-3 py-2 text-base text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none sm:min-h-0 sm:text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-300">聯絡主旨</label>
                    <select
                      value={formState.topic}
                      onChange={(e) => setFormState((s) => ({ ...s, topic: e.target.value }))}
                      className="min-h-[44px] w-full rounded-lg border border-slate-700/80 bg-[#0D121F] px-3 py-2 text-base text-white focus:border-cyan-400 focus:outline-none sm:min-h-0 sm:text-sm"
                    >
                      <option value="建議新增頻道">建議新增財經 YouTube 頻道</option>
                      <option value="錯誤或摘要回報">數據誤差／AI 摘要錯誤回報</option>
                      <option value="創作者收錄調整">創作者官方調整或下架申請</option>
                      <option value="合作與其他建議">合作洽談與其他建議</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-300">訊息內容</label>
                    <textarea
                      required
                      rows={4}
                      value={formState.message}
                      onChange={(e) => setFormState((s) => ({ ...s, message: e.target.value }))}
                      placeholder="請輸入頻道網址、問題描述或合作想法..."
                      className="w-full rounded-lg border border-slate-700/80 bg-[#0D121F] px-3 py-2 text-base text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none sm:text-sm"
                    />
                  </div>

                  <button
                    type="submit"
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-cyan-500 to-sky-500 px-4 py-2.5 text-xs font-black text-slate-950 shadow-lg shadow-cyan-500/20 transition-transform active:scale-95 hover:brightness-110"
                  >
                    <Send className="h-3.5 w-3.5" />
                    送出聯絡訊息
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>
      )}
    </article>
  );
}
