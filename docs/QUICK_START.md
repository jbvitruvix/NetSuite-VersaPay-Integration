# Quick Start Guide
## NetSuite-Versapay Integration in 10 Minutes

This guide will get you up and running with the NetSuite-Versapay integration as quickly as possible.

## Prerequisites Checklist

- [ ] Node.js 14+ installed
- [ ] NetSuite account with API access
- [ ] Versapay merchant account
- [ ] Code editor (VS Code recommended)

## Step 1: Install Dependencies (2 minutes)

### Backend
```bash
cd server
npm install
```

### Frontend
```bash
cd frontend
npm install
```

## Step 2: Configure Credentials (3 minutes)

### Create `server/.env`
```bash
PORT=3000

# Versapay (get from Versapay dashboard → Settings → API)
VERSAPAY_API_URL=https://sandbox.versapay.com
VERSAPAY_API_KEY=your_sandbox_api_key
VERSAPAY_API_TOKEN=your_sandbox_api_token
VERSAPAY_WEBHOOK_SECRET=your_webhook_secret

# NetSuite (get from NetSuite → Setup → Integration)
NETSUITE_ACCOUNT_ID=123456
NETSUITE_CONSUMER_KEY=your_consumer_key
NETSUITE_CONSUMER_SECRET=your_consumer_secret
NETSUITE_TOKEN_ID=your_token_id
NETSUITE_TOKEN_SECRET=your_token_secret
NETSUITE_REST_URL=https://123456.suitetalk.api.netsuite.com
```

### Create `frontend/.env`
```bash
VUE_APP_API_URL=http://localhost:3000/api
VUE_APP_VERSAPAY_PUBLIC_KEY=your_versapay_public_key
```

## Step 3: Start the Servers (1 minute)

### Terminal 1 - Backend
```bash
cd server
npm start
```

You should see:
```
🚀 NetSuite-Versapay Integration Server running on port 3000
📊 Health check: http://localhost:3000/health
🔌 Webhook endpoint: http://localhost:3000/api/webhooks/versapay
```

### Terminal 2 - Frontend
```bash
cd frontend
npm run serve
```

You should see:
```
App running at:
- Local:   http://localhost:8080
- Network: http://192.168.1.x:8080
```

## Step 4: Verify Installation (2 minutes)

### Test Backend
```bash
# Health check
curl http://localhost:3000/health

# Should return:
# {"status":"healthy","timestamp":"...","services":{"versapay":true,"netsuite":true}}
```

### Test Frontend
1. Open browser to `http://localhost:8080`
2. You should see the product catalog
3. Products should load from NetSuite

## Step 5: Test Payment Flow (2 minutes)

### Complete a Test Order

1. **Browse Products**
   - View products loaded from NetSuite
   - Click "Add to Cart" on any product

2. **View Cart**
   - Click cart icon (top right)
   - Verify items appear
   - Click "Proceed to Checkout"

3. **Enter Customer Info**
   - First Name: Test
   - Last Name: User
   - Email: test@example.com
   - Phone: 555-0123
   - Click "Continue to Payment"

4. **Enter Payment (Versapay Test Cards)**
   - Card Number: `4111 1111 1111 1111`
   - Expiry: Any future date
   - CVV: `123`
   - Click "Continue to Review"

5. **Review & Complete**
   - Verify order details
   - Click "Complete Order"

6. **Confirmation**
   - You should see order confirmation
   - Note the Order ID and Transaction ID

### Verify in Systems

**In NetSuite:**
- Check Transactions → Sales → Sales Orders
- New sales order should appear
- Payment should be recorded

**In Versapay:**
- Check Dashboard → Transactions
- Approved transaction should appear

## 🎉 Success!

You now have a fully functional NetSuite-Versapay integration!

## Next Steps

### 1. Customize Products
Edit NetSuite inventory items to match your catalog

### 2. Configure Webhooks
Set up Versapay webhooks for real-time updates:
```
URL: https://yourdomain.com/api/webhooks/versapay
Events: transaction.approved, transaction.declined, transaction.refunded
```

