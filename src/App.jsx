import React, { useState, useEffect, useMemo, useRef, useId } from "react";
import {
  Clock, ShoppingCart, Plus, Minus, Trash2, Store, Settings, CheckCircle2,
  X, ChevronRight, Package, TrendingUp, Users, Calendar, Flame, Sparkles,
  ArrowLeft, PenLine, Power, Wallet, Receipt, AlertCircle, Lock, Eye, EyeOff, LogOut
} from "lucide-react";

/* ----------------------------------------------------------------------
   DESIGN TOKENS
   Palette: warm "pasar malam" (night-market) warmth, not the generic
   cream+clay combo — deep kopi brown ink, marigold + chili accents,
   pandan green for "open/success", soft clay card surfaces.
------------------------------------------------------------------------- */
const TOKENS = `
@import url('https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Space+Mono:wght@400;700&display=swap');

.wj-root{
  --paper:#FBF1E1;
  --paper-soft:#F5E6CC;
  --ink:#3B2A20;
  --ink-soft:#6B5745;
  --marigold:#E8901F;
  --marigold-dark:#C8760F;
  --chili:#C33D2E;
  --chili-dark:#A22E22;
  --pandan:#5C8A4A;
  --pandan-dark:#456B37;
  --pandan-deep:#375A2C;
  --chili-deep:#7C231A;
  --clay:#F0D9B5;
  --charcoal:#2B211B;
  --charcoal-soft:#3E2F26;
  --line: rgba(59,42,32,0.14);
  font-family:'Plus Jakarta Sans', sans-serif;
  color:var(--ink);
  background:var(--paper);
  min-height:100%;
}
.wj-display{ font-family:'Baloo 2', sans-serif; }
.wj-mono{ font-family:'Space Mono', monospace; }

.wj-scallop{
  position:relative;
}
.wj-scallop::after{
  content:"";
  position:absolute; left:0; right:0; bottom:-11px; height:12px;
  background-image: radial-gradient(circle at 10px 0, transparent 10px, var(--charcoal) 10.5px);
  background-size: 20px 12px;
  background-repeat: repeat-x;
}
.wj-scallop-open::after{ background-image: radial-gradient(circle at 10px 0, transparent 10px, var(--pandan-dark) 10.5px); }
.wj-scallop-closed::after{ background-image: radial-gradient(circle at 10px 0, transparent 10px, var(--chili-dark) 10.5px); }

.wj-card{
  background:#fff;
  border:1px solid var(--line);
  border-radius:18px;
  box-shadow: 0 2px 0 rgba(59,42,32,0.05);
}

.wj-btn{
  font-family:'Plus Jakarta Sans', sans-serif;
  font-weight:700;
  border-radius:14px;
  transition: transform .12s ease, box-shadow .12s ease, background .12s ease;
  cursor:pointer;
  border:none;
}
.wj-btn:active{ transform: scale(0.97); }
/* Marigold with white text measured 2.49:1 (WCAG fail, needs 4.5:1) — dark ink
   text on marigold measures 5.49:1, so the primary CTA keeps its brand color
   but swaps to ink text instead of darkening the brand color itself. */
.wj-btn-primary{ background:var(--marigold); color:var(--ink); box-shadow: 0 3px 0 var(--marigold-dark); }
.wj-btn-primary:hover{ background:#EE9A2C; }
.wj-btn-primary:disabled{ background:#D8CBB6; box-shadow:none; color:#8a7c68; cursor:not-allowed; }
.wj-btn-chili{ background:var(--chili); color:#fff; box-shadow: 0 3px 0 var(--chili-dark); } /* 5.21:1, passes */
/* White on base pandan measured 4.05:1 (fails); pandan-dark measures 6.16:1. */
.wj-btn-pandan{ background:var(--pandan-dark); color:#fff; box-shadow: 0 3px 0 var(--pandan-deep); }
.wj-btn-pandan:disabled{ background:#B9C7B0; box-shadow:none; color:#5c6b54; cursor:default; }
.wj-btn-outline{ background:#fff; color:var(--ink); border:1.5px solid var(--line); }
.wj-btn-ghost{ background:transparent; color:var(--ink-soft); }
.wj-btn:focus-visible{ outline:2.5px solid var(--charcoal); outline-offset:2px; }

.wj-badge{
  display:inline-flex; align-items:center; gap:4px;
  font-size:11px; font-weight:700; letter-spacing:.02em;
  padding:3px 9px; border-radius:999px;
}

.wj-ticket{
  background:#fff;
  border-radius:16px 16px 0 0;
  position:relative;
  box-shadow: 0 -8px 24px rgba(59,42,32,0.14);
}
.wj-ticket::before{
  content:"";
  position:absolute; top:-9px; left:0; right:0; height:18px;
  background-image: radial-gradient(circle at 12px 9px, var(--paper) 9px, transparent 9.5px);
  background-size: 24px 18px;
  background-repeat: repeat-x;
}

.wj-dash{
  border-top: 2px dashed var(--line);
}

.wj-tab{
  font-weight:700; font-size:13px; padding:9px 16px; border-radius:12px;
  cursor:pointer; transition: all .15s ease; display:flex; align-items:center; gap:6px;
}
.wj-tab-active{ background:var(--charcoal); color:var(--paper); }
.wj-tab-inactive{ color:var(--ink-soft); }

.wj-input{
  width:100%; border:1.5px solid var(--line); border-radius:12px; padding:10px 12px;
  font-family:'Plus Jakarta Sans', sans-serif; font-size:14px; background:#fff; color:var(--ink);
  outline:none;
}
.wj-input:focus{ border-color:var(--marigold); }

.wj-steam{
  animation: wj-float 2.4s ease-in-out infinite;
}
@keyframes wj-float{
  0%,100%{ transform: translateY(0); }
  50%{ transform: translateY(-4px) rotate(-2deg); }
}

.wj-pop-in{ animation: wj-pop .32s cubic-bezier(.34,1.56,.64,1) both; }
@keyframes wj-pop{
  0%{ opacity:0; transform: scale(.85) translateY(10px); }
  100%{ opacity:1; transform: scale(1) translateY(0); }
}
.wj-slide-up{ animation: wj-slideup .28s ease both; }
@keyframes wj-slideup{ from{ transform: translateY(100%);} to{ transform: translateY(0);} }

.wj-confetti span{
  position:absolute; top:-10%; font-size:20px; animation: wj-fall linear infinite;
}
@keyframes wj-fall{
  0%{ transform: translateY(0) rotate(0deg); opacity:1; }
  100%{ transform: translateY(340px) rotate(360deg); opacity:0; }
}
.wj-emoji-swatch{
  width:38px; height:38px; border-radius:10px; display:flex; align-items:center; justify-content:center;
  font-size:17px; cursor:pointer; border:1.5px solid var(--line); background:#fff;
}
.wj-emoji-swatch:focus-visible{ outline:2.5px solid var(--marigold-dark); outline-offset:1px; }
.wj-emoji-swatch-active{ border-color:var(--marigold); background:var(--clay); }

.wj-scrollbar-hide::-webkit-scrollbar{ display:none; }
.wj-scrollbar-hide{ -ms-overflow-style:none; scrollbar-width:none; }

.wj-toast{
  position:fixed; top:14px; left:50%; transform:translateX(-50%); z-index:60;
  background:var(--charcoal); color:var(--paper); padding:10px 16px; border-radius:12px;
  font-size:13px; font-weight:600; box-shadow:0 6px 20px rgba(43,33,27,0.3);
  display:flex; align-items:center; gap:8px; max-width:90vw;
}
.wj-toast-error{ background:var(--chili-deep); }

@media (prefers-reduced-motion: reduce){
  .wj-steam, .wj-pop-in, .wj-slide-up, .wj-confetti span{ animation:none !important; }
}

/* Trik cetak standar: sembunyikan seluruh app, hanya tampilkan area label saat
   dialog print aktif. visibility (bukan display) dipakai supaya keturunan
   #wj-print-area bisa "menembus" ketersembunyian induknya. */
@media print{
  #wj-app-shell{ visibility:hidden; }
  #wj-print-area, #wj-print-area *{ visibility:visible; }
  #wj-print-area{ position:absolute; top:0; left:0; }
}
`;

/* ---------------------------- CONSTANTS ---------------------------- */
const DAYS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
const EMOJI_CHOICES = ["🥟","🍢","🍡","🧋","🥠","🍥","🍙","🍘","🥮","🍩","🥧","🍧","🍮","🧁","🍰","🥖","🌽","🍠"];

// Order lifecycle: warna dipilih semantik, sejalan dengan makna warna yang sudah
// dipakai di tempat lain (chili = butuh perhatian, marigold = sedang jalan, pandan = beres).
const ORDER_STATUSES = ["baru", "diproses", "selesai"];
const STATUS_META = {
  baru: { label: "Baru", bg: "#FBE1DC", fg: "var(--chili-dark)", next: "diproses", nextLabel: "Mulai Proses" },
  diproses: { label: "Diproses", bg: "#FBE9CB", fg: "var(--marigold-dark)", next: "selesai", nextLabel: "Tandai Selesai" },
  selesai: { label: "Selesai", bg: "#E4F0DE", fg: "var(--pandan-dark)", next: null, nextLabel: null },
};
// Pesanan lama (sebelum fitur ini ada) belum punya field status — anggap "baru".
function orderStatus(o) { return o.status || "baru"; }

