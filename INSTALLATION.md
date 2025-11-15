# Installation & Setup

## Quick Installation Commands

### Step 1: Install Backend Dependencies

```bash
cd server
npm install
```

This will install:
- express - Web framework
- axios - HTTP client
- cors - CORS middleware
- dotenv - Environment variables
- oauth-1.0a - NetSuite authentication

### Step 2: Install Frontend Dependencies

```bash
cd ../frontend
npm install
```

This will install:
- vue - Frontend framework
- vuetify - UI components
- axios - HTTP client
- @mdi/font - Material Design icons

### Step 3: Configure Environment Variables

#### Backend Configuration

Create `server/.env`:

```bash
cd ../server
cp ../.env.example .env
```

Then edit `server/.env` with your credentials:

```bash
# Server
PORT=3000
NODE_ENV=development

# Versapay (from Versapay Dashboard → Settings → API)
VERSAPAY_API_URL=https://sandbox.versapay.com
VERSAPAY_API_KEY=your_sandbox_key
VERSAPAY_API_TOKEN=your_sandbox_token
VERSAPAY_WEBHOOK_SECRET=your_webhook_secret

# NetSuite (from NetSuite → Setup → Integration)
NETSUITE_ACCOUNT_ID=123456
NETSUITE_CONSUMER_KEY=your_consumer_key
NETSUITE_CONSUMER_SECRET=your_consumer_secret
NETSUITE_TOKEN_ID=your_token_id
NETSUITE_TOKEN_SECRET=your_token_secret
NETSUITE_REST_URL=https://123456.suitetalk.api.netsuite.com
```

#### Frontend Configuration

Create `frontend/.env`:

```bash
cd ../frontend
cat > .env << EOF
VUE_APP_API_URL=http://localhost:3000/api
VUE_APP_VERSAPAY_PUBLIC_KEY=your_versapay_public_key
EOF
```

### Step 4: Start Development Servers

#### Terminal 1 - Backend Server

```bash
cd server
npm start
```

Expected output:
```
🚀 NetSuite-Versapay Integration Server running on port 3000
📊 Health check: http://localhost:3000/health
🔌 Webhook endpoint: http://localhost:3000/api/webhooks/versapay
```

#### Terminal 2 - Frontend Server

```bash
cd frontend
npm run serve
```

Expected output:
```
App running at:
- Local:   http://localhost:8080/
- Network: http://192.168.1.x:8080/
```

### Step 5: Verify Installation

```bash
# Test backend health
curl http://localhost:3000/health

# Expected response:
# {"status":"healthy","timestamp":"...","services":{"versapay":true,"netsuite":true}}
```

Open browser to `http://localhost:8080` - you should see the product catalog!

## Complete Installation Script

Save this as `install.sh` and run with `bash install.sh`:

```bash
#!/bin/bash

echo "🚀 Installing NetSuite-Versapay Integration..."

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found. Please install Node.js 14+ first."
    exit 1
fi

echo "${GREEN}✅ Node.js $(node -v) detected${NC}"

# Install backend dependencies
echo "${YELLOW}📦 Installing backend dependencies...${NC}"
cd server
npm install
if [ $? -eq 0 ]; then
    echo "${GREEN}✅ Backend dependencies installed${NC}"
else
    echo "❌ Backend installation failed"
    exit 1
fi

# Install frontend dependencies
echo "${YELLOW}📦 Installing frontend dependencies...${NC}"
cd ../frontend
npm install
if [ $? -eq 0 ]; then
    echo "${GREEN}✅ Frontend dependencies installed${NC}"
else
    echo "❌ Frontend installation failed"
    exit 1
fi

# Create .env files if they don't exist
cd ..
if [ ! -f server/.env ]; then
    echo "${YELLOW}📝 Creating server/.env from template...${NC}"
    cp .env.example server/.env
    echo "${GREEN}✅ Created server/.env - PLEASE EDIT WITH YOUR CREDENTIALS${NC}"
fi

if [ ! -f frontend/.env ]; then
    echo "${YELLOW}📝 Creating frontend/.env...${NC}"
    cat > frontend/.env << EOF
VUE_APP_API_URL=http://localhost:3000/api
VUE_APP_VERSAPAY_PUBLIC_KEY=your_versapay_public_key
EOF
    echo "${GREEN}✅ Created frontend/.env - PLEASE EDIT WITH YOUR CREDENTIALS${NC}"
fi

echo ""
echo "${GREEN}🎉 Installation complete!${NC}"
echo ""
echo "Next steps:"
echo "1. Edit server/.env with your Versapay and NetSuite credentials"
echo "2. Edit frontend/.env with your Versapay public key"
echo "3. Start backend:  cd server && npm start"
echo "4. Start frontend: cd frontend && npm run serve"
echo "5. Visit http://localhost:8080"
echo ""
echo "📚 Documentation: See README.md and docs/QUICK_START.md"
```