### 3. Customize Frontend
Edit `frontend/src/App.vue` to:
- Add your branding
- Customize colors
- Add product images
- Modify checkout flow

### 4. Add Features
- Shipping calculation
- Discount codes
- Order tracking
- Customer accounts

## Common Quick Start Issues

### Products Not Loading

**Problem:** Empty product catalog

**Solution:**
1. Check NetSuite credentials in `server/.env`
2. Verify NetSuite REST API is enabled
3. Check console for error messages:
   ```bash
   # Backend logs
   cd server && npm start
   ```
4. Ensure inventory items exist and are active in NetSuite

### Payment Form Not Appearing

**Problem:** Blank payment section

**Solution:**
1. Verify `VUE_APP_VERSAPAY_PUBLIC_KEY` in `frontend/.env`
2. Check browser console for errors
3. Ensure Versapay SDK is loading (Network tab)

### API Connection Failed

**Problem:** "Cannot connect to server"

**Solution:**
1. Ensure backend is running on port 3000
2. Check `VUE_APP_API_URL` matches backend URL
3. Verify CORS is enabled (already configured)

### NetSuite Authentication Error

**Problem:** "NetSuite API request failed"

**Solution:**
1. Verify OAuth credentials are correct
2. Check that integration record is active
3. Ensure access token hasn't expired
4. Verify account ID format (no dashes)

## Development Tips

### Hot Reload
Both servers support hot reload:
- Frontend: Changes auto-refresh
- Backend: Use `nodemon` for auto-restart:
  ```bash
  npm install -g nodemon
  nodemon server.js
  ```

### Browser DevTools
- Open DevTools (F12)
- Check Console for errors
- Check Network tab for API calls
- Use Vue DevTools extension

### API Testing
Use Postman or curl to test endpoints:
```bash
# Get products
curl http://localhost:3000/api/products

# Create customer
curl -X POST http://localhost:3000/api/customers \
  -H "Content-Type: application/json" \
  -d '{"firstName":"John","lastName":"Doe","email":"john@example.com","phone":"555-0123"}'
```

### Debugging
Add console.log statements:
```javascript
// Backend (server.js)
console.log('Request received:', req.body);

// Frontend (App.vue)
console.log('Product data:', this.products);
```

## Quick Reference

### Start Commands
```bash
# Backend
cd server && npm start

# Frontend
cd frontend && npm run serve

# Both (use two terminals)
```

### Test Credentials

**Versapay Test Cards:**
- Visa: `4111 1111 1111 1111`
- Mastercard: `5555 5555 5555 4444`
- Amex: `3782 822463 10005`
- Declined: `4000 0000 0000 0002`

**Test Customer:**
```json
{
  "firstName": "Test",
  "lastName": "User",
  "email": "test@example.com",
  "phone": "555-0123"
}
```

### Key Endpoints
- Health Check: `http://localhost:3000/health`
- Products API: `http://localhost:3000/api/products`
- Frontend: `http://localhost:8080`

### File Locations
- Backend Config: `server/.env`
- Frontend Config: `frontend/.env`
- Main Backend: `server/server.js`
- Main Frontend: `frontend/src/App.vue`

## Getting Help

1. Check the main [README.md](../README.md) for detailed documentation
2. Review [API_TESTING.md](API_TESTING.md) for API examples
3. See [DEPLOYMENT.md](DEPLOYMENT.md) for production setup

## What's Included

✅ **Backend Features:**
- Complete Versapay API integration
- NetSuite REST API integration
- Customer wallet management
- Payment processing
- Webhook handling
- ~600 lines of production code

✅ **Frontend Features:**
- Product catalog
- Shopping cart
- Multi-step checkout
- Versapay payment form
- Order confirmation
- ~900 lines of Vue.js code

✅ **Ready for Production:**
- Error handling
- Security best practices
- PCI compliant
- Mobile responsive
- Real-time sync

---

**Estimated setup time:** 10 minutes
**Skill level:** Intermediate
**Total code:** ~1,500 lines ready to use!
