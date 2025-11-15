<template>
  <v-app>
    <v-app-bar app color="primary" dark elevation="4">
      <v-toolbar-title>
        <v-icon left>mdi-shopping</v-icon>
        E-Commerce Store
      </v-toolbar-title>
      <v-spacer></v-spacer>
      <v-badge
        :content="cartItemCount"
        :value="cartItemCount"
        color="red"
        overlap
      >
        <v-btn icon @click="showCart = !showCart">
          <v-icon>mdi-cart</v-icon>
        </v-btn>
      </v-badge>
    </v-app-bar>

    <v-main>
      <v-container fluid>
        <!-- Product Catalog View -->
        <div v-if="currentView === 'catalog'">
          <v-row>
            <v-col cols="12">
              <h1 class="text-h3 mb-4">Products</h1>
            </v-col>
          </v-row>

          <v-row v-if="loading">
            <v-col cols="12" class="text-center">
              <v-progress-circular indeterminate color="primary" size="64"></v-progress-circular>
            </v-col>
          </v-row>

          <v-row v-else>
            <v-col
              v-for="product in products"
              :key="product.id"
              cols="12"
              sm="6"
              md="4"
              lg="3"
            >
              <v-card elevation="2" hover>
                <v-img
                  :src="product.image || 'https://via.placeholder.com/300x200?text=' + product.name"
                  height="200"
                  cover
                ></v-img>
                <v-card-title>{{ product.name }}</v-card-title>
                <v-card-subtitle>{{ product.sku }}</v-card-subtitle>
                <v-card-text>
                  <div class="text--primary">
                    {{ product.description }}
                  </div>
                  <div class="text-h6 mt-2 primary--text">
                    ${{ product.price.toFixed(2) }}
                  </div>
                </v-card-text>
                <v-card-actions>
                  <v-btn
                    color="primary"
                    block
                    @click="addToCart(product)"
                  >
                    <v-icon left>mdi-cart-plus</v-icon>
                    Add to Cart
                  </v-btn>
                </v-card-actions>
              </v-card>
            </v-col>
          </v-row>
        </div>

        <!-- Checkout View -->
        <div v-if="currentView === 'checkout'">
          <v-row>
            <v-col cols="12">
              <h1 class="text-h3 mb-4">Checkout</h1>
            </v-col>
          </v-row>

          <v-row>
            <v-col cols="12" md="8">
              <v-stepper v-model="checkoutStep" alt-labels>
                <v-stepper-header>
                  <v-stepper-step :complete="checkoutStep > 1" step="1">
                    Customer Info
                  </v-stepper-step>
                  <v-divider></v-divider>
                  <v-stepper-step :complete="checkoutStep > 2" step="2">
                    Payment
                  </v-stepper-step>
                  <v-divider></v-divider>
                  <v-stepper-step step="3">
                    Review & Complete
                  </v-stepper-step>
                </v-stepper-header>

                <v-stepper-items>
                  <!-- Step 1: Customer Information -->
                  <v-stepper-content step="1">
                    <v-card class="mb-4" flat>
                      <v-card-text>
                        <v-form ref="customerForm" v-model="customerFormValid">
                          <v-row>
                            <v-col cols="12" md="6">
                              <v-text-field
                                v-model="customerInfo.firstName"
                                label="First Name"
                                :rules="[rules.required]"
                                outlined
                                required
                              ></v-text-field>
                            </v-col>
                            <v-col cols="12" md="6">
                              <v-text-field
                                v-model="customerInfo.lastName"
                                label="Last Name"
                                :rules="[rules.required]"
                                outlined
                                required
                              ></v-text-field>
                            </v-col>
                          </v-row>
                          <v-row>
                            <v-col cols="12" md="6">
                              <v-text-field
                                v-model="customerInfo.email"
                                label="Email"
                                :rules="[rules.required, rules.email]"
                                outlined
                                required
                              ></v-text-field>
                            </v-col>
                            <v-col cols="12" md="6">
                              <v-text-field
                                v-model="customerInfo.phone"
                                label="Phone"
                                :rules="[rules.required]"
                                outlined
                                required
                              ></v-text-field>
                            </v-col>
                          </v-row>
                          <v-row>
                            <v-col cols="12">
                              <v-text-field
                                v-model="customerInfo.company"
                                label="Company (Optional)"
                                outlined
                              ></v-text-field>
                            </v-col>
                          </v-row>
                        </v-form>
                      </v-card-text>
                    </v-card>
                    <v-btn color="primary" @click="nextStep" :disabled="!customerFormValid">
                      Continue to Payment
                    </v-btn>
                  </v-stepper-content>

                  <!-- Step 2: Payment Information -->
                  <v-stepper-content step="2">
                    <v-card class="mb-4" flat>
                      <v-card-text>
                        <div id="versapay-payment-form"></div>
                        <div v-if="paymentError" class="error--text mt-2">
                          {{ paymentError }}
                        </div>
                      </v-card-text>
                    </v-card>
                    <v-btn text @click="checkoutStep = 1">Back</v-btn>
                    <v-btn color="primary" @click="handlePaymentMethod" class="ml-2">
                      Continue to Review
                    </v-btn>
                  </v-stepper-content>

                  <!-- Step 3: Review & Complete -->
                  <v-stepper-content step="3">
                    <v-card class="mb-4" flat>
                      <v-card-text>
                        <h3 class="text-h6 mb-3">Order Summary</h3>
                        <v-simple-table>
                          <template v-slot:default>
                            <thead>
                              <tr>
                                <th>Product</th>
                                <th>Quantity</th>
                                <th>Price</th>
                                <th>Total</th>
                              </tr>
                            </thead>
                            <tbody>
                              <tr v-for="item in cart" :key="item.id">
                                <td>{{ item.name }}</td>
                                <td>{{ item.quantity }}</td>
                                <td>${{ item.price.toFixed(2) }}</td>
                                <td>${{ (item.price * item.quantity).toFixed(2) }}</td>
                              </tr>
                            </tbody>
                          </template>
                        </v-simple-table>

                        <v-divider class="my-3"></v-divider>

                        <div class="d-flex justify-space-between">
                          <strong>Subtotal:</strong>
                          <span>${{ cartSubtotal.toFixed(2) }}</span>
                        </div>
                        <div class="d-flex justify-space-between">
                          <strong>Tax (10%):</strong>
                          <span>${{ cartTax.toFixed(2) }}</span>
                        </div>
                        <div class="d-flex justify-space-between text-h6 mt-2">
                          <strong>Total:</strong>
                          <strong>${{ cartTotal.toFixed(2) }}</strong>
                        </div>

                        <v-divider class="my-3"></v-divider>

                        <h3 class="text-h6 mb-2">Customer Information</h3>
                        <p>
                          {{ customerInfo.firstName }} {{ customerInfo.lastName }}<br>
                          {{ customerInfo.email }}<br>
                          {{ customerInfo.phone }}<br>
                          <span v-if="customerInfo.company">{{ customerInfo.company }}</span>
                        </p>
                      </v-card-text>
                    </v-card>
                    <v-btn text @click="checkoutStep = 2">Back</v-btn>
                    <v-btn
                      color="success"
                      @click="completeOrder"
                      :loading="processingOrder"
                      class="ml-2"
                    >
                      Complete Order
                    </v-btn>
                  </v-stepper-content>
                </v-stepper-items>
              </v-stepper>
            </v-col>

            <v-col cols="12" md="4">
              <v-card>
                <v-card-title>Order Summary</v-card-title>
                <v-card-text>
                  <div class="d-flex justify-space-between mb-2">
                    <span>Items:</span>
                    <span>{{ cartItemCount }}</span>
                  </div>
                  <div class="d-flex justify-space-between mb-2">
                    <span>Subtotal:</span>
                    <span>${{ cartSubtotal.toFixed(2) }}</span>
                  </div>
                  <div class="d-flex justify-space-between mb-2">
                    <span>Tax:</span>
                    <span>${{ cartTax.toFixed(2) }}</span>
                  </div>
                  <v-divider class="my-2"></v-divider>
                  <div class="d-flex justify-space-between text-h6">
                    <strong>Total:</strong>
                    <strong>${{ cartTotal.toFixed(2) }}</strong>
                  </div>
                </v-card-text>
              </v-card>
            </v-col>
          </v-row>
        </div>

        <!-- Order Confirmation View -->
        <div v-if="currentView === 'confirmation'">
          <v-row>
            <v-col cols="12" class="text-center">
              <v-icon size="80" color="success" class="mb-4">mdi-check-circle</v-icon>
              <h1 class="text-h3 mb-4">Order Confirmed!</h1>
              <p class="text-h6">Thank you for your order.</p>
              <v-card class="mx-auto mt-6" max-width="600">
                <v-card-text>
                  <p><strong>Order ID:</strong> {{ orderConfirmation.orderId }}</p>
                  <p><strong>Transaction ID:</strong> {{ orderConfirmation.transactionId }}</p>
                  <p><strong>Total Amount:</strong> ${{ orderConfirmation.amount.toFixed(2) }}</p>
                  <p><strong>Status:</strong> {{ orderConfirmation.status }}</p>
                </v-card-text>
              </v-card>
              <v-btn color="primary" class="mt-6" @click="returnToCatalog">
                Continue Shopping
              </v-btn>
            </v-col>
          </v-row>
        </div>
      </v-container>
    </v-main>

    <!-- Shopping Cart Drawer -->
    <v-navigation-drawer
      v-model="showCart"
      app
      right
      temporary
      width="400"
    >
      <v-list-item>
        <v-list-item-content>
          <v-list-item-title class="text-h6">
            Shopping Cart
          </v-list-item-title>
        </v-list-item-content>
      </v-list-item>

      <v-divider></v-divider>

      <v-list v-if="cart.length > 0">
        <v-list-item v-for="item in cart" :key="item.id">
          <v-list-item-content>
            <v-list-item-title>{{ item.name }}</v-list-item-title>
            <v-list-item-subtitle>
              ${{ item.price.toFixed(2) }} × {{ item.quantity }}
            </v-list-item-subtitle>
          </v-list-item-content>
          <v-list-item-action>
            <div class="d-flex align-center">
              <v-btn icon small @click="decrementQuantity(item)">
                <v-icon small>mdi-minus</v-icon>
              </v-btn>
              <span class="mx-2">{{ item.quantity }}</span>
              <v-btn icon small @click="incrementQuantity(item)">
                <v-icon small>mdi-plus</v-icon>
              </v-btn>
              <v-btn icon small @click="removeFromCart(item)" class="ml-2">
                <v-icon small color="red">mdi-delete</v-icon>
              </v-btn>
            </div>
          </v-list-item-action>
        </v-list-item>
      </v-list>

      <v-card-text v-else class="text-center">
        <v-icon size="64" color="grey lighten-1">mdi-cart-outline</v-icon>
        <p class="mt-2">Your cart is empty</p>
      </v-card-text>

      <template v-if="cart.length > 0">
        <v-divider></v-divider>
        <v-card-text>
          <div class="d-flex justify-space-between mb-2">
            <span>Subtotal:</span>
            <span>${{ cartSubtotal.toFixed(2) }}</span>
          </div>
          <div class="d-flex justify-space-between mb-2">
            <span>Tax:</span>
            <span>${{ cartTax.toFixed(2) }}</span>
          </div>
          <div class="d-flex justify-space-between text-h6">
            <strong>Total:</strong>
            <strong>${{ cartTotal.toFixed(2) }}</strong>
          </div>
        </v-card-text>
        <v-card-actions>
          <v-btn color="primary" block @click="proceedToCheckout">
            Proceed to Checkout
          </v-btn>
        </v-card-actions>
      </template>
    </v-navigation-drawer>

    <!-- Snackbar for notifications -->
    <v-snackbar
      v-model="snackbar.show"
      :color="snackbar.color"
      :timeout="3000"
    >
      {{ snackbar.message }}
      <template v-slot:action="{ attrs }">
        <v-btn text v-bind="attrs" @click="snackbar.show = false">
          Close
        </v-btn>
      </template>
    </v-snackbar>
  </v-app>
