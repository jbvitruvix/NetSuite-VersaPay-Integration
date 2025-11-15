/**
 * NetSuite-Versapay E-Commerce Integration Server
 *
 * This server provides:
 * - Versapay payment processing (wallets, transactions)
 * - NetSuite ERP integration (sales orders, customers, items)
 * - Webhook handling with signature verification
 * - RESTful API endpoints for e-commerce frontend
 */

const express = require('express');
const axios = require('axios');
const crypto = require('crypto');
const OAuth = require('oauth-1.0a');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(cors());

// ============================================================================
// CONFIGURATION
// ============================================================================

const VERSAPAY_CONFIG = {
  apiUrl: process.env.VERSAPAY_API_URL || 'https://api.versapay.com',
  apiKey: process.env.VERSAPAY_API_KEY,
  apiToken: process.env.VERSAPAY_API_TOKEN,
  webhookSecret: process.env.VERSAPAY_WEBHOOK_SECRET
};

const NETSUITE_CONFIG = {
  accountId: process.env.NETSUITE_ACCOUNT_ID,
  consumerKey: process.env.NETSUITE_CONSUMER_KEY,
  consumerSecret: process.env.NETSUITE_CONSUMER_SECRET,
  tokenId: process.env.NETSUITE_TOKEN_ID,
  tokenSecret: process.env.NETSUITE_TOKEN_SECRET,
  restUrl: process.env.NETSUITE_REST_URL
};

// ============================================================================
// VERSAPAY API CLIENT
// ============================================================================

class VersapayClient {
  constructor(config) {
    this.config = config;
    this.baseURL = config.apiUrl;
    this.headers = {
      'Content-Type': 'application/json',
      'Authorization': `Basic ${Buffer.from(`${config.apiKey}:${config.apiToken}`).toString('base64')}`
    };
  }

  async request(method, endpoint, data = null) {
    try {
      const response = await axios({
        method,
        url: `${this.baseURL}${endpoint}`,
        headers: this.headers,
        data
      });
      return response.data;
    } catch (error) {
      console.error(`Versapay API Error: ${error.message}`);
      throw new Error(`Versapay API request failed: ${error.response?.data?.message || error.message}`);
    }
  }

  // Customer Wallet Management
  async createCustomerWallet(customerData) {
    return this.request('POST', '/api/customers', {
      customer: {
        first_name: customerData.firstName,
        last_name: customerData.lastName,
        email: customerData.email,
        phone: customerData.phone,
        company: customerData.company,
        external_id: customerData.netsuiteId
      }
    });
  }

  async getCustomerWallet(customerId) {
    return this.request('GET', `/api/customers/${customerId}`);
  }

  async searchCustomerByEmail(email) {
    return this.request('GET', `/api/customers?email=${encodeURIComponent(email)}`);
  }

  async updateCustomerWallet(customerId, updateData) {
    return this.request('PUT', `/api/customers/${customerId}`, {
      customer: updateData
    });
  }

  async deleteCustomerWallet(customerId) {
    return this.request('DELETE', `/api/customers/${customerId}`);
  }

  // Payment Methods
  async addPaymentMethod(customerId, paymentMethodData) {
    return this.request('POST', `/api/customers/${customerId}/payment_methods`, {
      payment_method: paymentMethodData
    });
  }

  async getPaymentMethods(customerId) {
    return this.request('GET', `/api/customers/${customerId}/payment_methods`);
  }

  async deletePaymentMethod(customerId, paymentMethodId) {
    return this.request('DELETE', `/api/customers/${customerId}/payment_methods/${paymentMethodId}`);
  }

  // Transactions
  async createSale(transactionData) {
    return this.request('POST', '/api/transactions', {
      transaction: {
        type: 'sale',
        amount: transactionData.amount,
        currency: transactionData.currency || 'USD',
        customer_id: transactionData.customerId,
        payment_method_token: transactionData.paymentMethodToken,
        description: transactionData.description,
        invoice_number: transactionData.invoiceNumber,
        metadata: transactionData.metadata
      }
    });
  }

  async authorizePayment(transactionData) {
    return this.request('POST', '/api/transactions', {
      transaction: {
        type: 'authorize',
        amount: transactionData.amount,
        currency: transactionData.currency || 'USD',
        customer_id: transactionData.customerId,
        payment_method_token: transactionData.paymentMethodToken,
        description: transactionData.description,
        invoice_number: transactionData.invoiceNumber
      }
    });
  }

  async capturePayment(authorizationId, amount = null) {
    return this.request('POST', `/api/transactions/${authorizationId}/capture`, {
      amount: amount
    });
  }

