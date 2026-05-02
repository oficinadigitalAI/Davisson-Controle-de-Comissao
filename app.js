/* ========================================
   Caramell Coffee — Commission Control
   Application Logic
   ======================================== */

// ===== CONFIG =====
const CONFIG = {
  credentials: {
    email: 'davisonpaypal@gmail.com',
    password: 'Acessochris2026'
  },
  userName: 'Davison',
  // Set your n8n webhook URL here when configured
  webhookUrl: '',
  affiliateLink: 'https://caramellcoffee.com/?ref=davison',
  coupon: 'DAVISON10',
  currency: 'USD',
  evolutionApi: {
    baseUrl: 'https://evolution-api-v2-2-3-zzgb.onrender.com',
    apiKey: 'proativa@162',
    instance: 'Davison'
  },
  upPromote: {
    baseUrl: 'https://aff-api.uppromote.com/api/v2',
    apiKey: 'proativa@162'
  },
  // n8n Render webhook URL
  webhookUrl: 'https://n8n-cwe4.onrender.com/webhook/commission-data'
};

// ===== MOCK DATA =====
// Replace with real API data when n8n webhook is configured
const MOCK_DATA = {
  summary: {
    totalRevenue: 18745.50,
    pendingCommission: 1867.30,
    approvedCommission: 3245.80,
    paidCommission: 8920.00,
    totalClicks: 4523,
    totalReferrals: 187,
    conversionRate: 4.1,
    revenueChange: 12.5,
    approvedChange: 8.3
  },
  referrals: [
    { id: 'REF-1087', order: '#4521', date: '2026-05-02', sale: 189.90, commission: 18.99, status: 'pending' },
    { id: 'REF-1086', order: '#4518', date: '2026-05-01', sale: 342.00, commission: 34.20, status: 'approved' },
    { id: 'REF-1085', order: '#4515', date: '2026-04-30', sale: 78.50, commission: 7.85, status: 'paid' },
    { id: 'REF-1084', order: '#4510', date: '2026-04-29', sale: 256.00, commission: 25.60, status: 'approved' },
    { id: 'REF-1083', order: '#4507', date: '2026-04-28', sale: 125.00, commission: 12.50, status: 'paid' },
    { id: 'REF-1082', order: '#4501', date: '2026-04-27', sale: 445.00, commission: 44.50, status: 'pending' },
    { id: 'REF-1081', order: '#4498', date: '2026-04-26', sale: 89.90, commission: 8.99, status: 'denied' },
    { id: 'REF-1080', order: '#4492', date: '2026-04-25', sale: 199.00, commission: 19.90, status: 'paid' },
    { id: 'REF-1079', order: '#4488', date: '2026-04-24', sale: 312.50, commission: 31.25, status: 'approved' },
    { id: 'REF-1078', order: '#4483', date: '2026-04-23', sale: 167.00, commission: 16.70, status: 'paid' },
    { id: 'REF-1077', order: '#4479', date: '2026-04-22', sale: 520.00, commission: 52.00, status: 'approved' },
    { id: 'REF-1076', order: '#4474', date: '2026-04-21', sale: 95.00, commission: 9.50, status: 'pending' },
    { id: 'REF-1075', order: '#4470', date: '2026-04-20', sale: 278.00, commission: 27.80, status: 'paid' },
    { id: 'REF-1074', order: '#4465', date: '2026-04-19', sale: 156.50, commission: 15.65, status: 'approved' },
    { id: 'REF-1073', order: '#4460', date: '2026-04-18', sale: 410.00, commission: 41.00, status: 'paid' },
  ],
  payments: [
    { id: 'PAY-032', date: '2026-04-30', amount: 2450.00, method: 'PayPal', status: 'paid' },
    { id: 'PAY-031', date: '2026-04-15', amount: 1890.00, method: 'PayPal', status: 'paid' },
    { id: 'PAY-030', date: '2026-03-31', amount: 2100.00, method: 'PayPal', status: 'paid' },
    { id: 'PAY-029', date: '2026-03-15', amount: 1680.00, method: 'PayPal', status: 'paid' },
    { id: 'PAY-028', date: '2026-02-28', amount: 800.00, method: 'PayPal', status: 'paid' },
  ],
  chartData: {
    labels: ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4', 'Sem 5', 'Sem 6', 'Sem 7', 'Sem 8'],
    revenue: [1200, 1850, 2100, 1780, 2450, 2800, 3100, 3465],
    commission: [120, 185, 210, 178, 245, 280, 310, 346]
  }
};

