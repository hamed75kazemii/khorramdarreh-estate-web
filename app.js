{
'use strict';

/* ================= Formatting (Persian digits, Toman, Jalali) ================= */
const FA = '۰۱۲۳۴۵۶۷۸۹', AR = '٠١٢٣٤٥٦٧٨٩';
const fa = s => String(s ?? '').replace(/\d/g, d => FA[d]);
const latin = s => String(s ?? '').replace(/[۰-۹]/g, d => FA.indexOf(d)).replace(/[٠-٩]/g, d => AR.indexOf(d));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const group = n => {
  if (n == null || n === '') return '';
  const neg = n < 0, a = Math.abs(n), i = Math.trunc(a), fr = a - i;
  let s = String(i).replace(/\B(?=(\d{3})+(?!\d))/g, '٬');
  if (fr > 0.0001) { const f = fr.toFixed(1).slice(2); if (f !== '0') s += '٫' + f; }
  return fa((neg ? '-' : '') + s);
};
const pInt = s => { const c = latin(s ?? '').replace(/[^\d-]/g, ''); if (!c || c === '-') return null; const v = parseInt(c, 10); return Number.isFinite(v) ? v : null; };
const pNum = s => { const c = latin(s ?? '').replace(/[٫/]/g, '.').replace(/[^\d.-]/g, ''); if (!c) return null; const v = parseFloat(c); return Number.isFinite(v) ? v : null; };
const toman = n => n == null ? '—' : group(n) + ' تومان';
const compact = n => {
  if (n == null) return '—'; if (n === 0) return 'صفر';
  const f = v => fa((v === Math.round(v) ? v.toFixed(0) : v.toFixed(v < 10 ? 2 : 1).replace(/0+$/, '')).replace('.', '٫'));
  const a = Math.abs(n);
  if (a >= 1e9) return f(n / 1e9) + ' میلیارد';
  if (a >= 1e6) return f(n / 1e6) + ' میلیون';
  if (a >= 1e3) return f(n / 1e3) + ' هزار';
  return group(n);
};
const words = n => (!n ? '' : compact(n) + ' تومان');
const areaT = a => a == null ? '—' : group(a) + ' متر';
const floorT = f => f == null ? '—' : f === 0 ? 'همکف' : f < 0 ? 'زیرزمین ' + fa(-f) : 'طبقه ' + fa(f);
let jdF, jlF;
try {
  jdF = new Intl.DateTimeFormat('fa-IR-u-ca-persian', { year: 'numeric', month: '2-digit', day: '2-digit' });
  jlF = new Intl.DateTimeFormat('fa-IR-u-ca-persian', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' });
} catch (e) { jdF = jlF = { format: d => d.toLocaleDateString() }; }
const jdate = ts => ts ? jdF.format(new Date(ts)) : '—';
const phoneT = p => {
  const d = latin(p || '').replace(/\s/g, '');
  if (!d) return '—';
  const formatted = fa(d.length === 11 && d.startsWith('09') ? `${d.slice(0, 4)} ${d.slice(4, 7)} ${d.slice(7)}` : d);
  // Isolate LTR so Persian/RTL layout does not reverse digit groups.
  return `\u2066${formatted}\u2069`;
};
const phoneHtml = p => {
  const t = phoneT(p);
  return t === '—' ? '—' : `<span class="phone" dir="ltr">${esc(t)}</span>`;
};
const norm = s => latin(s || '').replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/ة/g, 'ه').replace(/‌/g, ' ').replace(/[ً-ْ]/g, '').toLowerCase();
const rid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

/* ================= Domain ================= */
const I = {
  ok: 'M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4L9 16.2Z',
  clock: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm1 10.4 3.5 2.1-.8 1.3L11 13V7h2v5.4Z',
  key: 'M7 14a3 3 0 1 1 0-6 3 3 0 0 1 0 6Zm5.6-4A6 6 0 1 0 12.6 14H16v3h3v-3h2v-4h-8.4Z',
  box: 'M20 6h-3.2L15 4H9L7.2 6H4v14h16V6Zm-8 11-4-4h3V9h2v4h3l-4 4Z',
  home: 'M12 3 2 11h3v9h6v-6h2v6h6v-9h3L12 3Z',
  apt: 'M17 11V3H7v4H3v14h8v-4h2v4h8V11h-4ZM7 19H5v-2h2v2Zm0-4H5v-2h2v2Zm0-4H5V9h2v2Zm4 4H9v-2h2v2Zm0-4H9V9h2v2Zm0-4H9V5h2v2Zm4 8h-2v-2h2v2Zm0-4h-2V9h2v2Zm0-4h-2V5h2v2Zm4 12h-2v-2h2v2Zm0-4h-2v-2h2v2Z',
  bed: 'M7 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm12-6h-8v7H3V5H1v15h2v-3h18v3h2v-9a4 4 0 0 0-4-4Z',
  area: 'M3 3h7v2H6.4l4.3 4.3-1.4 1.4L5 6.4V10H3V3Zm18 18h-7v-2h3.6l-4.3-4.3 1.4-1.4 4.3 4.3V14h2v7Z',
  stairs: 'M3 21v-4h4v-4h4V9h4V5h6v2h-4v4h-4v4H9v4H5v2H3Z',
  park: 'M13 3H6v18h4v-6h3a6 6 0 0 0 0-12Zm.2 8H10V7h3.2a2 2 0 0 1 0 4Z',
  elev: 'M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2ZM8.5 6a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3ZM11 14h-1v4H7v-4H6v-2.5A1.5 1.5 0 0 1 7.5 10h2a1.5 1.5 0 0 1 1.5 1.5V14Zm6.5-1L15 17l-2.5-4h5Zm-5-2L15 7l2.5 4h-5Z',
  store: 'M20 4H4v4h16V4ZM5 9v11h14V9H5Zm9 5h-4v-2h4v2Z',
  sofa: 'M21 9V7a3 3 0 0 0-3-3H6a3 3 0 0 0-3 3v2a2 2 0 0 0-2 2v5a2 2 0 0 0 2 2v2h2v-2h14v2h2v-2a2 2 0 0 0 2-2v-5a2 2 0 0 0-2-2Zm-2 4H5v-2a2 2 0 0 0-2 0V7a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v4a2 2 0 0 0 2 2Z',
  villa: 'M12 3 1 10l1.2 1.6L4 10.4V21h16V10.4l1.8 1.2L23 10 12 3Zm2 16h-4v-5h4v5Z',
  shop: 'M20 4H4v2h16V4Zm1 10v-2l-1-5H4l-1 5v2h1v6h10v-6h4v6h2v-6h1Zm-9 4H6v-4h6v4Z',
  office: 'M10 4h4v2h6v14H4V6h6V4Zm0 2v0h4V6h-4Zm-4 4v8h12v-8H6Z',
  other: 'M12 3 2 11h3v9h14v-9h3L12 3Zm0 9a2 2 0 1 1 0 4 2 2 0 0 1 0-4Z',
  search: 'M15.5 14h-.8l-.3-.3A6.5 6.5 0 1 0 14 15.5l.3.3v.8l5 5 1.5-1.5-5-5Zm-6 0a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9Z',
  eye: 'M12 5C7 5 2.7 8.1 1 12c1.7 3.9 6 7 11 7s9.3-3.1 11-7c-1.7-3.9-6-7-11-7Zm0 11.5A4.5 4.5 0 1 1 12 7.5a4.5 4.5 0 0 1 0 9Zm0-2.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z',
  tune: 'M3 17v2h6v-2H3ZM3 5v2h10V5H3Zm10 16v-2h8v-2h-8v-2h-2v6h2ZM7 9v2H3v2h4v2h2V9H7Zm14 4v-2H11v2h10Zm-6-4h2V7h4V5h-4V3h-2v6Z',
  x: 'M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12 19 6.4Z',
  back: 'M4 11h12.2l-5.6-5.6L12 4l8 8-8 8-1.4-1.4 5.6-5.6H4v-2Z',
  edit: 'M3 17.2V21h3.8L17.8 9.9l-3.7-3.7L3 17.2ZM20.7 7a1 1 0 0 0 0-1.4l-2.3-2.3a1 1 0 0 0-1.4 0l-1.8 1.8 3.7 3.7L20.7 7Z',
  del: 'M6 19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7H6v12ZM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4Z',
  phone: 'M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2Z',
  sms: 'M20 2H4a2 2 0 0 0-2 2v18l4-4h14a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2ZM9 11H7V9h2v2Zm4 0h-2V9h2v2Zm4 0h-2V9h2v2Z',
  copy: 'M16 1H4a2 2 0 0 0-2 2v14h2V3h12V1Zm3 4H8a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2Zm0 16H8V7h11v14Z',
  share: 'M18 16a3 3 0 0 0-2.4 1.2l-7-3.5a3 3 0 0 0 0-1.4l7-3.5A3 3 0 1 0 15 7l-7 3.5a3 3 0 1 0 0 3L15 17a3 3 0 1 0 3-1Z',
  photo: 'M21 19V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2ZM8.5 13.5l2.5 3 3.5-4.5 4.5 6H5l3.5-4.5Z',
  star: 'M12 17.3 18.2 21l-1.6-7 5.4-4.7-7.2-.6L12 2 9.2 8.7 2 9.3 7.4 14l-1.6 7L12 17.3Z',
  plus: 'M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6V5Z',
  person: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm0 2c-4.4 0-8 2-8 4.5V21h16v-2.5c0-2.5-3.6-4.5-8-4.5Z',
  swap: 'M6.99 11 3 15l3.99 4v-3H14v-2H6.99v-3ZM21 9l-3.99-4v3H10v2h7.01v3L21 9Z',
  up: 'M7.4 15.4 12 10.8l4.6 4.6L18 14l-6-6-6 6 1.4 1.4Z',
  down: 'M7.4 8.6 12 13.2l4.6-4.6L18 10l-6 6-6-6 1.4-1.4Z',
  save: 'M17 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V7l-4-4Zm-5 16a3 3 0 1 1 0-6 3 3 0 0 1 0 6Zm3-10H5V5h10v4Z',
  upload: 'M9 16h6v-6h4l-7-7-7 7h4v6Zm-4 2h14v2H5v-2Z',
  bookmark: 'M17 3H7a2 2 0 0 0-2 2v16l7-3 7 3V5a2 2 0 0 0-2-2Z',
  bookmarkOut: 'M17 3H7c-1.1 0-2 .9-2 2v16l7-3 7 3V5c0-1.1-.9-2-2-2zm0 15-5-2.18L7 18V5h10v13z',
  pin: 'M12 2a7 7 0 0 0-7 7c0 5.3 7 13 7 13s7-7.7 7-13a7 7 0 0 0-7-7Zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5Z',
  money: 'M11.8 10.9c-2.3-.6-3-1.2-3-2.1 0-1.1 1-1.9 2.7-1.9 1.8 0 2.4.8 2.5 2.1h2.2a4 4 0 0 0-3.2-3.8V3h-3v2.2C8 5.5 6.5 6.7 6.5 8.8c0 2.4 2 3.6 4.9 4.3 2.6.6 3.1 1.5 3.1 2.5 0 .7-.5 1.9-2.7 1.9-2.1 0-2.9-.9-3-2.1H6.6c.1 2.2 1.8 3.5 3.7 3.9V21h3v-2.1c1.9-.4 3.5-1.5 3.5-3.6 0-2.8-2.4-3.8-5-4.4Z',
  shield: 'M12 1 3 5v6c0 5.6 3.8 10.7 9 12 5.2-1.3 9-6.4 9-12V5l-9-4Z',
};
const ic = (n, cls = '') => `<svg viewBox="0 0 24 24" class="${cls}" aria-hidden="true"><path d="${I[n]}"/></svg>`;

const STATUS = {
  available: { label: 'آزاد', color: 'var(--ok)', hex: '#5FBF7F', icon: 'ok' },
  reserved: { label: 'رزرو شده', color: 'var(--res)', hex: '#E0A84A', icon: 'clock' },
  rented: { label: 'واگذار شده', color: 'var(--rent)', hex: '#5B9BD8', icon: 'key' },
  archived: { label: 'بایگانی', color: 'var(--arch)', hex: '#7D776B', icon: 'box' },
};
const STATUS_KEYS = Object.keys(STATUS);
const TYPES = {
  apartment: { label: 'آپارتمان', icon: 'apt' },
  house: { label: 'خانه ویلایی / حیاط‌دار', icon: 'home' },
  villa: { label: 'ویلا', icon: 'villa' },
  suite: { label: 'سوئیت', icon: 'bed' },
  commercial: { label: 'مغازه / تجاری', icon: 'shop' },
  office: { label: 'دفتر کار / اداری', icon: 'office' },
  other: { label: 'سایر', icon: 'other' },
};
const TYPE_KEYS = Object.keys(TYPES);
const DEALS = {
  sale: { label: 'فروشی', cust: 'خرید', long: 'فروش', icon: 'key' },
  mortgage: { label: 'رهنی', cust: 'رهن', long: 'رهن کامل', icon: 'shield' },
  rent: { label: 'اجاره‌ای', cust: 'اجاره', long: 'رهن و اجاره', icon: 'money' },
};
const DEAL_KEYS = Object.keys(DEALS);
/** Deal type of a record; older records without one are inferred from their prices. */
const dealOf = p => DEALS[p.deal] ? p.deal : (p.rent === 0 && p.deposit > 0 ? 'mortgage' : 'rent');
const normProp = p => ({ ...p, deal: dealOf(p), price: p.price ?? null, deposit: p.deposit || 0, rent: p.rent || 0, photos: [...(p.photos || [])] });
const ST_BY_DEAL = { sale: ['قابل فروش', 'فروخته شد'], mortgage: ['قابل رهن', 'رهن رفته'], rent: ['قابل اجاره', 'اجاره رفته'] };
const stLabel = (s, deal) => s === 'available' && ST_BY_DEAL[deal] ? ST_BY_DEAL[deal][0] : s === 'rented' && ST_BY_DEAL[deal] ? ST_BY_DEAL[deal][1] : (STATUS[s] || STATUS.available).label;
const SORTS = { newest: 'جدیدترین', price_asc: 'کمترین قیمت', price_desc: 'بیشترین قیمت', deposit_asc: 'کمترین رهن', deposit_desc: 'بیشترین رهن', rent_asc: 'کمترین اجاره', rent_desc: 'بیشترین اجاره', area_desc: 'بیشترین متراژ', area_asc: 'کمترین متراژ' };
const AMEN = [['hasParking', 'parking', 'پارکینگ', 'park'], ['hasElevator', 'elevator', 'آسانسور', 'elev'], ['hasStorage', 'storage', 'انباری', 'store'], ['isFurnished', 'furnished', 'مبله', 'sofa']];
const BEDS = [0, 1, 2, 3, 4];
const bedLabel = b => b === 0 ? 'بدون اتاق' : b >= 4 ? fa(b) + ' و بیشتر' : fa(b) + ' خواب';

const F0 = () => ({ query: '', deals: [], neighborhoods: [], types: [], statuses: [], minPrice: null, maxPrice: null, minDeposit: null, maxDeposit: null, minRent: null, maxRent: null, minArea: null, maxArea: null, bedrooms: [], minFloor: null, maxFloor: null, maxBuildingAge: null, parking: false, elevator: false, storage: false, furnished: false, sort: 'newest' });
const C0 = () => ({ ...F0(), deals: ['rent'], statuses: ['available'], sort: 'deposit_asc' });
const newCustomer = (base = {}) => ({
  id: null, name: '', phone: '', notes: '',
  ...C0(),
  createdAt: null, updatedAt: null,
  ...structuredClone(base),
});
const customerLabel = c => c?.name?.trim() || 'متقاضی';
const customerPhone = c => phoneT(c?.phone || '');
const customerBudget = c => {
  const d = c?.deals?.[0] || 'rent';
  if (d === 'sale') return c?.maxPrice ? 'تا ' + compact(c.maxPrice) : 'ثبت نشده';
  if (d === 'mortgage') return c?.maxDeposit ? 'تا ' + compact(c.maxDeposit) : 'ثبت نشده';
  const bits = [];
  if (c?.maxDeposit) bits.push('رهن تا ' + compact(c.maxDeposit));
  if (c?.maxRent) bits.push('اجاره تا ' + compact(c.maxRent));
  return bits.join(' · ') || 'ثبت نشده';
};
const phoneKey = p => latin(p || '').replace(/\D/g, '');
const addrKey = a => norm(a || '').replace(/\s+/g, ' ').trim();
const customerNeeds = c => [
  c?.types?.length ? c.types.map(k => TYPES[k]?.label || '').filter(Boolean).join('، ') : 'همه',
  AMEN.filter(([, k]) => c?.[k]).map(([, , l]) => l).join('، ') || 'ندارد',
  c?.statuses?.includes('reserved') ? 'آزاد و رزرو' : 'فقط آزاد',
];
/** Soft slack for near-matches in suggestions only (filters stay strict). */
const SOFT_RENT_OVER = 200_000;       // اجاره تا ۲۰۰ هزار تومان بالاتر
const SOFT_DEPOSIT_OVER = 20_000_000; // رهن تا ۲۰ میلیون تومان بالاتر
const FIT_LABEL = { rent_more: 'اجاره بیشتر', deposit_more: 'رهن بیشتر' };
const fitBadge = fit => FIT_LABEL[fit] ? `<span class="sug-fit">${esc(FIT_LABEL[fit])}</span>` : '';
/** Match props to an applicant. Ignore free-text query — it is note-like, not a hard filter.
 *  Exact hits first; soft rent/deposit near-misses at the bottom. */
function customerMatchItems(c) {
  const f = { ...c, query: '' }, t = [];
  const exact = [], soft = [];
  for (const p of S.props) {
    const fit = matchFit(p, f, t);
    if (fit === 'exact') exact.push(p);
    else if (fit) soft.push({ p, fit });
  }
  return [
    ...sortList(exact, f.sort).map(p => ({ p, fit: 'exact' })),
    ...soft.sort((a, b) => (b.p.createdAt || 0) - (a.p.createdAt || 0)),
  ];
}
const customerMatches = c => customerMatchItems(c).map(x => x.p);
function propertyMatchItems(p) {
  const items = [];
  for (const c of S.customers) {
    const fit = matchFit(p, { ...c, query: '' }, []);
    if (fit) items.push({ c, fit });
  }
  return items.sort((a, b) => (a.fit === 'exact' ? 0 : 1) - (b.fit === 'exact' ? 0 : 1) || (b.c.updatedAt || 0) - (a.c.updatedAt || 0));
}
const propertyMatches = p => propertyMatchItems(p).map(x => x.c);
const byCustId = id => S.customers.find(c => c.id === id);
const legacyCustomer = x => {
  const raw = String(x?.name || '').trim();
  const parts = raw.split(/[·•|]+/).map(s => s.trim()).filter(Boolean);
  let phone = '', nameParts = [], noteParts = [];
  for (const p of parts) {
    const m = p.match(/(?:\+98|[0۰٠])[0-9۰-۹٠-٩]{9,12}/);
    if (m && !phone) {
      phone = m[0];
      const rest = (p.slice(0, m.index) + p.slice(m.index + m[0].length)).trim().replace(/^[-–\s]+|[-–\s]+$/g, '');
      if (rest) (nameParts.length ? noteParts : nameParts).push(rest);
    } else if (!nameParts.length) nameParts.push(p);
    else noteParts.push(p);
  }
  const filt = x?.filter && typeof x.filter === 'object' ? structuredClone(x.filter) : {};
  let notes = noteParts.join(' · ');
  if (Array.isArray(filt.deals) && filt.deals.length > 1) {
    const labels = { sale: 'خرید', mortgage: 'رهن', rent: 'اجاره' };
    notes = [notes, 'درخواست: ' + filt.deals.map(d => labels[d] || d).join('، ')].filter(Boolean).join(' · ');
    filt.deals = [filt.deals[0]];
  }
  return newCustomer({
    id: rid('c'),
    name: nameParts.join(' ').trim() || 'متقاضی قدیمی',
    phone: latin(phone).replace(/[^\d+]/g, ''),
    notes,
    ...C0(),
    ...filt,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  });
};
/** Sort options that make sense for the chosen deal types. */
const sortKeys = f => Object.keys(SORTS).filter(k => f.deals.length === 1 && f.deals[0] === 'sale' ? !/deposit|rent/.test(k) : f.deals.length && !f.deals.includes('sale') ? !/price/.test(k) : true);

/** Every set criterion must match (AND); inside a multi-select any value matches (OR).
 *  No status chosen = every status except archived. Unknown values never satisfy a bound.
 *  Returns 'exact' | 'rent_more' | 'deposit_more' | false. Soft fits only for rent deals. */
function matchFit(p, f, terms) {
  const st = f.statuses.length ? f.statuses : ['available', 'reserved', 'rented'];
  if (!st.includes(p.status)) return false;
  if (f.deals.length && !f.deals.includes(p.deal)) return false;
  if (f.neighborhoods.length && !f.neighborhoods.includes(p.neighborhood)) return false;
  // Rahn/rent bounds only describe rental files; price bounds only sale files.
  if (p.deal === 'sale' && (f.minDeposit != null || f.maxDeposit != null || f.minRent != null || f.maxRent != null)) return false;
  if ((f.minPrice != null || f.maxPrice != null) && (p.deal !== 'sale' || p.price == null)) return false;
  if (f.minPrice != null && p.price < f.minPrice) return false;
  if (f.maxPrice != null && p.price > f.maxPrice) return false;
  if (f.types.length && !f.types.includes(p.type)) return false;
  if (f.minDeposit != null && p.deposit < f.minDeposit) return false;
  if (f.minRent != null && p.rent < f.minRent) return false;
  if (f.minArea != null && (p.area == null || p.area < f.minArea)) return false;
  if (f.maxArea != null && (p.area == null || p.area > f.maxArea)) return false;
  if (f.bedrooms.length) {
    if (p.bedrooms == null) return false;
    if (!f.bedrooms.some(b => b >= 4 ? p.bedrooms >= b : p.bedrooms === b)) return false;
  }
  if (f.minFloor != null && (p.floor == null || p.floor < f.minFloor)) return false;
  if (f.maxFloor != null && (p.floor == null || p.floor > f.maxFloor)) return false;
  if (f.maxBuildingAge != null && (p.buildingAge == null || p.buildingAge > f.maxBuildingAge)) return false;
  for (const [pk, fk] of AMEN) if (f[fk] && !p[pk]) return false;
  if (terms.length) {
    const hay = norm([p.code, p.address, p.neighborhood, p.ownerName, p.ownerPhone, p.description, p.notes, TYPES[p.type]?.label].join(' '));
    for (const t of terms) if (!hay.includes(t)) return false;
  }
  const depMaxOk = f.maxDeposit == null || p.deposit <= f.maxDeposit;
  const rentMaxOk = f.maxRent == null || p.rent <= f.maxRent;
  if (depMaxOk && rentMaxOk) return 'exact';
  // Near-miss only for رهن‌واجاره: one side OK, the other slightly over.
  if (p.deal !== 'rent') return false;
  if (depMaxOk && !rentMaxOk && f.maxRent != null && p.rent <= f.maxRent + SOFT_RENT_OVER) return 'rent_more';
  if (rentMaxOk && !depMaxOk && f.maxDeposit != null && p.deposit <= f.maxDeposit + SOFT_DEPOSIT_OVER) return 'deposit_more';
  return false;
}
const matches = (p, f, terms) => matchFit(p, f, terms) === 'exact';
const termsOf = q => norm(q).split(/\s+/).filter(Boolean);
function sortList(list, s) {
  const nl = (a, b, asc) => a == null && b == null ? 0 : a == null ? 1 : b == null ? -1 : asc ? a - b : b - a;
  const cmp = {
    newest: () => 0, deposit_asc: (a, b) => a.deposit - b.deposit, deposit_desc: (a, b) => b.deposit - a.deposit,
    rent_asc: (a, b) => a.rent - b.rent, rent_desc: (a, b) => b.rent - a.rent,
    price_asc: (a, b) => nl(a.price, b.price, true), price_desc: (a, b) => nl(a.price, b.price, false),
    area_desc: (a, b) => nl(a.area, b.area, false), area_asc: (a, b) => nl(a.area, b.area, true),
  }[s] || (() => 0);
  return list.sort((a, b) => cmp(a, b) || (b.createdAt || 0) - (a.createdAt || 0));
}
const applyF = (list, f) => { const t = termsOf(f.query); return sortList(list.filter(p => matches(p, f, t)), f.sort); };
const countF = (list, f) => { const t = termsOf(f.query); return list.reduce((n, p) => n + (matches(p, f, t) ? 1 : 0), 0); };
function activeCount(f) {
  let n = 0;
  for (const k of ['neighborhoods', 'types', 'statuses', 'bedrooms']) if (f[k].length) n++;
  for (const k of ['minPrice', 'maxPrice', 'minDeposit', 'maxDeposit', 'minRent', 'maxRent', 'minArea', 'maxArea', 'minFloor', 'maxFloor', 'maxBuildingAge']) if (f[k] != null) n++;
  for (const k of ['parking', 'elevator', 'storage', 'furnished']) if (f[k]) n++;
  if (f.query.trim()) n++;
  return n;
}
/** [label, patch-that-removes-it] for each active criterion. */
function describe(f) {
  const o = [];
  const rm = (k, v) => ({ [k]: f[k].filter(x => x !== v) });
  if (f.query.trim()) o.push(['«' + f.query.trim() + '»', { query: '' }]);
  f.neighborhoods.forEach(n => o.push([n, rm('neighborhoods', n)]));
  f.types.forEach(t => o.push([TYPES[t]?.label || t, rm('types', t)]));
  f.statuses.forEach(s => o.push([STATUS[s]?.label || s, rm('statuses', s)]));
  const M = [['minPrice', 'قیمت از '], ['maxPrice', 'قیمت تا '], ['minDeposit', 'رهن از '], ['maxDeposit', 'رهن تا '], ['minRent', 'اجاره از '], ['maxRent', 'اجاره تا ']];
  M.forEach(([k, l]) => f[k] != null && o.push([l + compact(f[k]), { [k]: null }]));
  if (f.minArea != null) o.push(['حداقل ' + areaT(f.minArea), { minArea: null }]);
  if (f.maxArea != null) o.push(['حداکثر ' + areaT(f.maxArea), { maxArea: null }]);
  f.bedrooms.forEach(b => o.push([bedLabel(b), rm('bedrooms', b)]));
  if (f.minFloor != null) o.push(['از ' + floorT(f.minFloor), { minFloor: null }]);
  if (f.maxFloor != null) o.push(['تا ' + floorT(f.maxFloor), { maxFloor: null }]);
  if (f.maxBuildingAge != null) o.push(['سن بنا تا ' + fa(f.maxBuildingAge) + ' سال', { maxBuildingAge: null }]);
  AMEN.forEach(([, k, l]) => f[k] && o.push([l, { [k]: false }]));
  return o;
}

/* ================= Storage: IndexedDB on this device ================= */
// Local fallback: IndexedDB in this browser only.
function localStore() {
  let dbp;
  const open = () => dbp ||= new Promise((res, rej) => {
    const r = indexedDB.open('khorramdarreh-estate', 1);
    r.onupgradeneeded = () => { const d = r.result; d.createObjectStore('props', { keyPath: 'id' }); d.createObjectStore('photos'); d.createObjectStore('kv'); };
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
  const run = async (store, mode, fn) => { const d = await open(); return new Promise((res, rej) => { const t = d.transaction(store, mode); const r = fn(t.objectStore(store)); t.oncomplete = () => res(r?.result); t.onerror = () => rej(t.error); }); };
  const urls = new Map();
  let emitP = () => {}, emitS = () => {};
  const reloadProps = async () => emitP(await run('props', 'readonly', s => s.getAll()), { fromCache: false });
  return {
    kind: 'local', photosOk: true,
    async subscribe(onProps, onSettings, onErr) {
      emitP = onProps; emitS = onSettings;
      try {
        // Show the app as soon as props/settings are ready; hydrate photos in the background.
        await reloadProps();
        emitS((await run('kv', 'readonly', s => s.get('settings'))) || {}, { fromCache: false });
        (async () => {
          try {
            const all = await run('photos', 'readonly', s => s.getAllKeys());
            if (!all?.length) return;
            const blobs = await run('photos', 'readonly', s => s.getAll());
            for (let i = 0; i < all.length; i++) {
              const b = blobs[i];
              if (b) urls.set(all[i], URL.createObjectURL(b));
            }
            if (S.ready) { S._keepScroll = true; render(); if (S.sheet?.kind === 'details') renderSheet(true); }
          } catch { /* photos stay as placeholders until next open */ }
        })();
      } catch (e) { onErr({ code: 'unavailable', message: String(e) }); }
    },
    async saveProp(p) { await run('props', 'readwrite', s => s.put(p)); await reloadProps(); },
    async delProp(id) { await run('props', 'readwrite', s => s.delete(id)); await reloadProps(); },
    async saveSettings(o) { await run('kv', 'readwrite', s => s.put(o, 'settings')); emitS(o, { fromCache: false }); },
    async upload(blob) { const id = rid('l'); await run('photos', 'readwrite', s => s.put(blob, id)); urls.set(id, URL.createObjectURL(blob)); return id; },
    url: id => urls.get(id) || '',
    async delPhoto(id) { await run('photos', 'readwrite', s => s.delete(id)); urls.delete(id); },
  };
}

/* ================= State ================= */
const S = { props: [], nbs: [], customers: [], bookmarks: { props: [], customers: [] }, tab: 'dashboard', filter: F0(), custFilter: F0(), cust: newCustomer(), custSel: null, custDealTab: '', custQuery: '', store: null, ready: false, sheet: null, persisted: false, usage: '', lastBackup: null };
const $ = s => document.querySelector(s);
const view = $('#view'), sheetEl = $('#sheet'), dlgEl = $('#dialog');
const byId = id => S.props.find(p => p.id === id);
const normBookmarks = b => ({
  props: Array.isArray(b?.props) ? [...new Set(b.props.filter(Boolean).map(String))] : [],
  customers: Array.isArray(b?.customers) ? [...new Set(b.customers.filter(Boolean).map(String))] : [],
});
const pruneBookmarks = (b = S.bookmarks) => ({
  props: (b.props || []).filter(id => byId(id)),
  customers: (b.customers || []).filter(id => byCustId(id)),
});
const bmCount = () => (S.bookmarks.props?.length || 0) + (S.bookmarks.customers?.length || 0);
const isBookmarked = (kind, id) => (kind === 'cust' ? S.bookmarks.customers : S.bookmarks.props).includes(id);
function bmBtn(kind, id) {
  const on = isBookmarked(kind, id);
  return `<button type="button" class="x bm ${on ? 'on' : ''}" data-act="toggleBm" data-kind="${kind}" data-id="${esc(id)}" aria-label="${on ? 'برداشتن نشان' : 'نشان‌گذاری'}">${ic(on ? 'bookmark' : 'bookmarkOut')}</button>`;
}
function bmPropCard(p) {
  return `<button type="button" class="card tap" style="width:100%;text-align:start;margin-top:10px" data-act="open" data-id="${esc(p.id)}">
    <div class="row">${dealTag(p.deal)}<span class="code grow">${esc(fa(p.code))}</span><span class="muted small">${esc(TYPES[p.type]?.label || '')}</span></div>
    <div style="margin-top:6px;line-height:1.7">${esc([p.neighborhood, p.address].filter(Boolean).join('، '))}</div>
    <div class="muted small" style="margin-top:4px">${moneyHtml(p)}</div>
  </button>`;
}
function bmCustCard(c) {
  const deal = c.deals[0] || 'rent';
  return `<button type="button" class="card tap" style="width:100%;text-align:start;margin-top:10px" data-act="custOpen" data-id="${esc(c.id)}">
    <div class="row"><b class="grow">${esc(customerLabel(c))}</b><span class="st" style="color:var(--gold);border-color:var(--gold-2);background:var(--gold-3)">${ic(DEALS[deal].icon)}${esc(DEALS[deal].cust)}</span></div>
    <div class="muted small" style="margin-top:6px">${esc(customerBudget(c))}${c.phone ? ' · ' + esc(customerPhone(c)) : ''}</div>
  </button>`;
}
async function toggleBookmark(kind, id) {
  const key = kind === 'cust' ? 'customers' : 'props';
  const on = !S.bookmarks[key].includes(id);
  S.bookmarks = {
    ...S.bookmarks,
    [key]: on ? [...S.bookmarks[key], id] : S.bookmarks[key].filter(x => x !== id),
  };
  await persistSettings();
  toast(on ? 'نشان‌گذاری شد' : 'از نشان‌ها برداشته شد');
  if (S.sheet) renderSheet(true);
  else { S._keepScroll = true; render(); }
}

function settingsDoc() {
  return {
    neighborhoods: S.nbs,
    customers: S.customers.map(c => structuredClone(c)),
    bookmarks: pruneBookmarks(S.bookmarks),
  };
}
async function persistSettings() { try { await S.store.saveSettings(settingsDoc()); } catch (e) { toast(errText(e), true); } }
function allNbs() {
  const extra = [...new Set(S.props.map(p => p.neighborhood).filter(n => n && !S.nbs.includes(n)))].sort();
  return [...S.nbs, ...extra];
}
function errText(e) {
  const c = e?.code;
  if (c === 'quota_exceeded') return 'فضای ذخیره‌سازی پر شده است؛ چند ملک یا عکس قدیمی را حذف کنید.';
  if (c === 'resource_exhausted') return 'درخواست‌ها زیاد بود؛ چند لحظه صبر کنید و دوباره امتحان کنید.';
  if (c === 'invalid_argument') return 'اجازه ذخیره در این صفحه را ندارید یا داده نامعتبر است.';
  if (e?.name === 'QuotaExceededError') return 'حافظه مرورگر پر شده است؛ چند عکس یا ملک قدیمی را حذف کنید.';
  return 'ذخیره انجام نشد: ' + (e?.message || e?.name || 'خطای نامشخص');
}
async function retry(fn) {
  for (let i = 0; ; i++) {
    try { return await fn(); } catch (e) {
      if (i < 3 && (e?.code === 'unavailable' || e?.code === 'resource_exhausted')) { await new Promise(r => setTimeout(r, 600 * (i + 1) + Math.random() * 400)); continue; }
      throw e;
    }
  }
}

/* ================= UI helpers ================= */
let toastT;
function toast(msg, err = false) {
  const t = $('#toast'); t.textContent = msg; t.className = 'toast' + (err ? ' err' : ''); t.hidden = false;
  clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, 3800);
}
function dialog(title, bodyHtml, buttons) {
  return new Promise(res => {
    dlgEl.innerHTML = `<div class="dialog" role="alertdialog" aria-modal="true"><h3>${esc(title)}</h3>${bodyHtml}<div class="acts">${buttons.map((b, i) => `<button class="btn sm ${b.cls || ''}" data-i="${i}">${esc(b.label)}</button>`).join('')}</div></div>`;
    dlgEl.hidden = false;
    const done = v => { dlgEl.hidden = true; dlgEl.innerHTML = ''; dlgEl.onclick = null; res(v); };
    dlgEl.onclick = e => {
      const b = e.target.closest('[data-i]');
      if (b) { const btn = buttons[+b.dataset.i]; if (btn.onClick) { btn.onClick(); return; } done(btn.value); }
      else if (e.target === dlgEl) done(undefined);
    };
    dlgEl.querySelector('input')?.focus();
  });
}
const confirmBox = (title, msg, ok = 'تأیید', danger = false) =>
  dialog(title, `<p>${esc(msg)}</p>`, [{ label: 'انصراف', cls: 'ghost', value: false }, { label: ok, cls: danger ? 'danger' : 'pri', value: true }]).then(Boolean);
// The prompt's input is removed when the dialog closes, so read it before closing.
dlgEl.addEventListener('click', e => { const b = e.target.closest('[data-i]'); const inp = document.getElementById('dlgIn'); if (b && inp) dlgEl.dataset.val = inp.value; }, true);
async function promptBoxSafe(title, value = '', ph = '') {
  const v = await dialog(title, `<input class="in" id="dlgIn" value="${esc(value)}" placeholder="${esc(ph)}">`, [
    { label: 'انصراف', cls: 'ghost', value: null }, { label: 'ذخیره', cls: 'pri', value: '__ok' }]);
  return v === '__ok' ? (dlgEl.dataset.val || '').trim() || null : null;
}
async function copyText(text, title = 'متن آماده ارسال') {
  await dialog(title, `<pre class="copy">${esc(text)}</pre>`, [
    { label: 'بستن', cls: 'ghost', value: 0 },
    { label: 'کپی', cls: 'pri', onClick: () => navigator.clipboard?.writeText(text).then(() => toast('کپی شد'), () => toast('کپی نشد؛ متن را انتخاب و کپی کنید', true)) },
  ]);
}
const stBadge = (s, deal) => { const x = STATUS[s] || STATUS.available; return `<span class="st" style="color:${x.color};border-color:${x.hex}88;background:${x.hex}22">${ic(x.icon)}${stLabel(s, deal)}</span>`; };
const moneyHtml = p => p.deal === 'sale' ? `<span>قیمت <b>${p.price == null ? '—' : compact(p.price)}</b></span>`
  : p.deal === 'mortgage' ? `<span>رهن کامل <b>${compact(p.deposit)}</b></span>`
  : `<span>رهن <b>${compact(p.deposit)}</b></span><span>اجاره <b>${compact(p.rent)}</b></span>`;
const moneyText = p => p.deal === 'sale' ? `💰 قیمت: ${p.price == null ? '—' : toman(p.price)}`
  : p.deal === 'mortgage' ? `💰 رهن کامل: ${toman(p.deposit)}` : `💰 رهن: ${toman(p.deposit)}\n💵 اجاره: ${toman(p.rent)}`;
const dealTag = d => `<span class="deal d-${d}">${DEALS[d].label}</span>`;
/** Segmented deal tabs: [value, label, count]. */
const segHtml = (act, items, cur) => `<div class="seg" role="tablist">${items.map(([v, l, n]) => `<button role="tab" aria-selected="${v === cur}" class="${v === cur ? 'on' : ''}" data-act="${act}" data-v="${v}">${esc(l)}${n != null ? `<small>${group(n)}</small>` : ''}</button>`).join('')}</div>`;
const photoTag = (id, cls = '') => {
  const u = id && S.store ? S.store.url(id) : '';
  return u ? `<img class="${cls}" src="${esc(u)}" alt="" loading="lazy">` : ic('home');
};
function propCustSugLine(c, fit = 'exact') {
  const deal = c.deals[0] || 'rent';
  const bits = [customerLabel(c), DEALS[deal]?.cust, customerBudget(c)].filter(Boolean);
  return `<button type="button" class="cust-sug ${fit !== 'exact' ? 'soft' : ''}" data-act="custOpen" data-id="${esc(c.id)}">
    ${ic('person')}<span class="grow">${esc(bits.join(' · '))}${fitBadge(fit)}</span>${ic('back')}
  </button>`;
}
function propCard(p, extra = '') {
  const sp = [];
  if (p.area != null) sp.push(areaT(p.area));
  if (p.bedrooms != null) sp.push(p.bedrooms === 0 ? 'بدون اتاق' : fa(p.bedrooms) + ' خواب');
  if (p.floor != null) sp.push(floorT(p.floor));
  if (p.hasParking) sp.push('پارکینگ');
  if (p.hasElevator) sp.push('آسانسور');
  const items = propertyMatchItems(p);
  const top = items.slice(0, 3);
  const more = items.length > 3
    ? `<button type="button" class="cust-sug-more" data-act="open" data-id="${esc(p.id)}" data-focus="sugs">بیشتر · ${fa(items.length - 3)} مورد دیگر</button>`
    : '';
  return `<div class="card pc tap" data-act="open" data-id="${esc(p.id)}">
    <div class="pc-main">
      <div class="ph">${photoTag(p.photos?.[0])}</div>
      <div class="body">
        <div class="head">${dealTag(p.deal)}<span class="code">${esc(fa(p.code))}</span><span class="muted small">· ${esc(TYPES[p.type]?.label || '')}</span>${stBadge(p.status, p.deal)}</div>
        <div class="addr">${esc([p.neighborhood, p.address].filter(Boolean).join('، '))}</div>
        <div class="money">${moneyHtml(p)}</div>
        ${sp.length ? `<div class="specs">${sp.map(x => `<span>${esc(x)}</span>`).join('')}</div>` : ''}
        ${items.length ? `<div class="muted small" style="margin-top:2px">${ic('person')}<span>${fa(items.length)} متقاضی مناسب</span></div>` : ''}
        ${extra}
      </div>
    </div>
    ${items.length ? `<div class="cust-sugs">
      <div class="cust-sug-h"><span>${ic('person')}پیشنهاد متقاضی</span><span class="muted small">${fa(items.length)} مورد</span></div>
      ${top.map(({ c, fit }) => propCustSugLine(c, fit)).join('')}
      ${more}
    </div>` : ''}
  </div>`;
}
const empty = (icon, title, msg = '', action = '') => `<div class="empty"><div class="ic">${ic(icon)}</div><h3>${esc(title)}</h3>${msg ? `<p>${esc(msg)}</p>` : ''}${action}</div>`;
const chipsHtml = (opts, sel, group, labelOf, iconOf) =>
  `<div class="chips">${opts.map(o => `<button type="button" class="chip ${sel.includes(o) ? 'on' : ''}" data-act="chip" data-g="${group}" data-v="${esc(String(o))}">${iconOf ? ic(iconOf(o)) : ''}${esc(labelOf(o))}</button>`).join('')}</div>`;
const togHtml = (act, key, on, label, sub = '', icon = '') =>
  `<button type="button" class="tog ${on ? 'on' : ''}" data-act="${act}" data-k="${key}">${icon ? ic(icon) : ''}<span class="t"><b>${esc(label)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</span><span class="sw"></span></button>`;
const moneyIn = (key, label, val, scope) =>
  `<label class="f"><span>${esc(label)}</span><div class="suffix"><input class="in money" inputmode="numeric" data-s="${scope}" data-k="${key}" value="${val == null ? '' : group(val)}"><i>تومان</i></div><div class="hint">${esc(words(val))}</div></label>`;
const numIn = (key, label, val, scope, suf = '', ph = '', kind = 'int') =>
  `<label class="f"><span>${esc(label)}</span><div class="suffix"><input class="in numf" inputmode="${kind === 'dec' ? 'decimal' : 'numeric'}" data-kind="${kind}" data-s="${scope}" data-k="${key}" value="${val == null ? '' : esc(fa(String(val)).replace('.', '٫'))}" placeholder="${esc(ph)}">${suf ? `<i>${esc(suf)}</i>` : ''}</div></label>`;

/* ================= Views ================= */
function render() {
  document.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === S.tab));
  const fab = $('#fab');
  if (fab) {
    const show = S.ready && ['properties', 'customer'].includes(S.tab);
    fab.hidden = !show;
    if (S.tab === 'customer') {
      fab.dataset.act = 'newCust';
      fab.setAttribute('aria-label', 'ثبت متقاضی جدید');
      fab.querySelector('span').textContent = 'ثبت متقاضی';
    } else {
      fab.dataset.act = 'new';
      fab.setAttribute('aria-label', 'ثبت ملک جدید');
      fab.querySelector('span').textContent = 'ثبت ملک';
    }
  }
  if (!S.ready) return;
  const y = window.scrollY;
  view.innerHTML = ({ dashboard: vDash, properties: vList, customer: vCust, settings: vSettings })[S.tab]();
  if (S._keepScroll) window.scrollTo(0, y);
  S._keepScroll = false;
  if (S.tab === 'properties') { const q = $('#q'); if (q && S._focusQ) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); } }
  S._focusQ = false;
}

