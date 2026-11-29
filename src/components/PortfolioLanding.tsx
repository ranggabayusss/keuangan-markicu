import React from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BarChart3,
  ShieldCheck,
  Database,
  HardDriveUpload,
  Smartphone,
  Sun,
  Moon,
  CheckCircle2,
  Github,
  Code2,
  GraduationCap,
  Layers,
  Lock,
  Sparkles,
  TrendingUp,
  Instagram,
  ExternalLink,
  Camera,
  Tag,
  MessageCircle,
} from 'lucide-react';
import { ThemeMode, UserRole } from '../types';
import { formatRupiah } from '../utils/formatters';
import { SpringSwitch, SPRING_CARD } from './MotionPrimitives';
import {
  DotGrid,
  BlurText,
  ShinyText,
  CountUp,
  SpotlightCard,
  TiltedCard,
  StarBorder,
  Magnet,
  AnimatedContent,
} from './reactbits';

export const GITHUB_PROFILE_URL = 'https://github.com/ranggabayusss';
export const GITHUB_REPO_URL = 'https://github.com/ranggabayusss/keuangan-markicu';
export const MARKICU_INSTAGRAM_URL = 'https://www.instagram.com/markicu.shoes/';

const INSTAGRAM_HIGHLIGHTS = [
  'Before/After.',
  'Blessed Friday.',
  'New Client.',
  'Pricelist.',
  'Past Client.',
];

const INSTAGRAM_POST_PREVIEWS = [
  {
    id: 'post-open',
    label: 'OPEN.',
    tag: 'Reels • Status Operasional',
    caption: 'Workshop siap menerima titipan cuci & perawatan sepatu.',
    accent: 'from-zinc-900 via-zinc-800 to-slate-900',
    url: 'https://www.instagram.com/reel/DdHaYVDhDd8/',
    ctaLabel: 'Lihat Reels di Instagram',
  },
  {
    id: 'post-unarchived',
    label: 'Unarchived.',
    tag: 'Postingan • Before / After',
    caption: 'Hasil perawatan pembersihan mendalam & penyegaran material.',
    accent: 'from-slate-800 via-zinc-800 to-stone-900',
    url: 'https://www.instagram.com/p/Dcu7PGohKcy/',
    ctaLabel: 'Lihat Postingan di Instagram',
  },
];

interface PortfolioLandingProps {
  theme: ThemeMode;
  onToggleTheme: (next: ThemeMode) => void;
  hasActiveSession: boolean;
  currentRole: UserRole;
  currentUserName: string;
  onEnterDemo: () => void;
  onLoginAccount: () => void;
  onContinueToDashboard: () => void;
}

const TECH_STACK = [
  'React',
  'TypeScript',
  'Vite',
  'Tailwind CSS',
  'Framer Motion',
  'IndexedDB',
  'SheetJS / Excel Export',
  'Vercel',
];

