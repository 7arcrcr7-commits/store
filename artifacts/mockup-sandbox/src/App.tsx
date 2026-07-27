import { useEffect, useMemo, useState, type ComponentType } from "react";
import {
  Activity,
  BadgeCheck,
  Bell,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronDown,
  CircleAlert,
  ClipboardList,
  Ellipsis,
  Gift,
  LayoutDashboard,
  Menu,
  MessageSquare,
  Plus,
  ShieldCheck,
  Search,
  Settings,
  SlidersHorizontal,
  Sparkles,
  Users,
  X,
} from "lucide-react";

import { modules as discoveredModules } from "./.generated/mockup-components";

type ModuleMap = Record<string, () => Promise<Record<string, unknown>>>;
type AccountStatus = "بانتظار موافقة المالك" | "مقبول" | "مرفوض";
type StoreAccount = { id: string; player: string; gameId: string; product: string; submittedBy: string; submittedAt: string; status: AccountStatus };
type Offer = { code: string; title: string; description: string; discount: string; tone: "gold" | "mint" };

const initialAccounts: StoreAccount[] = [
  { id: "REQ-241", player: "أحمد السعدي", gameId: "AHD_1998", product: "حساب دوري النجوم", submittedBy: "أدمن خالد", submittedAt: "منذ ١٢ دقيقة", status: "بانتظار موافقة المالك" },
  { id: "REQ-240", player: "يوسف منصور", gameId: "YOUSEF_10", product: "حساب إي فوتبول مميز", submittedBy: "أدمن سارة", submittedAt: "منذ ٣٥ دقيقة", status: "بانتظار موافقة المالك" },
  { id: "REQ-239", player: "عمر ناصر", gameId: "OMAR_PES", product: "شحن ١٢٠٠ كوينز", submittedBy: "أدمن خالد", submittedAt: "منذ ساعة", status: "مقبول" },
  { id: "REQ-238", player: "محمود عادل", gameId: "MAH_77", product: "حساب بداية الموسم", submittedBy: "أدمن سارة", submittedAt: "أمس", status: "مرفوض" },
];

const initialOffers: Offer[] = [
  { code: "كوينز", title: "اشحن أكثر وادفع أقل", description: "خصم خاص على باقات كوينز eFootball لفترة محدودة.", discount: "خصم ٢٠٪", tone: "gold" },
  { code: "حسابات", title: "عروض حسابات الموسم", description: "حسابات مختارة وموثقة من فريق المتجر.", discount: "ابتداءً من ١٤٩ ر.س", tone: "mint" },
];

function _resolveComponent(mod: Record<string, unknown>, name: string): ComponentType | undefined {
  const fns = Object.values(mod).filter((v) => typeof v === "function") as ComponentType[];
  return (mod.default as ComponentType) || (mod.Preview as ComponentType) || (mod[name] as ComponentType) || fns[fns.length - 1];
}

function PreviewRenderer({ componentPath, modules }: { componentPath: string; modules: ModuleMap }) {
  const [Component, setComponent] = useState<ComponentType | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let cancelled = false;
    setComponent(null);
    setError(null);
    async function loadComponent() {
      const loader = modules[`./components/mockups/${componentPath}.tsx`];
      if (!loader) { setError(`لم يتم العثور على المكوّن ${componentPath}.tsx`); return; }
      try {
        const mod = await loader();
        if (cancelled) return;
        const comp = _resolveComponent(mod, componentPath.split("/").pop()!);
        if (!comp) { setError("لم يتم العثور على مكوّن React مصدّر في هذا الملف."); return; }
        setComponent(() => comp);
      } catch (e) {
        if (!cancelled) setError(`تعذّر تحميل المعاينة.\n${e instanceof Error ? e.message : String(e)}`);
      }
    }
    void loadComponent();
    return () => { cancelled = true; };
  }, [componentPath, modules]);
  if (error) return <pre style={{ color: "crimson", padding: "2rem", fontFamily: "system-ui", direction: "rtl" }}>{error}</pre>;
  if (!Component) return null;
  return <Component />;
}