/* ---------------------------- CUSTOM JAJANAN ICONS ----------------------------
   Hand-drawn-flat SVG icons for the four signature items, so they don't rely on
   emoji glyphs that don't exist for these snacks. Each is 48x48, meant to sit
   inside the app's clay-colored circle badge (fill="var(--clay)" is used for
   "cutaway"/hole shapes so they blend with that badge wherever they're placed).
------------------------------------------------------------------------------ */
function IconDadarGulung() {
  const id = useId();
  return (
    <svg viewBox="0 0 48 48" width="27" height="27" role="img" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`dg-body-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7BA968" />
          <stop offset="55%" stopColor="#5C8A4A" />
          <stop offset="100%" stopColor="#456B37" />
        </linearGradient>
        <radialGradient id={`dg-cap-${id}`} cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#FCF6E8" />
          <stop offset="100%" stopColor="#EAD6A6" />
        </radialGradient>
      </defs>
      <ellipse cx="25" cy="39.5" rx="15" ry="2.6" fill="#3B2A20" opacity="0.14" />
      <path d="M20 15.5c7.2 0 13 3.8 13 8.5s-5.8 8.5-13 8.5" fill="none" stroke="#456B37" strokeWidth="9" strokeLinecap="round" />
      <path d="M20 15.5c7.2 0 13 3.8 13 8.5s-5.8 8.5-13 8.5" fill="none" stroke={`url(#dg-body-${id})`} strokeWidth="7.6" strokeLinecap="round" />
      <path d="M15 17.2c2 1.6 3 4 3 6.8" fill="none" stroke="#84B36F" strokeWidth="1.3" strokeLinecap="round" opacity="0.85" />
      <circle cx="26" cy="19.5" r="1" fill="#F6E9C6" opacity="0.9" />
      <circle cx="30.5" cy="22.5" r="1" fill="#F6E9C6" opacity="0.9" />
      <circle cx="29" cy="28" r="1" fill="#F6E9C6" opacity="0.9" />
      <circle cx="24" cy="29.5" r="1" fill="#F6E9C6" opacity="0.9" />
      <ellipse cx="16.3" cy="24" rx="6.3" ry="8.7" fill={`url(#dg-cap-${id})`} stroke="#C9A96E" strokeWidth="1" />
      <path d="M12 24c1-2.3 2.1-3.6 3.6-4M12.3 21c.9-1.4 1.7-2.2 2.9-2.7M12.3 27c.9 1.4 1.7 2.2 2.9 2.7M12 24c1 2.3 2.1 3.6 3.6 4" stroke="#B08B4A" strokeWidth="0.9" fill="none" strokeLinecap="round" />
      <g fill="#9C6F35">
        <circle cx="16.8" cy="20.4" r="0.6" /><circle cx="19" cy="23" r="0.6" /><circle cx="16.5" cy="27" r="0.6" />
        <circle cx="14" cy="24" r="0.55" />
      </g>
    </svg>
  );
}
function IconDonatGula() {
  const id = useId();
  return (
    <svg viewBox="0 0 48 48" width="27" height="27" role="img" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`dgu-ring-${id}`} x1="0.2" y1="0.1" x2="0.8" y2="0.9">
          <stop offset="0%" stopColor="#F0C27C" />
          <stop offset="50%" stopColor="#E0A857" />
          <stop offset="100%" stopColor="#C8760F" />
        </linearGradient>
      </defs>
      <ellipse cx="24" cy="39.5" rx="14" ry="2.6" fill="#3B2A20" opacity="0.14" />
      <circle cx="24" cy="24" r="15" fill={`url(#dgu-ring-${id})`} />
      <circle cx="24" cy="24" r="15" fill="none" stroke="#B0680C" strokeWidth="1" opacity="0.5" />
      <path d="M13 15a15 15 0 0 1 9-4.7" fill="none" stroke="#FCE0AE" strokeWidth="2.4" strokeLinecap="round" opacity="0.65" />
      <circle cx="24" cy="24" r="5.7" fill="var(--clay)" />
      <circle cx="24" cy="24" r="5.7" fill="none" stroke="#B0680C" strokeWidth="0.8" opacity="0.35" />
      <g fill="#FFFFFF">
        <circle cx="16" cy="15" r="1.1" /><circle cx="22" cy="11.3" r="1" /><circle cx="29" cy="12" r="1.1" />
        <circle cx="34.2" cy="17" r="1" /><circle cx="36.3" cy="24" r="1.1" /><circle cx="34" cy="31.2" r="1" />
        <circle cx="28" cy="36.3" r="1.1" /><circle cx="20" cy="36.2" r="1" /><circle cx="13" cy="30" r="1.1" />
        <circle cx="11.7" cy="22" r="1" /><circle cx="18.5" cy="13.2" r="0.8" /><circle cx="31.5" cy="33.5" r="0.8" />
      </g>
    </svg>
  );
}
function IconDonatMeses() {
  const id = useId();
  return (
    <svg viewBox="0 0 48 48" width="27" height="27" role="img" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`dm-ring-${id}`} x1="0.2" y1="0.1" x2="0.8" y2="0.9">
          <stop offset="0%" stopColor="#F0C27C" />
          <stop offset="50%" stopColor="#E0A857" />
          <stop offset="100%" stopColor="#C8760F" />
        </linearGradient>
        <linearGradient id={`dm-glaze-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FAD3DE" />
          <stop offset="100%" stopColor="#EFAFC2" />
        </linearGradient>
      </defs>
      <ellipse cx="24" cy="39.5" rx="14" ry="2.6" fill="#3B2A20" opacity="0.14" />
      <circle cx="24" cy="24" r="15" fill={`url(#dm-ring-${id})`} />
      <path d="M9.3 22.5a14.7 14.7 0 0 1 29.4 0c0 2.6-.7 4.3-1.9 5.7-1-1-2.2-1.4-3-1-1 .5-1.4 1.7-2.6 1.9-1.1.2-1.8-.8-2.9-.8-1.2 0-1.7 1.1-2.9 1.1-1.1 0-1.6-1-2.7-1s-1.7 1-2.8 1c-1.2 0-1.7-1-2.9-1.1-1.1 0-1.8 1-2.9.8-1.2-.2-1.6-1.4-2.6-1.9-.8-.4-2 0-3 1-1.2-1.4-1.9-3.1-1.9-5.7z" fill={`url(#dm-glaze-${id})`} />
      <circle cx="24" cy="24" r="5.7" fill="var(--clay)" />
      <circle cx="24" cy="24" r="5.7" fill="none" stroke="#D89AB0" strokeWidth="0.8" opacity="0.4" />
      <g strokeWidth="1.7" strokeLinecap="round">
        <line x1="13.5" y1="17.5" x2="16" y2="15.7" stroke="#C33D2E" />
        <line x1="18.5" y1="13.3" x2="21" y2="11.8" stroke="#5C8A4A" />
        <line x1="24.5" y1="11.8" x2="27" y2="13.3" stroke="#E8901F" />
        <line x1="30.5" y1="13.6" x2="32.5" y2="16" stroke="#3B2A20" />
        <line x1="34.5" y1="18.3" x2="36" y2="20.8" stroke="#C33D2E" />
        <line x1="16" y1="21.5" x2="18.5" y2="20" stroke="#E8901F" />
        <line x1="29.5" y1="19.5" x2="32" y2="21" stroke="#5C8A4A" />
        <line x1="21" y1="16.5" x2="22" y2="19" stroke="#3B2A20" />
      </g>
    </svg>
  );
}
function IconOndeOnde() {
  const id = useId();
  return (
    <svg viewBox="0 0 48 48" width="27" height="27" role="img" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={`oo-ball-${id}`} cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#E9C077" />
          <stop offset="60%" stopColor="#D9A441" />
          <stop offset="100%" stopColor="#B87F27" />
        </radialGradient>
      </defs>
      <ellipse cx="24" cy="39.5" rx="13" ry="2.6" fill="#3B2A20" opacity="0.14" />
      <circle cx="24" cy="25" r="15" fill={`url(#oo-ball-${id})`} />
      <ellipse cx="18.5" cy="18" rx="6" ry="3.6" fill="#F4DDA0" opacity="0.35" />
      <g fill="#8A5A1F">
        <circle cx="15" cy="18" r="0.7" /><circle cx="19" cy="14" r="0.65" /><circle cx="24" cy="12" r="0.7" />
        <circle cx="29" cy="13" r="0.65" /><circle cx="33" cy="16" r="0.7" /><circle cx="35" cy="21" r="0.65" />
        <circle cx="36" cy="27" r="0.7" /><circle cx="34" cy="32" r="0.65" /><circle cx="30" cy="36" r="0.7" />
        <circle cx="24" cy="38" r="0.65" /><circle cx="18" cy="36" r="0.7" /><circle cx="14" cy="31" r="0.65" />
        <circle cx="12" cy="25" r="0.7" /><circle cx="13" cy="21" r="0.6" /><circle cx="21" cy="18" r="0.6" />
        <circle cx="27" cy="17" r="0.65" /><circle cx="30" cy="22" r="0.6" /><circle cx="26" cy="26" r="0.6" />
        <circle cx="20" cy="27" r="0.6" /><circle cx="17" cy="24" r="0.6" /><circle cx="23" cy="31" r="0.6" />
        <circle cx="29" cy="29" r="0.6" /><circle cx="31" cy="27" r="0.6" /><circle cx="18" cy="31" r="0.6" />
      </g>
      <ellipse cx="17" cy="17" rx="2.4" ry="1.4" fill="#FFF4DA" opacity="0.55" />
    </svg>
  );
}

const CUSTOM_ICONS = {
  "dadar-gulung": IconDadarGulung,
  "donat-gula": IconDonatGula,
  "donat-meses": IconDonatMeses,
  "onde-onde": IconOndeOnde,
};
const CUSTOM_ICON_ORDER = ["dadar-gulung", "donat-gula", "donat-meses", "onde-onde"];
const CUSTOM_ICON_LABELS = {
  "dadar-gulung": "Dadar Gulung",
  "donat-gula": "Donat Gula",
  "donat-meses": "Donat Meses",
  "onde-onde": "Onde-onde",
};
// Renders an item's icon: custom SVG when item.emoji is "svg:<key>", plain emoji otherwise.
function ItemIcon({ emoji }) {
  if (typeof emoji === "string" && emoji.startsWith("svg:")) {
    const Comp = CUSTOM_ICONS[emoji.slice(4)];
    return Comp ? <Comp /> : <span className="text-lg">🍡</span>;
  }
  return <span className="text-lg">{emoji}</span>;
}

const DEFAULT_SETTINGS = {
  shopName: "Jajanan Opung",
  tagline: "Resep hangat ala Opung, dari dapur ke meja 🧡",
  waNumber: "0812-3456-7890",
  pickupNote: "Ambil di teras rumah, Jl. Melati No. 8",
  sellerPin: "1234",
  // Kalibrasi cetak label Tom & Jerry no.105 (24x37mm). Nilai margin/kolom/jarak
  // ini TEBAKAN AWAL, bukan spek resmi terverifikasi — TJ Labels hanya
  // menyediakan template Word, bukan angka mentah yang bisa dibaca otomatis.
  // Kalibrasi harus disesuaikan penjual lewat cetak percobaan di kertas biasa.
  labelCalibration: { pageWidth: 210, pageHeight: 297, marginTop: 15, marginLeft: 15, cols: 6, rows: 5, gapX: 3, gapY: 3, labelWidth: 24, labelHeight: 37 },
};

const DEFAULT_HOURS = {
  openTime: "08:00",
  closeTime: "12:00",
  activeDays: [1, 2, 3, 4, 5], // Senin-Jumat
  mode: "auto", // 'auto' | 'forceOpen' | 'forceClosed'
};

const DEFAULT_MENU = [
  { id: "m1", name: "Dadar Gulung", price: 4000, emoji: "svg:dadar-gulung", category: "Kue Basah", available: true, stock: 20, sold: 0 },
  { id: "m2", name: "Donat Gula", price: 3000, emoji: "svg:donat-gula", category: "Donat", available: true, stock: 30, sold: 0 },
  { id: "m3", name: "Donat Meses", price: 3500, emoji: "svg:donat-meses", category: "Donat", available: true, stock: 30, sold: 0 },
  { id: "m4", name: "Onde-onde", price: 3000, emoji: "svg:onde-onde", category: "Kue Basah", available: true, stock: 20, sold: 0 },
];

// Stok tersisa = stock - sold, dibatasi minimal 0. stock null/undefined = tak dibatasi.
function remainingStock(item) {
  if (item.stock == null) return Infinity;
  return Math.max(item.stock - (item.sold || 0), 0);
}
// Item bisa dibeli jika ditandai tersedia DAN masih ada stok tersisa.
function isBuyable(item) {
  return item.available && remainingStock(item) > 0;
}

/* ---------------------------- HELPERS ---------------------------- */
function formatRupiah(n) {
  return "Rp " + Number(n || 0).toLocaleString("id-ID");
}
function timeToMinutes(t) {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}
function minutesToLabel(mins) {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h <= 0) return `${m} menit`;
  if (m === 0) return `${h} jam`;
  return `${h} jam ${m} menit`;
}
function getOrderStatus(hours, now = new Date()) {
  const day = now.getDay();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const openMin = timeToMinutes(hours.openTime);
  const closeMin = timeToMinutes(hours.closeTime);
  const isActiveDay = hours.activeDays.includes(day);
  const withinWindow = isActiveDay && nowMin >= openMin && nowMin < closeMin;

  if (hours.mode === "forceClosed") {
    return { isOpen: false, reason: "manual", countdown: null };
  }
  if (hours.mode === "forceOpen") {
    return { isOpen: true, reason: "manual", countdown: minutesToLabel(Math.max(closeMin - nowMin, 5)) };
  }
  if (withinWindow) {
    return { isOpen: true, reason: "auto", countdown: minutesToLabel(closeMin - nowMin) };
  }
  return { isOpen: false, reason: "auto", countdown: null };
}

/* ---------------------------- SUPABASE STORAGE ----------------------------
   Skema: dua tabel sederhana berbasis JSONB, supaya seluruh logika bisnis di
   atas (merge default, self-heal PIN, dsb.) tidak perlu diubah sama sekali —
   hanya cara baca/tulisnya yang berbeda dari versi window.storage Claude.

   CREATE TABLE shop_config (id int8 primary key default 1, payload jsonb, updated_at timestamptz default now());
   CREATE TABLE orders (id text primary key, payload jsonb, created_at timestamptz default now());
------------------------------------------------------------------------- */
import { supabase } from "./supabaseClient.js";