const FEATURE_CARDS = [
  {
    id: 'executive-summary',
    spanClass: 'lg:col-span-3',
    icon: BarChart3,
    iconColor: 'text-blue-600 dark:text-blue-400',
    iconBg: 'bg-blue-50 dark:bg-blue-950/60 border-blue-200/80 dark:border-blue-800/70',
    title: 'Ringkasan Eksekutif & Grafik Arus Kas',
    description:
      'Pemantauan saldo kas, pemasukan, pengeluaran, dan progres target dana secara real-time.',
  },
  {
    id: 'role-access',
    spanClass: 'lg:col-span-3',
    icon: ShieldCheck,
    iconColor: 'text-emerald-600 dark:text-emerald-400',
    iconBg: 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200/80 dark:border-emerald-800/70',
    title: 'Kontrol Akses Berbasis Peran',
    description:
      'Pemisahan tampilan antara Pemilik (kontrol penuh) dan Operasional Staf (pencatatan pesanan & verifikasi pembayaran).',
  },
  {
    id: 'offline-first',
    spanClass: 'lg:col-span-2',
    icon: Database,
    iconColor: 'text-violet-600 dark:text-violet-400',
    iconBg: 'bg-violet-50 dark:bg-violet-950/60 border-violet-200/80 dark:border-violet-800/70',
    title: 'Arsitektur Lokal Offline-First',
    description:
      'Data tersimpan aman langsung di perangkat menggunakan IndexedDB & LocalStorage tanpa biaya server.',
  },
  {
    id: 'backup-restore',
    spanClass: 'lg:col-span-2',
    icon: HardDriveUpload,
    iconColor: 'text-amber-600 dark:text-amber-400',
    iconBg: 'bg-amber-50 dark:bg-amber-950/60 border-amber-200/80 dark:border-amber-800/70',
    title: 'Cadangkan & Pulihkan Data',
    description:
      'Ekspor/impor .json, .xlsx, dan .csv lengkap dengan pratinjau validasi serta mode Smart Merge & Timpa Penuh.',
  },
  {
    id: 'responsive-ui',
    spanClass: 'lg:col-span-2',
    icon: Smartphone,
    iconColor: 'text-rose-600 dark:text-rose-400',
    iconBg: 'bg-rose-50 dark:bg-rose-950/60 border-rose-200/80 dark:border-rose-800/70',
    title: 'Responsif Desktop & Mobile',
    description:
      'Adaptasi tabel menjadi kartu transaksi di layar HP dengan navigasi bottom dock dan animasi transisi spring.',
  },
];

const ARCHITECTURE_POINTS = [
  {
    number: '01',
    title: 'Alasan Pemilihan Arsitektur Lokal IndexedDB',
    description:
      'Menghilangkan ketergantungan pada server eksternal atau biaya berlangganan database awan. Seluruh pencatatan pesanan, kas keluar, dan sesi berjalan instan di peramban dengan latensi baca-tulis mendekati nol.',
  },
  {
    number: '02',
    title: 'Mekanisme Integritas Data & Pemulihan Cadangan',
    description:
      'Setiap transaksi dinormalisasi otomatis untuk menjaga akurasi perhitungan HPP dan alokasi laba 50/50. Fitur impor memvalidasi berkas .json, .xlsx, dan .csv terlebih dahulu sebelum menerapkan Smart Merge atau Timpa Penuh.',
  },
  {
    number: '03',
    title: 'Optimasi UI/UX & Responsivitas Lintas Perangkat',
    description:
      'Mengusung sistem desain frosted glass berpadu tipografi angka tabular-nums agar kolom finansial selalu sejajar. Pada layar seluler, tabel padat berubah menjadi kartu transaksi dan navigasi bottom dock ergonomis.',
  },
];

const SHOWCASE_BARS = [
  { label: 'Sen', income: 68, expense: 24 },
  { label: 'Sel', income: 82, expense: 32 },
  { label: 'Rab', income: 54, expense: 18 },
  { label: 'Kam', income: 92, expense: 40 },
  { label: 'Jum', income: 76, expense: 26 },
  { label: 'Sab', income: 98, expense: 30 },
];

