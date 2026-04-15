/* ============================================================
   THE ULTIMATE GAMERS CLUB — SUPABASE CONFIG & SHARED JS
   supabase.js
   ============================================================
   
   ⚠️  REPLACE THESE TWO VALUES WITH YOUR OWN FROM SUPABASE:
*/

const SUPABASE_URL = 'https://pfsdhdomffsktjuhucop.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBmc2RoZG9tZmZza3RqdWh1Y29wIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzYyMDc3MDIsImV4cCI6MjA5MTc4MzcwMn0.v7SHumbzsNvLSHClQ18z5FtYZC-nq_vuKf1Sqg875HQ';

/* ============================================================
   DO NOT EDIT BELOW THIS LINE
   ============================================================ */

// Load Supabase via CDN (included via <script> tag in each page)
// We expose a single global `supabase` client.

let supabaseClient = null;

function getSupabase() {
  if (!supabaseClient) {
    supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  }
  return supabaseClient;
}

/* ============================================================
   PRICING HELPERS
   ============================================================ */

let _cachedPricing = null;

async function getPricing() {
  if (_cachedPricing) return _cachedPricing;
  try {
    const { data, error } = await getSupabase()
      .from('pricing')
      .select('*')
      .single();
    if (error || !data) throw error;
    _cachedPricing = data;
    return data;
  } catch {
    // Fallback defaults
    return { min30: 40, hr1: 80, hr2: 150, hr3: 210, night: 499 };
  }
}

/* ============================================================
   BOOKING HELPERS
   ============================================================ */

async function getBookedSlots(date) {
  try {
    const { data, error } = await getSupabase()
      .from('bookings')
      .select('slot')
      .eq('date', date)
      .neq('status', 'cancelled');
    if (error) throw error;
    return (data || []).map(b => b.slot);
  } catch { return []; }
}

async function getBlockedSlots(date) {
  try {
    const { data, error } = await getSupabase()
      .from('blocked_slots')
      .select('slot')
      .eq('date', date);
    if (error) throw error;
    return (data || []).map(b => b.slot);
  } catch { return []; }
}

async function createBooking(booking) {
  const { data, error } = await getSupabase()
    .from('bookings')
    .insert([booking])
    .select()
    .single();
  if (error) throw error;
  return data;
}

async function createNotification(notif) {
  const { data, error } = await getSupabase()
    .from('notifications')
    .insert([notif])
    .select()
    .single();
  if (error) throw error;
  return data;
}

/* ============================================================
   SHARED UI UTILITIES
   ============================================================ */

function showToast(msg, type = '') {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.className = 'toast ' + (type || '');
  void t.offsetWidth;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3500);
}

function createParticles() {
  const container = document.getElementById('particles');
  if (!container) return;
  const colors = ['var(--neon-blue)', 'var(--neon-purple)', 'var(--neon-cyan)'];
  for (let i = 0; i < 60; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    p.style.cssText = `
      left:${Math.random() * 100}%;
      width:${Math.random() * 3 + 1}px;
      height:${Math.random() * 3 + 1}px;
      background:${colors[Math.floor(Math.random() * 3)]};
      animation-duration:${Math.random() * 15 + 8}s;
      animation-delay:${Math.random() * 10}s;
      --drift:${(Math.random() - 0.5) * 200}px;
    `;
    container.appendChild(p);
  }
}

function initCursor() {
  const cursor = document.getElementById('cursor');
  const ring = document.getElementById('cursorRing');
  if (!cursor || !ring) return;
  document.addEventListener('mousemove', e => {
    cursor.style.left = (e.clientX - 6) + 'px';
    cursor.style.top = (e.clientY - 6) + 'px';
    ring.style.left = (e.clientX - 18) + 'px';
    ring.style.top = (e.clientY - 18) + 'px';
  });
}

function initScrollReveal() {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
  }, { threshold: 0.1 });
  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

function initNavScroll() {
  window.addEventListener('scroll', () => {
    const nav = document.getElementById('navbar');
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 50);
  });
}

function toggleMobileNav() {
  document.getElementById('navLinks').classList.toggle('open');
}

function runLoader(callback) {
  const doorLeft = document.getElementById('doorLeft');
  const doorRight = document.getElementById('doorRight');
  const burst = document.getElementById('lightBurst');
  const loader = document.getElementById('loader');
  if (!loader) { callback && callback(); return; }

  setTimeout(() => {
    if (doorLeft) doorLeft.style.transform = 'perspective(800px) rotateY(-75deg)';
    if (doorRight) doorRight.style.transform = 'perspective(800px) rotateY(75deg)';
  }, 700);
  setTimeout(() => {
    if (burst) {
      burst.style.transition = 'all 0.8s ease';
      burst.style.width = '300vw'; burst.style.height = '300vw';
      burst.style.opacity = '0.6';
    }
  }, 2200);
  setTimeout(() => {
    if (burst) burst.style.opacity = '0';
    if (loader) { loader.style.transition = 'opacity 0.6s'; loader.style.opacity = '0'; }
  }, 2700);
  setTimeout(() => {
    if (loader) loader.style.display = 'none';
    callback && callback();
  }, 3300);
}

/* Generate booking ID */
function genBookingId() {
  return 'BKG-' + Date.now().toString(36).toUpperCase();
}
