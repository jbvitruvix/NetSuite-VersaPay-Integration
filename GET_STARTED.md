# 🚀 Get Started with NetSuite-Versapay Integration

Welcome! This guide will help you get up and running quickly.

## What You've Got

A complete, production-ready e-commerce integration with:

- ✅ **Backend Server** (Node.js/Express) - 600 lines
- ✅ **Frontend App** (Vue.js/Vuetify) - 900 lines
- ✅ **Complete Documentation** - 10,000+ words
- ✅ **Ready to Deploy** - Multiple platform options

## 3-Minute Overview

### What It Does

1. **Displays Products** from NetSuite inventory
2. **Accepts Payments** via Versapay (credit cards, ACH)
3. **Creates Orders** automatically in NetSuite
4. **Syncs Everything** in real-time between systems

### How It Works

```
Customer → Browse Products → Add to Cart → Checkout → Payment → Order Created
   ↓            ↓               ↓            ↓          ↓           ↓
Browser    NetSuite API    localStorage   Vue.js   Versapay   NetSuite
```

## Quick Start (10 Minutes)

### 1. Install Dependencies (3 min)

```bash
# Backend
cd server
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Configure Credentials (3 min)

**Create `server/.env`:**
```bash
VERSAPAY_API_KEY=your_key
VERSAPAY_API_TOKEN=your_token
NETSUITE_ACCOUNT_ID=your_id
NETSUITE_CONSUMER_KEY=your_key
NETSUITE_CONSUMER_SECRET=your_secret
NETSUITE_TOKEN_ID=your_token
NETSUITE_TOKEN_SECRET=your_secret
```

**Create `frontend/.env`:**
```bash
VUE_APP_API_URL=http://localhost:3000/api
VUE_APP_VERSAPAY_PUBLIC_KEY=your_public_key
```

### 3. Start Servers (2 min)

**Terminal 1:**
```bash
cd server
npm start
```

**Terminal 2:**
```bash
cd frontend
npm run serve
```

### 4. Test It (2 min)

1. Open `http://localhost:8080`
2. Add product to cart
3. Complete checkout with test card: `4111 1111 1111 1111`
4. Check NetSuite for new sales order!

## Project Files Overview

```
├── server/
│   ├── server.js          ← Backend API (10+ endpoints)
│   └── package.json       ← Dependencies
│
├── frontend/
│   ├── src/App.vue        ← Main Vue component
│   ├── src/main.js        ← Entry point
│   └── package.json       ← Dependencies
│
├── docs/
│   ├── QUICK_START.md     ← Start here!
│   ├── API_TESTING.md     ← Test all endpoints
│   ├── DEPLOYMENT.md      ← Deploy to production
│   └── INDEX.md           ← Documentation guide
│
└── README.md              ← Full reference
```

## Documentation Guide

**New to the project?**
→ Read [docs/QUICK_START.md](docs/QUICK_START.md)

**Need API reference?**
→ Check [docs/API_TESTING.md](docs/API_TESTING.md)

**Ready to deploy?**
→ Follow [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)

**Want full details?**
→ See [README.md](README.md)

## Key Features

### Payment Processing
- Credit card & ACH payments
- Customer wallet management
- One-click repeat payments
- Authorize, capture, refund, void
- PCI compliant (tokenized)

### E-Commerce
- Product catalog from NetSuite
- Shopping cart with persistence
- Multi-step checkout (3 steps)
- Automatic tax calculation
- Order confirmation

### NetSuite Integration
- Auto sales order creation
- Customer sync
- Real-time inventory
- Payment recording
- OAuth authentication

## Common Tasks

### Add Your Products

Products come from NetSuite automatically. To add products:
1. Go to NetSuite → Lists → Inventory → Items
2. Create or edit items
3. Make sure items are active
4. Refresh your frontend - products appear!

### Customize Appearance

Edit `frontend/src/plugins/vuetify.js`:
```javascript
theme: {
  themes: {
    light: {
      primary: '#YOUR_COLOR',  // Change colors here
      secondary: '#YOUR_COLOR',
    }
  }
}
```

### Add Webhook Events

1. Log into Versapay dashboard
2. Settings → Webhooks → Add New
3. URL: `https://yourdomain.com/api/webhooks/versapay`
4. Events: Select which events to receive
5. Copy webhook secret to `.env`

### Deploy to Production

**Quick deploy to Heroku:**
```bash
cd server
heroku create your-app
heroku config:set VERSAPAY_API_KEY=xxx
heroku config:set NETSUITE_ACCOUNT_ID=xxx
# ... set all env vars
git push heroku main
```

See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for all options.

## Architecture

```
┌──────────────┐
│   Browser    │  Vue.js + Vuetify
│  (Customer)  │  Product catalog, Cart, Checkout
└──────┬───────┘
       │ HTTPS
       ▼
┌──────────────┐
│  Node.js API │  Express server
│   (Backend)  │  Business logic, Validation
└──────┬───────┘
       │
   ────┴────────────────
   │                   │
   ▼                   ▼
┌─────────┐      ┌──────────┐
│Versapay │      │ NetSuite │
│   API   │      │   API    │
└─────────┘      └──────────┘
```

## API Endpoints

### Customers
- `POST /api/customers` - Create customer
- `GET /api/customers/:id` - Get customer

### Products
- `GET /api/products` - List all products
- `GET /api/products/:id` - Get product