## Installation Checklist

Use this checklist to ensure everything is set up correctly:

### Prerequisites
- [ ] Node.js 14+ installed (`node -v`)
- [ ] npm installed (`npm -v`)
- [ ] Git installed (optional)
- [ ] Code editor installed (VS Code recommended)

### Backend Setup
- [ ] Navigated to `server` directory
- [ ] Ran `npm install`
- [ ] No installation errors
- [ ] Created `server/.env` file
- [ ] Added Versapay credentials to `.env`
- [ ] Added NetSuite credentials to `.env`
- [ ] Verified credentials are correct

### Frontend Setup
- [ ] Navigated to `frontend` directory
- [ ] Ran `npm install`
- [ ] No installation errors
- [ ] Created `frontend/.env` file
- [ ] Added API URL to `.env`
- [ ] Added Versapay public key to `.env`

### Server Verification
- [ ] Backend server starts without errors
- [ ] Health check responds (`curl http://localhost:3000/health`)
- [ ] Versapay connection verified (check health response)
- [ ] NetSuite connection verified (check health response)
- [ ] No error messages in console

### Frontend Verification
- [ ] Frontend server starts without errors
- [ ] App loads at `http://localhost:8080`
- [ ] Products appear in catalog (from NetSuite)
- [ ] Cart icon visible in header
- [ ] No console errors in browser

### Integration Testing
- [ ] Can add products to cart
- [ ] Cart updates correctly
- [ ] Can proceed to checkout
- [ ] Customer form appears
- [ ] Payment form loads (Versapay SDK)
- [ ] Can complete test order

## Troubleshooting Installation

### "npm install" fails

**Problem**: Dependency installation errors

**Solutions**:
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Use specific Node version (via nvm)
nvm install 18
nvm use 18
npm install
```

### Backend won't start

**Problem**: Server crashes on startup

**Solutions**:
```bash
# Check for missing .env file
ls server/.env

# Verify .env has all required variables
cat server/.env

# Check for syntax errors
node server/server.js
```

### Frontend won't start

**Problem**: Vue app won't compile

**Solutions**:
```bash
# Clear Vue cache
rm -rf frontend/.cache
rm -rf frontend/dist

# Reinstall dependencies
cd frontend
rm -rf node_modules
npm install