function getBasePath() { return import.meta.env.BASE_URL.replace(/\/$/, ""); }
function getPreviewPath() {
  const basePath = getBasePath();
  const pathname = window.location.pathname;
  const local = basePath && pathname.startsWith(basePath) ? pathname.slice(basePath.length) || "/" : pathname;
  const match = local.match(/^\/preview\/(.+)$/);
  return match ? match[1] : null;
}

function AccountStatusBadge({ status }: { status: AccountStatus }) {
  const tone = status === "مقبول" ? "active" : status === "مرفوض" ? "paused" : "review";
  return <span className={`status-badge ${tone}`}><span aria-hidden="true">●</span>{status}</span>;
}

function Sidebar({ active, open, onClose, onNavigate }: { active: string; open: boolean; onClose: () => void; onNavigate: (label: string) => void }) {
  const items = [
    { label: "نظرة عامة", icon: LayoutDashboard },
    { label: "طلبات الحسابات", icon: ClipboardList },
    { label: "الشحن والكوينز", icon: Activity },
    { label: "اللاعبون", icon: Users },
    { label: "العروض", icon: Gift },
    { label: "إعدادات المتجر", icon: Settings },
  ];
  return <aside className={`sidebar ${open ? "is-open" : ""}`} aria-label="التنقل الرئيسي">
    <div style={{ display: "flex", alignItems: "center", gap: 11, marginBottom: 46, padding: "0 7px" }}>
      <div className="brand-mark" aria-label="شعار بيس ماركت">ب</div>
      <div><strong style={{ display: "block", fontFamily: "var(--font-display)", fontSize: "1rem" }}>بيس ماركت</strong><span style={{ display: "block", color: "hsl(163 46% 75% / .68)", fontSize: ".68rem" }}>متجر eFootball</span></div>
    </div>
    <p style={{ margin: "0 12px 10px", color: "hsl(42 42% 96% / .38)", fontSize: ".65rem", fontWeight: 600 }}>إدارة المتجر</p>
    <nav style={{ display: "grid", gap: 5 }}>
      {items.map(({ label, icon: Icon }) => <button key={label} className={`nav-link ${active === label ? "is-active" : ""}`} onClick={() => { onNavigate(label); onClose(); }} data-testid={`nav-${label}`}><Icon size={17} strokeWidth={1.8} /><span>{label}</span>{active === label && <ChevronLeft size={14} style={{ marginRight: "auto" }} />}</button>)}
    </nav>
    <div style={{ marginTop: "auto", borderTop: "1px solid hsl(var(--sidebar-border))", padding: "17px 9px 0" }}>
      <span style={{ display: "block", color: "hsl(42 42% 96% / .42)", fontSize: ".67rem", marginBottom: 8 }}>المتجر الحالي</span>
      <strong style={{ display: "block", fontSize: ".82rem" }}>بيس ماركت</strong>
      <span style={{ color: "hsl(163 46% 75%)", fontSize: ".68rem" }}>متجر شحن وحسابات eFootball</span>
    </div>
  </aside>;
}