async function loadShopData() {
  let config = { settings: DEFAULT_SETTINGS, hours: DEFAULT_HOURS, menu: DEFAULT_MENU };
  let orders = [];
  try {
    const { data, error } = await supabase.from("shop_config").select("payload").eq("id", 1).maybeSingle();
    if (error) throw error;
    if (data && data.payload) {
      const saved = data.payload;
      // Merge instead of overwrite: config saved before the PIN field existed
      // would otherwise leave settings.sellerPin as undefined.
      config = {
        settings: { ...DEFAULT_SETTINGS, ...(saved.settings || {}) },
        hours: { ...DEFAULT_HOURS, ...(saved.hours || {}) },
        menu: saved.menu || DEFAULT_MENU,
      };
      // Self-heal the PIN: if a previous session stored an empty/short/invalid
      // PIN, fall back to the known default so the seller is never locked out.
      const storedPin = String(config.settings.sellerPin ?? "").trim();
      if (storedPin.length < 4) config.settings.sellerPin = DEFAULT_SETTINGS.sellerPin;
      else config.settings.sellerPin = storedPin;
    }
  } catch (e) { console.error("Gagal memuat pengaturan toko dari Supabase", e); /* pakai default */ }
  try {
    const { data, error } = await supabase.from("orders").select("payload").order("created_at", { ascending: true });
    if (error) throw error;
    if (data) orders = data.map((r) => r.payload);
  } catch (e) { console.error("Gagal memuat pesanan dari Supabase", e); /* mulai dari kosong */ }
  return { config, orders };
}
async function saveConfig(config) {
  const { error } = await supabase.from("shop_config").upsert({ id: 1, payload: config, updated_at: new Date().toISOString() });
  if (error) { console.error("Gagal menyimpan pengaturan toko", error); return false; }
  return true;
}
async function saveOrders(orders) {
  // App selalu memanggil fungsi ini dengan array PENUH (menyamai perilaku lama),
  // jadi kita upsert semua baris sekaligus — aman & idempoten walau dipanggil berulang.
  if (orders.length === 0) return true;
  const rows = orders.map((o) => ({ id: String(o.id), payload: o, created_at: o.time }));
  const { error } = await supabase.from("orders").upsert(rows);
  if (error) { console.error("Gagal menyimpan pesanan", error); return false; }
  return true;
}

/* ============================================================
   STATUS AWNING (order window banner) — signature element
   ============================================================ */