// ===== STATE =====
let state = {
  isLoggedIn: false,
  currentPage: 'pageDashboard',
  selectedPeriod: 30,
  data: null,
  chart: null
};

// ===== DOM ELEMENTS =====
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
  // Check if already logged in
  if (localStorage.getItem('cc_logged_in') === 'true') {
    state.isLoggedIn = true;
    showApp();
  }

  setupEventListeners();
});

// ===== EVENT LISTENERS =====
function setupEventListeners() {
  // Login form
  $('#loginForm').addEventListener('submit', handleLogin);

  // Period selector
  $$('.period-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      $$('.period-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.selectedPeriod = btn.dataset.period;
      loadData();
    });
  });

  // Bottom navigation
  $$('.nav-item').forEach(btn => {
    btn.addEventListener('click', () => {
      navigateTo(btn.dataset.page);
    });
  });

  // View all links
  $$('.view-all').forEach(link => {
    link.addEventListener('click', () => {
      navigateTo('pageCommissions');
    });
  });

  // Refresh
  $('#btnRefresh').addEventListener('click', () => {
    loadData();
    showToast('Dados atualizados! ✨');
  });

  // Logout
  $('#btnLogout').addEventListener('click', handleLogout);
  $('#btnLogoutItem')?.addEventListener('click', handleLogout);

  // Copy buttons
  $('#btnCopyLink')?.addEventListener('click', () => {
    copyToClipboard(CONFIG.affiliateLink);
    showToast('Link copiado! 📋');
  });
  $('#btnCopyCoupon')?.addEventListener('click', () => {
    copyToClipboard(CONFIG.coupon);
    showToast('Cupom copiado! 📋');
  });

  // Webhook n8n / Evolution API
  $('#btnWebhookConfig')?.addEventListener('click', handleWebhookConfig);
  $('#btnCloseModal')?.addEventListener('click', () => $('#modalQr').classList.remove('active'));
}

// ===== WEBHOOK & EVOLUTION API =====
async function handleWebhookConfig() {
  $('#modalQr').classList.add('active');
  $('#qrContainer').innerHTML = '<div class="loader"></div><p>Gerando QR Code...</p>';

  try {
    const qr = await fetchQrCode();
    if (qr) {
      $('#qrContainer').innerHTML = `<img src="${qr}" alt="WhatsApp QR Code">`;
    } else {
      throw new Error('Falha ao gerar QR Code');
    }
  } catch (err) {
    $('#qrContainer').innerHTML = `<p style="color:var(--accent-red)">Erro: ${err.message}</p>`;
    console.error('Evolution API Error:', err);
  }
}

async function fetchQrCode() {
  const { baseUrl, apiKey, instance } = CONFIG.evolutionApi;
  
  try {
    showToast('Iniciando instância...');
    
    // 1. Create instance (if not exists)
    const createRes = await fetch(`${baseUrl}/instance/create`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'apikey': apiKey },
      body: JSON.stringify({ 
        instanceName: instance, 
        token: apiKey, 
        qrcode: true,
        integration: 'WHATSAPP-BAILEYS'
      })
    });

    const createData = await createRes.json();
    console.log('Instance Create/Check:', createData);

    showToast('Gerando código...');

    // 2. Get QR Code
    // Evolution API v2 often returns the QR code base64 directly in the connect endpoint
    const res = await fetch(`${baseUrl}/instance/connect/${instance}`, {
      headers: { 'apikey': apiKey }
    });
    
    const data = await res.json();
    
    // Check various common return paths for v2
    return data.base64 || data.code || (data.qrcode && data.qrcode.base64);
  } catch (err) {
    console.error('fetchQrCode error:', err);
    return null;
  }
}

