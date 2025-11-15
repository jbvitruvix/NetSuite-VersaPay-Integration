# NetSuite-Versapay E-Commerce Integration

A complete, production-ready integration between NetSuite ERP and Versapay payment processing for e-commerce applications.

## 🚀 Features

### Payment Processing
- **Tokenized Payment Processing**: PCI-compliant credit card tokenization via Versapay SDK
- **Customer Wallet Management**: Create and manage customer payment profiles
- **Multiple Payment Methods**: Support for credit cards and ACH/bank accounts
- **Transaction Lifecycle**: Full support for authorize, capture, refund, and void operations
- **One-Click Payments**: Store payment methods for repeat purchases

### E-Commerce
- **Product Catalog**: Dynamic product listing from NetSuite inventory
- **Shopping Cart**: Persistent cart with localStorage
- **Multi-Step Checkout**: Guided checkout flow (Customer Info → Payment → Review)
- **Tax Calculation**: Automatic tax computation
- **Order Management**: Complete order processing and confirmation

### NetSuite Integration
- **Sales Order Creation**: Automatic creation of sales orders in NetSuite
- **Customer Synchronization**: Sync customer data between Versapay and NetSuite
- **Item Management**: Real-time product and pricing data from NetSuite
- **Payment Recording**: Automatic customer payment records in NetSuite
- **OAuth 1.0a Authentication**: Secure NetSuite API access

### Security
- **Webhook Verification**: HMAC-SHA256 signature verification for webhooks
- **PCI Compliance**: Tokenized payments (no card data touches your server)
- **Environment Variables**: Secure credential management
- **CORS Protection**: Configurable cross-origin resource sharing

## 📋 Prerequisites

- Node.js 14+ and npm
- NetSuite account with REST API access
- Versapay merchant account
- Valid SSL certificate (for production webhooks)

## 🛠️ Installation

### 1. Clone or Set Up Project

```bash
# Your project is already set up at:
cd "/Users/jimboyles/Documents/Versapay Integration"
```

### 2. Install Backend Dependencies

```bash
cd server
npm install
```

### 3. Install Frontend Dependencies

```bash
cd ../frontend
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the `server` directory:

```bash
# Server Configuration
PORT=3000

# Versapay Configuration
VERSAPAY_API_URL=https://api.versapay.com
VERSAPAY_API_KEY=your_api_key_here
VERSAPAY_API_TOKEN=your_api_token_here
VERSAPAY_WEBHOOK_SECRET=your_webhook_secret_here

# NetSuite Configuration
NETSUITE_ACCOUNT_ID=your_account_id
NETSUITE_CONSUMER_KEY=your_consumer_key
NETSUITE_CONSUMER_SECRET=your_consumer_secret
NETSUITE_TOKEN_ID=your_token_id
NETSUITE_TOKEN_SECRET=your_token_secret
NETSUITE_REST_URL=https://your_account_id.suitetalk.api.netsuite.com
```

Create a `.env` file in the `frontend` directory:

```bash
VUE_APP_API_URL=http://localhost:3000/api
VUE_APP_VERSAPAY_PUBLIC_KEY=your_versapay_public_key
```

## 🚦 Quick Start

### Start the Backend Server

```bash
cd server
npm start
```

The API server will start on `http://localhost:3000`

### Start the Frontend Development Server

```bash
cd frontend
npm run serve
```

The Vue.js app will start on `http://localhost:8080`

### Verify Installation

1. Open `http://localhost:3000/health` - Should return server health status
2. Open `http://localhost:8080` - Should display the e-commerce storefront

## 📚 API Documentation

### Customer Management

#### Create Customer Wallet
```http
POST /api/customers
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@example.com",
  "phone": "555-0123",
  "company": "ACME Corp"
}
```

#### Get Customer
```http
GET /api/customers/:customerId
```

#### Search Customer by Email
```http
GET /api/customers/search/:email
```

### Payment Methods

#### Add Payment Method
```http
POST /api/customers/:customerId/payment-methods
Content-Type: application/json

{
  "paymentMethodToken": "tok_abc123xyz"
}
```

#### Get Payment Methods
```http
GET /api/customers/:customerId/payment-methods
```

### Products

#### List All Products
```http
GET /api/products
```

#### Get Single Product
```http
GET /api/products/:productId
```

### Checkout

#### Process Checkout
```http
POST /api/checkout
Content-Type: application/json

{
  "customerId": "cust_123",
  "items": [
    {
      "productId": "prod_456",
      "quantity": 2
    }
  ],
  "paymentMethodToken": "tok_abc123xyz"
}
```

### Transactions

#### Get Transaction
```http
GET /api/transactions/:transactionId
```

#### Process Refund
```http
POST /api/refunds
Content-Type: application/json

{
  "transactionId": "txn_789",
  "amount": 50.00,
  "reason": "Customer request"
}
```

### Webhooks

#### Versapay Webhook Endpoint
```http
POST /api/webhooks/versapay
X-Versapay-Signature: <hmac_signature>
Content-Type: application/json

{
  "event_type": "transaction.approved",
  "data": { ... }
}
```

## 🏗️ Project Structure

```
/
├── server/                 # Backend Node.js server
│   ├── server.js          # Main server file with all integrations
│   └── package.json       # Backend dependencies
│
├── frontend/              # Vue.js frontend
│   ├── src/
│   │   ├── App.vue       # Main Vue component
│   │   ├── main.js       # Vue entry point
│   │   └── plugins/
│   │       └── vuetify.js # Vuetify configuration
│   ├── public/
│   │   └── index.html    # HTML template
│   ├── package.json      # Frontend dependencies
│   └── vue.config.js     # Vue CLI configuration
│
├── docs/                  # Documentation
├── config/               # Configuration files
└── README.md            # This file
```