### Checkout
- `POST /api/checkout` - Process order

### Transactions
- `GET /api/transactions/:id` - Get transaction
- `POST /api/refunds` - Refund transaction

### Health
- `GET /health` - Server health check

## Test Cards

Use these for testing:

| Card Type | Number | Result |
|-----------|--------|--------|
| Visa | 4111 1111 1111 1111 | Approved |
| Mastercard | 5555 5555 5555 4444 | Approved |
| Declined | 4000 0000 0000 0002 | Declined |

**CVV**: Any 3 digits
**Expiry**: Any future date

## Environment Variables

### Backend (server/.env)
```bash
# Required
VERSAPAY_API_KEY=xxx
VERSAPAY_API_TOKEN=xxx
NETSUITE_ACCOUNT_ID=xxx
NETSUITE_CONSUMER_KEY=xxx
NETSUITE_CONSUMER_SECRET=xxx
NETSUITE_TOKEN_ID=xxx
NETSUITE_TOKEN_SECRET=xxx

# Optional
PORT=3000
NODE_ENV=development
```

### Frontend (frontend/.env)
```bash
VUE_APP_API_URL=http://localhost:3000/api
VUE_APP_VERSAPAY_PUBLIC_KEY=pk_xxx
```

## Troubleshooting

### Products not loading?
- Check NetSuite credentials in `server/.env`
- Verify NetSuite REST API is enabled
- Look at backend console for errors

### Payment form not showing?
- Check `VUE_APP_VERSAPAY_PUBLIC_KEY` in `frontend/.env`
- Open browser console for errors
- Verify public key (not private key)

### "Cannot connect to API"?
- Make sure backend is running on port 3000
- Check `VUE_APP_API_URL` is correct
- Verify CORS is enabled (it is by default)

### More help?
See [README.md](README.md) → Troubleshooting section

## Next Steps

1. ✅ Get it running locally (10 minutes)
2. ✅ Complete a test order
3. ✅ Review the code
4. ✅ Customize for your needs
5. ✅ Deploy to production

## Code Examples

### Create a Customer
```bash
curl -X POST http://localhost:3000/api/customers \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "phone": "555-0123"
  }'
```

### Get Products
```bash
curl http://localhost:3000/api/products
```

### Process Checkout
```javascript
// Frontend code
const order = await axios.post('/api/checkout', {
  customerId: 'cust_123',
  items: [
    { productId: '101', quantity: 2 }
  ],
  paymentMethodToken: 'tok_abc123'
});
```

## Production Checklist

Before going live:

- [ ] Switch to production Versapay credentials
- [ ] Use production NetSuite account
- [ ] Enable HTTPS/SSL
- [ ] Configure production webhooks
- [ ] Set up monitoring (UptimeRobot, etc.)
- [ ] Test complete checkout flow
- [ ] Review security settings
- [ ] Set up backups
- [ ] Update CORS origins
- [ ] Enable error tracking (Sentry)

## Resources

### Documentation
- [Quick Start](docs/QUICK_START.md) - 10-minute setup
- [API Testing](docs/API_TESTING.md) - Complete API reference
- [Deployment](docs/DEPLOYMENT.md) - Production guide
- [README](README.md) - Full documentation

### External Links
- [Versapay API Docs](https://docs.versapay.com)
- [NetSuite REST API](https://system.netsuite.com/app/help/helpcenter.nl)
- [Vue.js Guide](https://vuejs.org/guide/)
- [Vuetify Components](https://vuetifyjs.com/components/)

## Support

Need help?

1. Check documentation in `/docs` folder
2. Review [README.md](README.md) troubleshooting section
3. Check server logs for errors
4. Verify all credentials are correct

## What's Included

### Backend Features
✅ Versapay payment processing
✅ NetSuite ERP integration
✅ Customer wallet management
✅ Webhook handling
✅ OAuth authentication
✅ Error handling
✅ ~600 lines production code

### Frontend Features
✅ Product catalog
✅ Shopping cart
✅ Multi-step checkout
✅ Payment form (PCI compliant)
✅ Order confirmation
✅ Mobile responsive
✅ ~900 lines Vue.js code

### Documentation
✅ Complete README
✅ Quick start guide
✅ API testing guide
✅ Deployment guide
✅ Installation guide
✅ ~10,000 words total

## Deployment Options

- **Heroku**: $7-50/month (easiest)
- **AWS**: ~$35/month (scalable)
- **DigitalOcean**: $6-12/month (cost-effective)
- **Docker**: Deploy anywhere

Frontend hosting is free on Netlify or Vercel!

## Quick Commands

```bash
# Install everything
cd server && npm install && cd ../frontend && npm install

# Start backend
cd server && npm start

# Start frontend
cd frontend && npm run serve

# Build for production
cd frontend && npm run build

# Health check
curl http://localhost:3000/health

# Get products
curl http://localhost:3000/api/products
```

## Success!

You now have a complete, production-ready NetSuite-Versapay integration!

**Ready to start?** → [docs/QUICK_START.md](docs/QUICK_START.md)

**Need help?** → [README.md](README.md)

**Ready to deploy?** → [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)

---

**Built with**: Node.js, Vue.js, Versapay, NetSuite
**License**: MIT
**Status**: Production Ready ✅
**Setup Time**: 10 minutes
**Deploy Time**: 1-2 hours