// ===== AUTH =====
function handleLogin(e) {
  e.preventDefault();
  const email = $('#loginEmail').value;
  const password = $('#loginPassword').value;

  if (email === CONFIG.credentials.email && password === CONFIG.credentials.password) {
    state.isLoggedIn = true;
    localStorage.setItem('cc_logged_in', 'true');
    showApp();
  } else {
    $('#loginError').textContent = 'E-mail ou senha incorretos';
    $('#loginForm').classList.add('shake');
    setTimeout(() => $('#loginForm').classList.remove('shake'), 500);
  }
}

function handleLogout() {
  state.isLoggedIn = false;
  localStorage.removeItem('cc_logged_in');
  $('#loginScreen').classList.remove('hidden');
  $('#appContainer').classList.remove('active');
  $('#bottomNav').style.display = 'none';
  $('#loginEmail').value = '';
  $('#loginPassword').value = '';
  $('#loginError').textContent = '';
}

function showApp() {
  $('#loginScreen').classList.add('hidden');
  $('#appContainer').classList.add('active');
  $('#bottomNav').style.display = 'flex';
  updateGreeting();
  loadData();
}

// ===== NAVIGATION =====
function navigateTo(pageId) {
  state.currentPage = pageId;
  $$('.page').forEach(p => p.classList.remove('active'));
  $(`#${pageId}`).classList.add('active');
  $$('.nav-item').forEach(n => n.classList.remove('active'));
  $(`.nav-item[data-page="${pageId}"]`).classList.add('active');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ===== DATA LOADING =====
async function loadData() {
  // 1. Try to fetch from Webhook (recommended)
  if (CONFIG.webhookUrl) {
    try {
      const res = await fetch(CONFIG.webhookUrl);
      if (res.ok) {
        state.data = await res.json();
        renderDashboard();
        renderCommissions();
        renderPayments();
        renderSettings();
        return;
      }
    } catch (err) {
      console.warn('Webhook unavailable, trying direct API:', err);
    }
  }

  // 2. Fallback: Fetch directly from UpPromote API
  try {
    showToast('Buscando dados reais...');
    const data = await fetchFromUpPromote();
    if (data) {
      state.data = data;
      renderDashboard();
      renderCommissions();
      renderPayments();
      renderSettings();
      return;
    }
  } catch (err) {
    console.error('Direct API failed:', err);
  }

  // 3. Last resort: Use MOCK_DATA
  state.data = MOCK_DATA;
  renderDashboard();
  renderCommissions();
  renderPayments();
  renderSettings();
}

async function fetchFromUpPromote() {
  const { baseUrl, apiKey } = CONFIG.upPromote;
  const headers = { 'Authorization': apiKey };

  try {
    // Fetch referrals and summary data
    const [refRes, payRes] = await Promise.all([
      fetch(`${baseUrl}/referrals`, { headers }),
      fetch(`${baseUrl}/payments/paid`, { headers })
    ]);

    const referrals = await refRes.json();
    const payments = await payRes.json();

    // Map to app structure
    return {
      summary: {
        totalRevenue: referrals.reduce((s, r) => s + parseFloat(r.sale_amount || 0), 0),
        pendingCommission: referrals.filter(r => r.status === 'pending').reduce((s, r) => s + parseFloat(r.commission_amount || 0), 0),
        approvedCommission: referrals.filter(r => r.status === 'approved').reduce((s, r) => s + parseFloat(r.commission_amount || 0), 0),
        paidCommission: payments.reduce((s, p) => s + parseFloat(p.amount || 0), 0),
        totalClicks: 0, // Not directly in referrals
        totalReferrals: referrals.length,
        conversionRate: 0,
        revenueChange: 0,
        approvedChange: 0
      },
      referrals: referrals.map(r => ({
        id: r.id,
        order: r.order_number,
        date: r.created_at.split(' ')[0],
        sale: parseFloat(r.sale_amount),
        commission: parseFloat(r.commission_amount),
        status: r.status
      })),
      payments: payments.map(p => ({
        id: p.id,
        date: p.created_at.split(' ')[0],
        amount: parseFloat(p.amount),
        method: p.payment_method,
        status: 'paid'
      })),
      chartData: {
        labels: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai'], // Simplified
        revenue: [0, 0, 0, 0, 0],
        commission: [0, 0, 0, 0, 0]
      }
    };
  } catch (err) {
    console.error('fetchFromUpPromote error:', err);
    return null;
  }
}

// ===== RENDER DASHBOARD =====
function renderDashboard() {
  const d = state.data.summary;

  $('#kpiFaturamento').textContent = formatCurrency(d.totalRevenue);
  $('#kpiFaturamentoChange').innerHTML = `${d.revenueChange >= 0 ? '↑' : '↓'} ${Math.abs(d.revenueChange)}%`;
  $('#kpiFaturamentoChange').className = `kpi-change ${d.revenueChange >= 0 ? 'up' : 'down'}`;

  $('#kpiPendentes').textContent = formatCurrency(d.pendingCommission);
  $('#kpiPendentesCount').textContent = `${d.totalReferrals} referrals`;

  $('#kpiAprovadas').textContent = formatCurrency(d.approvedCommission);
  $('#kpiAprovadasChange').innerHTML = `${d.approvedChange >= 0 ? '↑' : '↓'} ${Math.abs(d.approvedChange)}%`;
  $('#kpiAprovadasChange').className = `kpi-change ${d.approvedChange >= 0 ? 'up' : 'down'}`;

  $('#kpiPagas').textContent = formatCurrency(d.paidCommission);
  $('#kpiPagasCount').textContent = `${state.data.payments.length} pagamentos`;

  renderChart();
  renderRecentReferrals();
}

function renderRecentReferrals() {
  const list = $('#recentReferrals');
  const recent = state.data.referrals.slice(0, 5);
  list.innerHTML = recent.map((r, i) => `
    <div class="referral-item animate-in" style="animation-delay:${i * 0.06}s">
      <div class="referral-icon">${getStatusEmoji(r.status)}</div>
      <div class="referral-info">
        <div class="referral-order">Pedido ${r.order}</div>
        <div class="referral-date">${formatDate(r.date)}</div>
      </div>
      <div class="referral-amount">
        <div class="referral-sale">${formatCurrency(r.sale)}</div>
        <div class="referral-commission">+${formatCurrency(r.commission)}</div>
      </div>
    </div>
  `).join('');
}

// ===== RENDER CHART =====
function renderChart() {
  const ctx = $('#chartComissoes').getContext('2d');

  if (state.chart) state.chart.destroy();

  const gradient1 = ctx.createLinearGradient(0, 0, 0, 220);
  gradient1.addColorStop(0, 'rgba(108, 92, 231, 0.3)');
  gradient1.addColorStop(1, 'rgba(108, 92, 231, 0.01)');

  const gradient2 = ctx.createLinearGradient(0, 0, 0, 220);
  gradient2.addColorStop(0, 'rgba(0, 184, 148, 0.2)');
  gradient2.addColorStop(1, 'rgba(0, 184, 148, 0.01)');

  state.chart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: state.data.chartData.labels,
      datasets: [
        {
          label: 'Faturamento',
          data: state.data.chartData.revenue,
          borderColor: '#6c5ce7',
          backgroundColor: gradient1,
          borderWidth: 2.5,
          tension: 0.4,
          fill: true,
          pointRadius: 0,
          pointHitRadius: 20,
          pointHoverRadius: 5,
          pointHoverBackgroundColor: '#6c5ce7'
        },
        {
          label: 'Comissão',
          data: state.data.chartData.commission,
          borderColor: '#00b894',
          backgroundColor: gradient2,
          borderWidth: 2,
          tension: 0.4,
          fill: true,
          pointRadius: 0,
          pointHitRadius: 20,
          pointHoverRadius: 5,
          pointHoverBackgroundColor: '#00b894'
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: {
          display: true,
          position: 'top',
          labels: {
            color: '#8888a0',
            font: { family: 'Inter', size: 11 },
            boxWidth: 12, padding: 16, usePointStyle: true
          }
        },
        tooltip: {
          backgroundColor: '#1a1a2e',
          titleColor: '#f0f0f8',
          bodyColor: '#a0a0b0',
          borderColor: 'rgba(255,255,255,0.08)',
          borderWidth: 1,
          padding: 12,
          cornerRadius: 10,
          titleFont: { family: 'Inter', weight: '600' },
          bodyFont: { family: 'Inter' },
          callbacks: {
            label: (ctx) => `${ctx.dataset.label}: ${formatCurrency(ctx.parsed.y)}`
          }
        }
      },
      scales: {
        x: {
          grid: { color: 'rgba(255,255,255,0.03)' },
          ticks: { color: '#55556a', font: { family: 'Inter', size: 10 } }
        },
        y: {
          grid: { color: 'rgba(255,255,255,0.03)' },
          ticks: {
            color: '#55556a',
            font: { family: 'Inter', size: 10 },
            callback: (v) => '$' + (v >= 1000 ? (v/1000).toFixed(1) + 'k' : v)
          }
        }
      }
    }
  });
}