export const PortfolioLanding: React.FC<PortfolioLandingProps> = ({
  theme,
  onToggleTheme,
  hasActiveSession,
  currentRole,
  currentUserName,
  onEnterDemo,
  onLoginAccount,
  onContinueToDashboard,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className="min-h-screen flex flex-col bg-[#F4F6FA] dark:bg-[#09090B] text-slate-900 dark:text-zinc-100 transition-colors duration-300 relative overflow-x-clip"
    >
      {/* Subtle Ambient Background Gradients */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden z-0"
      >
        <div className="absolute -top-32 -left-24 w-96 h-96 rounded-full bg-blue-500/12 dark:bg-blue-600/15 blur-3xl" />
        <div className="absolute top-1/3 -right-24 w-96 h-96 rounded-full bg-emerald-500/10 dark:bg-emerald-500/12 blur-3xl" />
      </div>

      {/* 1. Sticky Glass Navbar */}
      <header className="sticky top-0 z-30 pt-safe px-3 sm:px-6 pt-2.5 sm:pt-3.5">
        <div className="max-w-7xl mx-auto glass-card rounded-2xl sm:rounded-3xl px-3.5 sm:px-5 py-2.5 sm:py-3 flex items-center justify-between gap-2 sm:gap-4">
          {/* Brand Left */}
          <a href="#ringkasan" className="flex items-center gap-2.5 shrink-0">
            <motion.div
              whileHover={{ rotate: -4, scale: 1.05 }}
              transition={SPRING_CARD}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl sm:rounded-2xl bg-gradient-to-br from-blue-600 to-emerald-500 flex items-center justify-center font-display font-bold text-white text-xs sm:text-sm shadow-md shadow-blue-600/20"
            >
              M
            </motion.div>
            <div className="leading-tight">
              <div className="font-display font-semibold text-[13px] sm:text-base text-slate-900 dark:text-white tracking-tight whitespace-nowrap">
                Keuangan Markicu
              </div>
              <div className="hidden sm:block text-[11px] text-slate-500 dark:text-zinc-400 whitespace-nowrap">
                Studi Kasus Portofolio
              </div>
            </div>
          </a>

          {/* Center Anchor Navigation (Desktop) */}
          <nav
            aria-label="Navigasi Studi Kasus"
            className="hidden lg:flex items-center gap-1 bg-slate-100/80 dark:bg-zinc-900/75 border border-slate-200/80 dark:border-zinc-800/80 rounded-full p-1 text-xs font-medium"
          >
            {[
              { href: '#ringkasan', label: 'Ringkasan' },
              { href: '#fitur-utama', label: 'Fitur Utama' },
              { href: '#portofolio-markicu', label: 'Markicu IG' },
              { href: '#arsitektur', label: 'Arsitektur' },
              { href: '#tentang-pembuat', label: 'Tentang Pembuat' },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="px-3 py-1.5 rounded-full text-slate-600 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/90 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2 shrink-0">
            <SpringSwitch
              id="btn-landing-theme-toggle"
              checked={theme === 'dark'}
              onChange={(isDark) => onToggleTheme(isDark ? 'dark' : 'light')}
              ariaLabel="Ubah Tema Terang atau Gelap"
              activeColorClass="bg-zinc-800 border border-zinc-700"
              inactiveColorClass="bg-slate-200 border border-slate-300/70"
              leftIcon={<Sun className="w-3.5 h-3.5 text-amber-500" />}
              rightIcon={<Moon className="w-3.5 h-3.5 text-blue-400" />}
            />

            <motion.button
              id="btn-nav-try-demo"
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              transition={SPRING_CARD}
              onClick={onEnterDemo}
              className="flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-md shadow-blue-600/20 cursor-pointer whitespace-nowrap"
            >
              <span>Coba Demo</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </motion.button>
          </div>
        </div>
      </header>

      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-3.5 sm:px-6 pt-8 sm:pt-12 pb-16 space-y-16 sm:space-y-24">
        {/* 2. Hero Section */}
        <section
          id="ringkasan"
          className="scroll-mt-24 relative rounded-3xl p-1 sm:p-2 -m-1 sm:-m-2 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center"
        >
          {/* Ambient DotGrid Backdrop */}
          <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-3xl opacity-80 [mask-image:radial-gradient(ellipse_at_center,black_55%,transparent_100%)]">
            <DotGrid gap={24} dotSize={1.25} proximity={140} className="w-full h-full" />
          </div>

          {/* Left Narrative & CTA */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50/90 dark:bg-blue-950/60 border border-blue-200/80 dark:border-blue-800/70 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              <ShinyText>Studi Kasus Portofolio &bull; Web Aplikasi Keuangan</ShinyText>
            </div>

            <div className="space-y-4">
              <BlurText
                as="h1"
                className="font-display font-bold text-3xl sm:text-4xl lg:text-5xl text-slate-900 dark:text-white tracking-tight leading-[1.15]"
                segments={[
                  { text: 'Manajemen Arus Kas Modern untuk Operasional' },
                  {
                    text: 'Perawatan Sepatu',
                    className: 'bg-gradient-to-r from-blue-600 to-emerald-500 bg-clip-text text-transparent',
                  },
                ]}
              />
              <p className="text-sm sm:text-base text-slate-600 dark:text-zinc-300 leading-relaxed max-w-2xl">
                <strong className="font-semibold text-slate-900 dark:text-white">Keuangan Markicu</strong> dirancang khusus untuk
                operasional bisnis perawatan sepatu{' '}
                <strong className="font-semibold text-slate-900 dark:text-white">Markicu Shoe Cleaning</strong>{' '}
                (
                <a
                  id="link-hero-markicu-ig"
                  href={MARKICU_INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  @markicu.shoes
                </a>
                ) agar pencatatan pesanan, perhitungan HPP otomatis, pembagian laba 50/50 (<em>Kas Markicu</em> &amp;{' '}
                <em>Uang Jajan</em>), serta pemisahan akses Pemilik dan Staf berjalan cepat langsung di peramban tanpa
                ketergantungan server.
              </p>
            </div>

            {/* Hero CTA Row */}
            <div className="flex flex-wrap items-center gap-3">
              <Magnet strength={0.18}>
                <StarBorder>
                  <motion.button
                    id="btn-hero-try-demo"
                    type="button"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.96 }}
                    transition={SPRING_CARD}
                    onClick={onEnterDemo}
                    className="flex items-center gap-2 px-6 py-3 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-lg shadow-blue-600/25 cursor-pointer whitespace-nowrap"
                  >
                    <span>Lihat Demo Aplikasi</span>
                    <ArrowRight className="w-4 h-4" />
                  </motion.button>
                </StarBorder>
              </Magnet>

              {hasActiveSession ? (
                <motion.button
                  id="btn-hero-continue-dashboard"
                  type="button"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  transition={SPRING_CARD}
                  onClick={onContinueToDashboard}
                  className="flex items-center gap-2 px-5 py-3 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-md shadow-emerald-600/20 cursor-pointer whitespace-nowrap"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    Lanjutkan ke Dashboard ({currentRole === 'owner' ? 'Pemilik' : currentUserName})
                  </span>
                </motion.button>
              ) : (
                <motion.button
                  id="btn-hero-real-login"
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  transition={SPRING_CARD}
                  onClick={onLoginAccount}
                  className="flex items-center gap-2 px-5 py-3 rounded-full glass-card text-slate-700 dark:text-zinc-200 hover:text-blue-600 dark:hover:text-blue-400 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Lock className="w-4 h-4" />
                  <span>Masuk Akun</span>
                </motion.button>
              )}

              <a
                href="#arsitektur"
                className="flex items-center gap-1.5 px-5 py-3 rounded-full glass-card text-slate-700 dark:text-zinc-200 hover:text-blue-600 dark:hover:text-blue-400 text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <Layers className="w-4 h-4" />
                <span>Pelajari Arsitektur</span>
              </a>
            </div>
          </motion.div>

          {/* Right Animated Floating Frosted Preview */}
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 relative"
          >
            <TiltedCard maxTilt={6}>
              <motion.div
                animate={{ y: [0, -5, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                className="glass-card rounded-3xl p-5 sm:p-6 space-y-4 relative"
              >
                {/* Preview Top Status Bar */}
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200/80 dark:border-emerald-800/70">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <ShinyText variant="emerald">100% Lokal &bull; IndexedDB</ShinyText>
                  </span>
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-zinc-400">
                    Pratinjau Antarmuka
                  </span>
                </div>

                {/* Balance Card Preview */}
                <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-600 to-blue-700 text-white shadow-lg shadow-blue-600/20 space-y-3">
                  <div className="flex items-center justify-between text-xs text-blue-100">
                    <span>Saldo Kas Markicu</span>
                    <span className="px-2 py-0.5 rounded-full bg-white/15 font-semibold text-[10px]">
                      Alokasi 50%
                    </span>
                  </div>
                  <div className="font-display text-2xl sm:text-3xl font-bold tracking-tight tabular-nums-pro">
                    <CountUp to={1485000} formatter={(v) => formatRupiah(v)} />
                  </div>
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/15 text-xs tabular-nums-pro">
                    <div>
                      <div className="text-blue-200 text-[10px] uppercase tracking-wider">Pemasukan</div>
                      <div className="font-semibold text-emerald-300 mt-0.5">
                        <CountUp to={2450000} formatter={(v) => `+${formatRupiah(v)}`} />
                      </div>
                    </div>
                    <div>
                      <div className="text-blue-200 text-[10px] uppercase tracking-wider">Pengeluaran</div>
                      <div className="font-semibold text-rose-200 mt-0.5">
                        <CountUp to={560000} formatter={(v) => `-${formatRupiah(v)}`} />
                      </div>
                    </div>
                  </div>
                </div>

              {/* Mini Dual-Tone Cashflow Bars */}
              <div className="p-4 rounded-2xl glass-subcard space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800 dark:text-zinc-100 flex items-center gap-1.5">
                    <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Grafik Arus Kas Mingguan</span>
                  </span>
                  <div className="flex items-center gap-2.5 text-[10px] font-medium text-slate-500 dark:text-zinc-400">
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                      Masuk
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-rose-500" />
                      Keluar
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-6 gap-2 items-end h-24 pt-2">
                  {SHOWCASE_BARS.map((bar) => (
                    <div key={bar.label} className="flex flex-col items-center gap-1.5 h-full justify-end">
                      <div className="w-full flex items-end justify-center gap-1 h-16">
                        <div
                          className="w-2.5 rounded-t-full bg-emerald-500/90"
                          style={{ height: `${bar.income}%` }}
                        />
                        <div
                          className="w-2.5 rounded-t-full bg-rose-500/85"
                          style={{ height: `${bar.expense}%` }}
                        />
                      </div>
                      <span className="text-[10px] font-medium text-slate-500 dark:text-zinc-400">
                        {bar.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick Split Pill Footer */}
              <div className="grid grid-cols-3 gap-2 text-center text-[11px] tabular-nums-pro">
                <div className="p-2 rounded-xl glass-subcard">
                  <div className="text-slate-500 dark:text-zinc-400 text-[10px]">Modal HPP</div>
                  <div className="font-semibold text-amber-600 dark:text-amber-400">Rp 5.000/psg</div>
                </div>
                <div className="p-2 rounded-xl glass-subcard">
                  <div className="text-slate-500 dark:text-zinc-400 text-[10px]">Kas Bisnis</div>
                  <div className="font-semibold text-emerald-600 dark:text-emerald-400">50% Laba</div>
                </div>
                <div className="p-2 rounded-xl glass-subcard">
                  <div className="text-slate-500 dark:text-zinc-400 text-[10px]">Uang Jajan</div>
                  <div className="font-semibold text-violet-600 dark:text-violet-400">50% Laba</div>
                </div>
              </div>
              </motion.div>
            </TiltedCard>
          </motion.div>
        </section>

        {/* 3. Sorotan Fitur Utama (Bento Grid — 5 Cards) */}
        <section id="fitur-utama" className="scroll-mt-24 space-y-6">
          <AnimatedContent>
            <div className="space-y-2 max-w-2xl">
              <div className="text-[11px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                Sorotan Fitur Utama
              </div>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-slate-900 dark:text-white tracking-tight">
                Dirancang untuk Kecepatan Kasir &amp; Ketelitian Pemilik
              </h2>
              <p className="text-sm text-slate-600 dark:text-zinc-400">
                Lima pilar fungsional yang memastikan pencatatan operasional harian tetap akurat, aman, dan mudah diaudit.
              </p>
            </div>
          </AnimatedContent>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
            {FEATURE_CARDS.map((card, idx) => {
              const Icon = card.icon;
              return (
                <AnimatedContent key={card.id} delay={idx * 0.05} className={card.spanClass}>
                  <SpotlightCard className="glass-card rounded-3xl p-5 sm:p-6 flex flex-col justify-between gap-4 h-full">
                    <div
                      className={`w-11 h-11 rounded-2xl border flex items-center justify-center ${card.iconBg} ${card.iconColor}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="space-y-1.5">
                      <h3 className="font-display font-semibold text-base sm:text-lg text-slate-900 dark:text-white">
                        {card.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                        {card.description}
                      </p>
                    </div>
                  </SpotlightCard>
                </AnimatedContent>
              );
            })}
          </div>
        </section>

        {/* 3B. Portofolio Brand Instagram: @markicu.shoes */}
        <section id="portofolio-markicu" className="scroll-mt-24 space-y-6">
          <AnimatedContent>
            <SpotlightCard className="glass-card rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1.5 max-w-2xl">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                  <Instagram className="w-3.5 h-3.5" />
                  <span>Portofolio Brand Nyata &bull; Instagram Showcase</span>
                </div>
                <h2 className="font-display font-bold text-2xl sm:text-3xl text-slate-900 dark:text-white tracking-tight">
                  Markicu Shoe Cleaning (@markicu.shoes)
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                  Aplikasi ini dibangun untuk kebutuhan nyata operasional{' '}
                  <strong className="font-semibold text-slate-900 dark:text-white">Markicu Shoe Cleaning</strong> yang aktif melayani
                  pelanggan melalui Instagram dengan tagline <em>&ldquo;Mari Kita Cuci&rdquo;</em> sejak 2024.
                </p>
              </div>

              <a
                id="link-markicu-instagram"
                href={MARKICU_INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-rose-500 via-fuchsia-600 to-amber-500 hover:opacity-95 text-white text-xs font-semibold shadow-md shadow-rose-500/20 transition-opacity cursor-pointer whitespace-nowrap self-start lg:self-auto"
              >
                <Instagram className="w-4 h-4" />
                <span>Kunjungi @markicu.shoes</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              {/* Left: Instagram Profile Mirror Card */}
              <div className="lg:col-span-5 p-5 rounded-2xl glass-subcard flex flex-col justify-between gap-5">
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-full bg-white text-slate-900 border-2 border-slate-200 dark:border-zinc-700 shadow-sm flex flex-col items-center justify-center text-center shrink-0 leading-none">
                      <span className="font-display font-bold text-[11px] tracking-tight">Markicu.</span>
                      <span className="text-[7px] font-semibold text-slate-500 mt-0.5">Shoe Cleaning</span>
                    </div>
                    <div className="min-w-0">
                      <div className="font-display font-bold text-base text-slate-900 dark:text-white truncate">
                        @markicu.shoes
                      </div>
                      <div className="text-xs font-medium text-slate-500 dark:text-zinc-400">
                        Mari Kita Cuci &bull; Est. 2024
                      </div>
                      <span className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/70">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        <span>OPEN &bull; DM for booked</span>
                      </span>
                    </div>
                  </div>

                  {/* Stats Row from Screenshot */}
                  <div className="grid grid-cols-3 gap-2 text-center tabular-nums-pro">
                    <div className="p-2.5 rounded-xl bg-white/85 dark:bg-zinc-900/85 border border-slate-200/70 dark:border-zinc-800/80">
                      <div className="font-display font-bold text-base text-slate-900 dark:text-white">2</div>
                      <div className="text-[11px] text-slate-500 dark:text-zinc-400">Postingan</div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white/85 dark:bg-zinc-900/85 border border-slate-200/70 dark:border-zinc-800/80">
                      <div className="font-display font-bold text-base text-slate-900 dark:text-white">152</div>
                      <div className="text-[11px] text-slate-500 dark:text-zinc-400">Pengikut</div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white/85 dark:bg-zinc-900/85 border border-slate-200/70 dark:border-zinc-800/80">
                      <div className="font-display font-bold text-base text-slate-900 dark:text-white">32</div>
                      <div className="text-[11px] text-slate-500 dark:text-zinc-400">Mengikuti</div>
                    </div>
                  </div>

                  {/* Story Highlights from Screenshot */}
                  <div className="space-y-2">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                      Sorotan Profil Instagram
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {INSTAGRAM_HIGHLIGHTS.map((item) => (
                        <span
                          key={item}
                          className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-700/80 text-slate-700 dark:text-zinc-200"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200/70 dark:border-zinc-800/80 flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-zinc-400">
                  <span className="flex items-center gap-1.5">
                    <MessageCircle className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                    <span>Pesanan masuk via DM Instagram dicatat langsung ke sistem kas.</span>
                  </span>
                </div>
              </div>

              {/* Right: Recent Feed Showcase & Integration Flow */}
              <div className="lg:col-span-7 flex flex-col justify-between gap-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1">
                  {INSTAGRAM_POST_PREVIEWS.map((post) => (
                    <a
                      id={`link-instagram-${post.id}`}
                      key={post.id}
                      href={post.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group rounded-2xl overflow-hidden border border-slate-200/80 dark:border-zinc-800/80 bg-white/75 dark:bg-zinc-900/75 flex flex-col hover:border-blue-400/80 transition-colors"
                    >
                      <div
                        className={`h-36 sm:h-40 bg-gradient-to-br ${post.accent} p-4 flex flex-col justify-between text-white relative`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="px-2.5 py-0.5 rounded-full bg-white/15 backdrop-blur-sm text-[10px] font-semibold">
                            {post.tag}
                          </span>
                          <Camera className="w-4 h-4 text-white/75 group-hover:scale-110 transition-transform" />
                        </div>
                        <div className="font-display font-bold text-2xl tracking-tight text-center my-auto">
                          {post.label}
                        </div>
                        <div className="text-[10px] text-white/70 text-right">@markicu.shoes</div>
                      </div>
                      <div className="p-3.5 space-y-1">
                        <div className="font-display font-semibold text-xs text-slate-900 dark:text-white flex items-center justify-between gap-2">
                          <span>{post.ctaLabel}</span>
                          <ExternalLink className="w-3 h-3 text-slate-400 group-hover:text-blue-500" />
                        </div>
                        <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                          {post.caption}
                        </p>
                      </div>
                    </a>
                  ))}
                </div>

                {/* Operational Link Pill */}
                <div className="p-4 rounded-2xl glass-subcard flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="flex items-start sm:items-center gap-2.5">
                    <Tag className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5 sm:mt-0" />
                    <span className="text-slate-600 dark:text-zinc-300 leading-relaxed">
                      Paket layanan pada katalog <strong className="text-slate-900 dark:text-white">Keuangan Markicu</strong> disesuaikan
                      langsung dengan sorotan <strong className="text-slate-900 dark:text-white">Pricelist</strong> &amp; promo{' '}
                      <strong className="text-slate-900 dark:text-white">Blessed Friday</strong> di Instagram.
                    </span>
                  </div>
                </div>
              </div>
            </div>
            </SpotlightCard>
          </AnimatedContent>
        </section>

        {/* 4. Tech Stack & Keputusan Arsitektur */}
        <section id="arsitektur" className="scroll-mt-24 space-y-6">
          <AnimatedContent>
            <div className="glass-card rounded-3xl p-6 sm:p-8 space-y-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div className="space-y-2 max-w-2xl">
                <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  Arsitektur &amp; Teknologi
                </div>
                <h2 className="font-display font-bold text-2xl sm:text-3xl text-slate-900 dark:text-white tracking-tight">
                  Tech Stack &amp; Keputusan Arsitektur
                </h2>
                <p className="text-sm text-slate-600 dark:text-zinc-400">
                  Dibangun dengan pendekatan modular yang mengutamakan stabilitas penyimpanan lokal dan kelancaran interaksi antarmuka.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {TECH_STACK.map((tech) => (
                  <span
                    key={tech}
                    className="px-3 py-1.5 rounded-full text-xs font-semibold glass-subcard text-slate-700 dark:text-zinc-200"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {ARCHITECTURE_POINTS.map((point) => (
                <div
                  key={point.number}
                  className="p-5 rounded-2xl glass-subcard space-y-2.5 flex flex-col"
                >
                  <span className="font-display text-xs font-bold tracking-wider text-blue-600 dark:text-blue-400 tabular-nums-pro">
                    POIN ARSITEKTUR {point.number}
                  </span>
                  <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white">
                    {point.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                    {point.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
          </AnimatedContent>
        </section>

        {/* 5. Tentang Pembuat (Creator Profile Card) */}
        <section id="tentang-pembuat" className="scroll-mt-24 space-y-6">
          <AnimatedContent>
            <SpotlightCard className="glass-card rounded-3xl p-6 sm:p-8">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5">
                <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-blue-600 to-emerald-500 flex items-center justify-center font-display font-bold text-xl text-white shadow-lg shadow-blue-600/20 shrink-0">
                  RB
                </div>
                <div className="space-y-1.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                    Tentang Pembuat
                  </div>
                  <h2 className="font-display font-bold text-xl sm:text-2xl text-slate-900 dark:text-white tracking-tight">
                    Rangga Bayu Saputra
                  </h2>
                  <div className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-emerald-700 dark:text-emerald-300">
                    <GraduationCap className="w-4 h-4 shrink-0" />
                    <span>S1 Teknik Komputer — Telkom University | Web &amp; Systems Developer</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed max-w-2xl pt-1">
                    Membangun solusi digital praktis untuk operasional bisnis, mulai dari antarmuka modern yang responsif hingga arsitektur sistem yang andal.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap sm:flex-nowrap md:flex-col gap-2.5 shrink-0">
                <a
                  id="link-creator-github-profile"
                  href={GITHUB_PROFILE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full glass-subcard hover:border-blue-400 text-xs font-semibold text-slate-800 dark:text-zinc-100 transition-colors whitespace-nowrap"
                >
                  <Github className="w-4 h-4" />
                  <span>Profil GitHub</span>
                </a>
                <a
                  id="link-creator-github-repo"
                  href={GITHUB_REPO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-slate-900 dark:bg-white text-white dark:text-zinc-900 hover:opacity-90 text-xs font-semibold transition-opacity whitespace-nowrap"
                >
                  <Code2 className="w-4 h-4" />
                  <span>Lihat Kode Sumber (GitHub)</span>
                </a>
              </div>
            </div>
            </SpotlightCard>
          </AnimatedContent>
        </section>

        {/* 6. Final CTA Banner */}
        <section>
          <AnimatedContent>
            <div className="glass-card rounded-3xl p-6 sm:p-10 text-center space-y-5 relative overflow-hidden">
              <div className="space-y-2 max-w-xl mx-auto">
                <h2 className="font-display font-bold text-2xl sm:text-3xl text-slate-900 dark:text-white tracking-tight">
                  Siap Menjelajahi Aplikasi?
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400">
                  Jelajahi tampilan dashboard lengkap dengan data contoh (dummy), grafik arus kas, hingga simulasi pencatatan pesanan tanpa memerlukan login.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <Magnet strength={0.18}>
                  <StarBorder>
                    <motion.button
                      id="btn-cta-open-app"
                      type="button"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.96 }}
                      transition={SPRING_CARD}
                      onClick={onEnterDemo}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-lg shadow-blue-600/25 cursor-pointer whitespace-nowrap"
                    >
                      <span>Buka Keuangan Markicu</span>
                      <ArrowRight className="w-4 h-4" />
                    </motion.button>
                  </StarBorder>
                </Magnet>
              </div>
            </div>
          </AnimatedContent>
        </section>
      </main>

      {/* Clean Minimalist Footer */}
      <footer className="relative z-10 px-3.5 sm:px-6 pb-8">
        <div className="max-w-7xl mx-auto border-t border-slate-200/80 dark:border-zinc-800/80 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-zinc-400">
          <div className="font-medium text-center sm:text-left">
            Keuangan Markicu &bull; Studi Kasus Portofolio oleh{' '}
            <span className="font-semibold text-slate-800 dark:text-zinc-200">Rangga Bayu Saputra</span>
          </div>
          <div className="flex items-center gap-4">
            <a
              href={MARKICU_INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              Instagram (@markicu.shoes)
            </a>
            <a
              href={GITHUB_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              GitHub
            </a>
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              Repositori
            </a>
          </div>
        </div>
      </footer>
    </motion.div>
  );
};