function vDash() {
  const by = Object.fromEntries(STATUS_KEYS.map(k => [k, 0]));
  const byDeal = Object.fromEntries(DEAL_KEYS.map(k => [k, 0]));
  const byCustDeal = Object.fromEntries(DEAL_KEYS.map(k => [k, 0]));
  S.props.forEach(p => { by[p.status] = (by[p.status] || 0) + 1; if (p.status !== 'archived') byDeal[p.deal]++; });
  S.customers.forEach(c => { const d = c.deals[0] || 'rent'; byCustDeal[d] = (byCustDeal[d] || 0) + 1; });
  const recent = [...S.props].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)).slice(0, 6);
  return `
  <button class="total" data-act="goList" data-st="">
    <span><span>کل املاک ثبت‌شده</span><b class="num">${group(S.props.length)}</b></span>
    ${ic('apt')}
  </button>
  <div class="grid3" style="margin-top:12px">
    ${DEAL_KEYS.map(k => `<div class="card dealtile tap d-${k}" data-act="goList" data-st="" data-deal="${k}">${ic(DEALS[k].icon)}<b class="num">${group(byDeal[k])}</b><span>${DEALS[k].label}</span></div>`).join('')}
  </div>
  <div class="grid2" style="margin-top:10px">
    ${STATUS_KEYS.map(k => `<div class="card stat tap" data-act="goList" data-st="${k}"><span class="dot" style="background:${STATUS[k].hex}22;color:${STATUS[k].color}">${ic(STATUS[k].icon)}</span><span><b class="num">${group(by[k])}</b><span class="muted small">${STATUS[k].label}</span></span></div>`).join('')}
  </div>
  <div class="sec">متقاضی‌ها</div>
  <div class="grid3" style="margin-top:10px">
    ${DEAL_KEYS.map(k => `<div class="card dealtile tap d-${k}" data-act="custQuick" data-deal="${k}">${ic(DEALS[k].icon)}<b class="num">${group(byCustDeal[k])}</b><span>متقاضی ${DEALS[k].cust}</span></div>`).join('')}
  </div>
  <div class="sec">دسترسی سریع</div>
  <div class="grid2">
    <div class="card qa tap" data-act="tab" data-t="properties">${ic('search')}جستجوی املاک</div>
    <div class="card qa tap" data-act="tab" data-t="customer">${ic('person')}متقاضی‌ها</div>
  </div>
  <div class="card qa tap" data-act="bookmarks" style="margin-top:10px;flex-direction:row;justify-content:center;gap:10px">${ic('bookmark')}<span>نشان‌شده‌ها${bmCount() ? ` · ${fa(bmCount())}` : ''}</span></div>
  <div class="sec"><span class="grow">آخرین املاک ثبت‌شده</span>${S.props.length ? '<button class="btn ghost sm" data-act="goList" data-st="">همه</button>' : ''}</div>
  ${recent.length ? `<div class="list">${recent.map(p => propCard(p)).join('')}</div>`
    : `<div class="card">${empty('home', 'هنوز ملکی ثبت نشده است', 'از بخش املاک اولین فایل را ثبت کنید.', '<button class="btn" data-act="tab" data-t="properties" style="margin-top:14px">' + ic('search') + 'رفتن به املاک</button>')}</div>`}`;
}