// ===== RENDER COMMISSIONS =====
function renderCommissions() {
  const d = state.data;
  $('#statTotal').textContent = d.referrals.length;
  $('#statClicks').textContent = d.summary.totalClicks.toLocaleString();
  $('#statConversion').textContent = d.summary.conversionRate + '%';

  const list = $('#allCommissions');
  list.innerHTML = d.referrals.map((r, i) => `
    <div class="referral-item animate-in" style="animation-delay:${i * 0.04}s">
      <div class="referral-icon">${getStatusEmoji(r.status)}</div>
      <div class="referral-info">
        <div class="referral-order">Pedido ${r.order} <span class="status-badge ${r.status}">${getStatusLabel(r.status)}</span></div>
        <div class="referral-date">${formatDate(r.date)} · ${r.id}</div>
      </div>
      <div class="referral-amount">
        <div class="referral-sale">${formatCurrency(r.sale)}</div>
        <div class="referral-commission">+${formatCurrency(r.commission)}</div>
      </div>
    </div>
  `).join('');
}

// ===== RENDER PAYMENTS =====
function renderPayments() {
  const d = state.data;
  const totalPaid = d.payments.reduce((s, p) => s + p.amount, 0);

  $('#payTotal').textContent = formatCurrency(totalPaid);
  $('#payPending').textContent = formatCurrency(d.summary.pendingCommission + d.summary.approvedCommission);
  $('#payCount').textContent = d.payments.length;

  const list = $('#paymentsList');
  list.innerHTML = d.payments.map((p, i) => `
    <div class="referral-item animate-in" style="animation-delay:${i * 0.06}s">
      <div class="referral-icon">💸</div>
      <div class="referral-info">
        <div class="referral-order">${p.id} <span class="status-badge paid">Pago</span></div>
        <div class="referral-date">${formatDate(p.date)} · ${p.method}</div>
      </div>
      <div class="referral-amount">
        <div class="referral-sale" style="color:var(--accent-green)">${formatCurrency(p.amount)}</div>
      </div>
    </div>
  `).join('');
}

