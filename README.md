# ☕ Caramell Coffee — Controle de Comissões

Dashboard PWA responsivo para acompanhamento de faturamento e comissões do programa de afiliados **Caramell Coffee** via UpPromote.

---

## 🚀 Como Usar

### Abrir no navegador
Abra o arquivo `index.html` diretamente no navegador ou sirva com um servidor local:
```bash
npx serve .
```

### Instalar como App (PWA)
1. Abra no Chrome do celular
2. Toque no menu ⋮ → **"Adicionar à tela inicial"**
3. O app ficará disponível como um app nativo

### Login
- **Email**: `davisonpaypal@gmail.com`
- **Senha**: `Acessochris2026`

---

## 📊 Funcionalidades

| Recurso | Descrição |
|---|---|
| **Dashboard** | KPIs de faturamento, comissões pendentes/aprovadas/pagas |
| **Gráficos** | Evolução semanal de vendas e comissões (Chart.js) |
| **Comissões** | Lista completa com status (Pendente/Aprovada/Paga/Negada) |
| **Pagamentos** | Histórico de pagamentos recebidos |
| **Configurações** | Link de afiliado, cupom, webhook n8n |
| **PWA** | Instalável no celular, funciona offline |
| **Dark Mode** | Design premium com glassmorphism |

---

## 🔗 Integração com n8n

### Configurar Webhook
1. Crie um workflow no n8n com **Webhook Trigger** (GET)
2. Copie a URL do webhook
3. No arquivo `app.js`, configure:
```javascript
const CONFIG = {
  webhookUrl: 'https://seu-n8n.com/webhook/commission-data',
  // ...
};
```

### Formato de Dados Esperado (JSON)
O webhook deve retornar:
```json
{
  "summary": {
    "totalRevenue": 18745.50,
    "pendingCommission": 1867.30,
    "approvedCommission": 3245.80,
    "paidCommission": 8920.00,
    "totalClicks": 4523,
    "totalReferrals": 187,
    "conversionRate": 4.1,
    "revenueChange": 12.5,
    "approvedChange": 8.3
  },
  "referrals": [
    {
      "id": "REF-1087",
      "order": "#4521",
      "date": "2026-05-02",
      "sale": 189.90,
      "commission": 18.99,
      "status": "pending"
    }
  ],
  "payments": [
    {
      "id": "PAY-032",
      "date": "2026-04-30",
      "amount": 2450.00,
      "method": "PayPal",
      "status": "paid"
    }
  ],
  "chartData": {
    "labels": ["Sem 1", "Sem 2", "Sem 3"],
    "revenue": [1200, 1850, 2100],
    "commission": [120, 185, 210]
  }
}
```

### API UpPromote v2
- **Base URL**: `https://aff-api.uppromote.com/api/v2`
- **Auth**: Header `Authorization: <API_KEY>`
- **Docs**: https://aff-api.uppromote.com/docs/v2

#### Endpoints principais:
| Endpoint | Método | Descrição |
|---|---|---|
| `/affiliates` | GET | Lista afiliados |
| `/referrals` | GET | Lista referrals/vendas |
| `/payments/unpaid` | GET | Pagamentos pendentes |
| `/payments/paid` | GET | Histórico de pagamentos |
| `/coupons` | GET | Cupons do afiliado |
| `/programs` | GET | Programas de afiliados |

---

## 📱 Workflow n8n Sugerido

### Workflow 1: API para Dashboard
```
Webhook (GET) → HTTP Request (UpPromote API) → Code (Formatar) → Respond to Webhook
```

### Workflow 2: Relatório Diário
```
Cron (8h) → HTTP Request (UpPromote API) → Code (Resumo) → WhatsApp/Telegram
```

### Workflow 3: Alertas em Tempo Real
```
Webhook (POST, recebe eventos UpPromote) → Code (Filtrar) → WhatsApp/Telegram
```

---

## 📂 Estrutura
```
📁 Davison - Controle de Comissão/
├── 📄 index.html       ← Dashboard PWA
├── 📄 style.css        ← Design system dark mode
├── 📄 app.js           ← Lógica da aplicação
├── 📄 manifest.json    ← Config PWA
├── 📄 sw.js            ← Service Worker (offline)
├── 📁 icons/
│   ├── icon-192.png
│   └── icon-512.png
└── 📄 README.md        ← Este arquivo
```

---

## 🛠️ Tecnologias
- HTML5 + CSS3 + JavaScript (Vanilla)
- Chart.js 4.x (CDN)
- Service Worker (PWA)
- Google Fonts (Inter)