function listResults() {
  const f = S.filter, res = applyF([...S.props], f);
  if (!S.props.length) return empty('home', 'هنوز ملکی ثبت نشده است', '', `<button class="btn pri" data-act="new" style="margin-top:14px">${ic('plus')}ثبت ملک</button>`);
  if (!res.length) return empty('search', 'ملکی با این شرایط پیدا نشد', 'فیلترها را کمتر کنید یا بازه‌ها را بزرگ‌تر بگیرید.', `<button class="btn" data-act="clearF" style="margin-top:14px">پاک کردن فیلترها</button>`);
  return `<div class="list">${res.map(p => propCard(p)).join('')}</div>`;
}
function vList() {
  const f = S.filter, n = activeCount(f), d = describe(f);
  const live = S.props.filter(p => matches(p, { ...f, deals: [], query: '' }, []));
  const cur = f.deals.length === 1 ? f.deals[0] : '';
  return `
  <div class="toolbar">
    <div class="search">${ic('search')}<input id="q" class="in" type="search" placeholder="آدرس، خیابان، کد ملک، نام مالک…" value="${esc(f.query)}"></div>
    <button class="icon-btn" data-act="filters" aria-label="فیلتر پیشرفته">${ic('tune')}${n ? `<span class="badge">${fa(n)}</span>` : ''}</button>
  </div>
  ${d.length ? `<div class="active">${d.map(([l], i) => `<button class="chip" data-act="rmF" data-i="${i}">${esc(l)} ${ic('x')}</button>`).join('')}${d.length > 1 ? '<button class="chip" data-act="clearF">پاک کردن همه</button>' : ''}</div>` : ''}
  ${segHtml('dealTab', [['', 'همه', live.length], ...DEAL_KEYS.map(k => [k, DEALS[k].label, live.filter(p => p.deal === k).length])], cur)}
  <div class="meta"><span class="muted small" id="cnt">${group(countF(S.props, f))} ملک از ${group(S.props.length)}</span>
    <select class="in" id="sortSel" aria-label="مرتب‌سازی">${sortKeys(f).map(k => `<option value="${k}" ${k === f.sort ? 'selected' : ''}>${SORTS[k]}</option>`).join('')}</select></div>
  <div id="results">${listResults()}</div>`;
}