// ===== RENDER SETTINGS =====
function renderSettings() {
  $('#affiliateLink').textContent = CONFIG.affiliateLink;
  $('#affiliateCoupon').textContent = CONFIG.coupon;
  $('#webhookUrl').textContent = CONFIG.webhookUrl || 'Não configurado';
}

// ===== UTILITIES =====
function formatCurrency(value) {
  return '$' + value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatDate(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
}

function getStatusEmoji(status) {
  const map = { pending: '⏳', approved: '✅', paid: '💸', denied: '❌' };
  return map[status] || '📋';
}

function getStatusLabel(status) {
  const map = { pending: 'Pendente', approved: 'Aprovada', paid: 'Paga', denied: 'Negada' };
  return map[status] || status;
}

function updateGreeting() {
  const hour = new Date().getHours();
  let greeting = 'Boa noite';
  if (hour >= 5 && hour < 12) greeting = 'Bom dia';
  else if (hour >= 12 && hour < 18) greeting = 'Boa tarde';
  $('#headerGreeting').textContent = greeting;
  $('#headerName').textContent = CONFIG.userName;
  $('#headerAvatar').textContent = CONFIG.userName.charAt(0).toUpperCase();
}

function copyToClipboard(text) {
  navigator.clipboard.writeText(text).catch(() => {
    const ta = document.createElement('textarea');
    ta.value = text; document.body.appendChild(ta);
    ta.select(); document.execCommand('copy');
    document.body.removeChild(ta);
  });
}

function showToast(msg) {
  const toast = $('#toast');
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2500);
}

// ===== SERVICE WORKER =====
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
