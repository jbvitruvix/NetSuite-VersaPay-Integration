# Deployment Guide

Complete guide for deploying the NetSuite-Versapay integration to production.

## Table of Contents
- [Pre-Deployment Checklist](#pre-deployment-checklist)
- [Backend Deployment](#backend-deployment)
- [Frontend Deployment](#frontend-deployment)
- [Environment Configuration](#environment-configuration)
- [SSL/HTTPS Setup](#sslhttps-setup)
- [Webhook Configuration](#webhook-configuration)
- [Monitoring & Maintenance](#monitoring--maintenance)

## Pre-Deployment Checklist

### Security
- [ ] All API credentials stored in environment variables (not in code)
- [ ] `.env` files added to `.gitignore`
- [ ] SSL certificate obtained for production domain
- [ ] CORS configured for production domains only
- [ ] Webhook secret key generated and saved
- [ ] Rate limiting implemented
- [ ] Input validation enabled

### Testing
- [ ] All API endpoints tested in sandbox
- [ ] Payment flow tested end-to-end
- [ ] Webhook events tested
- [ ] Error handling verified
- [ ] Load testing completed
- [ ] Mobile responsiveness checked

### Configuration
- [ ] Production Versapay credentials obtained
- [ ] Production NetSuite credentials configured
- [ ] Database backups scheduled (if applicable)
- [ ] Logging configured
- [ ] Error tracking setup (Sentry, etc.)

### Documentation
- [ ] API documentation complete
- [ ] Environment variables documented
- [ ] Deployment process documented
- [ ] Rollback procedure defined

## Backend Deployment

### Option 1: Heroku (Recommended for Quick Deploy)

#### Step 1: Install Heroku CLI
```bash
brew tap heroku/brew && brew install heroku
# or
npm install -g heroku
```

#### Step 2: Login and Create App
```bash
heroku login
heroku create your-app-name
```

#### Step 3: Configure Environment Variables
```bash
# Versapay
heroku config:set VERSAPAY_API_URL=https://api.versapay.com
heroku config:set VERSAPAY_API_KEY=your_production_key
heroku config:set VERSAPAY_API_TOKEN=your_production_token
heroku config:set VERSAPAY_WEBHOOK_SECRET=your_webhook_secret

# NetSuite
heroku config:set NETSUITE_ACCOUNT_ID=your_account_id
heroku config:set NETSUITE_CONSUMER_KEY=your_consumer_key
heroku config:set NETSUITE_CONSUMER_SECRET=your_consumer_secret
heroku config:set NETSUITE_TOKEN_ID=your_token_id
heroku config:set NETSUITE_TOKEN_SECRET=your_token_secret
heroku config:set NETSUITE_REST_URL=https://your_account.suitetalk.api.netsuite.com

# Server
heroku config:set NODE_ENV=production
```

#### Step 4: Add Procfile
Create `server/Procfile`:
```
web: node server.js
```

#### Step 5: Deploy
```bash
cd server
git init
git add .
git commit -m "Initial commit"
heroku git:remote -a your-app-name
git push heroku main
```

#### Step 6: Verify
```bash
heroku open
# Visit: https://your-app-name.herokuapp.com/health
```

### Option 2: AWS Elastic Beanstalk

#### Step 1: Install EB CLI
```bash
pip install awsebcli
```

#### Step 2: Initialize Application
```bash
cd server
eb init

# Select:
# - Region: us-east-1
# - Platform: Node.js
# - SSH: Yes (recommended)
```

#### Step 3: Create Environment
```bash
eb create production

# Configure options:
# - Instance type: t3.small or larger
# - Load balancer: Application Load Balancer
# - HTTPS: Enable (certificate via ACM)
```

#### Step 4: Set Environment Variables
```bash
eb setenv \
  VERSAPAY_API_URL=https://api.versapay.com \
  VERSAPAY_API_KEY=your_key \
  VERSAPAY_API_TOKEN=your_token \
  VERSAPAY_WEBHOOK_SECRET=your_secret \
  NETSUITE_ACCOUNT_ID=your_id \
  NETSUITE_CONSUMER_KEY=your_key \
  NETSUITE_CONSUMER_SECRET=your_secret \
  NETSUITE_TOKEN_ID=your_token_id \
  NETSUITE_TOKEN_SECRET=your_token_secret \
  NETSUITE_REST_URL=your_url \
  NODE_ENV=production
```

#### Step 5: Deploy
```bash
eb deploy
```

#### Step 6: Configure HTTPS
```bash
# Request certificate in AWS Certificate Manager
# Add HTTPS listener to load balancer
# Redirect HTTP to HTTPS
```

### Option 3: DigitalOcean App Platform

#### Step 1: Create App via Dashboard
1. Go to DigitalOcean → Apps → Create App
2. Connect GitHub repository
3. Select `server` directory as source

#### Step 2: Configure Build Settings
```yaml
name: netsuite-versapay-server
services:
  - name: api
    github:
      repo: your-username/your-repo
      branch: main
      deploy_on_push: true
    source_dir: /server
    run_command: node server.js
    build_command: npm install
    environment_slug: node-js
    instance_size_slug: basic-xs
    instance_count: 1
    http_port: 3000
    health_check:
      http_path: /health
```

#### Step 3: Set Environment Variables
Add in DigitalOcean dashboard under Settings → Environment Variables

#### Step 4: Deploy
Click "Create Resources" - automatic deployment

### Option 4: Docker + Any Cloud Provider

#### Create Dockerfile
`server/Dockerfile`:
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 3000

CMD ["node", "server.js"]
```

#### Create docker-compose.yml
```yaml
version: '3.8'
services:
  api:
    build: ./server
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - VERSAPAY_API_URL=${VERSAPAY_API_URL}
      - VERSAPAY_API_KEY=${VERSAPAY_API_KEY}
      - VERSAPAY_API_TOKEN=${VERSAPAY_API_TOKEN}
      - VERSAPAY_WEBHOOK_SECRET=${VERSAPAY_WEBHOOK_SECRET}
      - NETSUITE_ACCOUNT_ID=${NETSUITE_ACCOUNT_ID}
      - NETSUITE_CONSUMER_KEY=${NETSUITE_CONSUMER_KEY}
      - NETSUITE_CONSUMER_SECRET=${NETSUITE_CONSUMER_SECRET}
      - NETSUITE_TOKEN_ID=${NETSUITE_TOKEN_ID}
      - NETSUITE_TOKEN_SECRET=${NETSUITE_TOKEN_SECRET}
      - NETSUITE_REST_URL=${NETSUITE_REST_URL}
    restart: unless-stopped
```

#### Deploy to Any Provider
```bash
# Build image
docker build -t netsuite-versapay-server ./server

# Run container
docker-compose up -d
```

## Frontend Deployment

### Option 1: Netlify (Recommended for Static Sites)

#### Step 1: Build for Production
```bash
cd frontend
npm run build
```

#### Step 2: Deploy via Netlify CLI
```bash
npm install -g netlify-cli
netlify login
netlify init
netlify deploy --prod
```

#### Step 3: Configure Environment Variables
In Netlify dashboard → Site Settings → Environment Variables:
```
VUE_APP_API_URL=https://your-backend.herokuapp.com/api
VUE_APP_VERSAPAY_PUBLIC_KEY=your_public_key
```

#### Step 4: Configure Redirects
Create `frontend/public/_redirects`:
```
/*    /index.html   200
```

#### Alternative: Deploy via Git
1. Push code to GitHub
2. Go to Netlify → New Site from Git
3. Select repository
4. Build settings:
   - Build command: `npm run build`
   - Publish directory: `dist`
5. Add environment variables
6. Deploy

### Option 2: Vercel

#### Step 1: Install Vercel CLI
```bash
npm install -g vercel
```

#### Step 2: Deploy
```bash
cd frontend
vercel --prod
```

#### Step 3: Configure Environment Variables
```bash
vercel env add VUE_APP_API_URL production
vercel env add VUE_APP_VERSAPAY_PUBLIC_KEY production
```

#### Step 4: Redeploy with Variables
```bash
vercel --prod
```

### Option 3: AWS S3 + CloudFront

#### Step 1: Build
```bash
cd frontend
npm run build
```

#### Step 2: Create S3 Bucket
```bash
aws s3 mb s3://your-bucket-name
aws s3 website s3://your-bucket-name --index-document index.html
```

#### Step 3: Upload Files
```bash
aws s3 sync dist/ s3://your-bucket-name --delete
```

#### Step 4: Configure CloudFront
1. Create CloudFront distribution
2. Origin: S3 bucket
3. SSL certificate: Use ACM
4. Custom domain: your-domain.com
5. Error pages: Redirect 404 to /index.html (for SPA routing)

#### Step 5: Update DNS
Point your domain to CloudFront distribution

### Option 4: Firebase Hosting

#### Step 1: Install Firebase CLI
```bash
npm install -g firebase-tools
firebase login
```

#### Step 2: Initialize
```bash
cd frontend
firebase init hosting

# Select:
# - Public directory: dist
# - Single-page app: Yes
# - GitHub Actions: Optional
```

#### Step 3: Build and Deploy
```bash
npm run build
firebase deploy --only hosting
```

## Environment Configuration

### Production Environment Variables

#### Backend (.env)
```bash
# Server
NODE_ENV=production
PORT=3000

# Versapay Production
VERSAPAY_API_URL=https://api.versapay.com
VERSAPAY_API_KEY=prod_key_xxxxx
VERSAPAY_API_TOKEN=prod_token_xxxxx
VERSAPAY_WEBHOOK_SECRET=whsec_xxxxx

# NetSuite Production
NETSUITE_ACCOUNT_ID=1234567
NETSUITE_CONSUMER_KEY=xxxxx
NETSUITE_CONSUMER_SECRET=xxxxx
NETSUITE_TOKEN_ID=xxxxx
NETSUITE_TOKEN_SECRET=xxxxx
NETSUITE_REST_URL=https://1234567.suitetalk.api.netsuite.com

# Optional: Logging
LOG_LEVEL=info
SENTRY_DSN=https://xxxxx@sentry.io/xxxxx
```

#### Frontend (.env.production)
```bash
VUE_APP_API_URL=https://api.yourdomain.com/api
VUE_APP_VERSAPAY_PUBLIC_KEY=pk_live_xxxxx
```

### Environment-Specific Configurations

#### Update CORS for Production
`server/server.js`:
```javascript
const allowedOrigins = process.env.NODE_ENV === 'production'
  ? ['https://yourdomain.com', 'https://www.yourdomain.com']
  : ['http://localhost:8080'];

app.use(cors({
  origin: allowedOrigins,
  credentials: true
}));
```

#### Add Rate Limiting
```bash
npm install express-rate-limit
```

`server/server.js`:
```javascript
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});

app.use('/api/', limiter);
```

## SSL/HTTPS Setup

### Let's Encrypt (Free SSL)

#### For Traditional Server
```bash
# Install certbot
sudo apt-get update
sudo apt-get install certbot

# Obtain certificate
sudo certbot certonly --standalone -d yourdomain.com

# Configure Node.js
```

`server/server.js`:
```javascript
const https = require('https');
const fs = require('fs');

const options = {
  key: fs.readFileSync('/etc/letsencrypt/live/yourdomain.com/privkey.pem'),
  cert: fs.readFileSync('/etc/letsencrypt/live/yourdomain.com/fullchain.pem')
};

https.createServer(options, app).listen(443);
```

### CloudFlare (Free SSL + CDN)

1. Point domain to CloudFlare nameservers
2. Enable "Full (Strict)" SSL mode
3. Enable "Always Use HTTPS"
4. Point A record to your server IP
5. No code changes needed

## Webhook Configuration

### Update Versapay Webhook URL

1. Log into Versapay dashboard
2. Navigate to Settings → Webhooks
3. Update webhook URL to production:
   ```
   https://api.yourdomain.com/api/webhooks/versapay
   ```
4. Select events:
   - `transaction.approved`
   - `transaction.declined`
   - `transaction.refunded`
   - `customer.created`
   - `payment_method.added`
5. Save and test

### Test Webhook in Production

```bash
# Monitor webhook logs
heroku logs --tail --source app

# Or for other platforms
tail -f /var/log/app.log
```

## Monitoring & Maintenance

### Health Checks

#### Configure Uptime Monitoring
Use services like:
- UptimeRobot (free)
- Pingdom
- AWS CloudWatch
- Datadog

Monitor:
- `https://api.yourdomain.com/health` (every 5 minutes)
- Alert if response time > 2000ms
- Alert if status code != 200

### Logging

#### Install Winston for Advanced Logging
```bash
npm install winston
```

`server/logger.js`:
```javascript
const winston = require('winston');

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' })
  ]
});

if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.simple()
  }));
}

module.exports = logger;
```

### Error Tracking

#### Sentry Setup
```bash
npm install @sentry/node
```

`server/server.js`:
```javascript
const Sentry = require('@sentry/node');

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV
});

app.use(Sentry.Handlers.requestHandler());
app.use(Sentry.Handlers.errorHandler());
```

### Performance Monitoring

#### Add New Relic
```bash
npm install newrelic
```

Create `server/newrelic.js`:
```javascript
exports.config = {
  app_name: ['NetSuite-Versapay Integration'],
  license_key: process.env.NEW_RELIC_LICENSE_KEY,
  logging: {
    level: 'info'
  }
};
```

### Database Backups (if applicable)

```bash
# Example for PostgreSQL
pg_dump dbname > backup.sql

# Automate with cron
0 2 * * * pg_dump dbname > /backups/$(date +\%Y\%m\%d).sql
```

### Update Strategy

#### Zero-Downtime Deployment

1. Use blue-green deployment
2. Run health checks before switching traffic
3. Keep previous version running during deployment
4. Quick rollback if issues detected

#### Rollback Procedure

**Heroku:**
```bash
heroku releases
heroku rollback v123
```

**AWS:**
```bash
eb deploy --version previous-version
```

**Docker:**
```bash
docker-compose down
docker-compose up -d --no-deps --build api
```

## Post-Deployment Checklist

- [ ] Health endpoint responding
- [ ] Frontend loading correctly
- [ ] API endpoints working
- [ ] Webhooks receiving events
- [ ] SSL certificate valid
- [ ] Monitoring alerts configured
- [ ] Error tracking active
- [ ] Logs accessible
- [ ] Backups scheduled
- [ ] Documentation updated

## Production Optimization

### Enable Compression
```bash
npm install compression
```

```javascript
const compression = require('compression');
app.use(compression());
```

### Enable Caching Headers
```javascript
app.use('/api/products', (req, res, next) => {
  res.set('Cache-Control', 'public, max-age=300'); // 5 minutes
  next();
});
```

### CDN for Frontend
- Use CloudFront, CloudFlare, or Netlify CDN
- Cache static assets aggressively
- Gzip/Brotli compression

## Cost Estimates

### Heroku
- Hobby Tier: $7/month
- Standard 1X: $25/month
- Standard 2X: $50/month

### AWS
- t3.small: ~$15/month
- Load Balancer: ~$20/month
- Total: ~$35-50/month

### DigitalOcean
- Basic Droplet: $6/month
- App Platform: $12/month

### Frontend Hosting
- Netlify: Free (100GB bandwidth)
- Vercel: Free (100GB bandwidth)
- Firebase: Free (10GB storage)

---

**Remember:** Always test in staging before production deployment!