  async refundPayment(transactionId, amount = null) {
    return this.request('POST', `/api/transactions/${transactionId}/refund`, {
      amount: amount
    });
  }

  async voidPayment(transactionId) {
    return this.request('POST', `/api/transactions/${transactionId}/void`);
  }

  async getTransaction(transactionId) {
    return this.request('GET', `/api/transactions/${transactionId}`);
  }

  async listTransactions(filters = {}) {
    const queryParams = new URLSearchParams(filters).toString();
    return this.request('GET', `/api/transactions?${queryParams}`);
  }

  // Webhook signature verification
  verifyWebhookSignature(payload, signature) {
    const computedSignature = crypto
      .createHmac('sha256', this.config.webhookSecret)
      .update(JSON.stringify(payload))
      .digest('hex');

    return crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(computedSignature)
    );
  }
}

// ============================================================================
// NETSUITE API CLIENT
// ============================================================================

class NetSuiteClient {
  constructor(config) {
    this.config = config;
    this.oauth = OAuth({
      consumer: {
        key: config.consumerKey,
        secret: config.consumerSecret
      },
      signature_method: 'HMAC-SHA256',
      hash_function(base_string, key) {
        return crypto
          .createHmac('sha256', key)
          .update(base_string)
          .digest('base64');
      }
    });

    this.token = {
      key: config.tokenId,
      secret: config.tokenSecret
    };
  }

  async request(method, endpoint, data = null) {
    const url = `${this.config.restUrl}${endpoint}`;

    const requestData = {
      url,
      method
    };

    const authHeader = this.oauth.toHeader(
      this.oauth.authorize(requestData, this.token)
    );

    authHeader['Content-Type'] = 'application/json';
    authHeader['Accept'] = 'application/json';

    try {
      const response = await axios({
        method,
        url,
        headers: authHeader,
        data
      });
      return response.data;
    } catch (error) {
      console.error(`NetSuite API Error: ${error.message}`);
      throw new Error(`NetSuite API request failed: ${error.response?.data?.message || error.message}`);
    }
  }

  // Customer Management
  async createCustomer(customerData) {
    return this.request('POST', '/record/v1/customer', {
      firstName: customerData.firstName,
      lastName: customerData.lastName,
      email: customerData.email,
      phone: customerData.phone,
      companyName: customerData.company
    });
  }

  async getCustomer(customerId) {
    return this.request('GET', `/record/v1/customer/${customerId}`);
  }

  async searchCustomer(email) {
    return this.request('POST', '/query/v1/suiteql', {
      q: `SELECT id, firstname, lastname, email FROM customer WHERE email = '${email}'`
    });
  }

  async updateCustomer(customerId, customerData) {
    return this.request('PATCH', `/record/v1/customer/${customerId}`, customerData);
  }

  // Item/Product Management
  async getItem(itemId) {
    return this.request('GET', `/record/v1/inventoryItem/${itemId}`);
  }

  async searchItems(filters = {}) {
    const whereClause = filters.active !== undefined
      ? `WHERE isinactive = ${!filters.active}`
      : '';

    return this.request('POST', '/query/v1/suiteql', {
      q: `SELECT id, itemid, displayname, salesdescription, baseprice FROM inventoryItem ${whereClause} ORDER BY itemid`
    });
  }

  async getItemPrice(itemId, quantity = 1) {
    const item = await this.getItem(itemId);
    return {
      itemId,
      basePrice: item.baseprice,
      quantity,
      total: item.baseprice * quantity
    };
  }

  // Sales Order Management
  async createSalesOrder(orderData) {
    return this.request('POST', '/record/v1/salesOrder', {
      entity: orderData.customerId,
      tranDate: new Date().toISOString().split('T')[0],
      item: {
        items: orderData.items.map(item => ({
          item: item.itemId,
          quantity: item.quantity,
          rate: item.price,
          amount: item.quantity * item.price
        }))
      },
      custbody_versapay_transaction_id: orderData.versapayTransactionId,
      memo: orderData.memo || 'Order from e-commerce website'
    });
  }

  async getSalesOrder(salesOrderId) {
    return this.request('GET', `/record/v1/salesOrder/${salesOrderId}`);
  }

  async updateSalesOrder(salesOrderId, updateData) {
    return this.request('PATCH', `/record/v1/salesOrder/${salesOrderId}`, updateData);
  }