function custResults(c = S.custSel ? byCustId(S.custSel) : null) {
  if (!c) return `<div class="card">${empty('person', 'هنوز متقاضی انتخاب نشده است', 'از لیست پایین یک متقاضی را باز کنید یا متقاضی جدید ثبت کنید.')}</div>`;
  const items = customerMatchItems(c);
  let h = `<div class="meta"><div><b style="font-size:17px">${group(items.length)} فایل مناسب برای ${esc(customerLabel(c))}</b><div class="muted small">${esc(DEALS[c.deals[0] || 'rent'].cust)}${c.phone ? ' · ' + esc(customerPhone(c)) : ''}</div></div>
    <select class="in" id="custSort" aria-label="مرتب‌سازی">${sortKeys(c).map(k => `<option value="${k}" ${k === c.sort ? 'selected' : ''}>${SORTS[k]}</option>`).join('')}</select></div>`;
  if (!S.props.length) return h + empty('home', 'هنوز ملکی ثبت نشده است');
  if (!items.length) return h + empty('search', 'فایلی با این شرایط نیست', c.deals[0] === 'sale' ? 'سقف بودجه را بالاتر ببرید، یا شرایط را کمتر کنید.' : 'سقف رهن یا اجاره را بالاتر ببرید، یا شرایط را کمتر کنید.');
  return h + `<div class="list">${items.map(({ p, fit }) => propCard(p, `${fitBadge(fit)}${p.ownerPhone ? `<div class="row small" style="margin-top:4px"><a class="btn sm" href="tel:${esc(latin(p.ownerPhone))}" data-stop>${ic('phone')}${esc(p.ownerName || 'مالک')}</a><span class="phone muted">${esc(phoneT(p.ownerPhone))}</span></div>` : ''}`)).join('')}</div>`;
}
function custSugLine(p, fit = 'exact') {
  const bits = [
    `کد ${fa(p.code)}`,
    TYPES[p.type]?.label,
    p.neighborhood,
    p.deal === 'sale' ? (p.price == null ? null : compact(p.price))
      : p.deal === 'mortgage' ? 'رهن ' + compact(p.deposit)
      : `رهن ${compact(p.deposit)} · اجاره ${compact(p.rent)}`,
  ].filter(Boolean);
  return `<button type="button" class="cust-sug ${fit !== 'exact' ? 'soft' : ''}" data-act="open" data-id="${esc(p.id)}">
    ${ic('home')}<span class="grow">${esc(bits.join(' · '))}${fitBadge(fit)}</span>${ic('back')}
  </button>`;
}
function custSugsBlock(items, limit = 3, custId = '') {
  if (!items.length) {
    return `<div class="cust-sugs">
      <div class="cust-sug-h"><span>${ic('home')}پیشنهاد ملک</span></div>
      <div class="muted small" style="padding:8px 4px">ملک مناسبی با این شرایط نیست.</div>
    </div>`;
  }
  const top = items.slice(0, limit);
  const more = items.length > limit && custId
    ? `<button type="button" class="cust-sug-more" data-act="custOpen" data-id="${esc(custId)}" data-focus="sugs">بیشتر · ${fa(items.length - limit)} مورد دیگر</button>`
    : '';
  return `<div class="cust-sugs">
    <div class="cust-sug-h"><span>${ic('home')}پیشنهاد ملک</span><span class="muted small">${fa(items.length)} مورد</span></div>
    ${top.map(({ p, fit }) => custSugLine(p, fit)).join('')}
    ${more}
  </div>`;
}
function customerRow(c) {
  const deal = c.deals[0] || 'rent';
  const needs = customerNeeds(c);
  const phone = customerPhone(c);
  const tel = c.phone ? latin(c.phone).replace(/[^\d+]/g, '') : '';
  const items = customerMatchItems(c);
  return `<div class="card cust-card ${S.custSel === c.id ? 'cust-card-on' : ''}" style="margin-top:10px">
    <div class="row"><div class="grow"><b>${esc(customerLabel(c))}</b></div><span class="st" style="color:var(--gold);border-color:var(--gold-2);background:var(--gold-3)">${ic(DEALS[deal].icon)}${esc(DEALS[deal].cust)}</span></div>
    <div class="cust-grid">
      <div class="cust-cell"><small>بودجه</small><b>${esc(customerBudget(c))}</b></div>
      <div class="cust-cell"><small>محله</small><b>${esc(c.neighborhoods?.join('، ') || 'همه محله‌ها')}</b></div>
      <div class="cust-cell"><small>خواب</small><b>${esc(c.bedrooms?.length ? c.bedrooms.map(bedLabel).join('، ') : 'ثبت نشده')}</b></div>
      <div class="cust-cell"><small>نوع ملک</small><b>${esc(needs[0])}</b></div>
      <div class="cust-cell"><small>شرایط</small><b>${esc([needs[1], needs[2]].filter(Boolean).join(' · '))}</b></div>
      <div class="cust-cell"><small>پیشنهاد</small><b>${items.length ? fa(items.length) + ' ملک' : 'ندارد'}</b></div>
    </div>
    ${custSugsBlock(items, 3, c.id)}
    <div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap">${tel ? `<a class="btn sm" href="tel:${esc(tel)}" data-stop>${ic('phone')}تماس${phone && phone !== '—' ? ' · ' + phoneHtml(c.phone) : ''}</a>` : ''}<button class="btn ghost sm" data-act="custOpen" data-id="${esc(c.id)}">${ic('eye')}باز کردن</button><button class="btn ghost sm" data-act="custEdit" data-id="${esc(c.id)}">${ic('edit')}ویرایش</button><button class="x" data-act="custDel" data-id="${esc(c.id)}" style="color:var(--err)" aria-label="حذف">${ic('del')}</button></div>
  </div>`;
}
const customerHay = c => {
  const deal = c.deals[0] || 'rent';
  return norm([
    c.name, c.phone, c.notes, customerBudget(c),
    ...(c.neighborhoods || []), ...(c.types || []).map(k => TYPES[k]?.label || ''),
    DEALS[deal]?.cust, DEALS[deal]?.label, c.query || '',
  ].filter(Boolean).join(' '));
};
const customerMatchQ = (c, q) => {
  const terms = termsOf(q);
  if (!terms.length) return true;
  const hay = customerHay(c);
  return terms.every(t => {
    if (hay.includes(t)) return true;
    const digits = latin(t).replace(/\D/g, '');
    return !!digits && latin(c.phone || '').includes(digits);
  });
};
/** Filter the applicants list by their request criteria (not property matching). */
function matchesCustList(c, f) {
  if (f.neighborhoods.length && c.neighborhoods?.length && !c.neighborhoods.some(n => f.neighborhoods.includes(n))) return false;
  if (f.types.length && c.types?.length && !c.types.some(t => f.types.includes(t))) return false;
  if (f.bedrooms.length && c.bedrooms?.length && !c.bedrooms.some(b => f.bedrooms.includes(b))) return false;
  for (const [, k] of AMEN) if (f[k] && !c[k]) return false;
  const deal = c.deals[0] || 'rent';
  if (deal === 'sale') {
    if (f.minPrice != null && (c.maxPrice == null || c.maxPrice < f.minPrice)) return false;
    if (f.maxPrice != null && c.maxPrice != null && c.maxPrice > f.maxPrice) return false;
  } else {
    if (f.minDeposit != null && (c.maxDeposit == null || c.maxDeposit < f.minDeposit)) return false;
    if (f.maxDeposit != null && c.maxDeposit != null && c.maxDeposit > f.maxDeposit) return false;
    if (deal === 'rent') {
      if (f.minRent != null && (c.maxRent == null || c.maxRent < f.minRent)) return false;
      if (f.maxRent != null && c.maxRent != null && c.maxRent > f.maxRent) return false;
    }
  }
  if (f.minArea != null && (c.minArea == null || c.minArea < f.minArea)) return false;
  if (f.maxArea != null && c.minArea != null && c.minArea > f.maxArea) return false;
  return true;
}
function custActiveCount(f = S.custFilter) {
  let n = 0;
  for (const k of ['neighborhoods', 'types', 'bedrooms']) if (f[k].length) n++;
  for (const k of ['minPrice', 'maxPrice', 'minDeposit', 'maxDeposit', 'minRent', 'maxRent', 'minArea', 'maxArea']) if (f[k] != null) n++;
  for (const k of ['parking', 'elevator', 'storage', 'furnished']) if (f[k]) n++;
  return n;
}
function custDescribe(f = S.custFilter) {
  const o = [];
  const rm = (k, v) => ({ [k]: f[k].filter(x => x !== v) });
  f.neighborhoods.forEach(n => o.push([n, rm('neighborhoods', n)]));
  f.types.forEach(t => o.push([TYPES[t]?.label || t, rm('types', t)]));
  f.bedrooms.forEach(b => o.push([bedLabel(b), rm('bedrooms', b)]));
  const M = [['minPrice', 'بودجه خرید از '], ['maxPrice', 'بودجه خرید تا '], ['minDeposit', 'سقف رهن از '], ['maxDeposit', 'سقف رهن تا '], ['minRent', 'سقف اجاره از '], ['maxRent', 'سقف اجاره تا ']];
  M.forEach(([k, l]) => f[k] != null && o.push([l + compact(f[k]), { [k]: null }]));
  if (f.minArea != null) o.push(['متراژ از ' + areaT(f.minArea), { minArea: null }]);
  if (f.maxArea != null) o.push(['متراژ تا ' + areaT(f.maxArea), { maxArea: null }]);
  AMEN.forEach(([, k, l]) => f[k] && o.push([l, { [k]: false }]));
  return o;
}
function filteredCustomers() {
  const q = S.custQuery || '', f = S.custFilter, cur = S.custDealTab || '';
  return S.customers.filter(c => customerMatchQ(c, q) && matchesCustList(c, f) && (!cur || (c.deals[0] || 'rent') === cur));
}
function custListHtml() {
  const list = [...filteredCustomers()].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  if (list.length) return `<div>${list.map(customerRow).join('')}</div>`;
  const hasAny = S.customers.length;
  const hasSearch = !!(S.custQuery || '').trim();
  const hasFilter = custActiveCount() > 0 || !!S.custDealTab;
  return `<div class="card">${empty('person',
    !hasAny ? 'هنوز متقاضی ثبت نشده است' : hasSearch || hasFilter ? 'متقاضی‌ای با این شرایط پیدا نشد' : 'متقاضی‌ای در این دسته نیست',
    !hasAny ? 'از دکمه پایین اولین متقاضی را ثبت کنید.' : 'جستجو یا فیلترها را تغییر دهید.')}</div>`;
}
function custSegCounts() {
  const q = S.custQuery || '', f = S.custFilter;
  const base = S.customers.filter(c => customerMatchQ(c, q) && matchesCustList(c, f));
  return { base, cur: S.custDealTab || '' };
}
function refreshCustChrome() {
  const box = $('#custResults'); if (box) box.innerHTML = custListHtml();
  const { base, cur } = custSegCounts();
  const seg = view.querySelector('.seg');
  if (seg) seg.outerHTML = segHtml('custTab', [['', 'همه', base.length], ...DEAL_KEYS.map(k => [k, DEALS[k].cust, base.filter(c => (c.deals[0] || 'rent') === k).length])], cur);
  const badge = view.querySelector('[data-act="custFilters"] .badge');
  const n = custActiveCount();
  const btn = view.querySelector('[data-act="custFilters"]');
  if (btn) {
    const b = btn.querySelector('.badge');
    if (n) { if (b) b.textContent = fa(n); else btn.insertAdjacentHTML('beforeend', `<span class="badge">${fa(n)}</span>`); }
    else b?.remove();
  }
}
function vCust() {
  const q = S.custQuery || '';
  const { base, cur } = custSegCounts();
  const n = custActiveCount(), d = custDescribe();
  return `
  <div class="toolbar">
    <div class="search">${ic('search')}<input id="custQ" class="in" type="search" placeholder="نام، شماره تماس، یادداشت، محله…" value="${esc(q)}"></div>
    <button class="icon-btn" data-act="custFilters" aria-label="فیلتر متقاضی">${ic('tune')}${n ? `<span class="badge">${fa(n)}</span>` : ''}</button>
  </div>
  ${d.length ? `<div class="active">${d.map(([l], i) => `<button class="chip" data-act="rmCustF" data-i="${i}">${esc(l)} ${ic('x')}</button>`).join('')}${d.length > 1 ? '<button class="chip" data-act="clearCustF">پاک کردن همه</button>' : ''}</div>` : ''}
  ${segHtml('custTab', [['', 'همه', base.length], ...DEAL_KEYS.map(k => [k, DEALS[k].cust, base.filter(c => (c.deals[0] || 'rent') === k).length])], cur)}
  <div id="custResults">${custListHtml()}</div>`;
}

function vSettings() {
  const nbs = S.nbs;
  const mode = `<div class="row">${ic('shield', 'gold')}<span class="grow">همه اطلاعات و عکس‌ها فقط داخل همین گوشی (حافظه مرورگر) ذخیره می‌شود و به هیچ سروری ارسال نمی‌شود.<br>
    ذخیره‌سازی دائمی: <b class="${S.persisted ? 'gold' : ''}">${S.persisted ? 'فعال است' : 'تأیید نشده'}</b>${S.usage ? ` · حجم استفاده‌شده: ${esc(S.usage)}` : ''}<br>
    اگر داده‌های مرورگر یا خود مرورگر پاک شود، اطلاعات هم پاک می‌شود؛ پس مرتب پشتیبان بگیرید.</span></div>`;
  return `
  <div class="sec">نشان‌شده‌ها</div>
  <div class="card">
    <button type="button" class="btn block" data-act="bookmarks">${ic('bookmark')}مشاهده نشان‌شده‌ها${bmCount() ? ` · ${fa(bmCount())}` : ''}</button>
    <p class="muted small" style="margin:10px 0 0;line-height:1.8">از بالای صفحه جزئیات ملک یا متقاضی، موارد مهم را نشان کنید تا سریع پیدا شوند.</p>
  </div>

  <div class="sec">محله‌های خرمدره</div>
  <div class="lst">
    ${nbs.length ? nbs.map((n, i) => `<div class="tap" data-act="goNb" data-nb="${esc(n)}" title="نمایش املاک این محله">${ic('pin')}<span class="grow">${esc(n)} <span class="muted small">(${fa(S.props.filter(p => p.neighborhood === n).length)})</span></span>
      <button class="x" data-act="nbUp" data-i="${i}" aria-label="بالا" ${i === 0 ? 'disabled' : ''}>${ic('up')}</button>
      <button class="x" data-act="nbDown" data-i="${i}" aria-label="پایین" ${i === nbs.length - 1 ? 'disabled' : ''}>${ic('down')}</button>
      <button class="x" data-act="nbRen" data-i="${i}" aria-label="تغییر نام">${ic('edit')}</button>
      <button class="x" data-act="nbDel" data-i="${i}" aria-label="حذف" style="color:var(--err)">${ic('del')}</button></div>`).join('')
      : '<div class="muted small">هنوز محله‌ای ثبت نشده. محله‌هایی را که در آن‌ها فایل دارید اضافه کنید؛ هنگام ثبت ملک هم محله جدید خودکار اضافه می‌شود.</div>'}
  </div>
  <button class="btn block" data-act="nbAdd" style="margin-top:10px">${ic('plus')}افزودن محله</button>

  <div class="sec">پشتیبان‌گیری و بازیابی</div>
  <div class="card stack">
    <p class="small" style="margin:0;line-height:1.9">پشتیبان یک فایل JSON است که همه املاک، محله‌ها و (در صورت انتخاب) عکس‌ها را دارد. آن را بیرون از گوشی نگه دارید (تلگرام، گوگل درایو، کامپیوتر). با همین فایل می‌توانید اطلاعات را به گوشی جدید منتقل کنید.</p>
    ${S.lastBackup ? `<p class="small" style="margin:0">آخرین پشتیبان: <b class="gold">${jdate(S.lastBackup)}</b></p>` : '<p class="small" style="margin:0;color:var(--err)">هنوز پشتیبانی گرفته نشده است.</p>'}
    <button class="btn pri block" data-act="export" data-ph="1">${ic('save')}دانلود پشتیبان کامل همراه عکس‌ها</button>
    <button class="btn block" data-act="export" data-ph="0">${ic('save')}دانلود پشتیبان سبک بدون عکس</button>
    ${navigator.canShare ? `<button class="btn block" data-act="shareBackup">${ic('share')}ارسال پشتیبان به تلگرام / درایو…</button>` : ''}
    <button class="btn block" data-act="import">${ic('upload')}بازیابی از فایل پشتیبان</button>
  </div>

  <div class="sec">ذخیره‌سازی</div>
  <div class="card small">${mode}</div>

  <div class="sec">درباره</div>
  <div class="card small muted" style="line-height:1.9"><b class="gold" style="font-size:15px">فایل‌یاب املاک خرمدره</b><br>
    ${group(S.props.length)} ملک · ${group(allNbs().length)} محله · ${group(S.customers.length)} متقاضی<br>
    منطق فیلترها: بین شرط‌ها «و»، داخل هر گروه چندانتخابی «یا». بدون انتخاب وضعیت، همه به‌جز بایگانی نمایش داده می‌شوند.</div>`;
}

/* ================= Sheets ================= */
function openSheet(kind, arg, extra = {}) { S.sheet = { kind, arg, ...extra }; renderSheet(); sheetEl.classList.add('opening'); setTimeout(() => sheetEl.classList.remove('opening'), 260); document.body.style.overflow = 'hidden'; }
function closeSheet() { S.sheet = null; sheetEl.hidden = true; sheetEl.innerHTML = ''; document.body.style.overflow = ''; }
function renderSheet(keepScroll = false) {
  const sh = S.sheet; if (!sh) return;
  const prev = sheetEl.querySelector('.panel-b')?.scrollTop || 0;
  sheetEl.innerHTML = ({ details: shDetails, form: shForm, filter: shFilter, custFilter: shCustFilter, custDetails: shCustDetails, custForm: shCustForm, bookmarks: shBookmarks })[sh.kind](sh);
  sheetEl.hidden = false;
  if (keepScroll) { const b = sheetEl.querySelector('.panel-b'); if (b) b.scrollTop = prev; }
}
const panel = (title, body, foot = '', left = '') =>
  `<div class="panel"><div class="panel-h"><button class="x" data-act="close" aria-label="بستن">${ic('back')}</button><h2>${title}</h2>${left}</div><div class="panel-b">${body}</div>${foot ? `<div class="panel-f">${foot}</div>` : ''}</div>`;