function AddOfferModal({ onClose, onAdd }: { onClose: () => void; onAdd: (offer: Offer) => void }) {
  const [form, setForm] = useState({ title: "", description: "", discount: "" });
  const submit = () => {
    if (!form.title.trim() || !form.description.trim()) return;
    onAdd({ code: "جديد", title: form.title, description: form.description, discount: form.discount || "عرض خاص", tone: "mint" });
  };
  return <div className="modal-backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
    <section className="modal" role="dialog" aria-modal="true" aria-labelledby="add-offer-title">
      <div className="modal-header"><div><h2 id="add-offer-title">إضافة عرض للمتجر</h2><p>أنشئ بانرًا جديدًا لعروض شحن وحسابات eFootball.</p></div><button className="icon-button" onClick={onClose} aria-label="إغلاق" data-testid="button-close-modal"><X size={17} /></button></div>
      <div className="form-grid">
        <div className="form-field full"><label htmlFor="offer-title">عنوان العرض</label><input id="offer-title" autoFocus value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="مثال: باقة الكوينز الأسبوعية" data-testid="input-offer-title" /></div>
        <div className="form-field full"><label htmlFor="offer-description">وصف مختصر</label><input id="offer-description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="اكتب الفائدة التي سيحصل عليها اللاعب" data-testid="input-offer-description" /></div>
        <div className="form-field full"><label htmlFor="offer-discount">السعر أو الخصم</label><input id="offer-discount" value={form.discount} onChange={(e) => setForm({ ...form, discount: e.target.value })} placeholder="مثال: خصم ١٥٪" data-testid="input-offer-discount" /></div>
      </div>
      <div className="modal-footer"><button className="primary-button" onClick={submit} data-testid="button-save-offer"><Check size={16} /> نشر العرض</button><button className="outline-button" onClick={onClose} data-testid="button-cancel-offer">إلغاء</button></div>
    </section>
  </div>;
}