</template>

<script>
import axios from 'axios';

export default {
  name: 'App',
  data() {
    return {
      // API Configuration
      apiBaseUrl: process.env.VUE_APP_API_URL || 'http://localhost:3000/api',
      versapayPublicKey: process.env.VUE_APP_VERSAPAY_PUBLIC_KEY,

      // Views
      currentView: 'catalog', // catalog, checkout, confirmation
      showCart: false,

      // Product Catalog
      products: [],
      loading: false,

      // Shopping Cart
      cart: [],

      // Checkout
      checkoutStep: 1,
      customerFormValid: false,
      customerInfo: {
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        company: ''
      },
      paymentMethodToken: null,
      paymentError: null,
      processingOrder: false,

      // Customer ID (after registration)
      customerId: null,

      // Order Confirmation
      orderConfirmation: {
        orderId: null,
        transactionId: null,
        amount: 0,
        status: ''
      },

      // Form Validation Rules
      rules: {
        required: v => !!v || 'This field is required',
        email: v => /.+@.+\..+/.test(v) || 'Email must be valid'
      },

      // Versapay SDK instance
      versapaySDK: null,

      // Snackbar
      snackbar: {
        show: false,
        message: '',
        color: 'success'
      }
    };
  },

  computed: {
    cartItemCount() {
      return this.cart.reduce((sum, item) => sum + item.quantity, 0);
    },
    cartSubtotal() {
      return this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    },
    cartTax() {
      return this.cartSubtotal * 0.1; // 10% tax
    },
    cartTotal() {
      return this.cartSubtotal + this.cartTax;
    }
  },

  mounted() {
    this.loadProducts();
    this.loadCart();
    this.loadVersapaySDK();
  },

  methods: {
    // Load products from API
    async loadProducts() {
      this.loading = true;
      try {
        const response = await axios.get(`${this.apiBaseUrl}/products`);
        this.products = response.data.products;
      } catch (error) {
        console.error('Error loading products:', error);
        this.showSnackbar('Error loading products', 'error');
      } finally {
        this.loading = false;
      }
    },

    // Load Versapay SDK
    loadVersapaySDK() {
      const script = document.createElement('script');
      script.src = 'https://cdn.versapay.com/versapay-sdk.js';
      script.onload = () => {
        this.versapaySDK = window.VersapaySDK;
      };
      document.head.appendChild(script);
    },

    // Initialize Versapay payment form
    initializePaymentForm() {
      if (!this.versapaySDK) {
        console.error('Versapay SDK not loaded');
        return;
      }

      this.versapaySDK.init({
        publicKey: this.versapayPublicKey,
        containerId: 'versapay-payment-form',
        onSuccess: (token) => {
          this.paymentMethodToken = token;
          this.paymentError = null;
        },
        onError: (error) => {
          this.paymentError = error.message;
        }
      });
    },

    // Cart Management
    loadCart() {
      const savedCart = localStorage.getItem('cart');
      if (savedCart) {
        this.cart = JSON.parse(savedCart);
      }
    },

    saveCart() {
      localStorage.setItem('cart', JSON.stringify(this.cart));
    },

    addToCart(product) {
      const existingItem = this.cart.find(item => item.id === product.id);
      if (existingItem) {
        existingItem.quantity++;
      } else {
        this.cart.push({
          id: product.id,
          name: product.name,
          price: product.price,
          quantity: 1
        });
      }
      this.saveCart();
      this.showSnackbar(`${product.name} added to cart`, 'success');
    },

    removeFromCart(item) {
      const index = this.cart.findIndex(i => i.id === item.id);
      if (index > -1) {
        this.cart.splice(index, 1);
        this.saveCart();
        this.showSnackbar('Item removed from cart', 'info');
      }
    },

    incrementQuantity(item) {
      item.quantity++;
      this.saveCart();
    },

    decrementQuantity(item) {
      if (item.quantity > 1) {
        item.quantity--;
        this.saveCart();
      } else {
        this.removeFromCart(item);
      }
    },

    // Checkout Flow
    proceedToCheckout() {
      this.currentView = 'checkout';
      this.showCart = false;
      this.checkoutStep = 1;
    },

    nextStep() {
      if (this.checkoutStep === 1 && this.$refs.customerForm.validate()) {
        this.checkoutStep = 2;
        this.$nextTick(() => {
          this.initializePaymentForm();
        });
      }
    },

    async handlePaymentMethod() {
      if (!this.paymentMethodToken) {
        this.paymentError = 'Please enter valid payment information';
        return;
      }

      // Create customer if not exists
      if (!this.customerId) {
        try {
          const response = await axios.post(`${this.apiBaseUrl}/customers`, this.customerInfo);
          this.customerId = response.data.customer.versapayId;
        } catch (error) {
          console.error('Error creating customer:', error);
          this.paymentError = 'Error creating customer account';
          return;
        }
      }

      // Add payment method to customer wallet
      try {
        await axios.post(
          `${this.apiBaseUrl}/customers/${this.customerId}/payment-methods`,
          { paymentMethodToken: this.paymentMethodToken }
        );
        this.checkoutStep = 3;
      } catch (error) {
        console.error('Error adding payment method:', error);
        this.paymentError = 'Error adding payment method';
      }
    },

    async completeOrder() {
      this.processingOrder = true;
      try {
        const orderData = {
          customerId: this.customerId,
          items: this.cart.map(item => ({
            productId: item.id,
            quantity: item.quantity
          })),
          paymentMethodToken: this.paymentMethodToken
        };

        const response = await axios.post(`${this.apiBaseUrl}/checkout`, orderData);

        this.orderConfirmation = response.data.order;
        this.currentView = 'confirmation';

        // Clear cart
        this.cart = [];
        this.saveCart();

      } catch (error) {
        console.error('Error completing order:', error);
        this.showSnackbar('Error processing order. Please try again.', 'error');
      } finally {
        this.processingOrder = false;
      }
    },

    returnToCatalog() {
      this.currentView = 'catalog';
      this.checkoutStep = 1;
      this.customerInfo = {
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        company: ''
      };
      this.paymentMethodToken = null;
      this.customerId = null;
    },

    // Utility
    showSnackbar(message, color = 'success') {
      this.snackbar = {
        show: true,
        message,
        color
      };
    }
  }
};
</script>

<style scoped>
.v-application {
  font-family: 'Roboto', sans-serif;
}

#versapay-payment-form {
  min-height: 200px;
  padding: 20px;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
}
</style>