function shCustForm(sh) {
  const D = sh.draft, nbs = allNbs(), deal = D.deals[0] || 'rent';
  const body = `
    <div class="lbl" style="margin-top:4px">نوع درخواست</div>
    ${segHtml('custDeal', DEAL_KEYS.map(k => [k, 'متقاضی ' + DEALS[k].cust]), deal)}
    <div class="stack" style="margin-top:12px">
      <div class="grid2"><label class="f"><span>نام متقاضی *</span><input class="in" data-s="c" data-k="name" value="${esc(D.name || '')}" placeholder="مثلاً آقای احمدی"></label><label class="f"><span>شماره تماس</span><input class="in" inputmode="tel" dir="ltr" style="text-align:left" data-s="c" data-k="phone" value="${esc(fa(D.phone || ''))}" placeholder="۰۹۱۲... "></label></div>
      ${deal === 'sale' ? moneyIn('maxPrice', 'حداکثر بودجه خرید', D.maxPrice, 'c')
        : deal === 'mortgage' ? moneyIn('maxDeposit', 'حداکثر مبلغ رهن کامل', D.maxDeposit, 'c')
        : moneyIn('maxDeposit', 'حداکثر رهن (ودیعه)', D.maxDeposit, 'c') + moneyIn('maxRent', 'حداکثر اجاره ماهانه', D.maxRent, 'c')}
      ${numIn('minArea', 'حداقل متراژ', D.minArea, 'c', 'متر', '', 'dec')}
      <label class="f"><span>یادداشت</span><textarea class="in" data-s="c" data-k="notes" placeholder="تعداد نفرات، محدوده، توضیح خاص">${esc(D.notes || '')}</textarea></label>
    </div>
    <div class="lbl">تعداد خواب</div>${chipsHtml(BEDS, D.bedrooms, 'c.bedrooms', bedLabel)}
    <div class="lbl">محله مورد نظر <small>بدون انتخاب: همه محله‌ها</small></div>
    ${nbs.length ? chipsHtml(nbs, D.neighborhoods, 'c.neighborhoods', x => x) : '<p class="muted small">محله‌ای ثبت نشده است.</p>'}
    <div class="lbl">امکانات الزامی</div>${chipsHtml(AMEN.map(a => a[1]), AMEN.filter(a => D[a[1]]).map(a => a[1]), 'c.amen', k => AMEN.find(a => a[1] === k)[2], k => AMEN.find(a => a[1] === k)[3])}
    <div class="lbl">نوع ملک <small>بدون انتخاب: همه</small></div>${chipsHtml(TYPE_KEYS, D.types, 'c.types', k => TYPES[k].label)}
    <div style="margin-top:14px">${togHtml('custRes', '', D.statuses.includes('reserved'), 'فایل‌های رزرو شده هم نشان داده شود', '', 'clock')}</div>`;
  return panel(D.id ? 'ویرایش متقاضی' : 'ثبت متقاضی جدید', body,
    `<button class="btn pri" data-act="custSave">${ic('save')}${D.id ? 'ذخیره تغییرات' : 'ثبت متقاضی'}</button>`);
}
function shBookmarks() {
  const props = S.bookmarks.props.map(byId).filter(Boolean);
  const custs = S.bookmarks.customers.map(byCustId).filter(Boolean);
  return panel('نشان‌شده‌ها', `
    <div class="sec"><span class="grow">${ic('home')}املاک</span><span class="muted small">${fa(props.length)}</span></div>
    ${props.length
      ? props.map(bmPropCard).join('')
      : `<div class="card">${empty('bookmarkOut', 'ملک نشان‌شده‌ای نیست', 'از بالای جزئیات ملک، نشان را بزنید.')}</div>`}
    <div class="sec"><span class="grow">${ic('person')}متقاضی‌ها</span><span class="muted small">${fa(custs.length)}</span></div>
    ${custs.length
      ? custs.map(bmCustCard).join('')
      : `<div class="card">${empty('bookmarkOut', 'متقاضی نشان‌شده‌ای نیست', 'از بالای جزئیات متقاضی، نشان را بزنید.')}</div>`}`);
}

function shCustDetails(sh) {
  const c = byCustId(sh.arg);
  if (!c) return panel('متقاضی', empty('person', 'این متقاضی پیدا نشد', 'ممکن است حذف شده باشد.'));
  const deal = c.deals[0] || 'rent';
  const tel = c.phone ? latin(c.phone).replace(/[^\d+]/g, '') : '';
  const items = customerMatchItems(c);
  return panel(`<span class="code">${esc(customerLabel(c))}</span>`, `
    <div class="row" style="margin-top:6px"><span class="st" style="color:var(--gold);border-color:var(--gold-2);background:var(--gold-3)">${ic(DEALS[deal].icon)}${esc(DEALS[deal].cust)}</span><span class="grow muted small">${c.phone ? phoneHtml(c.phone) : 'شماره ثبت نشده'}</span></div>
    <div class="cust-grid" style="margin-top:14px">
      <div class="cust-cell"><small>بودجه</small><b>${esc(customerBudget(c))}</b></div>
      <div class="cust-cell"><small>محله</small><b>${esc(c.neighborhoods?.join('، ') || 'همه محله‌ها')}</b></div>
      <div class="cust-cell"><small>خواب</small><b>${esc(c.bedrooms?.length ? c.bedrooms.map(bedLabel).join('، ') : 'ثبت نشده')}</b></div>
      <div class="cust-cell"><small>نوع ملک</small><b>${esc(customerNeeds(c)[0])}</b></div>
      <div class="cust-cell"><small>شرایط</small><b>${esc([customerNeeds(c)[1], customerNeeds(c)[2]].filter(Boolean).join(' · '))}</b></div>
      <div class="cust-cell"><small>پیشنهاد</small><b>${items.length ? fa(items.length) + ' ملک' : 'ندارد'}</b></div>
    </div>
    ${c.notes ? `<div class="sec">یادداشت</div><div class="card muted" style="white-space:pre-line;line-height:1.9">${esc(c.notes)}</div>` : ''}
    <div class="sec" id="cust-sugs">${ic('home')}پیشنهاد ملک${items.length ? `<span class="grow"></span><span class="muted small">${fa(items.length)} مورد</span>` : ''}</div>
    ${items.length
      ? `<div class="cust-sugs">${items.map(({ p, fit }) => custSugLine(p, fit)).join('')}</div>`
      : `<div class="card">${empty('home', 'ملک مناسبی نیست', 'شرایط متقاضی را کمتر کنید یا املاک جدید ثبت کنید.')}</div>`}`,
    `${tel ? `<a class="btn pri grow" href="tel:${esc(tel)}">${ic('phone')}تماس${c.phone ? ' · ' + phoneHtml(c.phone) : ''}</a>` : ''}<button class="btn" data-act="custEdit" data-id="${esc(c.id)}">${ic('edit')}ویرایش</button>`,
    bmBtn('cust', c.id));
}