function StatusAwning({ status, hours }) {
  const open = status.isOpen;
  /* Original used pandan→pandan-dark; the lighter pandan stop measured 4.05:1
     with white text (fails 4.5:1). Now uses pandan-dark→pandan-deep (6.16–7.9:1)
     and swaps opacity-dimmed labels for the solid --paper token (5.5–6.4:1)
     instead of white/80% (~2.9:1) so every label passes at its actual size. */
  return (
    <div
      className={`wj-scallop ${open ? "wj-scallop-open" : "wj-scallop-closed"} px-5 pt-4 pb-5 mb-5`}
      style={{ background: open ? "linear-gradient(180deg, var(--pandan-dark), var(--pandan-deep))" : "linear-gradient(180deg, var(--chili-dark), var(--chili-deep))", borderRadius: "18px 18px 0 0" }}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-white">
          <span className="wj-steam text-xl" aria-hidden="true">{open ? "🔥" : "🌙"}</span>
          <div>
            <p className="wj-display text-lg leading-tight" style={{ letterSpacing: ".01em" }}>
              {open ? "Sedang Buka Order!" : "Order Sedang Tutup"}
            </p>
            <p className="text-xs" style={{ color: "var(--paper)" }}>
              Jam order: {hours.openTime} – {hours.closeTime}
            </p>
          </div>
        </div>
        <div className="text-right text-white">
          {open ? (
            <>
              <p className="text-[10px] font-bold uppercase tracking-wide" style={{ color: "var(--paper)" }}>Tutup dalam</p>
              <p className="wj-mono text-sm font-bold">{status.countdown}</p>
            </>
          ) : (
            <>
              <p className="text-[10px] font-bold uppercase tracking-wide" style={{ color: "var(--paper)" }}>Buka lagi</p>
              <p className="wj-mono text-sm font-bold">{hours.openTime}</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   BUYER VIEW
   ============================================================ */
function MenuCard({ item, qty, onAdd, onRemove, disabled }) {
  const remaining = remainingStock(item);
  const soldOut = !item.available || remaining <= 0;
  const atStockLimit = qty >= remaining;
  const lowStock = remaining !== Infinity && remaining > 0 && remaining <= 5;
  return (
    <div className={`wj-card p-3 flex flex-col ${soldOut || disabled ? "opacity-50" : ""}`}>
      <div className="flex items-start justify-between mb-2">
        <div className="w-12 h-12 rounded-full flex items-center justify-center text-2xl" style={{ background: "var(--clay)" }}>
          <ItemIcon emoji={item.emoji} />
        </div>
        {soldOut ? (
          <span className="wj-badge" style={{ background: "var(--line)", color: "var(--ink-soft)" }}>Habis</span>
        ) : lowStock ? (
          <span className="wj-badge" style={{ background: "#FBE9CB", color: "var(--marigold-dark)" }}>Sisa {remaining}</span>
        ) : null}
      </div>
      <p className="font-bold text-sm leading-snug mb-0.5" style={{ color: "var(--ink)" }}>{item.name}</p>
      <p className="text-xs mb-3" style={{ color: "var(--ink-soft)" }}>{item.category}</p>
      <div className="mt-auto flex items-center justify-between">
        <span className="wj-mono font-bold text-sm" style={{ color: "var(--chili)" }}>{formatRupiah(item.price)}</span>
        {qty > 0 ? (
          <div className="flex items-center gap-1.5">
            <button onClick={onRemove} aria-label={`Kurangi ${item.name}`} className="wj-btn wj-btn-outline w-9 h-9 flex items-center justify-center"><Minus size={14} /></button>
            <span className="wj-mono font-bold text-sm w-5 text-center" aria-live="polite">{qty}</span>
            <button onClick={onAdd} disabled={disabled || soldOut || atStockLimit} aria-label={`Tambah ${item.name}`} className="wj-btn wj-btn-primary w-9 h-9 flex items-center justify-center"><Plus size={14} /></button>
          </div>
        ) : (
          <button onClick={onAdd} disabled={disabled || soldOut} aria-label={`Tambah ${item.name} ke keranjang`} className="wj-btn wj-btn-primary text-xs px-3.5 py-2.5">
            + Tambah
          </button>
        )}
      </div>
    </div>
  );
}

function CartSheet({ cart, menu, onAdd, onRemove, onClose, onCheckout, note, setNote, buyerName, setBuyerName }) {
  const lines = Object.entries(cart).filter(([, q]) => q > 0).map(([id, q]) => {
    const item = menu.find((m) => m.id === id);
    return item ? { ...item, qty: q } : null;
  }).filter(Boolean);
  const total = lines.reduce((s, l) => s + l.price * l.qty, 0);
  const nameValid = buyerName.trim().length > 0;

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center" style={{ background: "rgba(43,33,27,0.45)" }} onClick={onClose}>
      <div className="wj-ticket wj-slide-up w-full max-w-md max-h-[85vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="px-5 pt-6 pb-3 flex items-center justify-between">
          <p className="wj-display text-lg flex items-center gap-2"><Receipt size={18} aria-hidden="true" /> Pesananmu</p>
          <button onClick={onClose} aria-label="Tutup keranjang" className="wj-btn wj-btn-ghost w-10 h-10 flex items-center justify-center"><X size={18} /></button>
        </div>
        <div className="wj-dash mx-5" />
        <div className="flex-1 overflow-y-auto px-5 py-3 wj-scrollbar-hide">
          {lines.length === 0 ? (
            <p className="text-sm text-center py-10" style={{ color: "var(--ink-soft)" }}>Keranjang masih kosong. Yuk pilih jajanan favoritmu!</p>
          ) : (
            lines.map((l) => (
              <div key={l.id} className="flex items-center justify-between py-2.5" style={{ borderBottom: "1px dashed var(--line)" }}>
                <div className="flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-full flex items-center justify-center shrink-0" style={{ background: "var(--clay)" }}><ItemIcon emoji={l.emoji} /></span>
                  <div>
                    <p className="text-sm font-bold">{l.name}</p>
                    <p className="text-xs wj-mono" style={{ color: "var(--ink-soft)" }}>{formatRupiah(l.price)} × {l.qty}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => onRemove(l.id)} aria-label={`Kurangi ${l.name}`} className="wj-btn wj-btn-outline w-8 h-8 flex items-center justify-center"><Minus size={12} /></button>
                  <span className="wj-mono text-sm w-5 text-center" aria-live="polite">{l.qty}</span>
                  <button onClick={() => onAdd(l.id)} aria-label={`Tambah ${l.name}`} className="wj-btn wj-btn-primary w-8 h-8 flex items-center justify-center"><Plus size={12} /></button>
                </div>
              </div>
            ))
          )}
          {lines.length > 0 && (
            <div className="mt-3">
              <label className="text-xs font-bold" style={{ color: "var(--ink-soft)" }}>Nama Pemesan</label>
              <input
                value={buyerName}
                onChange={(e) => setBuyerName(e.target.value)}
                placeholder="Nama kamu, biar mudah dipanggil pas ambil"
                className="wj-input mt-1.5"
              />
              <label className="text-xs font-bold block mt-3" style={{ color: "var(--ink-soft)" }}>Catatan untuk penjual (opsional)</label>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Contoh: pedasnya dikit aja ya"
                rows={2}
                className="wj-input mt-1.5 resize-none"
              />
            </div>
          )}
        </div>
        <div className="wj-dash mx-5" />
        <div className="px-5 py-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-bold" style={{ color: "var(--ink-soft)" }}>Total Akhir</span>
            <span className="wj-display text-2xl" style={{ color: "var(--chili)" }}>{formatRupiah(total)}</span>
          </div>
          <button
            onClick={onCheckout}
            disabled={lines.length === 0 || !nameValid}
            className="wj-btn wj-btn-primary w-full py-3.5 flex items-center justify-center gap-2 text-sm"
          >
            <Receipt size={16} aria-hidden="true" /> Konfirmasi Pesanan
          </button>
          <p className="text-[11px] text-center mt-2" style={{ color: "var(--ink-soft)" }}>Pembayaran dilakukan saat pengambilan.</p>
          {lines.length > 0 && !nameValid && (
            <p className="text-xs text-center mt-2" style={{ color: "var(--chili)" }}>Isi nama dulu ya, biar penjual tahu pesanan ini punya siapa.</p>
          )}
        </div>
      </div>
    </div>
  );
}

function OrderSuccessModal({ order, settings, onClose }) {
  const confettiEmoji = ["🎉", "✨", "🧡", "🍡", "⭐"];
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(43,33,27,0.55)" }}>
      <div className="wj-card wj-pop-in relative w-full max-w-sm p-6 text-center overflow-hidden">
        <div className="wj-confetti absolute inset-0 pointer-events-none">
          {Array.from({ length: 14 }).map((_, i) => (
            <span key={i} style={{ left: `${(i * 7) % 100}%`, animationDuration: `${1.8 + (i % 5) * 0.3}s`, animationDelay: `${(i % 6) * 0.15}s` }}>
              {confettiEmoji[i % confettiEmoji.length]}
            </span>
          ))}
        </div>
        <div className="relative">
          <div className="w-16 h-16 rounded-full mx-auto mb-3 flex items-center justify-center" style={{ background: "var(--clay)" }}>
            <CheckCircle2 size={32} color="var(--pandan-dark)" />
          </div>
          <p className="wj-display text-xl mb-1">{order.buyerName ? `Terima kasih, ${order.buyerName}! 🧡` : "Terima kasih ya! 🧡"}</p>
          <p className="text-sm mb-4" style={{ color: "var(--ink-soft)" }}>
            Pesananmu sudah diterima {settings.shopName}. Kami siapkan dengan hati, ditunggu ya!
          </p>
          <div className="wj-card p-3 text-left mb-4" style={{ background: "var(--paper-soft)" }}>
            <div className="flex justify-between text-xs mb-1.5">
              <span style={{ color: "var(--ink-soft)" }}>No. Pesanan</span>
              <span className="wj-mono font-bold">#{order.id}</span>
            </div>
            <div className="flex justify-between text-xs mb-1.5">
              <span style={{ color: "var(--ink-soft)" }}>Bayar saat ambil</span>
              <span className="wj-mono font-bold" style={{ color: "var(--chili)" }}>{formatRupiah(order.total)}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span style={{ color: "var(--ink-soft)" }}>Pengambilan</span>
              <span className="font-semibold text-right">{settings.pickupNote}</span>
            </div>
          </div>
          <p className="text-xs mb-4" style={{ color: "var(--ink-soft)" }}>
            Ada pertanyaan? Chat kami di WA {settings.waNumber}
          </p>
          <button onClick={onClose} className="wj-btn wj-btn-primary w-full py-3 text-sm">Yeay, Selesai!</button>
        </div>
      </div>
    </div>
  );
}

function OrderTrackModal({ orders, onClose }) {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState(undefined); // undefined = belum cari, null = tidak ketemu

  const search = () => {
    const q = query.trim().toLowerCase();
    if (!q) return;
    // Cari berdasarkan nomor pesanan (persis atau akhiran) — nomor tampil ke pembeli di struk.
    const found = orders.find((o) => String(o.id).toLowerCase() === q || String(o.id).toLowerCase().endsWith(q));
    setResult(found || null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(43,33,27,0.5)" }} onClick={onClose}>
      <div className="wj-card wj-pop-in w-full max-w-sm p-5" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-3">
          <p className="wj-display text-lg">Lacak Pesanan</p>
          <button onClick={onClose} aria-label="Tutup" className="wj-btn wj-btn-ghost w-9 h-9 flex items-center justify-center"><X size={17} /></button>
        </div>
        <p className="text-sm mb-3" style={{ color: "var(--ink-soft)" }}>Masukkan nomor pesanan dari struk kamu (contoh: 0811-004).</p>
        <div className="flex gap-2 mb-3">
          <input
            value={query}
            onChange={(e) => { setQuery(e.target.value); setResult(undefined); }}
            onKeyDown={(e) => { if (e.key === "Enter") search(); }}
            placeholder="Nomor pesanan"
            className="wj-input"
            aria-label="Nomor pesanan"
          />
          <button type="button" onClick={search} className="wj-btn wj-btn-primary px-4 text-sm shrink-0">Cari</button>
        </div>

        {result === null && (
          <p className="text-sm text-center py-4" style={{ color: "var(--chili)" }}>Pesanan tidak ditemukan. Cek lagi nomornya ya.</p>
        )}
        {result && (
          <div className="wj-card p-3" style={{ background: "var(--paper-soft)" }}>
            <div className="flex justify-between items-center mb-1.5">
              <span className="wj-mono text-xs font-bold">#{result.id}</span>
              <span className="wj-badge" style={{ background: STATUS_META[orderStatus(result)].bg, color: STATUS_META[orderStatus(result)].fg }}>{STATUS_META[orderStatus(result)].label}</span>
            </div>
            <p className="text-xs mb-1.5" style={{ color: "var(--ink-soft)" }}>{result.items.map((i) => `${i.qty}× ${i.name}`).join(", ")}</p>
            <div className="flex items-center gap-2 mb-1">
              <p className="wj-mono text-sm font-bold" style={{ color: "var(--chili)" }}>{formatRupiah(result.total)}</p>
              <span className="wj-badge" style={result.paid ? { background: "#E4F0DE", color: "var(--pandan-dark)" } : { background: "var(--line)", color: "var(--ink-soft)" }}>
                {result.paid ? "✓ Sudah dikonfirmasi bayar" : "Bayar saat ambil"}
              </span>
            </div>
            <p className="text-[11px] mt-2" style={{ color: "var(--ink-soft)" }}>
              {orderStatus(result) === "baru" && "Pesananmu sudah masuk, menunggu diproses penjual."}
              {orderStatus(result) === "diproses" && "Sedang disiapkan — sebentar lagi siap!"}
              {orderStatus(result) === "selesai" && "Pesanan sudah selesai. Terima kasih ya! 🧡"}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function BuyerView({ config, addOrder, orderCount, onSellerAccess, orders }) {
  const { settings, hours, menu } = config;
  const [status, setStatus] = useState(() => getOrderStatus(hours));
  const [cart, setCart] = useState({});
  const [cartOpen, setCartOpen] = useState(false);
  const [note, setNote] = useState("");
  const [buyerName, setBuyerName] = useState("");
  const [successOrder, setSuccessOrder] = useState(null);
  const [activeCategory, setActiveCategory] = useState("Semua");
  const [trackOpen, setTrackOpen] = useState(false);

  useEffect(() => {
    const t = setInterval(() => setStatus(getOrderStatus(hours)), 15000);
    setStatus(getOrderStatus(hours));
    return () => clearInterval(t);
  }, [hours]);

  const categories = useMemo(() => ["Semua", ...new Set(menu.map((m) => m.category))], [menu]);
  const visibleMenu = activeCategory === "Semua" ? menu : menu.filter((m) => m.category === activeCategory);

  const totalItems = Object.values(cart).reduce((s, q) => s + q, 0);
  const totalPrice = Object.entries(cart).reduce((s, [id, q]) => {
    const item = menu.find((m) => m.id === id);
    return s + (item ? item.price * q : 0);
  }, 0);

  const addQty = (id) => setCart((c) => {
    const item = menu.find((m) => m.id === id);
    const cap = item ? remainingStock(item) : Infinity;
    const nextQty = Math.min((c[id] || 0) + 1, cap);
    return { ...c, [id]: nextQty };
  });
  const removeQty = (id) => setCart((c) => {
    const next = { ...c, [id]: Math.max((c[id] || 0) - 1, 0) };
    if (next[id] === 0) delete next[id];
    return next;
  });

  const checkout = () => {
    const lines = Object.entries(cart).filter(([, q]) => q > 0).map(([id, q]) => {
      const item = menu.find((m) => m.id === id);
      return { menuId: id, name: item.name, price: item.price, qty: q };
    });
    // Sequential + date-prefixed instead of a random 4-digit number, which could
    // collide between two buyers ordering around the same time.
    const datePrefix = new Date().toISOString().slice(5, 10).replace("-", "");
    const order = {
      id: `${datePrefix}-${String(orderCount + 1).padStart(3, "0")}`,
      items: lines,
      total: totalPrice,
      note,
      buyerName: buyerName.trim(),
      time: new Date().toISOString(),
      status: "baru",
      paid: false,
    };
    addOrder(order); // App akan mengurangi stok (menaikkan `sold`) berdasarkan item pesanan
    setSuccessOrder(order);
    setCart({});
    setNote("");
    setBuyerName("");
    setCartOpen(false);
  };

  return (
    <div className="max-w-md mx-auto pb-28">
      <div className="px-5 pt-6">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0" style={{ background: "var(--clay)", boxShadow: "0 2px 0 rgba(59,42,32,0.08)" }}>
            <ItemIcon emoji={menu[0]?.emoji || "svg:donat-gula"} />
          </div>
          <div>
            <p className="wj-display text-2xl leading-none mb-1">{settings.shopName}</p>
            <p className="text-sm" style={{ color: "var(--ink-soft)" }}>{settings.tagline}</p>
          </div>
        </div>
      </div>
      <div className="px-5 mt-4">
        <StatusAwning status={status} hours={hours} />
      </div>

      {!status.isOpen && (
        <div className="mx-5 -mt-2 mb-5 wj-card p-3.5 flex items-start gap-2.5" style={{ background: "#fff" }}>
          <AlertCircle size={16} color="var(--chili)" className="mt-0.5 shrink-0" />
          <p className="text-xs" style={{ color: "var(--ink-soft)" }}>
            Order otomatis buka setiap {hours.activeDays.map((d) => DAYS[d]).join(", ")} pukul {hours.openTime}–{hours.closeTime}. Menu bisa dilihat, tapi belum bisa dipesan saat ini.
          </p>
        </div>
      )}

      <div className="px-5 flex gap-2 mb-4 overflow-x-auto wj-scrollbar-hide">
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => setActiveCategory(c)}
            className="wj-tab shrink-0"
            style={activeCategory === c ? { background: "var(--charcoal)", color: "var(--paper)" } : { background: "#fff", border: "1.5px solid var(--line)", color: "var(--ink-soft)" }}
          >
            {c}
          </button>
        ))}
      </div>

      {visibleMenu.length === 0 ? (
        <p className="text-sm text-center py-10 px-5" style={{ color: "var(--ink-soft)" }}>Belum ada jajanan di kategori ini.</p>
      ) : (
        <div className="px-5 grid grid-cols-2 gap-3">
          {visibleMenu.map((item) => (
            <MenuCard
              key={item.id}
              item={item}
              qty={cart[item.id] || 0}
              disabled={!status.isOpen}
              onAdd={() => addQty(item.id)}
              onRemove={() => removeQty(item.id)}
            />
          ))}
        </div>
      )}

      <div className="px-5 mt-10 pt-6 text-center" style={{ borderTop: "1px dashed var(--line)" }}>
        <button onClick={() => setTrackOpen(true)} className="wj-btn wj-btn-outline text-xs inline-flex items-center gap-1.5 py-2.5 px-4 mb-4">
          <Receipt size={13} aria-hidden="true" /> Lacak Pesanan Saya
        </button>
        <p className="text-xs mb-1.5" style={{ color: "var(--ink-soft)" }}>
          {settings.pickupNote}
        </p>
        <button onClick={onSellerAccess} className="wj-btn wj-btn-ghost text-xs inline-flex items-center gap-1.5 py-2">
          <Lock size={12} aria-hidden="true" /> Masuk sebagai penjual
        </button>
      </div>

      {totalItems > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-30 flex justify-center px-4 pb-4">
          <button
            onClick={() => setCartOpen(true)}
            className="wj-btn wj-btn-chili w-full max-w-md py-3.5 px-5 flex items-center justify-between"
          >
            <span className="flex items-center gap-2 text-sm">
              <ShoppingCart size={16} />
              {totalItems} item
            </span>
            <span className="wj-mono text-sm">{formatRupiah(totalPrice)}</span>
            <ChevronRight size={16} />
          </button>
        </div>
      )}

      {cartOpen && (
        <CartSheet
          cart={cart}
          menu={menu}
          note={note}
          setNote={setNote}
          buyerName={buyerName}
          setBuyerName={setBuyerName}
          onAdd={addQty}
          onRemove={removeQty}
          onClose={() => setCartOpen(false)}
          onCheckout={checkout}
        />
      )}

      {successOrder && (
        <OrderSuccessModal order={successOrder} settings={settings} onClose={() => setSuccessOrder(null)} />
      )}

      {trackOpen && (
        <OrderTrackModal orders={orders} onClose={() => setTrackOpen(false)} />
      )}
    </div>
  );
}

/* ============================================================
   SELLER PIN GATE
   Client-side-only deterrent, NOT real security — the PIN lives in
   JS state/storage that anyone can read via browser devtools. It stops
   buyers from casually tapping into the seller panel; it will not stop
   someone who deliberately inspects the page source.
   ============================================================ */
function SellerPinGate({ correctPin, onUnlock, onResetPin }) {
  const [value, setValue] = useState("");
  const [error, setError] = useState(false);
  const [attempts, setAttempts] = useState(0);

  // No <form onSubmit> here on purpose: sandboxed iframe previews sometimes
  // restrict native form submission, which can silently no-op a submit event.
  // A direct onClick (+ Enter-key handler) sidesteps that entirely.
  const submit = () => {
    if (String(value).trim() === String(correctPin).trim()) {
      onUnlock();
    } else {
      setError(true);
      setAttempts((a) => a + 1);
      setValue("");
    }
  };
  const onKeyDown = (e) => {
    if (e.key === "Enter") submit();
  };

  const resetToDefault = () => {
    onResetPin("1234");
    setValue("");
    setError(false);
    setAttempts(0);
  };

  return (
    <div className="max-w-md mx-auto px-5 pt-8 pb-10">
      <div className="wj-card p-6 text-center wj-pop-in">
        <div className="w-14 h-14 rounded-full mx-auto mb-3 flex items-center justify-center" style={{ background: "var(--clay)" }}>
          <Lock size={22} color="var(--marigold-dark)" aria-hidden="true" />
        </div>
        <p className="wj-display text-lg mb-1">Masuk Mode Penjual</p>
        <p className="text-sm mb-4" style={{ color: "var(--ink-soft)" }}>Masukkan PIN toko untuk kelola menu, jam order, dan pesanan.</p>
        <input
          type="password"
          inputMode="numeric"
          autoComplete="off"
          autoFocus
          value={value}
          onChange={(e) => { setValue(e.target.value); setError(false); }}
          onKeyDown={onKeyDown}
          className="wj-input text-center wj-mono text-xl mb-2"
          style={{ letterSpacing: "0.35em" }}
          placeholder="••••"
          maxLength={8}
          aria-label="PIN Penjual"
        />
        {error && (
          <p className="text-xs font-bold mb-3" role="alert" style={{ color: "var(--chili)" }}>
            PIN salah, coba lagi.
          </p>
        )}
        <button type="button" onClick={submit} className="wj-btn wj-btn-primary w-full py-3 text-sm mt-1">Buka Mode Penjual</button>

        {attempts >= 3 && (
          <div className="mt-4 pt-4" style={{ borderTop: "1px dashed var(--line)" }}>
            <p className="text-xs mb-2" style={{ color: "var(--ink-soft)" }}>Lupa PIN? Kamu bisa setel ulang ke PIN default lalu gantinya nanti di Pengaturan Toko.</p>
            <button onClick={resetToDefault} className="wj-btn wj-btn-outline w-full py-2.5 text-sm">Setel Ulang ke PIN Default (1234)</button>
          </div>
        )}

        <p className="text-[11px] mt-4" style={{ color: "var(--ink-soft)" }}>
          Catatan: ini pengaman ringan di sisi tampilan untuk mencegah pembeli iseng masuk mode Penjual — bukan keamanan penuh setara login server.
        </p>
      </div>
    </div>
  );
}

/* ============================================================
   LABEL PRINTING (Tom & Jerry no.105, 24x37mm)
   Kalibrasi (margin/kolom/jarak) BISA DIATUR karena kami tidak punya angka
   resmi terverifikasi dari pabrikan — hanya ukuran fisik label (24x37mm)
   dan jumlah per lembar (30) yang terkonfirmasi dari situs resmi TJ Labels.
   ============================================================ */
function LabelPrintView({ orders, calibration, updateCalibration }) {
  const dateKeys = useMemo(() => {
    const keys = [...new Set(orders.map((o) => toLocalDateKey(o.time)))];
    keys.sort((a, b) => (a < b ? 1 : -1));
    return keys;
  }, [orders]);
  const todayKey = toLocalDateKey(new Date());
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const activeDate = dateKeys.includes(selectedDate) ? selectedDate : (dateKeys[0] || todayKey);
  const dayOrders = useMemo(() => orders.filter((o) => toLocalDateKey(o.time) === activeDate), [orders, activeDate]);

  const [selected, setSelected] = useState(() => new Set(dayOrders.map((o) => o.id)));
  useEffect(() => { setSelected(new Set(dayOrders.map((o) => o.id))); }, [activeDate, orders.length]); // eslint-disable-line

  const [showCalib, setShowCalib] = useState(false);
  const [c, setC] = useState(calibration);
  useEffect(() => setC(calibration), [calibration]);
  const num = (v, fallback) => { const n = Number(v); return Number.isFinite(n) && n > 0 ? n : fallback; };

  const toggleOne = (id) => setSelected((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const toggleAll = () => setSelected((s) => (s.size === dayOrders.length ? new Set() : new Set(dayOrders.map((o) => o.id))));

  const printList = dayOrders.filter((o) => selected.has(o.id));
  const perSheet = c.cols * c.rows;

  const doPrint = () => {
    updateCalibration(c); // simpan kalibrasi supaya sesi berikutnya tidak perlu atur ulang
    setTimeout(() => window.print(), 60);
  };

  const printCss = `@page { size: ${c.pageWidth}mm ${c.pageHeight}mm; margin: 0; }`;

  return (
    <div>
      <p className="font-bold text-sm mb-1">Cetak Label — Tom &amp; Jerry No.105</p>
      <p className="text-[11px] mb-3" style={{ color: "var(--ink-soft)" }}>
        24×37mm, {perSheet} label/lembar dengan pengaturan saat ini. Label berisi nama pemesan + ringkasan pesanan, satu label per pesanan (bukan per jenis barang) — cocok untuk paket personal.
      </p>

      {dateKeys.length > 0 && (
        <div className="flex gap-1.5 mb-3 overflow-x-auto wj-scrollbar-hide">
          {dateKeys.map((k) => (
            <button key={k} onClick={() => setSelectedDate(k)} className="wj-tab shrink-0"
              style={activeDate === k ? { background: "var(--charcoal)", color: "var(--paper)" } : { background: "#fff", border: "1.5px solid var(--line)", color: "var(--ink-soft)" }}>
              {formatDateKeyLabel(k)}
            </button>
          ))}
        </div>
      )}

      {dayOrders.length === 0 ? (
        <p className="text-sm text-center py-8" style={{ color: "var(--ink-soft)" }}>Belum ada pesanan pada tanggal ini.</p>
      ) : (
        <>
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-bold" style={{ color: "var(--ink-soft)" }}>Pilih pesanan ({selected.size}/{dayOrders.length})</p>
            <button onClick={toggleAll} className="wj-btn wj-btn-ghost text-xs px-2 py-1.5">{selected.size === dayOrders.length ? "Kosongkan" : "Pilih Semua"}</button>
          </div>
          <div className="space-y-1.5 mb-4 max-h-56 overflow-y-auto wj-scrollbar-hide">
            {dayOrders.map((o) => (
              <label key={o.id} className="wj-card p-2.5 flex items-center gap-2.5 cursor-pointer">
                <input type="checkbox" checked={selected.has(o.id)} onChange={() => toggleOne(o.id)} className="w-4 h-4 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold truncate">{o.buyerName || "Tanpa nama"} <span className="wj-mono font-normal" style={{ color: "var(--ink-soft)" }}>#{o.id}</span></p>
                  <p className="text-[11px] truncate" style={{ color: "var(--ink-soft)" }}>{o.items.map((i) => `${i.qty}× ${i.name}`).join(", ")}</p>
                </div>
              </label>
            ))}
          </div>

          <button onClick={() => setShowCalib((s) => !s)} className="wj-btn wj-btn-outline w-full py-2.5 text-xs flex items-center justify-center gap-1.5 mb-3">
            <Settings size={13} aria-hidden="true" /> {showCalib ? "Sembunyikan" : "Atur"} Kalibrasi Cetak
          </button>

          {showCalib && (
            <div className="wj-card p-4 mb-4">
              <p className="text-[11px] mb-3" style={{ color: "var(--ink-soft)" }}>
                Belum ada spek resmi presisi untuk no.105, jadi nilai ini perlu Anda sesuaikan sendiri: <b>cetak 1 halaman percobaan di kertas HVS biasa</b>, tumpuk di atas lembar stiker asli menghadap cahaya, lalu geser angka di bawah sampai kotak pas menutupi tiap stiker.
              </p>
              <div className="grid grid-cols-2 gap-3 mb-3">
                <div>
                  <label className="text-xs font-bold block mb-1" style={{ color: "var(--ink-soft)" }}>Lebar Halaman (mm)</label>
                  <input type="number" className="wj-input" value={c.pageWidth} onChange={(e) => setC({ ...c, pageWidth: num(e.target.value, c.pageWidth) })} />
                </div>
                <div>
                  <label className="text-xs font-bold block mb-1" style={{ color: "var(--ink-soft)" }}>Tinggi Halaman (mm)</label>
                  <input type="number" className="wj-input" value={c.pageHeight} onChange={(e) => setC({ ...c, pageHeight: num(e.target.value, c.pageHeight) })} />
                </div>
                <div>
                  <label className="text-xs font-bold block mb-1" style={{ color: "var(--ink-soft)" }}>Margin Atas (mm)</label>
                  <input type="number" className="wj-input" value={c.marginTop} onChange={(e) => setC({ ...c, marginTop: num(e.target.value, c.marginTop) })} />
                </div>
                <div>
                  <label className="text-xs font-bold block mb-1" style={{ color: "var(--ink-soft)" }}>Margin Kiri (mm)</label>
                  <input type="number" className="wj-input" value={c.marginLeft} onChange={(e) => setC({ ...c, marginLeft: num(e.target.value, c.marginLeft) })} />
                </div>
                <div>
                  <label className="text-xs font-bold block mb-1" style={{ color: "var(--ink-soft)" }}>Jumlah Kolom</label>
                  <input type="number" className="wj-input" value={c.cols} onChange={(e) => setC({ ...c, cols: Math.round(num(e.target.value, c.cols)) })} />
                </div>
                <div>
                  <label className="text-xs font-bold block mb-1" style={{ color: "var(--ink-soft)" }}>Jumlah Baris</label>
                  <input type="number" className="wj-input" value={c.rows} onChange={(e) => setC({ ...c, rows: Math.round(num(e.target.value, c.rows)) })} />
                </div>
                <div>
                  <label className="text-xs font-bold block mb-1" style={{ color: "var(--ink-soft)" }}>Jarak Antar Kolom (mm)</label>
                  <input type="number" className="wj-input" value={c.gapX} onChange={(e) => setC({ ...c, gapX: num(e.target.value, c.gapX) })} />
                </div>
                <div>
                  <label className="text-xs font-bold block mb-1" style={{ color: "var(--ink-soft)" }}>Jarak Antar Baris (mm)</label>
                  <input type="number" className="wj-input" value={c.gapY} onChange={(e) => setC({ ...c, gapY: num(e.target.value, c.gapY) })} />
                </div>
              </div>
              <p className="text-[11px] mb-2" style={{ color: "var(--ink-soft)" }}>Ukuran fisik label (24×37mm) sudah tetap sesuai spek resmi, tidak perlu diubah.</p>

              <p className="text-xs font-bold mb-2" style={{ color: "var(--ink-soft)" }}>Pratinjau Tata Letak</p>
              <div className="p-2 overflow-x-auto wj-scrollbar-hide" style={{ background: "var(--paper-soft)", borderRadius: 10 }}>
                <div style={{
                  width: c.pageWidth * 2, height: c.pageHeight * 2, background: "#fff", position: "relative",
                  boxShadow: "0 1px 4px rgba(0,0,0,0.15)", flexShrink: 0,
                }}>
                  <div style={{
                    position: "absolute", top: c.marginTop * 2, left: c.marginLeft * 2,
                    display: "grid",
                    gridTemplateColumns: `repeat(${c.cols}, ${c.labelWidth * 2}px)`,
                    gridAutoRows: `${c.labelHeight * 2}px`,
                    columnGap: c.gapX * 2, rowGap: c.gapY * 2,
                  }}>
                    {Array.from({ length: c.cols * c.rows }).map((_, i) => (
                      <div key={i} style={{ background: "var(--clay)", border: "1px solid var(--marigold-dark)", borderRadius: 2 }} />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          <button onClick={doPrint} disabled={printList.length === 0} className="wj-btn wj-btn-primary w-full py-3.5 flex items-center justify-center gap-2 text-sm">
            <Receipt size={16} aria-hidden="true" /> Cetak {printList.length} Label
          </button>
          <p className="text-[11px] text-center mt-2" style={{ color: "var(--ink-soft)" }}>
            Kalau dialog cetak tidak muncul di preview ini, gunakan tombol "Export CSV" di Ringkasan lalu proses via Mail Merge di Word (cara umum untuk label Tom &amp; Jerry).
          </p>
        </>
      )}

      <style>{printCss}</style>
      <div id="wj-print-area">
        <div style={{
          paddingTop: `${c.marginTop}mm`, paddingLeft: `${c.marginLeft}mm`,
          display: "grid",
          gridTemplateColumns: `repeat(${c.cols}, ${c.labelWidth}mm)`,
          gridAutoRows: `${c.labelHeight}mm`,
          columnGap: `${c.gapX}mm`, rowGap: `${c.gapY}mm`,
        }}>
          {printList.map((o) => (
            <div key={o.id} style={{
              width: `${c.labelWidth}mm`, height: `${c.labelHeight}mm`, overflow: "hidden",
              display: "flex", flexDirection: "column", justifyContent: "center",
              padding: "1mm", boxSizing: "border-box", fontFamily: "'Plus Jakarta Sans', Arial, sans-serif",
            }}>
              <div style={{ fontWeight: 700, fontSize: "7.5pt", lineHeight: 1.15, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", color: "#000" }}>
                {o.buyerName || "Tanpa nama"}
              </div>
              <div style={{ fontSize: "6pt", lineHeight: 1.2, color: "#222", overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>
                {o.items.map((i) => `${i.qty}× ${i.name}`).join(", ")}
              </div>
              <div style={{ fontSize: "5.5pt", color: "#555", marginTop: "0.5mm" }}>#{o.id}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   SELLER VIEW
   ============================================================ */
function MenuManager({ menu, updateMenu, onResetSold }) {
  const [editing, setEditing] = useState(null); // menu item being edited, or 'new'
  const [draft, setDraft] = useState({ name: "", price: "", emoji: "svg:donat-gula", category: "Donat", available: true, stock: "20" });
  const [confirmDeleteId, setConfirmDeleteId] = useState(null); // inline delete confirmation, no silent destructive action

  const existingCategories = useMemo(() => [...new Set(menu.map((m) => m.category).filter(Boolean))], [menu]);

  const startNew = () => { setDraft({ name: "", price: "", emoji: "svg:donat-gula", category: "Donat", available: true, stock: "20" }); setEditing("new"); };
  const startEdit = (item) => { setDraft({ ...item, price: String(item.price), stock: item.stock == null ? "" : String(item.stock) }); setEditing(item.id); };

  const save = () => {
    if (!draft.name.trim() || !draft.price || Number(draft.price) <= 0) return;
    // Stok kosong = tak terbatas (null). Angka = batas porsi hari ini.
    const stockVal = String(draft.stock).trim() === "" ? null : Math.max(Number(draft.stock), 0);
    const clean = { ...draft, name: draft.name.trim(), category: draft.category.trim() || "Lainnya", price: Number(draft.price), stock: stockVal };
    if (editing === "new") {
      updateMenu([...menu, { ...clean, id: "m" + Date.now(), sold: 0 }]);
    } else {
      updateMenu(menu.map((m) => (m.id === editing ? { ...clean, id: editing, sold: m.sold || 0 } : m)));
    }
    setEditing(null);
  };
  const confirmRemove = (id) => { updateMenu(menu.filter((m) => m.id !== id)); setConfirmDeleteId(null); };
  const toggleAvailable = (id) => updateMenu(menu.map((m) => (m.id === id ? { ...m, available: !m.available } : m)));

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <p className="font-bold text-sm">Daftar Menu ({menu.length})</p>
        <button onClick={startNew} className="wj-btn wj-btn-primary text-xs px-3.5 py-2.5 flex items-center gap-1"><Plus size={13} /> Tambah Menu</button>
      </div>

      <div className="space-y-2 mb-4">
        {menu.map((item) => {
          const remaining = remainingStock(item);
          const stockLabel = item.stock == null ? "Stok bebas" : `Sisa ${remaining} dari ${item.stock}`;
          return (
          <div key={item.id} className="wj-card p-3 flex items-center gap-3">
            <div className="w-11 h-11 rounded-full flex items-center justify-center text-xl shrink-0" style={{ background: "var(--clay)" }}><ItemIcon emoji={item.emoji} /></div>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-sm truncate">{item.name}</p>
              <p className="text-xs wj-mono" style={{ color: "var(--ink-soft)" }}>{formatRupiah(item.price)} · {stockLabel}</p>
            </div>

            {confirmDeleteId === item.id ? (
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="text-xs font-bold" style={{ color: "var(--chili)" }}>Hapus?</span>
                <button onClick={() => confirmRemove(item.id)} aria-label={`Konfirmasi hapus ${item.name}`} className="wj-btn wj-btn-chili text-xs px-2.5 py-2">Ya</button>
                <button onClick={() => setConfirmDeleteId(null)} aria-label="Batal hapus" className="wj-btn wj-btn-outline text-xs px-2.5 py-2">Batal</button>
              </div>
            ) : (
              <>
                <button
                  onClick={() => toggleAvailable(item.id)}
                  aria-label={`Tandai ${item.name} sebagai ${item.available ? "habis" : "tersedia"}`}
                  className="wj-badge shrink-0"
                  style={item.available ? { background: "#E4F0DE", color: "var(--pandan-dark)", border: "1.5px solid transparent" } : { background: "var(--line)", color: "var(--ink-soft)", border: "1.5px solid transparent" }}
                >
                  {item.available ? "Tersedia" : "Habis"}
                </button>
                <button onClick={() => startEdit(item)} aria-label={`Edit ${item.name}`} className="wj-btn wj-btn-outline w-9 h-9 flex items-center justify-center shrink-0"><PenLine size={13} /></button>
                <button onClick={() => setConfirmDeleteId(item.id)} aria-label={`Hapus ${item.name}`} className="wj-btn wj-btn-outline w-9 h-9 flex items-center justify-center shrink-0" style={{ color: "var(--chili)" }}><Trash2 size={13} /></button>
              </>
            )}
          </div>
          );
        })}
        {menu.length === 0 && <p className="text-sm text-center py-6" style={{ color: "var(--ink-soft)" }}>Belum ada menu. Tambahkan menu pertamamu!</p>}
      </div>

      <button onClick={onResetSold} className="wj-btn wj-btn-outline w-full py-2.5 text-xs flex items-center justify-center gap-1.5 mb-4">
        <Sparkles size={13} aria-hidden="true" /> Reset stok harian (mulai jualan baru)
      </button>

      {editing && (
        <div className="fixed inset-0 z-40 flex items-center justify-center p-4" style={{ background: "rgba(43,33,27,0.5)" }} onClick={() => setEditing(null)}>
          <div className="wj-card wj-pop-in w-full max-w-sm p-5 max-h-[88vh] overflow-y-auto wj-scrollbar-hide" onClick={(e) => e.stopPropagation()}>
            <p className="wj-display text-lg mb-3">{editing === "new" ? "Menu Baru" : "Edit Menu"}</p>
            <label className="text-xs font-bold block mb-1" style={{ color: "var(--ink-soft)" }}>Nama Menu</label>
            <input className="wj-input mb-3" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="Contoh: Risoles Mayo" />

            <div className="flex gap-3 mb-3">
              <div className="flex-1">
                <label className="text-xs font-bold block mb-1" style={{ color: "var(--ink-soft)" }}>Harga (Rp)</label>
                <input className="wj-input" type="number" value={draft.price} onChange={(e) => setDraft({ ...draft, price: e.target.value })} placeholder="5000" />
              </div>
              <div className="flex-1">
                <label className="text-xs font-bold block mb-1" style={{ color: "var(--ink-soft)" }}>Stok Hari Ini</label>
                <input className="wj-input" type="number" value={draft.stock} onChange={(e) => setDraft({ ...draft, stock: e.target.value })} placeholder="kosong = bebas" />
              </div>
            </div>

            <label className="text-xs font-bold block mb-1" style={{ color: "var(--ink-soft)" }}>Kategori</label>
            <input className="wj-input mb-1" list="wj-category-list" value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })} placeholder="Gorengan / Kue Basah / Minuman" />
            <datalist id="wj-category-list">
              {existingCategories.map((c) => <option key={c} value={c} />)}
            </datalist>
            <p className="text-[11px] mb-3" style={{ color: "var(--ink-soft)" }}>Pilih dari kategori yang sudah ada supaya tab menu pembeli tidak terpecah.</p>

            <label className="text-xs font-bold block mb-2" style={{ color: "var(--ink-soft)" }}>Ikon Jajanan Opung</label>
            <div className="grid grid-cols-9 gap-1.5 mb-3">
              {CUSTOM_ICON_ORDER.map((key) => {
                const value = "svg:" + key;
                return (
                  <button key={key} title={CUSTOM_ICON_LABELS[key]} onClick={() => setDraft({ ...draft, emoji: value })} className={`wj-emoji-swatch ${draft.emoji === value ? "wj-emoji-swatch-active" : ""}`}>
                    <ItemIcon emoji={value} />
                  </button>
                );
              })}
            </div>
            <label className="text-xs font-bold block mb-2" style={{ color: "var(--ink-soft)" }}>Atau Emoji Lain</label>
            <div className="grid grid-cols-9 gap-1.5 mb-4">
              {EMOJI_CHOICES.map((e) => (
                <button key={e} onClick={() => setDraft({ ...draft, emoji: e })} className={`wj-emoji-swatch ${draft.emoji === e ? "wj-emoji-swatch-active" : ""}`}>{e}</button>
              ))}
            </div>

            <div className="flex gap-2">
              <button onClick={() => setEditing(null)} className="wj-btn wj-btn-outline flex-1 py-3 text-sm">Batal</button>
              <button onClick={save} className="wj-btn wj-btn-primary flex-1 py-3 text-sm">Simpan</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function HoursSettings({ hours, updateHours }) {
  const status = getOrderStatus(hours);
  const toggleDay = (d) => {
    const next = hours.activeDays.includes(d) ? hours.activeDays.filter((x) => x !== d) : [...hours.activeDays, d].sort();
    updateHours({ ...hours, activeDays: next });
  };
  return (
    <div>
      <div className={`wj-scallop ${status.isOpen ? "wj-scallop-open" : "wj-scallop-closed"} p-4 mb-6`} style={{ background: status.isOpen ? "linear-gradient(180deg, var(--pandan-dark), var(--pandan-deep))" : "linear-gradient(180deg, var(--chili-dark), var(--chili-deep))", borderRadius: 16, color: "#fff" }}>
        <p className="text-xs font-bold uppercase tracking-wide mb-1" style={{ color: "var(--paper)" }}>Status Toko Saat Ini</p>
        <p className="wj-display text-xl">{status.isOpen ? "Buka — menerima order" : "Tutup — tidak menerima order"}</p>
      </div>

      <p className="font-bold text-sm mb-2">Mode Buka Toko</p>
      <div className="grid grid-cols-3 gap-2 mb-6">
        {[
          { key: "auto", label: "Otomatis", icon: <Clock size={14} /> },
          { key: "forceOpen", label: "Paksa Buka", icon: <Power size={14} /> },
          { key: "forceClosed", label: "Paksa Tutup", icon: <X size={14} /> },
        ].map((opt) => (
          <button
            key={opt.key}
            onClick={() => updateHours({ ...hours, mode: opt.key })}
            className="wj-btn py-2.5 text-xs flex flex-col items-center gap-1"
            style={hours.mode === opt.key ? { background: "var(--charcoal)", color: "var(--paper)" } : { background: "#fff", border: "1.5px solid var(--line)", color: "var(--ink-soft)" }}
          >
            {opt.icon} {opt.label}
          </button>
        ))}
      </div>

      <p className="font-bold text-sm mb-2">Jadwal Order Otomatis</p>
      <div className="wj-card p-4 mb-6">
        <div className="flex gap-3 mb-4">
          <div className="flex-1">
            <label className="text-xs font-bold block mb-1" style={{ color: "var(--ink-soft)" }}>Jam Buka</label>
            <input type="time" className="wj-input" value={hours.openTime} onChange={(e) => updateHours({ ...hours, openTime: e.target.value })} />
          </div>
          <div className="flex-1">
            <label className="text-xs font-bold block mb-1" style={{ color: "var(--ink-soft)" }}>Jam Tutup</label>
            <input type="time" className="wj-input" value={hours.closeTime} onChange={(e) => updateHours({ ...hours, closeTime: e.target.value })} />
          </div>
        </div>
        <label className="text-xs font-bold block mb-2" style={{ color: "var(--ink-soft)" }}>Hari Aktif</label>
        <div className="flex gap-1.5 flex-wrap">
          {DAYS.map((d, i) => (
            <button
              key={d}
              onClick={() => toggleDay(i)}
              className="wj-btn w-11 h-9 text-xs"
              style={hours.activeDays.includes(i) ? { background: "var(--marigold)", color: "#fff" } : { background: "#fff", border: "1.5px solid var(--line)", color: "var(--ink-soft)" }}
            >
              {d}
            </button>
          ))}
        </div>
      </div>
      <p className="text-xs" style={{ color: "var(--ink-soft)" }}>
        Catatan: jadwal otomatis mengasumsikan jam tutup lebih besar dari jam buka di hari yang sama (belum mendukung jadwal lintas tengah malam).
      </p>
    </div>
  );
}

function toLocalDateKey(d) {
  // YYYY-MM-DD in local time (bukan UTC) supaya pengelompokan tanggal sesuai
  // zona waktu penjual, bukan bergeser karena toISOString().
  const dt = new Date(d);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
}
function formatDateKeyLabel(key) {
  const [y, m, d] = key.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  const todayKey = toLocalDateKey(new Date());
  const ydayKey = toLocalDateKey(new Date(Date.now() - 86400000));
  if (key === todayKey) return "Hari Ini";
  if (key === ydayKey) return "Kemarin";
  return dt.toLocaleDateString("id-ID", { weekday: "short", day: "2-digit", month: "short" });
}
function csvEscape(v) {
  const s = String(v ?? "");
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
function ordersToCsv(orders) {
  const header = ["No Pesanan", "Tanggal", "Jam", "Nama Pemesan", "Status", "Item", "Total", "Catatan"];
  const rows = orders.map((o) => {
    const dt = new Date(o.time);
    const items = o.items.map((i) => `${i.qty}x ${i.name}`).join("; ");
    return [
      o.id,
      dt.toLocaleDateString("id-ID"),
      dt.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
      o.buyerName || "",
      STATUS_META[orderStatus(o)].label,
      items,
      o.total,
      o.note || "",
    ].map(csvEscape).join(",");
  });
  return [header.join(","), ...rows].join("\n");
}

function OwnerSummary({ settings, updateSettings, orders, menu, updateOrderStatus, updatePaid }) {
  const [draft, setDraft] = useState(settings);
  useEffect(() => setDraft(settings), [settings]);
  const isDirty = JSON.stringify(draft) !== JSON.stringify(settings);
  const pinValid = (draft.sellerPin || "").trim().length >= 4;
  const [showPin, setShowPin] = useState(false);
  const [statusFilter, setStatusFilter] = useState("aktif"); // 'aktif' (baru+diproses) | 'semua' | satu status

  // Kelompokkan semua pesanan per tanggal (lokal), urut terbaru dulu.
  const dateKeys = useMemo(() => {
    const keys = [...new Set(orders.map((o) => toLocalDateKey(o.time)))];
    keys.sort((a, b) => (a < b ? 1 : -1));
    return keys;
  }, [orders]);

  const todayKey = toLocalDateKey(new Date());
  const [selectedDate, setSelectedDate] = useState(todayKey);
  // Kalau tanggal terpilih tak ada pesanannya (mis. hari ini masih kosong), tetap tampilkan hari ini.
  const activeDate = dateKeys.includes(selectedDate) ? selectedDate : (dateKeys.includes(todayKey) ? todayKey : (dateKeys[0] || todayKey));

  const dayOrders = orders.filter((o) => toLocalDateKey(o.time) === activeDate);
  const revenueDay = dayOrders.reduce((s, o) => s + o.total, 0);
  const needsAction = dayOrders.filter((o) => orderStatus(o) !== "selesai").length;

  // Rekap produksi untuk tanggal terpilih, dikelompokkan per menuId.
  const tally = {};
  dayOrders.forEach((o) => o.items.forEach((it) => {
    const key = it.menuId || it.name;
    if (!tally[key]) tally[key] = { name: it.name, qty: 0, menuId: it.menuId };
    tally[key].qty += it.qty;
  }));
  const productionList = Object.values(tally).sort((a, b) => b.qty - a.qty);
  const bestSeller = productionList[0];

  const filteredOrders = dayOrders
    .filter((o) => statusFilter === "semua" || (statusFilter === "aktif" ? orderStatus(o) !== "selesai" : orderStatus(o) === statusFilter))
    .slice().reverse();

  const isToday = activeDate === todayKey;

  const exportCsv = (scope) => {
    const data = scope === "day" ? dayOrders : orders;
    const csv = ordersToCsv(data.slice().sort((a, b) => new Date(a.time) - new Date(b.time)));
    // BOM agar Excel mengenali UTF-8 (karakter Rupiah/nama benar).
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = scope === "day" ? `pesanan-${activeDate}.csv` : `pesanan-semua.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <p className="font-bold text-sm">Ringkasan</p>
        {orders.length > 0 && (
          <button onClick={() => exportCsv("all")} className="wj-btn wj-btn-outline text-xs px-3 py-2 flex items-center gap-1.5">
            <Wallet size={12} aria-hidden="true" /> Export Semua (CSV)
          </button>
        )}
      </div>

      {dateKeys.length > 0 && (
        <div className="flex gap-1.5 mb-3 overflow-x-auto wj-scrollbar-hide">
          {dateKeys.map((k) => (
            <button
              key={k}
              onClick={() => setSelectedDate(k)}
              className="wj-tab shrink-0"
              style={activeDate === k ? { background: "var(--charcoal)", color: "var(--paper)" } : { background: "#fff", border: "1.5px solid var(--line)", color: "var(--ink-soft)" }}
            >
              {formatDateKeyLabel(k)}
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-3 gap-2.5 mb-6">
        <div className="wj-card p-3 text-center">
          <Package size={16} className="mx-auto mb-1" color="var(--marigold-dark)" aria-hidden="true" />
          <p className="wj-display text-lg leading-none">{needsAction}</p>
          <p className="text-[10px]" style={{ color: "var(--ink-soft)" }}>Perlu Diproses</p>
        </div>
        <div className="wj-card p-3 text-center">
          <TrendingUp size={16} className="mx-auto mb-1" color="var(--pandan-dark)" aria-hidden="true" />
          <p className="wj-display text-sm leading-none wj-mono">{formatRupiah(revenueDay)}</p>
          <p className="text-[10px] mt-1" style={{ color: "var(--ink-soft)" }}>Omzet</p>
        </div>
        <div className="wj-card p-3 text-center">
          <Flame size={16} className="mx-auto mb-1" color="var(--chili)" aria-hidden="true" />
          <p className="wj-display text-xs leading-tight">{bestSeller ? bestSeller.name : "-"}</p>
          <p className="text-[10px] mt-1" style={{ color: "var(--ink-soft)" }}>Terlaris</p>
        </div>
      </div>

      <p className="font-bold text-sm mb-2 flex items-center gap-1.5"><Package size={14} aria-hidden="true" /> Rekap Produksi — {formatDateKeyLabel(activeDate)}</p>
      <p className="text-[11px] mb-2" style={{ color: "var(--ink-soft)" }}>Total tiap item yang harus dibuat, dari semua pesanan pada tanggal ini.</p>
      <div className="wj-card p-3 mb-6">
        {productionList.length === 0 ? (
          <p className="text-sm text-center py-4" style={{ color: "var(--ink-soft)" }}>Belum ada pesanan pada tanggal ini.</p>
        ) : (
          <div className="space-y-2">
            {productionList.map((p) => {
              const menuItem = menu.find((m) => m.id === p.menuId);
              return (
                <div key={p.menuId || p.name} className="flex items-center justify-between" style={{ borderBottom: "1px dashed var(--line)", paddingBottom: 8 }}>
                  <div className="flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-full flex items-center justify-center shrink-0" style={{ background: "var(--clay)" }}>
                      {menuItem ? <ItemIcon emoji={menuItem.emoji} /> : <Package size={14} aria-hidden="true" />}
                    </span>
                    <span className="text-sm font-bold">{p.name}</span>
                  </div>
                  <span className="wj-mono text-sm font-bold" style={{ color: "var(--chili)" }}>× {p.qty}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between mb-2">
        <p className="font-bold text-sm">Pesanan {formatDateKeyLabel(activeDate)} ({dayOrders.length})</p>
        {dayOrders.length > 0 && (
          <button onClick={() => exportCsv("day")} className="wj-btn wj-btn-ghost text-xs px-2 py-1.5 flex items-center gap-1">
            Export hari ini
          </button>
        )}
      </div>
      <div className="flex gap-1.5 mb-3 overflow-x-auto wj-scrollbar-hide">
        {[
          { key: "aktif", label: "Perlu Diproses" },
          { key: "semua", label: "Semua" },
          { key: "baru", label: "Baru" },
          { key: "diproses", label: "Diproses" },
          { key: "selesai", label: "Selesai" },
        ].map((f) => (
          <button
            key={f.key}
            onClick={() => setStatusFilter(f.key)}
            className="wj-tab shrink-0"
            style={statusFilter === f.key ? { background: "var(--charcoal)", color: "var(--paper)" } : { background: "#fff", border: "1.5px solid var(--line)", color: "var(--ink-soft)" }}
          >
            {f.label}
          </button>
        ))}
      </div>
      <div className="space-y-2 mb-6 max-h-72 overflow-y-auto wj-scrollbar-hide">
        {filteredOrders.map((o) => {
          const st = orderStatus(o);
          const meta = STATUS_META[st];
          return (
            <div key={o.id} className="wj-card p-3">
              <div className="flex justify-between items-center mb-1">
                <span className="wj-mono text-xs font-bold">#{o.id}</span>
                <span className="text-[10px]" style={{ color: "var(--ink-soft)" }}>{new Date(o.time).toLocaleString("id-ID", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
              </div>
              <p className="text-sm font-bold mb-0.5">{o.buyerName || "Tanpa nama"}</p>
              <p className="text-xs mb-1.5" style={{ color: "var(--ink-soft)" }}>{o.items.map((i) => `${i.qty}× ${i.name}`).join(", ")}</p>
              {o.note && <p className="text-xs mb-1.5 italic" style={{ color: "var(--ink-soft)" }}>Catatan: {o.note}</p>}
              <div className="flex items-center justify-between mt-2">
                <div className="flex items-center gap-2">
                  <p className="wj-mono text-xs font-bold" style={{ color: "var(--chili)" }}>{formatRupiah(o.total)}</p>
                  <span className="wj-badge" style={{ background: meta.bg, color: meta.fg }}>{meta.label}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => updatePaid(o.id, !o.paid)}
                    aria-label={`Tandai pesanan ${o.id} sebagai ${o.paid ? "belum dibayar" : "sudah dibayar"}`}
                    className="wj-badge"
                    style={o.paid ? { background: "#E4F0DE", color: "var(--pandan-dark)", border: "1.5px solid transparent", cursor: "pointer" } : { background: "#fff", color: "var(--ink-soft)", border: "1.5px solid var(--line)", cursor: "pointer" }}
                  >
                    {o.paid ? "✓ Sudah Bayar" : "Tandai Bayar"}
                  </button>
                  {st !== "baru" && (
                    <button
                      onClick={() => updateOrderStatus(o.id, ORDER_STATUSES[ORDER_STATUSES.indexOf(st) - 1])}
                      aria-label={`Kembalikan pesanan ${o.id} ke status sebelumnya`}
                      className="wj-btn wj-btn-ghost w-8 h-8 flex items-center justify-center"
                      title="Batalkan status ini (kembali satu langkah)"
                    >
                      <ArrowLeft size={13} />
                    </button>
                  )}
                  {meta.next && (
                    <button
                      onClick={() => updateOrderStatus(o.id, meta.next)}
                      className="wj-btn wj-btn-pandan text-xs px-3 py-2"
                    >
                      {meta.nextLabel}
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
        {filteredOrders.length === 0 && (
          <p className="text-sm text-center py-6" style={{ color: "var(--ink-soft)" }}>
            {dayOrders.length === 0 ? "Belum ada pesanan pada tanggal ini." : "Tidak ada pesanan di filter ini."}
          </p>
        )}
      </div>

      <p className="font-bold text-sm mb-2 flex items-center gap-1.5"><Settings size={14} aria-hidden="true" /> Pengaturan Toko</p>
      <p className="text-[11px] mb-2" style={{ color: "var(--ink-soft)" }}>
        Menu dan jam order tersimpan otomatis begitu diubah. Untuk profil toko di bawah ini, ubah lalu tekan simpan.
      </p>
      <div className="wj-card p-4 space-y-3">
        <div>
          <label className="text-xs font-bold block mb-1" style={{ color: "var(--ink-soft)" }}>Nama Toko</label>
          <input className="wj-input" value={draft.shopName} onChange={(e) => setDraft({ ...draft, shopName: e.target.value })} />
        </div>
        <div>
          <label className="text-xs font-bold block mb-1" style={{ color: "var(--ink-soft)" }}>Tagline</label>
          <input className="wj-input" value={draft.tagline} onChange={(e) => setDraft({ ...draft, tagline: e.target.value })} />
        </div>
        <div>
          <label className="text-xs font-bold block mb-1" style={{ color: "var(--ink-soft)" }}>No. WhatsApp</label>
          <input className="wj-input" value={draft.waNumber} onChange={(e) => setDraft({ ...draft, waNumber: e.target.value })} />
        </div>
        <div>
          <label className="text-xs font-bold block mb-1" style={{ color: "var(--ink-soft)" }}>Info Pengambilan</label>
          <input className="wj-input" value={draft.pickupNote} onChange={(e) => setDraft({ ...draft, pickupNote: e.target.value })} />
        </div>
        <div>
          <label className="text-xs font-bold block mb-1" style={{ color: "var(--ink-soft)" }}>PIN Penjual</label>
          <div className="relative">
            <input
              type={showPin ? "text" : "password"}
              inputMode="numeric"
              autoComplete="off"
              className="wj-input pr-10"
              value={draft.sellerPin || ""}
              onChange={(e) => setDraft({ ...draft, sellerPin: e.target.value })}
              maxLength={8}
            />
            <button
              type="button"
              onClick={() => setShowPin((s) => !s)}
              aria-label={showPin ? "Sembunyikan PIN" : "Tampilkan PIN"}
              className="wj-btn wj-btn-ghost absolute right-1 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center"
            >
              {showPin ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
          <p className="text-[11px] mt-1" style={{ color: pinValid ? "var(--ink-soft)" : "var(--chili)" }}>
            {pinValid ? "Dipakai untuk membuka mode Penjual — bagikan hanya ke yang berhak." : "Minimal 4 karakter."}
          </p>
        </div>
        <button
          onClick={() => updateSettings(draft)}
          disabled={!isDirty || !draft.shopName.trim() || !pinValid}
          className="wj-btn wj-btn-pandan w-full py-3 text-sm"
        >
          {isDirty ? "Simpan Pengaturan" : "Tersimpan ✓"}
        </button>
      </div>
    </div>
  );
}

function SellerView({ config, updateConfig, orders, updateOrderStatus, updatePaid, onLock, onResetSold }) {
  const [tab, setTab] = useState("menu");
  const today = new Date().toDateString();
  const needsActionCount = orders.filter((o) => new Date(o.time).toDateString() === today && orderStatus(o) !== "selesai").length;
  const tabs = [
    { key: "menu", label: "Menu", icon: <Store size={14} aria-hidden="true" /> },
    { key: "hours", label: "Jam Order", icon: <Clock size={14} aria-hidden="true" /> },
    { key: "summary", label: "Ringkasan", icon: <Users size={14} aria-hidden="true" /> },
    { key: "label", label: "Label", icon: <Receipt size={14} aria-hidden="true" /> },
  ];
  return (
    <div className="max-w-md mx-auto pb-10">
      <div className="px-5 pt-5 pb-3">
        <div className="flex items-center justify-between mb-3">
          <p className="wj-display text-xl">Kelola Toko</p>
          <button onClick={onLock} aria-label="Kunci mode Penjual" className="wj-btn wj-btn-outline text-xs px-3 py-2 flex items-center gap-1.5">
            <Lock size={13} aria-hidden="true" /> Kunci
          </button>
        </div>
        <div className="flex gap-2">
          {tabs.map((t) => (
            <button key={t.key} onClick={() => setTab(t.key)} className={`wj-tab relative ${tab === t.key ? "wj-tab-active" : ""}`} style={tab !== t.key ? { background: "#fff", border: "1.5px solid var(--line)" } : {}}>
              {t.icon} {t.label}
              {t.key === "summary" && needsActionCount > 0 && (
                <span
                  className="wj-mono"
                  style={{ background: "var(--chili)", color: "#fff", fontSize: 10, fontWeight: 700, borderRadius: 999, minWidth: 16, height: 16, padding: "0 4px", display: "inline-flex", alignItems: "center", justifyContent: "center" }}
                  aria-label={`${needsActionCount} pesanan perlu diproses`}
                >
                  {needsActionCount}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>
      <div className="px-5 pt-2">
        {tab === "menu" && <MenuManager menu={config.menu} updateMenu={(menu) => updateConfig({ ...config, menu })} onResetSold={onResetSold} />}
        {tab === "hours" && <HoursSettings hours={config.hours} updateHours={(hours) => updateConfig({ ...config, hours })} />}
        {tab === "summary" && <OwnerSummary settings={config.settings} updateSettings={(settings) => updateConfig({ ...config, settings })} orders={orders} menu={config.menu} updateOrderStatus={updateOrderStatus} updatePaid={updatePaid} />}
        {tab === "label" && <LabelPrintView orders={orders} calibration={config.settings.labelCalibration || DEFAULT_SETTINGS.labelCalibration} updateCalibration={(labelCalibration) => updateConfig({ ...config, settings: { ...config.settings, labelCalibration } })} />}
      </div>
    </div>
  );
}

/* ============================================================
   ROOT APP
   ============================================================ */
export default function App() {
  const [loading, setLoading] = useState(true);
  const [config, setConfig] = useState({ settings: DEFAULT_SETTINGS, hours: DEFAULT_HOURS, menu: DEFAULT_MENU });
  const [orders, setOrders] = useState([]);
  const [role, setRole] = useState("buyer");
  const [sellerUnlocked, setSellerUnlocked] = useState(false);
  const [toast, setToast] = useState(null); // { message, type }

  useEffect(() => {
    (async () => {
      const data = await loadShopData();
      setConfig(data.config);
      setOrders(data.orders);
      setLoading(false);
    })();
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const updateConfig = async (next) => {
    setConfig(next); // optimistic update so the UI never feels stuck
    const ok = await saveConfig(next);
    if (!ok) setToast({ message: "Gagal menyimpan perubahan. Periksa koneksi lalu coba lagi.", type: "error" });
  };
  const addOrder = async (order) => {
    const nextOrders = [...orders, order];
    setOrders(nextOrders);
    // Kurangi stok: naikkan `sold` tiap item sesuai qty pesanan. Ini membuat
    // stok pembeli otomatis berkurang dan bisa "habis" tanpa aksi manual penjual.
    const soldMap = {};
    order.items.forEach((it) => { if (it.menuId) soldMap[it.menuId] = (soldMap[it.menuId] || 0) + it.qty; });
    const nextMenu = config.menu.map((m) => soldMap[m.id] ? { ...m, sold: (m.sold || 0) + soldMap[m.id] } : m);
    const nextConfig = { ...config, menu: nextMenu };
    setConfig(nextConfig);
    const [okO, okC] = await Promise.all([saveOrders(nextOrders), saveConfig(nextConfig)]);
    if (!okO || !okC) setToast({ message: "Pesanan tersimpan di layar ini, tapi gagal tersinkron. Screenshot untuk jaga-jaga.", type: "error" });
  };
  const updateOrderStatus = async (orderId, status) => {
    const next = orders.map((o) => (o.id === orderId ? { ...o, status } : o));
    setOrders(next); // optimistic — seller melihat perubahan langsung sambil menunggu simpan
    const ok = await saveOrders(next);
    if (!ok) setToast({ message: "Status pesanan gagal tersimpan. Coba lagi.", type: "error" });
  };
  const updatePaid = async (orderId, paid) => {
    const next = orders.map((o) => (o.id === orderId ? { ...o, paid } : o));
    setOrders(next);
    const ok = await saveOrders(next);
    if (!ok) setToast({ message: "Status bayar gagal tersimpan. Coba lagi.", type: "error" });
  };
  const resetPin = async (pin) => {
    const next = { ...config, settings: { ...config.settings, sellerPin: pin } };
    setConfig(next);
    await saveConfig(next);
    setSellerUnlocked(true);
    setToast({ message: "PIN disetel ulang ke 1234. Ganti di Pengaturan Toko.", type: "info" });
  };
  const resetSold = async () => {
    const next = { ...config, menu: config.menu.map((m) => ({ ...m, sold: 0 })) };
    setConfig(next);
    const ok = await saveConfig(next);
    setToast({ message: ok ? "Stok harian di-reset. Semua item kembali penuh." : "Gagal reset stok. Coba lagi.", type: ok ? "info" : "error" });
  };

  if (loading) {
    return (
      <div className="wj-root flex items-center justify-center" style={{ minHeight: 480 }}>
        <style>{TOKENS}</style>
        <p className="wj-display text-lg flex items-center gap-2"><span className="wj-steam">🍡</span> Menyiapkan warung...</p>
      </div>
    );
  }

  return (
    <div id="wj-app-shell" className="wj-root" style={{ minHeight: 480 }}>
      <style>{TOKENS}</style>

      {toast && (
        <div className={`wj-toast ${toast.type === "error" ? "wj-toast-error" : ""}`} role="status">
          <AlertCircle size={15} aria-hidden="true" /> {toast.message}
        </div>
      )}

      {role === "buyer" && (
        <BuyerView
          config={config}
          addOrder={addOrder}
          orderCount={orders.length}
          onSellerAccess={() => setRole("seller")}
          orders={orders}
        />
      )}

      {role === "seller" && (
        sellerUnlocked ? (
          <SellerView
            config={config}
            updateConfig={updateConfig}
            orders={orders}
            updateOrderStatus={updateOrderStatus}
            updatePaid={updatePaid}
            onLock={() => { setSellerUnlocked(false); setRole("buyer"); }}
            onResetSold={resetSold}
          />
        ) : (
          <>
            <div className="max-w-md mx-auto px-5 pt-4">
              <button onClick={() => setRole("buyer")} className="wj-btn wj-btn-ghost text-sm flex items-center gap-1.5">
                <ArrowLeft size={15} aria-hidden="true" /> Kembali ke toko
              </button>
            </div>
            <SellerPinGate
              correctPin={config.settings.sellerPin || DEFAULT_SETTINGS.sellerPin}
              onUnlock={() => setSellerUnlocked(true)}
              onResetPin={resetPin}
            />
          </>
        )
      )}
    </div>
  );
}