function Dashboard() {
  const [activeNav, setActiveNav] = useState("نظرة عامة");
  const [activeTab, setActiveTab] = useState("طلبات جديدة");
  const [accountFilter, setAccountFilter] = useState("الكل");
  const [query, setQuery] = useState("");
  const [accounts, setAccounts] = useState(initialAccounts);
  const [offers, setOffers] = useState(initialOffers);
  const [modalOpen, setModalOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [role, setRole] = useState<"owner" | "admin">("owner");
  const tabs = ["طلبات جديدة", "المقبولة", "المرفوضة"];
  const accountFilters = ["الكل", "أدمن خالد", "أدمن سارة"];
  const filteredAccounts = useMemo(() => accounts.filter((account) => (accountFilter === "الكل" || account.submittedBy === accountFilter) && `${account.player} ${account.gameId} ${account.product}`.includes(query) && (activeTab === "طلبات جديدة" ? account.status === "بانتظار موافقة المالك" : activeTab === "المقبولة" ? account.status === "مقبول" : account.status === "مرفوض")), [accountFilter, accounts, query, activeTab]);
  const showToast = (message: string) => { setToast(message); window.setTimeout(() => setToast(""), 2600); };
  const addOffer = (offer: Offer) => { setOffers((current) => [offer, ...current]); setModalOpen(false); showToast("تم نشر العرض في بانر المتجر"); };
  const updateAccount = (id: string, status: AccountStatus) => { setAccounts((current) => current.map((account) => account.id === id ? { ...account, status } : account)); showToast(status === "مقبول" ? "تم قبول الحساب وظهر في المتجر" : "تم رفض الحساب ولن يظهر للاعبين"); };
  const navAction = (label: string) => { setActiveNav(label); if (label !== "نظرة عامة") showToast(`قسم ${label} جاهز للإدارة من لوحة المتجر`); };
  const pendingCount = accounts.filter((account) => account.status === "بانتظار موافقة المالك").length;
  const roleLabel = role === "owner" ? "مالك المتجر" : "أدمن خالد";
  return <div className="dashboard-shell">
    <Sidebar active={activeNav} open={menuOpen} onClose={() => setMenuOpen(false)} onNavigate={navAction} />
    <main className="main-area">
      <div className="content-wrap">
        <header className="topbar">
          <div style={{ display: "flex", alignItems: "center", gap: 11 }}><button className="icon-button mobile-menu" onClick={() => setMenuOpen(true)} aria-label="فتح القائمة" data-testid="button-open-menu"><Menu size={19} /></button><div><p className="eyebrow">الأحد، ٢٧ يوليو ٢٠٢٦ · متجر eFootball</p><h1 className="page-title">لوحة تحكم بيس ماركت</h1></div></div>
          <div className="top-actions"><button className="icon-button" onClick={() => showToast(`لديك ${pendingCount} طلبات تنتظر قرار المالك`)} aria-label="التنبيهات" data-testid="button-notifications"><Bell size={18} /></button><button className="primary-button" onClick={() => setModalOpen(true)} data-testid="button-add-offer"><Plus size={17} /> إضافة عرض</button></div>
        </header>
        <section className="hero-panel store-hero"><div className="hero-copy"><span className="hero-date">آخر تحديث منذ ٨ دقائق</span><h2>كل طلب يمر من عين المالك</h2><p>تابع حسابات اللاعبين التي رفعها الأدمنز، وافق على الموثوق منها، وانشر عروض الشحن والحسابات في واجهة المتجر.</p><div className="game-pill"><ShieldCheck size={15} /> متجر مستقل لـ eFootball / بيس</div></div><div className="hero-seal"><BadgeCheck size={37} /><span>قرار<br />المالك</span></div></section>
        <section className="offers-banner" aria-label="عروض المتجر"><div className="offer-banner-intro"><span className="eyebrow">عروض الأسبوع</span><h2>اشحن فريقك بذكاء</h2><p>باقات كوينز وحسابات eFootball مختارة بعناية.</p><button className="outline-button light-button" onClick={() => showToast("تم فتح جميع عروض المتجر")} data-testid="button-view-offers">عرض العروض <ChevronLeft size={15} /></button></div><div className="offer-cards">{offers.slice(0, 2).map((offer) => <article className={`offer-card ${offer.tone}`} key={`${offer.title}-${offer.code}`}><div className="offer-card-top"><span>{offer.code}</span><Sparkles size={16} /></div><strong>{offer.title}</strong><p>{offer.description}</p><b>{offer.discount}</b></article>)}</div></section>
        <section className="metric-grid" aria-label="المؤشرات الرئيسية">
          {[{ label: "طلبات تنتظر موافقتك", value: `${pendingCount}`, delta: "قرار المالك فقط", icon: ShieldCheck }, { label: "حسابات مقبولة", value: "١٨٦", delta: "+١٤ هذا الأسبوع", icon: BadgeCheck }, { label: "شحنات هذا الشهر", value: "٣٤٢", delta: "+٢١٫٨٪ عن الشهر السابق", icon: Activity }, { label: "مبيعات المتجر", value: "٨٧٬٤٥٠", delta: "+١٢٫٦٪ هذا الشهر", icon: CalendarDays }].map(({ label, value, delta, icon: Icon }, index) => <article className="metric-card" key={label} style={{ animationDelay: `${index * 60}ms` }} data-testid={`metric-${index}`}><div className="metric-top"><span className="metric-label">{label}</span><span className="metric-icon"><Icon size={16} /></span></div><p className="metric-value">{value}{label === "مبيعات المتجر" && <small style={{ fontFamily: "var(--font-sans)", fontSize: ".65rem", marginRight: 4 }}>ر.س</small>}</p><span className="metric-delta">{delta}</span></article>)}</section>
        <div className="dashboard-grid">
          <section className="surface plans-surface approval-surface" aria-labelledby="accounts-title">
            <div className="surface-heading"><div><h3 id="accounts-title">طلبات الحسابات والمنتجات</h3><p>الأدمن يعرض طلب اللاعب، والمالك يقرر ظهوره في المتجر.</p></div><div className="permission-chip"><ShieldCheck size={15} /> {roleLabel}</div></div>
            <div className="tabs" role="tablist">{tabs.map((tab) => <button key={tab} className={`tab-button ${activeTab === tab ? "is-selected" : ""}`} onClick={() => setActiveTab(tab)} role="tab" aria-selected={activeTab === tab} data-testid={`tab-${tab}`}>{tab}</button>)}</div>
            <div className="tools-row"><div className="search-box"><Search size={16} /><input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ابحث باسم اللاعب أو رقم الحساب" aria-label="البحث في الطلبات" data-testid="input-search-accounts" /></div><div className="filter-buttons" aria-label="تصفية حسب الأدمن">{accountFilters.map((item) => <button key={item} className={`filter-button ${accountFilter === item ? "is-selected" : ""}`} onClick={() => setAccountFilter(item)}>{item}</button>)}</div></div>
            <div className="account-list">
              {filteredAccounts.length ? filteredAccounts.map((account) => <article className="account-row" key={account.id} data-testid={`account-row-${account.id}`}><div className="account-avatar">{account.player.slice(0, 1)}</div><div className="account-main"><strong>{account.player}</strong><span dir="ltr">{account.gameId} · {account.product}</span><small><MessageSquare size={12} /> عرضه {account.submittedBy} · {account.submittedAt}</small></div><div className="account-status"><AccountStatusBadge status={account.status} /></div>{role === "owner" && account.status === "بانتظار موافقة المالك" ? <div className="approval-actions"><button className="approve-button" onClick={() => updateAccount(account.id, "مقبول")} aria-label={`قبول ${account.player}`} data-testid={`button-approve-${account.id}`}><Check size={15} /> قبول</button><button className="reject-button" onClick={() => updateAccount(account.id, "مرفوض")} aria-label={`رفض ${account.player}`} data-testid={`button-reject-${account.id}`}><X size={15} /> رفض</button></div> : <button className="row-action" onClick={() => showToast(`تفاصيل طلب ${account.player}`)} aria-label={`تفاصيل ${account.player}`}><Ellipsis size={18} /></button>}</article>) : <div className="empty-state">لا توجد طلبات في هذا التصنيف.</div>}
            </div>
          </section>
          <aside className="side-column">
            <section className="surface insight-card owner-card"><div className="owner-card-heading"><span className="owner-icon"><ShieldCheck size={18} /></span><div><h3>صلاحيات واضحة</h3><p>المالك هو صاحب القرار النهائي.</p></div></div><div className="role-switcher"><button className={role === "owner" ? "is-selected" : ""} onClick={() => setRole("owner")} data-testid="button-role-owner"><BadgeCheck size={15} /> مالك المتجر</button><button className={role === "admin" ? "is-selected" : ""} onClick={() => setRole("admin")} data-testid="button-role-admin"><Users size={15} /> أدمن تابع</button></div><div className="permission-lines"><div><Check size={14} /><span>المالك يقبل أو يرفض طلبات الحسابات</span></div><div><Check size={14} /><span>الأدمن يعرض حسابات اللاعبين فقط</span></div><div><Check size={14} /><span>الحساب المقبول يظهر في المتجر</span></div></div><button className="outline-button" style={{ width: "100%" }} onClick={() => showToast(role === "owner" ? "أنت الآن تشاهد صلاحيات المالك" : "الأدمن لا يملك قرار القبول والرفض")} data-testid="button-check-permissions">مراجعة الصلاحيات <ChevronLeft size={15} /></button></section>
            <section className="surface insight-card"><h3>آخر النشاطات</h3><p>تحديثات فريق متجر eFootball</p><div className="activity-list"><div className="activity-item"><span className="activity-icon"><Check size={15} /></span><div><p>تم قبول طلب شحن اللاعب <b dir="ltr">OMAR_PES</b></p><span>منذ ٣٥ دقيقة · بواسطة المالك</span></div></div><div className="activity-item"><span className="activity-icon"><CircleAlert size={15} /></span><div><p>طلبان ينتظران مراجعة صاحب المتجر</p><span>منذ ساعة واحدة</span></div></div><div className="activity-item"><span className="activity-icon"><Gift size={15} /></span><div><p>تم تحديث بانر عروض الكوينز</p><span>منذ ساعتين</span></div></div></div></section>
          </aside>
        </div>
      </div>
    </main>
    {toast && <div className="toast-message" role="status" data-testid="status-toast"><Check size={16} />{toast}</div>}
    {modalOpen && <AddOfferModal onClose={() => setModalOpen(false)} onAdd={addOffer} />}
  </div>;
}

function App() {
  const previewPath = getPreviewPath();
  if (previewPath) return <PreviewRenderer componentPath={previewPath} modules={discoveredModules} />;
  return <Dashboard />;
}

export default App;