function shDetails(sh) {
  const p = byId(sh.arg);
  if (!p) return panel('ملک', empty('search', 'این ملک پیدا نشد', 'ممکن است حذف شده باشد.'));
  const photos = p.photos || [];
  const custItems = propertyMatchItems(p);
  const info = (icon, l, v) => `<div class="info">${ic(icon)}<span><small>${l}</small><b>${esc(v)}</b></span></div>`;
  return panel(`<span class="code">${esc(fa(p.code))}</span>`, `
    <div class="gal" id="gal">${photos.length ? photos.map((id, i) => `<div data-act="viewer" data-i="${i}">${photoTag(id)}</div>`).join('') : `<div>${ic('home')}</div>`}</div>
    ${photos.length > 1 ? `<div class="dots">${photos.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div>` : ''}
    <div class="row" style="margin-top:14px">${dealTag(p.deal)}<span class="muted small grow">${ic(TYPES[p.type]?.icon || 'other', 'gold')} ${esc(TYPES[p.type]?.label || '')}</span><button class="btn ghost sm" data-act="status" data-id="${esc(p.id)}" style="padding:0">${stBadge(p.status, p.deal)}</button></div>
    ${p.neighborhood ? `<div class="gold" style="font-weight:700;margin-top:8px">${esc(p.neighborhood)}</div>` : ''}
    <div style="font-size:17px;line-height:1.8">${esc(p.address)}</div>
    <div class="${p.deal === 'rent' ? 'grid2' : ''}" style="margin-top:14px">
      ${p.deal === 'sale' ? `<div class="card hl mbox"><span class="muted small">قیمت کل</span><b>${p.price == null ? '—' : compact(p.price)}</b><span class="muted small num">${p.price == null ? '' : toman(p.price)}</span>${p.price && p.area ? `<br><span class="muted small num">هر متر ${toman(Math.round(p.price / p.area))}</span>` : ''}</div>`
        : `<div class="card hl mbox"><span class="muted small">${p.deal === 'mortgage' ? 'رهن کامل' : 'رهن'}</span><b>${compact(p.deposit)}</b><span class="muted small num">${toman(p.deposit)}</span></div>`}
      ${p.deal === 'rent' ? `<div class="card hl mbox"><span class="muted small">اجاره ماهانه</span><b>${compact(p.rent)}</b><span class="muted small num">${toman(p.rent)}</span></div>` : ''}
    </div>
    <div class="grid2" style="margin-top:10px">
      ${info('area', 'متراژ', areaT(p.area))}
      ${info('bed', 'تعداد خواب', p.bedrooms == null ? '—' : p.bedrooms === 0 ? 'بدون اتاق' : fa(p.bedrooms))}
      ${info('stairs', 'طبقه', p.floor == null ? '—' : floorT(p.floor) + (p.totalFloors != null ? ' از ' + fa(p.totalFloors) : ''))}
      ${info('clock', 'سن بنا', p.buildingAge == null ? '—' : p.buildingAge === 0 ? 'نوساز' : fa(p.buildingAge) + ' سال')}
    </div>
    <div class="sec">امکانات</div>
    <div class="am">${AMEN.map(([k, , l, i]) => `<span class="${p[k] ? '' : 'no'}">${ic(p[k] ? i : 'x')}${l}</span>`).join('')}</div>
    <div class="sec">مالک</div>
    <div class="card">
      <div class="row">${ic('person', 'gold')}<span class="grow"><b>${esc(p.ownerName || 'نام مالک ثبت نشده')}</b><br><span class="phone muted">${esc(phoneT(p.ownerPhone))}</span></span>
      ${p.ownerPhone ? `<button class="x" data-act="copyPhone" data-v="${esc(latin(p.ownerPhone))}" aria-label="کپی شماره">${ic('copy')}</button>` : ''}</div>
      ${p.ownerPhone ? `<div class="row" style="margin-top:12px"><a class="btn pri grow" href="tel:${esc(latin(p.ownerPhone))}">${ic('phone')}تماس با مالک</a><a class="btn" href="sms:${esc(latin(p.ownerPhone))}" aria-label="پیامک">${ic('sms')}</a></div>` : ''}
    </div>
    <div class="sec" id="prop-sugs">${ic('person')}پیشنهاد متقاضی${custItems.length ? `<span class="grow"></span><span class="muted small">${fa(custItems.length)} مورد</span>` : ''}</div>
    ${custItems.length
      ? `<div class="cust-sugs">${custItems.map(({ c, fit }) => propCustSugLine(c, fit)).join('')}</div>`
      : `<div class="card">${empty('person', 'متقاضی مناسبی نیست', 'هنوز متقاضی با این شرایط ثبت نشده است.')}</div>`}
    ${p.description ? `<div class="sec">توضیحات</div><div class="card" style="white-space:pre-line;line-height:1.9">${esc(p.description)}</div>` : ''}
    ${p.notes ? `<div class="sec">یادداشت خصوصی</div><div class="card muted" style="white-space:pre-line;line-height:1.9">${esc(p.notes)}</div>` : ''}
    <p class="muted small" style="text-align:center;margin-top:18px">ثبت: ${jdate(p.createdAt)} · آخرین ویرایش: ${jdate(p.updatedAt)}</p>
    <button class="btn ghost block" data-act="shareProp" data-id="${esc(p.id)}">${ic('share')}متن مشخصات برای متقاضی (بدون اطلاعات مالک)</button>
    <button class="btn danger block" data-act="delProp" data-id="${esc(p.id)}" style="margin-top:10px">${ic('del')}حذف ملک</button>`,
    `<button class="btn" data-act="status" data-id="${esc(p.id)}">${ic('swap')}تغییر وضعیت</button><button class="btn pri" data-act="edit" data-id="${esc(p.id)}">${ic('edit')}ویرایش</button>`,
    bmBtn('prop', p.id));
}

/* ----- Add / edit form ----- */
function nextCode() {
  let max = 0;
  for (const p of S.props) { const m = /^KD-(\d+)$/.exec(p.code || ''); if (m) max = Math.max(max, +m[1]); }
  let n = max + 1, c;
  do c = 'KD-' + String(n++).padStart(4, '0'); while (S.props.some(p => p.code === c));
  return c;
}
function newDraft() {
  return { id: null, code: nextCode(), address: '', neighborhood: '', area: null, bedrooms: null, floor: null, totalFloors: null, buildingAge: null, deal: 'rent', price: null, deposit: null, rent: null, hasParking: false, hasElevator: false, hasStorage: false, isFurnished: false, type: 'apartment', ownerName: '', ownerPhone: '', photos: [], description: '', notes: '', status: 'available' };
}
function shForm(sh) {
  const D = sh.draft, err = sh.errors || {};
  const nbs = allNbs();
  const txt = (k, l, ph = '', extra = '') => `<label class="f"><span>${l}</span><input class="in ${err[k] ? 'bad' : ''}" data-s="d" data-k="${k}" value="${esc(D[k])}" placeholder="${esc(ph)}" ${extra}>${err[k] ? `<div class="err-t">${esc(err[k])}</div>` : ''}</label>`;
  const strip = `<div class="strip" id="strip">
    ${S.store?.photosOk ? `<button type="button" class="addph" data-act="addPhoto">${ic('photo')}افزودن عکس</button>` : ''}
    ${D.photos.map((id, i) => `<div>${photoTag(id)}${i === 0 ? '<span class="cover">کاور</span>' : ''}<span class="pa">${i ? `<button type="button" data-act="cover" data-i="${i}" aria-label="کاور شود">${ic('star')}</button>` : ''}<button type="button" data-act="rmPhoto" data-i="${i}" aria-label="حذف عکس">${ic('x')}</button></span></div>`).join('')}
    ${(sh.uploading || 0) > 0 ? `<div class="uploading"><span class="spinner"></span></div>` : ''}
  </div>`;
  const body = `
    ${strip}
    ${S.store?.photosOk ? '' : '<p class="muted small">افزودن عکس در این نما در دسترس نیست.</p>'}
    <div class="sec">اطلاعات پایه</div>
    <div class="lbl" style="margin-top:4px">نوع معامله</div>
    ${segHtml('dDeal', DEAL_KEYS.map(k => [k, DEALS[k].long]), D.deal)}
    <div class="grid2" style="margin-top:12px">${txt('code', 'کد ملک *', '', 'dir="ltr" style="text-align:right"')}
      <label class="f"><span>وضعیت</span><select class="in" data-s="d" data-k="status">${STATUS_KEYS.map(k => `<option value="${k}" ${D.status === k ? 'selected' : ''}>${stLabel(k, D.deal)}</option>`).join('')}</select></label></div>
    <div class="lbl">نوع ملک</div>${chipsHtml(TYPE_KEYS, [D.type], 'd.type', k => TYPES[k].label, k => TYPES[k].icon)}
    <div class="sec">آدرس</div>
    <div class="stack">
      <label class="f"><span>محله</span><input class="in" list="nbList" data-s="d" data-k="neighborhood" value="${esc(D.neighborhood)}" placeholder="انتخاب یا نوشتن نام محله جدید"></label>
      <datalist id="nbList">${nbs.map(n => `<option value="${esc(n)}"></option>`).join('')}</datalist>
      <label class="f"><span>آدرس کامل *</span><textarea class="in ${err.address ? 'bad' : ''}" data-s="d" data-k="address" placeholder="خیابان، کوچه، پلاک، واحد">${esc(D.address)}</textarea>${err.address ? `<div class="err-t">${esc(err.address)}</div>` : ''}</label>
    </div>
    <div class="sec">مالی</div>
    <div class="stack">
      ${D.deal === 'sale' ? moneyIn('price', 'قیمت کل فروش', D.price, 'd') + (err.price ? `<div class="err-t">${esc(err.price)}</div>` : '')
        : moneyIn('deposit', D.deal === 'mortgage' ? 'مبلغ رهن کامل' : 'مبلغ رهن (ودیعه)', D.deposit, 'd') + (err.deposit ? `<div class="err-t">${esc(err.deposit)}</div>` : '')
          + (D.deal === 'rent' ? moneyIn('rent', 'اجاره ماهانه', D.rent, 'd') : '')}
    </div>
    <div class="sec">مشخصات</div>
    <div class="grid2">
      ${numIn('area', 'متراژ', D.area, 'd', 'متر', '', 'dec')}
      ${numIn('bedrooms', 'تعداد خواب', D.bedrooms, 'd', 'اتاق')}
      ${numIn('floor', 'طبقه', D.floor, 'd', '', '۰ = همکف', 'neg')}
      ${numIn('totalFloors', 'تعداد کل طبقات', D.totalFloors, 'd')}
      ${numIn('buildingAge', 'سن بنا', D.buildingAge, 'd', 'سال', '۰ = نوساز')}
    </div>
    ${err.area ? `<div class="err-t">${esc(err.area)}</div>` : ''}${err.floor ? `<div class="err-t">${esc(err.floor)}</div>` : ''}
    <div class="sec">امکانات</div>
    <div class="grid2">${AMEN.map(([k, , l, i]) => togHtml('amen', k, D[k], l, '', i)).join('')}</div>
    <div class="sec">مالک</div>
    <div class="stack">${txt('ownerName', 'نام مالک')}
      ${txt('ownerPhone', 'شماره تماس مالک', '۰۹۱۲۳۴۵۶۷۸۹', 'inputmode="tel" dir="ltr" style="text-align:left"')}</div>
    <div class="sec">توضیحات</div>
    <div class="stack">
      <label class="f"><span>توضیحات ملک</span><textarea class="in" data-s="d" data-k="description">${esc(D.description)}</textarea></label>
      <label class="f"><span>یادداشت خصوصی</span><textarea class="in" data-s="d" data-k="notes" placeholder="مثلاً شرایط مالک، زمان بازدید، کلید">${esc(D.notes)}</textarea></label>
    </div>`;
  return panel(D.id ? 'ویرایش ملک' : 'ثبت ملک جدید', body,
    `<button class="btn" data-act="close">انصراف</button><button class="btn pri" data-act="saveProp" ${sh.saving ? 'disabled' : ''}>${ic('ok')}${D.id ? 'ذخیره تغییرات' : 'ثبت ملک'}</button>`);
}
function refreshStrip() {
  const sh = S.sheet; if (!sh || sh.kind !== 'form') return;
  const tmp = document.createElement('div'); tmp.innerHTML = shForm(sh);
  const s = tmp.querySelector('#strip'), cur = $('#strip'); if (s && cur) cur.replaceWith(s);
}
async function shrink(file) {
  try {
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    return await new Promise(r => c.toBlob(b => r(b || file), 'image/jpeg', 0.82));
  } catch { return file; }
}
async function addPhotos(files) {
  const sh = S.sheet; if (!sh || sh.kind !== 'form') return;
  for (const f of files) {
    if (!f.type.startsWith('image/')) continue;
    sh.uploading = (sh.uploading || 0) + 1; refreshStrip();
    try {
      const id = await retry(async () => S.store.upload(await shrink(f)));
      sh.draft.photos.push(id); sh.added.push(id); sh.dirty = true;
    } catch (e) { toast('بارگذاری عکس ناموفق بود: ' + errText(e), true); }
    sh.uploading--; refreshStrip();
  }
}
function validate(D) {
  const e = {};
  const code = latin(D.code.trim());
  const addr = addrKey(D.address);
  const ph = phoneKey(D.ownerPhone);
  if (!D.code.trim()) e.code = 'کد ملک الزامی است';
  else if (S.props.some(p => p.code === code && p.id !== D.id)) e.code = 'این کد از قبل ثبت شده است';
  if (!D.address.trim()) e.address = 'آدرس الزامی است';
  else {
    const sameAd = S.props.find(p => p.id !== D.id && addrKey(p.address) === addr && (
      (ph && phoneKey(p.ownerPhone) === ph) ||
      (!ph && p.deal === D.deal && (p.deposit || 0) === (D.deposit || 0) && (p.rent || 0) === (D.rent || 0) && (p.area ?? null) === (D.area ?? null))
    ));
    if (sameAd) e.address = 'این آگهی از قبل ثبت شده است' + (sameAd.code ? ' (کد ' + fa(sameAd.code) + ')' : '');
  }
  if (D.deal === 'sale' && !D.price) e.price = 'قیمت فروش را وارد کنید';
  if (D.deal === 'mortgage' && !D.deposit) e.deposit = 'مبلغ رهن کامل را وارد کنید';
  if (D.area != null && D.area <= 0) e.area = 'متراژ نامعتبر است';
  if (D.floor != null && D.totalFloors != null && D.floor > D.totalFloors) e.floor = 'طبقه از تعداد کل طبقات بیشتر است';
  if (ph && ph.length < 7) e.ownerPhone = 'شماره کامل نیست';
  return e;
}
async function saveDraft() {
  const sh = S.sheet, D = sh.draft;
  const errors = validate(D);
  if (Object.keys(errors).length) { sh.errors = errors; renderSheet(true); toast('لطفاً موارد مشخص‌شده را کامل کنید.', true); return; }
  const now = Date.now(), old = D.id ? byId(D.id) : null;
  const p = {
    id: D.id || rid('p'), code: latin(D.code.trim()), address: D.address.trim(), neighborhood: D.neighborhood.trim(),
    area: D.area, bedrooms: D.bedrooms, floor: D.floor, totalFloors: D.totalFloors, buildingAge: D.buildingAge,
    deal: D.deal, price: D.deal === 'sale' ? (D.price || null) : null,
    deposit: D.deal === 'sale' ? 0 : (D.deposit || 0), rent: D.deal === 'rent' ? (D.rent || 0) : 0,
    hasParking: !!D.hasParking, hasElevator: !!D.hasElevator, hasStorage: !!D.hasStorage, isFurnished: !!D.isFurnished,
    type: D.type, ownerName: D.ownerName.trim(), ownerPhone: latin(D.ownerPhone).replace(/[^\d+]/g, ''),
    photos: [...D.photos], description: D.description.trim(), notes: D.notes.trim(), status: D.status,
    createdAt: old?.createdAt || now, updatedAt: now,
  };
  sh.saving = true; renderSheet(true);
  try {
    await retry(() => S.store.saveProp(p));
    if (p.neighborhood && !S.nbs.includes(p.neighborhood)) { S.nbs = [...S.nbs, p.neighborhood]; persistSettings(); }
    if (old) (old.photos || []).filter(x => !p.photos.includes(x)).forEach(x => S.store.delPhoto(x));
    sh.added.filter(x => !p.photos.includes(x)).forEach(x => S.store.delPhoto(x));
    upsertLocal(p);
    toast(old ? 'تغییرات ذخیره شد' : 'ملک ' + fa(p.code) + ' ثبت شد');
    S.sheet = { kind: 'details', arg: p.id }; renderSheet();
  } catch (e) { sh.saving = false; renderSheet(true); toast(errText(e), true); }
}
function upsertLocal(p) { const i = S.props.findIndex(x => x.id === p.id); if (i >= 0) S.props[i] = p; else S.props.push(p); render(); }
async function cancelForm() {
  const sh = S.sheet;
  if (sh.dirty && !(await confirmBox('خروج بدون ذخیره؟', 'تغییرات این فرم ذخیره نشده‌اند و از بین می‌روند.', 'خروج', true))) return;
  sh.added.forEach(x => S.store.delPhoto(x));
  if (sh.draft.id) { S.sheet = { kind: 'details', arg: sh.draft.id }; renderSheet(); } else closeSheet();
}

/* ----- Filter sheet ----- */
function shFilter(sh) {
  const f = sh.draft, nbs = allNbs();
  const body = `
        <div class="lbl">موقعیت</div>
    <div class="search">${ic('search')}<input class="in" data-s="f" data-k="query" value="${esc(f.query)}" placeholder="جستجو در آدرس، خیابان، کد، مالک"></div>
    <div class="lbl">محله <small>هر کدام از موارد انتخاب‌شده</small></div>
    ${nbs.length ? chipsHtml(nbs, f.neighborhoods, 'f.neighborhoods', x => x) : '<p class="muted small">هنوز محله‌ای ثبت نشده است.</p>'}
    <div class="lbl">نوع معامله <small>بدون انتخاب: همه</small></div>
    ${chipsHtml(DEAL_KEYS, f.deals, 'f.deals', k => DEALS[k].label, k => DEALS[k].icon)}
    <div class="lbl">مالی <small>مبالغ به تومان</small></div>
    ${!f.deals.length || f.deals.includes('sale') ? `<div class="grid2">${moneyIn('minPrice', 'حداقل قیمت فروش', f.minPrice, 'f')}${moneyIn('maxPrice', 'حداکثر قیمت فروش', f.maxPrice, 'f')}</div>` : ''}
    ${!f.deals.length || f.deals.some(d => d !== 'sale') ? `<div class="grid2" style="margin-top:10px">${moneyIn('minDeposit', 'حداقل رهن', f.minDeposit, 'f')}${moneyIn('maxDeposit', 'حداکثر رهن', f.maxDeposit, 'f')}
      ${f.deals.length === 1 && f.deals[0] === 'mortgage' ? '' : moneyIn('minRent', 'حداقل اجاره', f.minRent, 'f') + moneyIn('maxRent', 'حداکثر اجاره', f.maxRent, 'f')}</div>` : ''}
    <div class="lbl">مشخصات ملک</div>
    <div class="grid2">${numIn('minArea', 'حداقل متراژ', f.minArea, 'f', 'متر', '', 'dec')}${numIn('maxArea', 'حداکثر متراژ', f.maxArea, 'f', 'متر', '', 'dec')}
      ${numIn('minFloor', 'از طبقه', f.minFloor, 'f', '', '۰ = همکف', 'neg')}${numIn('maxFloor', 'تا طبقه', f.maxFloor, 'f', '', '', 'neg')}
      ${numIn('maxBuildingAge', 'حداکثر سن بنا', f.maxBuildingAge, 'f', 'سال')}</div>
    <div class="lbl">تعداد خواب</div>${chipsHtml(BEDS, f.bedrooms, 'f.bedrooms', bedLabel)}
    <div class="lbl">نوع ملک</div>${chipsHtml(TYPE_KEYS, f.types, 'f.types', k => TYPES[k].label, k => TYPES[k].icon)}
    <div class="lbl">امکانات <small>موارد روشن الزامی هستند</small></div>
    <div class="grid2">${AMEN.map(([, k, l, i]) => togHtml('fTog', k, f[k], l, '', i)).join('')}</div>
    <div class="lbl">وضعیت <small>بدون انتخاب: همه به‌جز بایگانی</small></div>
    ${chipsHtml(STATUS_KEYS, f.statuses, 'f.statuses', k => STATUS[k].label, k => STATUS[k].icon)}
    <div class="lbl">مرتب‌سازی</div>
    ${chipsHtml(sortKeys(f), [f.sort], 'f.sort', k => SORTS[k])}
`; 
  return panel('فیلتر پیشرفته', body,
    `<button class="btn" data-act="fClear">پاک کردن همه</button><button class="btn pri" data-act="fApply" id="fApply">نمایش ${group(countF(S.props, f))} ملک</button>`);
}
function updateFilterCount() {
  const b = $('#fApply');
  if (!b || !S.sheet) return;
  if (S.sheet.kind === 'filter') b.textContent = 'نمایش ' + group(countF(S.props, S.sheet.draft)) + ' ملک';
  else if (S.sheet.kind === 'custFilter') {
    const draft = S.sheet.draft, q = S.custQuery || '', cur = S.custDealTab || '';
    const n = S.customers.filter(c => customerMatchQ(c, q) && matchesCustList(c, draft) && (!cur || (c.deals[0] || 'rent') === cur)).length;
    b.textContent = 'نمایش ' + group(n) + ' متقاضی';
  }
}
function shCustFilter(sh) {
  const f = sh.draft, nbs = allNbs(), deal = S.custDealTab || '';
  const body = `
    <div class="lbl">محله مورد نظر <small>هر کدام از موارد انتخاب‌شده</small></div>
    ${nbs.length ? chipsHtml(nbs, f.neighborhoods, 'f.neighborhoods', x => x) : '<p class="muted small">هنوز محله‌ای ثبت نشده است.</p>'}
    <div class="lbl">بودجه متقاضی <small>سقف اعلام‌شده</small></div>
    ${!deal || deal === 'sale' ? `<div class="grid2">${moneyIn('minPrice', 'بودجه خرید از', f.minPrice, 'f')}${moneyIn('maxPrice', 'بودجه خرید تا', f.maxPrice, 'f')}</div>` : ''}
    ${!deal || deal !== 'sale' ? `<div class="grid2" style="margin-top:10px">${moneyIn('minDeposit', 'سقف رهن از', f.minDeposit, 'f')}${moneyIn('maxDeposit', 'سقف رهن تا', f.maxDeposit, 'f')}
      ${deal === 'mortgage' ? '' : moneyIn('minRent', 'سقف اجاره از', f.minRent, 'f') + moneyIn('maxRent', 'سقف اجاره تا', f.maxRent, 'f')}</div>` : ''}
    <div class="lbl">متراژ مورد نظر</div>
    <div class="grid2">${numIn('minArea', 'حداقل متراژ', f.minArea, 'f', 'متر', '', 'dec')}${numIn('maxArea', 'حداکثر متراژ', f.maxArea, 'f', 'متر', '', 'dec')}</div>
    <div class="lbl">تعداد خواب</div>${chipsHtml(BEDS, f.bedrooms, 'f.bedrooms', bedLabel)}
    <div class="lbl">نوع ملک</div>${chipsHtml(TYPE_KEYS, f.types, 'f.types', k => TYPES[k].label, k => TYPES[k].icon)}
    <div class="lbl">امکانات الزامی <small>متقاضی این موارد را خواسته</small></div>
    <div class="grid2">${AMEN.map(([, k, l, i]) => togHtml('fTog', k, f[k], l, '', i)).join('')}</div>`;
  const n = S.customers.filter(c => customerMatchQ(c, S.custQuery || '') && matchesCustList(c, f) && (!deal || (c.deals[0] || 'rent') === deal)).length;
  return panel('فیلتر متقاضی‌ها', body,
    `<button class="btn" data-act="fClear">پاک کردن همه</button><button class="btn pri" data-act="fApply" id="fApply">نمایش ${group(n)} متقاضی</button>`);
}

/* ================= Backup ================= */
const FORMAT = 'khorramdarreh-estate-backup';
async function blobToDataUrl(b) { return new Promise((r, j) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.onerror = () => j(fr.error); fr.readAsDataURL(b); }); }
async function buildBackup(withPhotos) {
  const payload = {
    format: FORMAT, formatVersion: 1, schemaVersion: 1, app: 'فایل‌یاب املاک خرمدره (وب)',
    exportedAt: new Date().toISOString(), includesPhotos: !!withPhotos, neighborhoods: S.nbs,
    customers: S.customers.map(c => structuredClone(c)),
    bookmarks: pruneBookmarks(S.bookmarks),
    properties: S.props.map(p => ({
      code: p.code, address: p.address, neighborhood: p.neighborhood, area: p.area ?? null, bedrooms: p.bedrooms ?? null,
      floor: p.floor ?? null, totalFloors: p.totalFloors ?? null, buildingAge: p.buildingAge ?? null, deal: p.deal, price: p.price ?? null, deposit: p.deposit, rent: p.rent,
      hasParking: !!p.hasParking, hasElevator: !!p.hasElevator, hasStorage: !!p.hasStorage, isFurnished: !!p.isFurnished,
      type: p.type, ownerName: p.ownerName || '', ownerPhone: p.ownerPhone || '', photos: p.photos || [],
      description: p.description || '', notes: p.notes || '', status: p.status,
      createdAt: new Date(p.createdAt || Date.now()).toISOString(), updatedAt: new Date(p.updatedAt || Date.now()).toISOString(),
    })),
  };
  if (withPhotos) {
    payload.photoData = {};
    for (const p of S.props) for (const id of p.photos || []) {
      try { const r = await fetch(S.store.url(id)); if (r.ok) payload.photoData[id] = await blobToDataUrl(await r.blob()); } catch { /* skip */ }
    }
  }
  return payload;
}
function stamp() { const d = new Date(), t = n => String(n).padStart(2, '0'); return `${d.getFullYear()}${t(d.getMonth() + 1)}${t(d.getDate())}_${t(d.getHours())}${t(d.getMinutes())}`; }
async function makeBackupFile(withPhotos) {
  const data = JSON.stringify(await buildBackup(withPhotos));
  return new File([data], `backup_khorramdarreh_${stamp()}${withPhotos ? '' : '_nophotos'}.json`, { type: 'application/json' });
}
async function markBackedUp() { S.lastBackup = Date.now(); try { localStorage.setItem('lastBackup', String(S.lastBackup)); } catch { } }
async function exportBackup(withPhotos) {
  toast(withPhotos ? 'در حال آماده‌سازی پشتیبان همراه عکس‌ها…' : 'در حال آماده‌سازی پشتیبان…');
  try {
    const file = await makeBackupFile(withPhotos);
    const url = URL.createObjectURL(file);
    const a = document.createElement('a'); a.href = url; a.download = file.name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    await markBackedUp(); banner(''); render(); toast('فایل پشتیبان دانلود شد (پوشه Download)');
  } catch { toast('پشتیبان ساخته نشد', true); }
}
async function shareBackup() {
  try {
    const file = await makeBackupFile(true);
    if (!navigator.canShare?.({ files: [file] })) { toast('ارسال فایل در این مرورگر پشتیبانی نمی‌شود؛ از دکمه دانلود استفاده کنید.', true); return; }
    await navigator.share({ files: [file], title: 'پشتیبان فایل‌یاب املاک خرمدره' });
    await markBackedUp(); render();
  } catch (e) { if (e?.name !== 'AbortError') toast('ارسال انجام نشد؛ از دکمه دانلود استفاده کنید.', true); }
}