# Check Vue CLI version
npm list @vue/cli-service
```

### "Cannot connect to API"

**Problem**: Frontend can't reach backend

**Solutions**:
- Verify backend is running on port 3000
- Check `VUE_APP_API_URL` in `frontend/.env`
- Verify CORS is enabled (it is by default)
- Check browser console for errors

### Products not loading

**Problem**: Empty product catalog

**Solutions**:
- Verify NetSuite credentials in `server/.env`
- Check NetSuite REST API is enabled
- Ensure inventory items exist in NetSuite
- Check backend logs for NetSuite errors

### Payment form not appearing

**Problem**: Blank payment section

**Solutions**:
- Verify `VUE_APP_VERSAPAY_PUBLIC_KEY` in `frontend/.env`
- Check browser console for SDK errors
- Ensure Versapay SDK is loading (Network tab)
- Verify public key is correct (not private key)

## Manual Installation (No Script)

If you prefer manual installation:

1. **Install Backend**
   ```bash
   cd server
   npm install express axios cors dotenv oauth-1.0a
   ```

2. **Install Frontend**
   ```bash
   cd frontend
   npm install vue@2.6.14 vuetify@2.6.0 axios@1.6.0 @mdi/font@7.0.0
   npm install --save-dev @vue/cli-service@5.0.0 vue-template-compiler@2.6.14 vuetify-loader@1.7.0
   ```

3. **Create Configuration**
   - Copy `.env.example` to `server/.env`
   - Create `frontend/.env`
   - Edit both files with your credentials

4. **Start Servers**
   ```bash
   # Terminal 1
   cd server && npm start

   # Terminal 2
   cd frontend && npm run serve
   ```

## Environment Variables Reference

### Required Backend Variables
```bash
VERSAPAY_API_KEY          # From Versapay dashboard
VERSAPAY_API_TOKEN        # From Versapay dashboard
VERSAPAY_WEBHOOK_SECRET   # From Versapay webhook config
NETSUITE_ACCOUNT_ID       # Your NetSuite account ID
NETSUITE_CONSUMER_KEY     # From NetSuite integration
NETSUITE_CONSUMER_SECRET  # From NetSuite integration
NETSUITE_TOKEN_ID         # From NetSuite token
NETSUITE_TOKEN_SECRET     # From NetSuite token
```

### Required Frontend Variables
```bash
VUE_APP_VERSAPAY_PUBLIC_KEY  # From Versapay dashboard
```

### Optional Variables
```bash
PORT                      # Backend port (default: 3000)
NODE_ENV                  # development or production
VERSAPAY_API_URL         # API URL (default: sandbox)
NETSUITE_REST_URL        # REST URL (auto-generated)
LOG_LEVEL                # Logging level (default: info)
```

## Getting Credentials

### Versapay Credentials

1. Log into Versapay dashboard
2. Navigate to **Settings → API**
3. Copy **API Key** and **API Token**
4. Copy **Public Key** (for frontend)
5. Create webhook and copy **Webhook Secret**

### NetSuite Credentials

1. **Enable REST API**
   - Setup → Company → Enable Features
   - SuiteCloud → SuiteScript, Web Services, REST Web Services

2. **Create Integration**
   - Setup → Integration → Manage Integrations → New
   - Copy **Consumer Key** and **Consumer Secret**

3. **Create Access Token**
   - Setup → Users/Roles → Access Tokens → New
   - Copy **Token ID** and **Token Secret**

4. **Get Account ID**
   - Your account ID is in your NetSuite URL
   - Example: `https://1234567.app.netsuite.com` → Account ID is `1234567`

## Post-Installation

After successful installation:

1. **Test the system** - Complete a test order
2. **Read documentation** - Review docs/QUICK_START.md
3. **Customize** - Modify code to fit your needs
4. **Deploy** - Follow docs/DEPLOYMENT.md

## Support

If you encounter issues:

1. Check [README.md](README.md) - Troubleshooting section
2. Review [docs/QUICK_START.md](docs/QUICK_START.md) - Common issues
3. Check server logs for errors
4. Verify all credentials are correct

## Next Steps

- [ ] Complete test checkout
- [ ] Review API endpoints (docs/API_TESTING.md)
- [ ] Customize frontend branding
- [ ] Add product images
- [ ] Configure webhooks
- [ ] Plan production deployment

---

**Installation time**: ~10 minutes
**Difficulty**: Beginner to Intermediate
**Support**: See documentation in /docs folder