## 🔧 Configuration Guide

### NetSuite Setup

1. **Enable SuiteScript and Web Services**
   - Setup → Company → Enable Features
   - Enable SuiteCloud features

2. **Create Integration Record**
   - Setup → Integration → Manage Integrations → New
   - Save Consumer Key and Consumer Secret

3. **Create Access Token**
   - Setup → Users/Roles → Access Tokens → New
   - Save Token ID and Token Secret

4. **Set Up Custom Fields** (Optional)
   - Create custom field `custbody_versapay_transaction_id` on Sales Order and Customer Payment records

### Versapay Setup

1. **Get API Credentials**
   - Log into Versapay dashboard
   - Navigate to Settings → API
   - Generate API Key and Token
   - Save Public Key for frontend

2. **Configure Webhook**
   - Settings → Webhooks → Add New
   - URL: `https://yourdomain.com/api/webhooks/versapay`
   - Events: Select desired events (transaction.approved, transaction.declined, etc.)
   - Save Webhook Secret

3. **Test Mode**
   - Use Versapay sandbox for development
   - Switch to production credentials when ready

## 🧪 Testing

### Test the Backend API

```bash
# Health check
curl http://localhost:3000/health

# Create a customer
curl -X POST http://localhost:3000/api/customers \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Test",
    "lastName": "User",
    "email": "test@example.com",
    "phone": "555-0123"
  }'

# Get products
curl http://localhost:3000/api/products
```

### Test Payment Flow

1. Open frontend at `http://localhost:8080`
2. Browse products and add to cart
3. Proceed to checkout
4. Enter customer information
5. Use Versapay test card: `4111 1111 1111 1111`
6. Complete order

### Test Webhooks Locally

Use ngrok to expose your local server:

```bash
ngrok http 3000
```

Update Versapay webhook URL to the ngrok URL.

## 📦 Deployment

### Backend Deployment (Node.js)

**Option 1: Heroku**
```bash
cd server
heroku create your-app-name
heroku config:set VERSAPAY_API_KEY=your_key
heroku config:set NETSUITE_ACCOUNT_ID=your_id
# ... set all environment variables
git push heroku main
```

**Option 2: AWS Elastic Beanstalk**
```bash
eb init
eb create production
eb setenv VERSAPAY_API_KEY=your_key
eb deploy
```

**Option 3: DigitalOcean App Platform**
- Connect GitHub repository
- Configure environment variables in dashboard
- Deploy

### Frontend Deployment

**Option 1: Netlify**
```bash
cd frontend
npm run build
# Deploy dist/ folder to Netlify
```

**Option 2: Vercel**
```bash
npm install -g vercel
cd frontend
vercel --prod
```

**Option 3: AWS S3 + CloudFront**
```bash
npm run build
aws s3 sync dist/ s3://your-bucket-name
```

### Environment Variables Checklist

Before deploying, ensure these are set:

**Backend:**
- [ ] VERSAPAY_API_KEY
- [ ] VERSAPAY_API_TOKEN
- [ ] VERSAPAY_WEBHOOK_SECRET
- [ ] NETSUITE_ACCOUNT_ID
- [ ] NETSUITE_CONSUMER_KEY
- [ ] NETSUITE_CONSUMER_SECRET
- [ ] NETSUITE_TOKEN_ID
- [ ] NETSUITE_TOKEN_SECRET
- [ ] NETSUITE_REST_URL

**Frontend:**
- [ ] VUE_APP_API_URL (your deployed backend URL)
- [ ] VUE_APP_VERSAPAY_PUBLIC_KEY

## 🔒 Security Best Practices

1. **Never commit `.env` files** - Add to `.gitignore`
2. **Use HTTPS in production** - Required for payment processing
3. **Validate webhook signatures** - Already implemented
4. **Implement rate limiting** - Add middleware like `express-rate-limit`
5. **Add authentication** - Implement JWT or OAuth for protected endpoints
6. **Sanitize inputs** - Validate all user inputs
7. **Keep dependencies updated** - Run `npm audit` regularly

## 🐛 Troubleshooting

### Common Issues

**Issue: "Versapay API request failed"**
- Check API credentials in `.env`
- Verify API key has required permissions
- Check Versapay API status

**Issue: "NetSuite API request failed"**
- Verify OAuth credentials
- Check NetSuite account permissions
- Ensure REST API is enabled

**Issue: "Webhook signature verification failed"**
- Verify webhook secret matches Versapay dashboard
- Check that payload is not modified in transit
- Ensure HTTPS is used in production

**Issue: Products not loading**
- Check NetSuite item records are active
- Verify REST API permissions for inventory items
- Check network tab for API errors

## 📊 Features Roadmap

- [ ] Multi-currency support
- [ ] Subscription/recurring payments
- [ ] Advanced inventory management
- [ ] Customer portal with order history
- [ ] Email notifications
- [ ] Admin dashboard
- [ ] Shipping integration
- [ ] Discount codes and promotions

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

MIT License - feel free to use this in your projects!

## 🆘 Support

- **Versapay Documentation**: https://docs.versapay.com
- **NetSuite REST API**: https://system.netsuite.com/app/help/helpcenter.nl
- **Vue.js Guide**: https://vuejs.org/guide/
- **Vuetify Components**: https://vuetifyjs.com/components/

## 💡 Tips

- Start with Versapay sandbox mode for testing
- Use NetSuite sandbox account for development
- Monitor webhook logs for debugging
- Keep customer data in sync between systems
- Implement proper error handling for production

---

Built with ❤️ using Node.js, Vue.js, Versapay, and NetSuite