/** Validates a backup object; returns {props, nbs, errors, warnings, photoData}. */
function parseBackup(j) {
  if (!j || typeof j !== 'object' || Array.isArray(j)) throw new Error('ساختار فایل پشتیبان نامعتبر است.');
  if (j.format !== FORMAT) throw new Error('این فایل، پشتیبانِ «فایل‌یاب املاک خرمدره» نیست.');
  if (typeof j.formatVersion !== 'number' || j.formatVersion > 1) throw new Error('نسخه فایل پشتیبان جدیدتر از برنامه است.');
  if (!Array.isArray(j.properties)) throw new Error('فهرست املاک در فایل پشتیبان پیدا نشد.');
  const errors = [], warnings = [], props = [], seen = new Set();
  const photoData = j.photoData && typeof j.photoData === 'object' ? j.photoData : {};
  j.properties.forEach((m, i) => {
    const where = (c) => `ردیف ${fa(i + 1)}${c ? '، کد ' + c : ''}: `;
    if (!m || typeof m !== 'object') { errors.push(where() + 'رکورد نامعتبر است.'); return; }
    const code = typeof m.code === 'string' ? m.code.trim() : '';
    try {
      if (!code) throw 'کد ملک ندارد.';
      if (typeof m.address !== 'string' || !m.address.trim()) throw 'آدرس ندارد.';
      const money = k => { const v = m[k]; if (v == null) return 0; if (typeof v !== 'number' || v < 0 || v !== Math.round(v)) throw `مقدار «${k}» نامعتبر است.`; return v; };
      const opt = (k, dec) => { const v = m[k]; if (v == null) return null; if (typeof v !== 'number') throw `مقدار «${k}» عدد نیست.`; return dec ? v : Math.trunc(v); };
      const area = opt('area', true); if (area != null && area <= 0) throw 'متراژ نامعتبر است.';
      let type = m.type == null ? 'apartment' : m.type;
      if (!TYPES[type]) { warnings.push(where(code) + 'نوع ملک ناشناخته؛ «سایر» در نظر گرفته شد.'); type = 'other'; }
      let status = m.status == null ? 'available' : m.status;
      if (!STATUS[status]) { warnings.push(where(code) + 'وضعیت ناشناخته؛ «قابل اجاره» در نظر گرفته شد.'); status = 'available'; }
      const photos = (Array.isArray(m.photos) ? m.photos : []).filter(x => typeof x === 'string' && x);
      const keep = photos.filter(x => photoData[x] || byPhotoExists(x));
      if (keep.length < photos.length) warnings.push(where(code) + `${fa(photos.length - keep.length)} عکس در فایل نبود؛ حذف شد.`);
      const d = k => { const t = Date.parse(m[k]); return Number.isFinite(t) ? t : Date.now(); };
      const p = {
        code, address: m.address.trim(), neighborhood: typeof m.neighborhood === 'string' ? m.neighborhood.trim() : '',
        area, bedrooms: opt('bedrooms'), floor: opt('floor'), totalFloors: opt('totalFloors'), buildingAge: opt('buildingAge'),
        deposit: money('deposit'), rent: money('rent'), price: m.price == null ? null : money('price'), deal: m.deal,
        hasParking: m.hasParking === true, hasElevator: m.hasElevator === true, hasStorage: m.hasStorage === true, isFurnished: m.isFurnished === true,
        type, status, ownerName: String(m.ownerName ?? ''), ownerPhone: String(m.ownerPhone ?? ''), photos: keep,
        description: String(m.description ?? ''), notes: String(m.notes ?? ''), createdAt: d('createdAt'), updatedAt: d('updatedAt'),
      };
      if (m.deal != null && !DEALS[m.deal]) warnings.push(where(code) + 'نوع معامله ناشناخته؛ از روی مبالغ تعیین شد.');
      Object.assign(p, normProp(p));
      if (seen.has(code)) { errors.push(where(code) + 'کد تکراری در فایل؛ رد شد.'); return; }
      seen.add(code); props.push(p);
    } catch (msg) { errors.push(where(code) + (typeof msg === 'string' ? msg : 'داده‌های رکورد خوانا نیست.')); }
  });
  const nbs = [...new Set((Array.isArray(j.neighborhoods) ? j.neighborhoods : []).filter(n => typeof n === 'string' && n.trim()).map(n => n.trim()))];
  const customers = (Array.isArray(j.customers) ? j.customers : [])
    .filter(x => x && typeof x === 'object' && typeof x.name === 'string' && x.name.trim())
    .map(x => newCustomer({ ...structuredClone(x), id: x.id || rid('c'), name: x.name.trim(), phone: String(x.phone ?? ''), createdAt: x.createdAt || Date.now(), updatedAt: x.updatedAt || Date.now() }));
  const legacySaved = (Array.isArray(j.savedFilters) ? j.savedFilters : [])
    .filter(x => x && typeof x === 'object' && typeof x.name === 'string' && x.name.trim())
    .map(legacyCustomer);
  return {
    props, nbs, customers: customers.length ? customers : legacySaved, errors, warnings, photoData,
    bookmarks: normBookmarks(j.bookmarks),
    exportedAt: Date.parse(j.exportedAt) || null,
  };
}
const byPhotoExists = id => S.props.some(p => (p.photos || []).includes(id));
async function dataUrlToBlob(u) { const r = await fetch(u); return r.blob(); }

async function importFile(file) {
  let parsed;
  try { parsed = parseBackup(JSON.parse(await file.text())); }
  catch (e) { toast(e instanceof SyntaxError ? 'محتوای فایل JSON معتبر نیست.' : e.message, true); return; }
  const { props, nbs, customers, errors, warnings, photoData, bookmarks, exportedAt } = parsed;
  const nPh = Object.keys(photoData).length;
  const issues = [...errors, ...warnings].slice(0, 30);
  const hasData = props.length > 0 || customers.length > 0 || nbs.length > 0;
  const mode = await dialog('بازیابی پشتیبان', `
    <p>${esc(file.name)}${exportedAt ? ' · ' + jdate(exportedAt) : ''}</p>
    <p style="color:var(--ok)">${group(props.length)} ملک معتبر · ${group(nPh)} عکس · ${group(nbs.length)} محله · ${group(customers.length)} متقاضی</p>
    ${errors.length ? `<p style="color:var(--err)">${group(errors.length)} رکورد نامعتبر (وارد نمی‌شود)</p>` : ''}
    ${warnings.length ? `<p style="color:var(--res)">${group(warnings.length)} هشدار</p>` : ''}
    ${issues.length ? `<pre class="copy" style="max-height:140px">${esc(issues.join('\n'))}</pre>` : ''}
    <p class="small">• «ادغام»: املاک و متقاضیان فعلی می‌مانند؛ مورد تکراری از پشتیبان جایگزین/به‌روز می‌شود.<br>• «جایگزینی کامل»: همه املاک و متقاضیان فعلی پاک و با پشتیبان جایگزین می‌شوند.</p>`,
    hasData ? [{ label: 'انصراف', cls: 'ghost', value: null }, { label: 'جایگزینی کامل', cls: 'danger', value: 'replace' }, { label: 'ادغام', cls: 'pri', value: 'merge' }]
      : [{ label: 'بستن', cls: 'ghost', value: null }]);
  if (!mode) return;
  if (mode === 'replace') {
    const ok = await dialog('جایگزینی کامل؟', `<p>همه ${group(S.props.length)} ملک و ${group(S.customers.length)} متقاضی فعلی پاک و با ${group(props.length)} ملک و ${group(customers.length)} متقاضی پشتیبان جایگزین می‌شود. اگر از اطلاعات فعلی پشتیبان ندارید، اول پشتیبان بگیرید.</p>`,
      [{ label: 'انصراف', cls: 'ghost', value: false }, { label: 'اول پشتیبان بگیر', cls: '', onClick: () => exportBackup(true) }, { label: 'جایگزین کن', cls: 'danger', value: true }]);
    if (!ok) return;
  }
  toast('در حال بازیابی… لطفاً صفحه را نبندید');
  const map = {};
  let photosDone = 0;
  for (const [oldId, url] of Object.entries(photoData)) {
    if (!props.some(p => p.photos.includes(oldId))) continue;
    try { map[oldId] = await retry(async () => S.store.upload(await dataUrlToBlob(url))); photosDone++; } catch { /* dropped below */ }
  }
  let ins = 0, upd = 0, failed = 0;
  const keepIds = new Set();
  for (const p of props) {
    p.photos = p.photos.map(x => map[x] || (byPhotoExists(x) ? x : null)).filter(Boolean);
    const ex = S.props.find(x => x.code === p.code);
    p.id = ex ? ex.id : rid('p'); keepIds.add(p.id);
    try { await retry(() => S.store.saveProp(p)); ex ? upd++ : ins++; upsertQuiet(p); } catch { failed++; }
  }
  if (mode === 'replace') {
    for (const old of [...S.props]) if (!keepIds.has(old.id)) {
      try { await retry(() => S.store.delProp(old.id)); S.props = S.props.filter(x => x.id !== old.id); } catch { failed++; }
    }
    S.nbs = nbs;
    S.customers = customers;
    S.bookmarks = normBookmarks(bookmarks);
    S.custSel = customers[0]?.id || null;
  } else {
    S.nbs = [...new Set([...S.nbs, ...nbs])];
    const byKey = new Map(S.customers.map(c => [`${c.name}|${c.phone}`, c]));
    for (const c of customers) byKey.set(`${c.name}|${c.phone}`, c);
    S.customers = [...byKey.values()];
    S.bookmarks = {
      props: [...new Set([...S.bookmarks.props, ...(bookmarks.props || [])])],
      customers: [...new Set([...S.bookmarks.customers, ...(bookmarks.customers || [])])],
    };
    S.custSel = S.custSel && byCustId(S.custSel) ? S.custSel : (S.customers[0]?.id || null);
  }
  S.bookmarks = pruneBookmarks(S.bookmarks);
  await persistSettings();
  S.filter = F0(); render();
  toast(`بازیابی انجام شد: ${group(ins)} ملک جدید، ${group(upd)} به‌روز، ${group(photosDone)} عکس، ${group(customers.length)} متقاضی${failed ? ` · ${group(failed)} مورد ناموفق` : ''}`, failed > 0);
}
function upsertQuiet(p) { const i = S.props.findIndex(x => x.id === p.id); if (i >= 0) S.props[i] = p; else S.props.push(p); }