  // Payment Management
  async createCustomerPayment(paymentData) {
    return this.request('POST', '/record/v1/customerPayment', {
      customer: paymentData.customerId,
      payment: paymentData.amount,
      tranDate: new Date().toISOString().split('T')[0],
      apply: {
        items: [{
          doc: paymentData.salesOrderId,
          amount: paymentData.amount
        }]
      },
      custbody_versapay_transaction_id: paymentData.versapayTransactionId
    });
  }
}

// ============================================================================
// INITIALIZE CLIENTS
// ============================================================================

const versapayClient = new VersapayClient(VERSAPAY_CONFIG);
const netsuiteClient = new NetSuiteClient(NETSUITE_CONFIG);

// ============================================================================
// API ROUTES - CUSTOMER MANAGEMENT
// ============================================================================

// Create customer wallet
app.post('/api/customers', async (req, res) => {
  try {
    const { firstName, lastName, email, phone, company } = req.body;

    // Check if customer exists in Versapay
    const existingCustomers = await versapayClient.searchCustomerByEmail(email);
    if (existingCustomers.customers && existingCustomers.customers.length > 0) {
      return res.status(400).json({
        success: false,
        error: 'Customer with this email already exists'
      });
    }

    // Create customer in NetSuite
    const netsuiteCustomer = await netsuiteClient.createCustomer({
      firstName,
      lastName,
      email,
      phone,
      company
    });

    // Create customer wallet in Versapay
    const versapayCustomer = await versapayClient.createCustomerWallet({
      firstName,
      lastName,
      email,
      phone,
      company,
      netsuiteId: netsuiteCustomer.id
    });

    res.json({
      success: true,
      customer: {
        versapayId: versapayCustomer.customer.id,
        netsuiteId: netsuiteCustomer.id,
        email: versapayCustomer.customer.email
      }
    });
  } catch (error) {
    console.error('Error creating customer:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get customer wallet
app.get('/api/customers/:customerId', async (req, res) => {
  try {
    const customer = await versapayClient.getCustomerWallet(req.params.customerId);
    res.json({
      success: true,
      customer: customer.customer
    });
  } catch (error) {
    console.error('Error fetching customer:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Search customer by email
app.get('/api/customers/search/:email', async (req, res) => {
  try {
    const customers = await versapayClient.searchCustomerByEmail(req.params.email);
    res.json({
      success: true,
      customers: customers.customers || []
    });
  } catch (error) {
    console.error('Error searching customer:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// ============================================================================
// API ROUTES - PAYMENT METHODS
// ============================================================================

// Add payment method to customer wallet
app.post('/api/customers/:customerId/payment-methods', async (req, res) => {
  try {
    const { paymentMethodToken } = req.body;

    const paymentMethod = await versapayClient.addPaymentMethod(
      req.params.customerId,
      { token: paymentMethodToken }
    );

    res.json({
      success: true,
      paymentMethod: paymentMethod.payment_method
    });
  } catch (error) {
    console.error('Error adding payment method:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get customer payment methods
app.get('/api/customers/:customerId/payment-methods', async (req, res) => {
  try {
    const paymentMethods = await versapayClient.getPaymentMethods(req.params.customerId);
    res.json({
      success: true,
      paymentMethods: paymentMethods.payment_methods || []
    });
  } catch (error) {
    console.error('Error fetching payment methods:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// ============================================================================
// API ROUTES - PRODUCTS
// ============================================================================

// Get all products from NetSuite
app.get('/api/products', async (req, res) => {
  try {
    const items = await netsuiteClient.searchItems({ active: true });

    const products = items.items.map(item => ({
      id: item.id,
      sku: item.itemid,
      name: item.displayname,
      description: item.salesdescription,
      price: parseFloat(item.baseprice || 0)
    }));

    res.json({
      success: true,
      products
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get single product
app.get('/api/products/:productId', async (req, res) => {
  try {
    const item = await netsuiteClient.getItem(req.params.productId);

    res.json({
      success: true,
      product: {
        id: item.id,
        sku: item.itemid,
        name: item.displayname,
        description: item.salesdescription,
        price: parseFloat(item.baseprice || 0)
      }
    });
  } catch (error) {
    console.error('Error fetching product:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// ============================================================================
// API ROUTES - CHECKOUT & PAYMENTS
// ============================================================================

// Process checkout (creates sale and sales order)
app.post('/api/checkout', async (req, res) => {
  try {
    const { customerId, items, paymentMethodToken, billingAddress, shippingAddress } = req.body;

    // Calculate total
    let subtotal = 0;
    const orderItems = [];

    for (const item of items) {
      const product = await netsuiteClient.getItem(item.productId);
      const itemTotal = parseFloat(product.baseprice) * item.quantity;
      subtotal += itemTotal;

      orderItems.push({
        itemId: item.productId,
        quantity: item.quantity,
        price: parseFloat(product.baseprice),
        name: product.displayname
      });
    }

    const tax = subtotal * 0.1; // 10% tax (customize as needed)
    const total = subtotal + tax;

    // Process payment through Versapay
    const transaction = await versapayClient.createSale({
      customerId,
      amount: total.toFixed(2),
      currency: 'USD',
      paymentMethodToken,
      description: 'E-commerce purchase',
      invoiceNumber: `ORDER-${Date.now()}`,
      metadata: {
        items: orderItems.length,
        subtotal: subtotal.toFixed(2),
        tax: tax.toFixed(2)
      }
    });

    // Get customer's NetSuite ID
    const versapayCustomer = await versapayClient.getCustomerWallet(customerId);
    const netsuiteCustomerId = versapayCustomer.customer.external_id;

    // Create sales order in NetSuite
    const salesOrder = await netsuiteClient.createSalesOrder({
      customerId: netsuiteCustomerId,
      items: orderItems,
      versapayTransactionId: transaction.transaction.id,
      memo: `Order paid via Versapay - Transaction ${transaction.transaction.id}`
    });

    // Create customer payment in NetSuite
    await netsuiteClient.createCustomerPayment({
      customerId: netsuiteCustomerId,
      amount: total,
      salesOrderId: salesOrder.id,
      versapayTransactionId: transaction.transaction.id
    });

    res.json({
      success: true,
      order: {
        orderId: salesOrder.id,
        transactionId: transaction.transaction.id,
        amount: total,
        status: transaction.transaction.status,
        items: orderItems
      }
    });

  } catch (error) {
    console.error('Error processing checkout:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Process refund
app.post('/api/refunds', async (req, res) => {
  try {
    const { transactionId, amount, reason } = req.body;

    const refund = await versapayClient.refundPayment(transactionId, amount);

    res.json({
      success: true,
      refund: {
        refundId: refund.transaction.id,
        originalTransactionId: transactionId,
        amount: refund.transaction.amount,
        status: refund.transaction.status
      }
    });
  } catch (error) {
    console.error('Error processing refund:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get transaction details
app.get('/api/transactions/:transactionId', async (req, res) => {
  try {
    const transaction = await versapayClient.getTransaction(req.params.transactionId);
    res.json({
      success: true,
      transaction: transaction.transaction
    });
  } catch (error) {
    console.error('Error fetching transaction:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// ============================================================================
// WEBHOOK HANDLER
// ============================================================================

app.post('/api/webhooks/versapay', async (req, res) => {
  try {
    const signature = req.headers['x-versapay-signature'];
    const payload = req.body;

    // Verify webhook signature
    if (!versapayClient.verifyWebhookSignature(payload, signature)) {
      console.error('Invalid webhook signature');
      return res.status(401).json({
        success: false,
        error: 'Invalid signature'
      });
    }

    // Process webhook event
    const { event_type, data } = payload;

    console.log(`Received webhook: ${event_type}`, data);

    switch (event_type) {
      case 'transaction.approved':
        // Handle successful transaction
        console.log('Transaction approved:', data.transaction.id);
        break;

      case 'transaction.declined':
        // Handle declined transaction
        console.log('Transaction declined:', data.transaction.id);
        break;

      case 'transaction.refunded':
        // Handle refund
        console.log('Transaction refunded:', data.transaction.id);
        break;

      case 'customer.created':
        // Handle new customer
        console.log('Customer created:', data.customer.id);
        break;

      case 'payment_method.added':
        // Handle new payment method
        console.log('Payment method added:', data.payment_method.id);
        break;

      default:
        console.log('Unhandled webhook event:', event_type);
    }

    res.json({ success: true });

  } catch (error) {
    console.error('Webhook processing error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// ============================================================================
// HEALTH CHECK
// ============================================================================

app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    services: {
      versapay: !!VERSAPAY_CONFIG.apiKey,
      netsuite: !!NETSUITE_CONFIG.accountId
    }
  });
});

// ============================================================================
// ERROR HANDLING
// ============================================================================

app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    success: false,
    error: 'Internal server error',
    message: err.message
  });
});

// ============================================================================
// START SERVER
// ============================================================================

app.listen(PORT, () => {
  console.log(`🚀 NetSuite-Versapay Integration Server running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
  console.log(`🔌 Webhook endpoint: http://localhost:${PORT}/api/webhooks/versapay`);
});

module.exports = app;
