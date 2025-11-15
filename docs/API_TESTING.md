# API Testing Guide

Complete guide for testing all API endpoints of the NetSuite-Versapay integration.

## Table of Contents
- [Setup](#setup)
- [Customer Management](#customer-management)
- [Payment Methods](#payment-methods)
- [Products](#products)
- [Checkout & Orders](#checkout--orders)
- [Transactions](#transactions)
- [Webhooks](#webhooks)
- [Error Handling](#error-handling)

## Setup

### Prerequisites
- Backend server running on `http://localhost:3000`
- Valid API credentials in `.env`
- cURL, Postman, or similar HTTP client

### Base URL
```
http://localhost:3000/api
```

### Common Headers
```http
Content-Type: application/json
Accept: application/json
```

## Customer Management

### Create Customer

Creates a customer in both Versapay and NetSuite.

**Request:**
```bash
curl -X POST http://localhost:3000/api/customers \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John",
    "lastName": "Doe",
    "email": "john.doe@example.com",
    "phone": "555-123-4567",
    "company": "ACME Corporation"
  }'
```

**Response:**
```json
{
  "success": true,
  "customer": {
    "versapayId": "cust_abc123xyz",
    "netsuiteId": "12345",
    "email": "john.doe@example.com"
  }
}
```

**Error Response:**
```json
{
  "success": false,
  "error": "Customer with this email already exists"
}
```

### Get Customer

Retrieves customer details from Versapay.

**Request:**
```bash
curl http://localhost:3000/api/customers/cust_abc123xyz
```

**Response:**
```json
{
  "success": true,
  "customer": {
    "id": "cust_abc123xyz",
    "first_name": "John",
    "last_name": "Doe",
    "email": "john.doe@example.com",
    "phone": "555-123-4567",
    "company": "ACME Corporation",
    "external_id": "12345",
    "created_at": "2024-01-15T10:30:00Z"
  }
}
```

### Search Customer by Email

Searches for customers by email address.

**Request:**
```bash
curl http://localhost:3000/api/customers/search/john.doe@example.com
```

**Response:**
```json
{
  "success": true,
  "customers": [
    {
      "id": "cust_abc123xyz",
      "first_name": "John",
      "last_name": "Doe",
      "email": "john.doe@example.com"
    }
  ]
}
```

## Payment Methods

### Add Payment Method

Adds a tokenized payment method to a customer's wallet.

**Request:**
```bash
curl -X POST http://localhost:3000/api/customers/cust_abc123xyz/payment-methods \
  -H "Content-Type: application/json" \
  -d '{
    "paymentMethodToken": "tok_visa_1234"
  }'
```

**Response:**
```json
{
  "success": true,
  "paymentMethod": {
    "id": "pm_xyz789",
    "type": "credit_card",
    "last4": "1111",
    "brand": "visa",
    "exp_month": 12,
    "exp_year": 2025,
    "created_at": "2024-01-15T10:35:00Z"
  }
}
```

### Get Payment Methods

Lists all payment methods for a customer.

**Request:**
```bash
curl http://localhost:3000/api/customers/cust_abc123xyz/payment-methods
```

**Response:**
```json
{
  "success": true,
  "paymentMethods": [
    {
      "id": "pm_xyz789",
      "type": "credit_card",
      "last4": "1111",
      "brand": "visa",
      "exp_month": 12,
      "exp_year": 2025
    },
    {
      "id": "pm_abc456",
      "type": "bank_account",
      "last4": "6789",
      "bank_name": "Chase"
    }
  ]
}
```

## Products

### List All Products

Retrieves all active products from NetSuite.

**Request:**
```bash
curl http://localhost:3000/api/products
```

**Response:**
```json
{
  "success": true,
  "products": [
    {
      "id": "101",
      "sku": "WIDGET-001",
      "name": "Premium Widget",
      "description": "High-quality widget for all your needs",
      "price": 29.99
    },
    {
      "id": "102",
      "sku": "GADGET-002",
      "name": "Super Gadget",
      "description": "Amazing gadget with advanced features",
      "price": 49.99
    }
  ]
}
```

### Get Single Product

Retrieves details for a specific product.

**Request:**
```bash
curl http://localhost:3000/api/products/101
```

**Response:**
```json
{
  "success": true,
  "product": {
    "id": "101",
    "sku": "WIDGET-001",
    "name": "Premium Widget",
    "description": "High-quality widget for all your needs",
    "price": 29.99
  }
}
```

## Checkout & Orders

### Process Checkout

Processes a complete checkout: payment through Versapay and order creation in NetSuite.

**Request:**
```bash
curl -X POST http://localhost:3000/api/checkout \
  -H "Content-Type: application/json" \
  -d '{
    "customerId": "cust_abc123xyz",
    "items": [
      {
        "productId": "101",
        "quantity": 2
      },
      {
        "productId": "102",
        "quantity": 1
      }
    ],
    "paymentMethodToken": "tok_visa_1234",
    "billingAddress": {
      "street": "123 Main St",
      "city": "Springfield",
      "state": "IL",
      "zip": "62701",
      "country": "US"
    },
    "shippingAddress": {
      "street": "123 Main St",
      "city": "Springfield",
      "state": "IL",
      "zip": "62701",
      "country": "US"
    }
  }'
```

**Response:**
```json
{
  "success": true,
  "order": {
    "orderId": "SO12345",
    "transactionId": "txn_xyz789abc",
    "amount": 119.97,
    "status": "approved",
    "items": [
      {
        "itemId": "101",
        "quantity": 2,
        "price": 29.99,
        "name": "Premium Widget"
      },
      {
        "itemId": "102",
        "quantity": 1,
        "price": 49.99,
        "name": "Super Gadget"
      }
    ]
  }
}
```

**What Happens Behind the Scenes:**
1. Calculates order total (subtotal + tax)
2. Processes payment through Versapay
3. Creates sales order in NetSuite
4. Records customer payment in NetSuite
5. Links Versapay transaction ID to NetSuite records

## Transactions

### Get Transaction

Retrieves details of a specific transaction.

**Request:**
```bash
curl http://localhost:3000/api/transactions/txn_xyz789abc
```

**Response:**
```json
{
  "success": true,
  "transaction": {
    "id": "txn_xyz789abc",
    "type": "sale",
    "amount": 119.97,
    "currency": "USD",
    "status": "approved",
    "customer_id": "cust_abc123xyz",
    "payment_method": {
      "type": "credit_card",
      "last4": "1111",
      "brand": "visa"
    },
    "created_at": "2024-01-15T10:40:00Z",
    "description": "E-commerce purchase",
    "invoice_number": "ORDER-1705317600000"
  }
}
```

### Process Refund

Issues a refund for a transaction.

**Request:**
```bash
curl -X POST http://localhost:3000/api/refunds \
  -H "Content-Type: application/json" \
  -d '{
    "transactionId": "txn_xyz789abc",
    "amount": 29.99,
    "reason": "Customer returned one item"
  }'
```

**Partial Refund Response:**
```json
{
  "success": true,
  "refund": {
    "refundId": "txn_refund_123",
    "originalTransactionId": "txn_xyz789abc",
    "amount": 29.99,
    "status": "approved"
  }
}
```

**Full Refund (omit amount):**
```bash
curl -X POST http://localhost:3000/api/refunds \
  -H "Content-Type: application/json" \
  -d '{
    "transactionId": "txn_xyz789abc",
    "reason": "Customer cancelled entire order"
  }'
```

## Webhooks

### Webhook Endpoint

Versapay sends webhook events to this endpoint.

**Endpoint:**
```
POST /api/webhooks/versapay
```

**Headers:**
```
X-Versapay-Signature: <hmac_sha256_signature>
Content-Type: application/json
```

### Transaction Approved Event

**Payload:**
```json
{
  "event_type": "transaction.approved",
  "event_id": "evt_abc123",
  "created_at": "2024-01-15T10:40:00Z",
  "data": {
    "transaction": {
      "id": "txn_xyz789abc",
      "type": "sale",
      "amount": 119.97,
      "status": "approved",
      "customer_id": "cust_abc123xyz"
    }
  }
}
```

### Transaction Declined Event

**Payload:**
```json
{
  "event_type": "transaction.declined",
  "event_id": "evt_def456",
  "created_at": "2024-01-15T10:45:00Z",
  "data": {
    "transaction": {
      "id": "txn_failed_999",
      "type": "sale",
      "amount": 89.99,
      "status": "declined",
      "decline_reason": "insufficient_funds",
      "customer_id": "cust_abc123xyz"
    }
  }
}
```

### Transaction Refunded Event

**Payload:**
```json
{
  "event_type": "transaction.refunded",
  "event_id": "evt_ghi789",
  "created_at": "2024-01-15T11:00:00Z",
  "data": {
    "transaction": {
      "id": "txn_refund_123",
      "original_transaction_id": "txn_xyz789abc",
      "amount": 29.99,
      "status": "approved"
    }
  }
}
```

### Testing Webhooks Locally

Use ngrok to expose your local server:

```bash
# Install ngrok
brew install ngrok

# Expose local server
ngrok http 3000

# Output will show:
# Forwarding https://abc123.ngrok.io -> http://localhost:3000
```

Update Versapay webhook URL to:
```
https://abc123.ngrok.io/api/webhooks/versapay
```

### Webhook Signature Verification

The server automatically verifies webhook signatures:

```javascript
// Example signature verification (already implemented)
const signature = req.headers['x-versapay-signature'];
const payload = req.body;
const isValid = versapayClient.verifyWebhookSignature(payload, signature);

if (!isValid) {
  return res.status(401).json({ error: 'Invalid signature' });
}
```

## Error Handling

### Common Error Responses

**400 Bad Request**
```json
{
  "success": false,
  "error": "Customer with this email already exists"
}
```

**401 Unauthorized**
```json
{
  "success": false,
  "error": "Invalid signature"
}
```

**404 Not Found**
```json
{
  "success": false,
  "error": "Customer not found"
}
```

**500 Internal Server Error**
```json
{
  "success": false,
  "error": "Versapay API request failed: Invalid API key"
}
```

### Testing Error Scenarios

**Test Declined Transaction:**
```bash
# Use Versapay test card that declines
# Card: 4000 0000 0000 0002
curl -X POST http://localhost:3000/api/checkout \
  -H "Content-Type: application/json" \
  -d '{
    "customerId": "cust_abc123xyz",
    "items": [{"productId": "101", "quantity": 1}],
    "paymentMethodToken": "tok_declined"
  }'
```

**Test Invalid Customer:**
```bash
curl http://localhost:3000/api/customers/invalid_id
# Expected: 500 error with "Customer not found"
```

**Test Duplicate Customer:**
```bash
# Create customer twice with same email
curl -X POST http://localhost:3000/api/customers \
  -H "Content-Type: application/json" \
  -d '{"firstName":"John","lastName":"Doe","email":"duplicate@test.com","phone":"555-0123"}'

# Second attempt should fail
curl -X POST http://localhost:3000/api/customers \
  -H "Content-Type: application/json" \
  -d '{"firstName":"John","lastName":"Doe","email":"duplicate@test.com","phone":"555-0123"}'
```

## Complete Test Workflow

### Full E-Commerce Flow Test

```bash
# 1. Create customer
CUSTOMER_RESPONSE=$(curl -s -X POST http://localhost:3000/api/customers \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Test",
    "lastName": "User",
    "email": "test@example.com",
    "phone": "555-0123"
  }')

CUSTOMER_ID=$(echo $CUSTOMER_RESPONSE | jq -r '.customer.versapayId')
echo "Customer ID: $CUSTOMER_ID"

# 2. Get products
curl -s http://localhost:3000/api/products | jq '.products[0]'

# 3. Add payment method (use token from Versapay SDK)
curl -s -X POST http://localhost:3000/api/customers/$CUSTOMER_ID/payment-methods \
  -H "Content-Type: application/json" \
  -d '{"paymentMethodToken": "tok_test_1234"}' | jq

# 4. Process checkout
ORDER_RESPONSE=$(curl -s -X POST http://localhost:3000/api/checkout \
  -H "Content-Type: application/json" \
  -d "{
    \"customerId\": \"$CUSTOMER_ID\",
    \"items\": [{\"productId\": \"101\", \"quantity\": 2}],
    \"paymentMethodToken\": \"tok_test_1234\"
  }")

echo $ORDER_RESPONSE | jq

# 5. Get transaction details
TRANSACTION_ID=$(echo $ORDER_RESPONSE | jq -r '.order.transactionId')
curl -s http://localhost:3000/api/transactions/$TRANSACTION_ID | jq

# 6. Test refund
curl -s -X POST http://localhost:3000/api/refunds \
  -H "Content-Type: application/json" \
  -d "{
    \"transactionId\": \"$TRANSACTION_ID\",
    \"amount\": 29.99,
    \"reason\": \"Test refund\"
  }" | jq
```

## Postman Collection

Import this collection into Postman for easy testing:

```json
{
  "info": {
    "name": "NetSuite-Versapay Integration",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Create Customer",
      "request": {
        "method": "POST",
        "header": [{"key": "Content-Type", "value": "application/json"}],
        "url": "http://localhost:3000/api/customers",
        "body": {
          "mode": "raw",
          "raw": "{\"firstName\":\"John\",\"lastName\":\"Doe\",\"email\":\"john@example.com\",\"phone\":\"555-0123\"}"
        }
      }
    },
    {
      "name": "Get Products",
      "request": {
        "method": "GET",
        "url": "http://localhost:3000/api/products"
      }
    },
    {
      "name": "Process Checkout",
      "request": {
        "method": "POST",
        "header": [{"key": "Content-Type", "value": "application/json"}],
        "url": "http://localhost:3000/api/checkout",
        "body": {
          "mode": "raw",
          "raw": "{\"customerId\":\"{{customerId}}\",\"items\":[{\"productId\":\"101\",\"quantity\":2}],\"paymentMethodToken\":\"{{paymentToken}}\"}"
        }
      }
    }
  ]
}
```

## Performance Testing

### Load Testing with Apache Bench

```bash
# Test product listing endpoint
ab -n 1000 -c 10 http://localhost:3000/api/products

# Test health check
ab -n 5000 -c 50 http://localhost:3000/health
```

### Expected Performance
- Health check: < 10ms
- Product listing: < 100ms
- Customer creation: < 500ms
- Checkout: < 1000ms (includes external API calls)

## Monitoring & Logging

### Check Server Logs

```bash
# Watch logs in real-time
tail -f server/logs/app.log

# Search for errors
grep "ERROR" server/logs/app.log

# Search for specific transaction
grep "txn_xyz789abc" server/logs/app.log
```

### Health Check

```bash
# Basic health check
curl http://localhost:3000/health

# Expected response:
{
  "status": "healthy",
  "timestamp": "2024-01-15T10:30:00Z",
  "services": {
    "versapay": true,
    "netsuite": true
  }
}
```

---

**Pro Tips:**
- Use `jq` for JSON formatting in terminal
- Save common requests in Postman collections
- Monitor webhook logs for debugging
- Test error scenarios in sandbox first
- Keep test credentials separate from production