/* ================= Events ================= */
function setTab(t) { S.tab = t; if (location.hash.slice(1) !== t) history.replaceState(null, '', '#' + t); window.scrollTo(0, 0); render(); }
document.querySelector('.tabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) setTab(b.dataset.tab); });
window.addEventListener('hashchange', () => { const h = location.hash.slice(1); if (['dashboard', 'properties', 'customer', 'settings'].includes(h) && h !== S.tab) { S.tab = h; render(); } });

function toggleIn(arr, v) { return arr.includes(v) ? arr.filter(x => x !== v) : [...arr, v]; }
function chipValue(g, raw) { return /bedrooms$/.test(g) ? +raw : raw; }

document.addEventListener('click', async e => {
  const a = e.target.closest('[data-act]');
  if (!a || a.disabled) return;
  if (e.target.closest('[data-stop]')) return; // tel links inside cards
  const act = a.dataset.act, id = a.dataset.id, i = +a.dataset.i;
  const sh = S.sheet;
  switch (act) {
    case 'tab': setTab(a.dataset.t); break;
    case 'bookmarks': openSheet('bookmarks'); break;
    case 'toggleBm': await toggleBookmark(a.dataset.kind, id); break;
    case 'new': openSheet('form', null, { draft: newDraft(), added: [] }); break;
    case 'open': {
      openSheet('details', id, { focus: a.dataset.focus || '' });
      if (a.dataset.focus === 'sugs') {
        requestAnimationFrame(() => {
          const box = sheetEl.querySelector('.panel-b');
          const target = sheetEl.querySelector('#prop-sugs');
          if (box && target) box.scrollTo({ top: Math.max(0, target.offsetTop - 8), behavior: 'smooth' });
        });
      }
      break;
    }
    case 'close':
      if (sh?.kind === 'form') await cancelForm();
      else if (sh?.kind === 'custForm' && sh.dirty && !(await confirmBox('خروج بدون ذخیره؟', 'تغییرات متقاضی ذخیره نشده‌اند و از بین می‌روند.', 'خروج', true))) break;
      else closeSheet();
      break;
    case 'edit': {
      const p = byId(id); if (!p) break;
      openSheet('form', null, { added: [], draft: { ...p, photos: [...(p.photos || [])], price: p.price ?? null, ownerPhone: fa(p.ownerPhone || ''), description: p.description || '', notes: p.notes || '', ownerName: p.ownerName || '' } });
      break;
    }
    case 'goList': S.filter = { ...F0(), statuses: a.dataset.st ? [a.dataset.st] : [], deals: a.dataset.deal ? [a.dataset.deal] : [] }; setTab('properties'); break;
    case 'goNb': {
      const nb = a.dataset.nb || '';
      S.filter = { ...F0(), neighborhoods: nb ? [nb] : [] };
      setTab('properties');
      break;
    }
    case 'custQuick': S.custDealTab = a.dataset.deal || ''; setTab('customer'); break;
    case 'custTab': S.custDealTab = a.dataset.v || ''; S._keepScroll = true; render(); break;
    case 'filters': openSheet('filter', null, { draft: structuredClone(S.filter) }); break;
    case 'rmF': { const d = describe(S.filter)[i]; if (d) { S.filter = { ...S.filter, ...d[1] }; S._keepScroll = true; render(); } break; }
    case 'clearF': S.filter = { ...F0(), sort: S.filter.sort, deals: S.filter.deals }; render(); break;
    case 'chip': {
      const [scope, key] = a.dataset.g.split('.'), v = chipValue(a.dataset.g, a.dataset.v);
      if (scope === 'd') { sh.draft[key] = v; sh.dirty = true; renderSheet(true); }
      else if (scope === 'f') { const f = sh.draft; if (key === 'sort') f.sort = v; else f[key] = toggleIn(f[key], v); if (!sortKeys(f).includes(f.sort)) f.sort = 'newest'; renderSheet(true); }
      else if (scope === 'c' && sh?.kind === 'custForm') { const f = sh.draft; if (key === 'amen') f[v] = !f[v]; else f[key] = toggleIn(f[key], v); sh.dirty = true; renderSheet(true); }
      break;
    }
    case 'fTog': sh.draft[a.dataset.k] = !sh.draft[a.dataset.k]; renderSheet(true); break;
    case 'fClear':
      if (sh?.kind === 'custFilter') { sh.draft = F0(); renderSheet(true); }
      else { sh.draft = { ...F0(), sort: sh.draft.sort, deals: sh.draft.deals }; renderSheet(true); }
      break;
    case 'fApply':
      if (sh?.kind === 'custFilter') { S.custFilter = sh.draft; closeSheet(); render(); }
      else { S.filter = sh.draft; closeSheet(); render(); }
      break;
    case 'custFilters': openSheet('custFilter', null, { draft: structuredClone(S.custFilter) }); break;
    case 'rmCustF': { const d = custDescribe()[i]; if (d) { S.custFilter = { ...S.custFilter, ...d[1] }; S._keepScroll = true; render(); } break; }
    case 'clearCustF': S.custFilter = F0(); render(); break;
    case 'newCust': openSheet('custForm', null, { draft: newCustomer() }); break;
    case 'custOpen': {
      S.custSel = id;
      openSheet('custDetails', id, { focus: a.dataset.focus || '' });
      if (a.dataset.focus === 'sugs') {
        requestAnimationFrame(() => {
          const box = sheetEl.querySelector('.panel-b');
          const target = sheetEl.querySelector('#cust-sugs');
          if (box && target) box.scrollTo({ top: Math.max(0, target.offsetTop - 8), behavior: 'smooth' });
        });
      }
      break;
    }
    case 'custSave': {
      const D = sh?.draft;
      if (!D) break;
      const name = (D.name || '').trim();
      const phone = latin(D.phone || '').replace(/[^\d+]/g, '');
      if (!name) { toast('نام متقاضی را وارد کنید', true); break; }
      const ph = phoneKey(phone);
      const nameN = norm(name);
      const dup = S.customers.find(x => x.id !== D.id && (
        (ph && phoneKey(x.phone) === ph) ||
        (!ph && norm(x.name) === nameN && (x.deals?.[0] || 'rent') === (D.deals?.[0] || 'rent'))
      ));
      if (dup) {
        toast(ph ? 'متقاضی با این شماره از قبل ثبت شده است' : 'متقاضی با این نام از قبل ثبت شده است', true);
        break;
      }
      const wasEdit = !!D.id;
      const now = Date.now();
      const c = newCustomer({ ...D, id: D.id || rid('c'), name, phone, updatedAt: now, createdAt: D.createdAt || now });
      S.customers = [c, ...S.customers.filter(x => x.id !== c.id)];
      S.custSel = c.id;
      await persistSettings();
      S.sheet = { kind: 'custDetails', arg: c.id }; renderSheet(); render();
      toast(wasEdit ? 'متقاضی به‌روز شد' : 'متقاضی ثبت شد');
      break;
    }
    case 'custEdit': { const c = byCustId(id); if (!c) break; openSheet('custForm', id, { draft: newCustomer(c) }); break; }
    case 'custDel': {
      const c = byCustId(id); if (!c) break;
      if (!(await confirmBox('حذف متقاضی', `متقاضی «${customerLabel(c)}» حذف شود؟`, 'حذف', true))) break;
      S.customers = S.customers.filter(x => x.id !== c.id);
      S.bookmarks = { ...S.bookmarks, customers: S.bookmarks.customers.filter(x => x !== c.id) };
      if (S.custSel === c.id) S.custSel = S.customers[0]?.id || null;
      await persistSettings(); closeSheet(); render(); break;
    }
    case 'custRes': if (sh?.kind === 'custForm') { sh.draft.statuses = sh.draft.statuses.includes('reserved') ? ['available'] : ['available', 'reserved']; renderSheet(true); } break;
    case 'custShare': {
      const c = byCustId(id || S.custSel); if (!c) { toast('ابتدا یک متقاضی را انتخاب کنید', true); break; }
      const res = customerMatches(c);
      const t = `فایل‌های پیشنهادی برای ${customerLabel(c)} (${DEALS[c.deals[0] || 'rent'].cust}):\n` + res.map(p => `\n▫️ کد ${fa(p.code)} · ${TYPES[p.type]?.label || ''}${p.neighborhood ? ' · ' + p.neighborhood : ''}\n   ${p.deal === 'sale' ? 'قیمت ' + (p.price == null ? '—' : compact(p.price)) : p.deal === 'mortgage' ? 'رهن کامل ' + compact(p.deposit) : 'رهن ' + compact(p.deposit) + ' · اجاره ' + compact(p.rent)}${p.area != null ? ' · ' + areaT(p.area) : ''}${p.bedrooms != null ? ' · ' + fa(p.bedrooms) + ' خواب' : ''}`).join('\n');
      copyText(t, 'فهرست برای متقاضی'); break;
    }
    case 'shareProp': {
      const p = byId(id); if (!p) break;
      const am = AMEN.filter(x => p[x[0]]).map(x => x[2]);
      const t = [`🏠 ${TYPES[p.type]?.label || ''} ${DEALS[p.deal].label} — کد ${fa(p.code)}`, p.neighborhood && `📍 محله: ${p.neighborhood}`, moneyText(p), p.area != null && `📐 متراژ: ${areaT(p.area)}`,
        p.bedrooms != null && `🛏 ${fa(p.bedrooms)} خواب`, p.floor != null && `🏢 ${floorT(p.floor)}${p.totalFloors != null ? ' از ' + fa(p.totalFloors) : ''}`,
        am.length && `✨ ${am.join('، ')}`, p.description && '\n' + p.description].filter(Boolean).join('\n');
      copyText(t, 'مشخصات برای متقاضی'); break;
    }
    case 'copyPhone': navigator.clipboard?.writeText(a.dataset.v).then(() => toast('شماره کپی شد'), () => toast('کپی نشد', true)); break;
    case 'status': {
      const p = byId(id); if (!p) break;
      const s = await dialog('تغییر وضعیت', '', [...STATUS_KEYS.map(k => ({ label: stLabel(k, p.deal) + (k === p.status ? ' ✓' : ''), cls: k === p.status ? 'pri' : '', value: k }))]);
      if (!s || s === p.status) break;
      const np = { ...p, status: s, updatedAt: Date.now() };
      try { await retry(() => S.store.saveProp(np)); upsertLocal(np); renderSheet(true); toast('وضعیت به «' + stLabel(s, p.deal) + '» تغییر کرد'); } catch (er) { toast(errText(er), true); }
      break;
    }
    case 'delProp': {
      const p = byId(id); if (!p) break;
      if (!(await confirmBox('حذف ملک ' + fa(p.code), 'این ملک و همه عکس‌هایش برای همیشه حذف می‌شوند و قابل بازگشت نیستند.\nاگر فقط از دسترس خارج شده، بهتر است آن را «بایگانی» کنید.', 'حذف دائمی', true))) break;
      try {
        await retry(() => S.store.delProp(p.id)); (p.photos || []).forEach(x => S.store.delPhoto(x));
        S.props = S.props.filter(x => x.id !== p.id);
        S.bookmarks = { ...S.bookmarks, props: S.bookmarks.props.filter(x => x !== p.id) };
        await persistSettings();
        closeSheet(); render(); toast('ملک حذف شد');
      } catch (er) { toast(errText(er), true); }
      break;
    }
    case 'viewer': openViewer(byId(S.sheet.arg)?.photos || [], i); break;
    case 'closeViewer': document.querySelector('.viewer')?.remove(); break;
    case 'vPrev': case 'vNext': { const g = document.querySelector('.viewer .gal'); g.scrollBy({ left: (act === 'vNext' ? -1 : 1) * g.clientWidth, behavior: 'smooth' }); break; }
    case 'addPhoto': $('#photoInput').click(); break;
    case 'cover': { const ph = sh.draft.photos; ph.unshift(ph.splice(i, 1)[0]); sh.dirty = true; refreshStrip(); break; }
    case 'rmPhoto': sh.draft.photos.splice(i, 1); sh.dirty = true; refreshStrip(); break;
    case 'dDeal': sh.draft.deal = a.dataset.v; sh.dirty = true; renderSheet(true); break;
    case 'dealTab': { const v = a.dataset.v; S.filter = { ...S.filter, deals: v ? [v] : [] }; if (!sortKeys(S.filter).includes(S.filter.sort)) S.filter.sort = 'newest'; render(); break; }
    case 'custDeal': { const v = a.dataset.v; if (sh?.kind === 'custForm') { sh.draft = newCustomer({ ...sh.draft, deals: [v], maxPrice: null, maxDeposit: null, maxRent: null, sort: v === 'sale' ? 'price_asc' : 'deposit_asc' }); renderSheet(true); } break; }
    case 'amen': sh.draft[a.dataset.k] = !sh.draft[a.dataset.k]; sh.dirty = true; a.classList.toggle('on'); break;
    case 'saveProp': saveDraft(); break;
    case 'nbAdd': {
      const n = await promptBoxSafe('افزودن محله', '', 'نام محله'); if (!n) break;
      if (S.nbs.includes(n)) { toast('این محله قبلاً ثبت شده است', true); break; }
      S.nbs = [...S.nbs, n]; await persistSettings(); render(); break;
    }
    case 'nbUp': case 'nbDown': { const j = act === 'nbUp' ? i - 1 : i + 1; const a2 = [...S.nbs];[a2[i], a2[j]] = [a2[j], a2[i]]; S.nbs = a2; S._keepScroll = true; await persistSettings(); render(); break; }
    case 'nbRen': {
      const from = S.nbs[i], to = await promptBoxSafe('تغییر نام محله', from); if (!to || to === from) break;
      const used = S.props.filter(p => p.neighborhood === from);
      if (used.length && !(await confirmBox('تغییر نام', `محله «${from}» در ${fa(used.length)} ملک استفاده شده و در همه آن‌ها به «${to}» تغییر می‌کند.`))) break;
      for (const p of used) { const np = { ...p, neighborhood: to, updatedAt: Date.now() }; try { await retry(() => S.store.saveProp(np)); upsertQuiet(np); } catch (er) { toast(errText(er), true); } }
      S.nbs = S.nbs.includes(to) ? S.nbs.filter(n => n !== from) : S.nbs.map(n => n === from ? to : n);
      const fix = f => ({ ...f, neighborhoods: f.neighborhoods.map(n => n === from ? to : n) });
      S.filter = fix(S.filter); S.cust = newCustomer(fix(S.cust)); S.customers = S.customers.map(c => newCustomer({ ...fix(c), id: c.id, name: c.name, phone: c.phone, notes: c.notes, createdAt: c.createdAt, updatedAt: Date.now() }));
      await persistSettings(); render(); toast('نام محله تغییر کرد'); break;
    }
    case 'nbDel': {
      const n = S.nbs[i], c = S.props.filter(p => p.neighborhood === n).length;
      if (c) { toast(`این محله در ${fa(c)} ملک استفاده شده؛ ابتدا محله آن املاک را تغییر دهید یا نام را ویرایش کنید.`, true); break; }
      if (await confirmBox('حذف محله', `محله «${n}» از فهرست حذف شود؟`, 'حذف', true)) { S.nbs = S.nbs.filter(x => x !== n); await persistSettings(); render(); }
      break;
    }
    case 'export': exportBackup(a.dataset.ph === '1'); break;
    case 'shareBackup': shareBackup(); break;
    case 'import': $('#backupInput').click(); break;
  }
});

// Text / number inputs: update state without re-rendering the field being typed in.
document.addEventListener('input', e => {
  const el = e.target;
  if (el.id === 'q') { S.filter.query = el.value; $('#results').innerHTML = listResults(); $('#cnt').textContent = group(countF(S.props, S.filter)) + ' ملک از ' + group(S.props.length); return; }
  if (el.id === 'custQ') { S.custQuery = el.value; refreshCustChrome(); return; }
  const scope = el.dataset.s, k = el.dataset.k; if (!scope || !k) return;
  let v;
  if (el.classList.contains('money')) {
    const digits = latin(el.value).replace(/\D/g, '').replace(/^0+(?=\d)/, '').slice(0, 15);
    v = digits ? parseInt(digits, 10) : null;
    el.value = v == null ? '' : group(v);
    const h = el.closest('label')?.querySelector('.hint'); if (h) h.textContent = words(v);
  } else if (el.classList.contains('numf')) {
    const kind = el.dataset.kind;
    let s = latin(el.value).replace('٫', '.').replace(kind === 'dec' ? /[^\d.]/g : kind === 'neg' ? /[^\d-]/g : /\D/g, '');
    if (kind === 'neg') s = s.replace(/(?!^)-/g, '');
    if (kind === 'dec') { const p = s.indexOf('.'); if (p >= 0) s = s.slice(0, p + 1) + s.slice(p + 1).replace(/\./g, ''); }
    el.value = fa(s).replace('.', '٫');
    v = kind === 'dec' ? pNum(s) : pInt(s);
  } else if (k === 'ownerPhone') {
    const s = latin(el.value).replace(/[^\d+]/g, ''); el.value = fa(s); v = el.value;
  } else v = el.value;
  if (scope === 'd') { S.sheet.draft[k] = v; S.sheet.dirty = true; if (S.sheet.errors?.[k]) { delete S.sheet.errors[k]; el.classList.remove('bad'); } }
  else if (scope === 'f' && (S.sheet?.kind === 'filter' || S.sheet?.kind === 'custFilter')) { S.sheet.draft[k] = typeof v === 'string' ? v : v; updateFilterCount(); }
  else if (scope === 'c' && S.sheet?.kind === 'custForm') { S.sheet.draft[k] = v; S.sheet.dirty = true; }
});
document.addEventListener('change', e => {
  const el = e.target;
  if (el.id === 'sortSel') { S.filter.sort = el.value; $('#results').innerHTML = listResults(); }
  else if (el.id === 'custSort') { const c = byCustId(S.custSel); if (c) { c.sort = el.value; c.updatedAt = Date.now(); persistSettings(); if (S.sheet?.kind === 'custDetails') renderSheet(true); else render(); } }
  else if (el.dataset.s === 'd' && el.tagName === 'SELECT') { S.sheet.draft[el.dataset.k] = el.value; S.sheet.dirty = true; }
  else if (el.id === 'photoInput') { addPhotos([...el.files]); el.value = ''; }
  else if (el.id === 'backupInput') { const f = el.files[0]; el.value = ''; if (f) importFile(f); }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if (!dlgEl.hidden) return;
    if (document.querySelector('.viewer')) { document.querySelector('.viewer').remove(); return; }
    if (S.sheet) { S.sheet.kind === 'form' ? cancelForm() : closeSheet(); }
  }
  const v = document.querySelector('.viewer .gal');
  if (v && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) v.scrollBy({ left: (e.key === 'ArrowLeft' ? -1 : 1) * v.clientWidth, behavior: 'smooth' });
});
// Gallery dots follow the swipe.
document.addEventListener('scroll', e => {
  const g = e.target; if (!(g instanceof Element) || g.id !== 'gal') return;
  const idx = Math.round(Math.abs(g.scrollLeft) / g.clientWidth);
  g.parentElement.querySelectorAll('.dots i').forEach((d, j) => d.classList.toggle('on', j === idx));
}, true);

function openViewer(photos, start) {
  const v = document.createElement('div'); v.className = 'viewer';
  v.innerHTML = `<div class="panel-h"><button class="x" data-act="closeViewer" aria-label="بستن">${ic('x')}</button><h2 class="muted">${fa(photos.length)} عکس</h2>
    <button class="x" data-act="vPrev" aria-label="قبلی">${ic('back')}</button><button class="x" data-act="vNext" aria-label="بعدی" style="transform:scaleX(-1)">${ic('back')}</button></div>
    <div class="gal">${photos.map(id => `<div>${photoTag(id)}</div>`).join('')}</div>`;
  document.body.appendChild(v);
  const g = v.querySelector('.gal'); requestAnimationFrame(() => g.children[start]?.scrollIntoView({ inline: 'center', block: 'nearest' }));
}

/* ================= Boot ================= */
function banner(html, err = false) { const b = $('#banner'); b.innerHTML = html; b.className = err ? 'err' : ''; b.hidden = !html; }
function setSync(text, ok) { const s = $('#sync'); s.textContent = text; s.className = 'sync' + (ok ? ' ok' : ''); s.hidden = !text; }
$('#today').textContent = (() => { try { return jlF.format(new Date()); } catch { return ''; } })();
{ const h = location.hash.slice(1); if (['dashboard', 'properties', 'customer', 'settings'].includes(h)) S.tab = h; }
render();

(async () => {
  if (!('indexedDB' in window)) { banner('این مرورگر از ذخیره‌سازی محلی پشتیبانی نمی‌کند. Chrome یا Samsung Internet را امتحان کنید.', true); return; }
  const store = localStore();
  S.store = store;
  try { S.lastBackup = +localStorage.getItem('lastBackup') || null; } catch { }
  let gotProps = false, gotSettings = false;
  const done = () => {
    if (gotProps && gotSettings && !S.ready) { S.ready = true; render(); }
  };
  store.subscribe(
    props => {
      S.props = props.map(normProp);
      gotProps = true;
      if (S.ready) { S._keepScroll = true; render(); if (S.sheet?.kind === 'details') renderSheet(true); if (S.sheet?.kind === 'filter') updateFilterCount(); }
      done();
    },
    st => {
      S.nbs = Array.isArray(st.neighborhoods) ? [...st.neighborhoods] : [];
      S.customers = Array.isArray(st.customers) ? st.customers.map(x => newCustomer(x)) : Array.isArray(st.savedFilters) ? st.savedFilters.map(legacyCustomer) : [];
      S.bookmarks = pruneBookmarks(normBookmarks(st.bookmarks));
      S.custSel = S.custSel && byCustId(S.custSel) ? S.custSel : (S.customers[0]?.id || null);
      gotSettings = true;
      if (S.ready && !S.sheet) { S._keepScroll = true; render(); }
      else if (S.ready && S.sheet?.kind === 'bookmarks') renderSheet(true);
      done();
    },
    err => { banner('خواندن اطلاعات از حافظه گوشی ممکن نشد: ' + esc(err?.message || ''), true); S.ready = true; render(); },
  );
  // Persistence / usage estimate must not block first paint.
  (async () => {
    try {
      if (navigator.storage?.persist) S.persisted = (await navigator.storage.persisted()) || (await navigator.storage.persist());
      if (navigator.storage?.estimate) {
        const e = await navigator.storage.estimate();
        if (e.usage != null) S.usage = (e.usage / 1048576).toFixed(1).replace('.', '٫').replace(/\d/g, d => FA[d]) + ' مگابایت';
      }
      if (S.ready && S.tab === 'settings') render();
    } catch { }
  })();
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
})();
}
