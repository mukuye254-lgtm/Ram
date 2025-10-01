const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Relworx API configuration
const RELWORX_API_URL = 'https://payments.relworx.com/api/mobile-money/request-payment';
const RELWORX_API_KEY = process.env.RELWORX_API_KEY || 'aec794ba8e5946.kKOSA3AI8HzTxHGhhTX0uQ';
const BUSINESS_ACCOUNT = process.env.BUSINESS_ACCOUNT || 'REL0F13FB824F';

// In-memory store for payment tracking
const payments = new Map();

// Request payment endpoint
app.post('/api/request-payment', async (req, res) => {
  try {
    const { phone, amount, plan } = req.body;

    // Validate input
    if (!phone || !amount || !plan) {
      return res.status(400).json({ error: 'Phone, amount, and plan are required' });
    }

    // Format phone number to international format
    let msisdn = phone.trim();
    if (msisdn.startsWith('0')) {
      msisdn = '+256' + msisdn.substring(1);
    } else if (!msisdn.startsWith('+')) {
      msisdn = '+256' + msisdn;
    }

    // Generate unique reference
    const reference = 'WIFI_' + Date.now() + '_' + Math.random().toString(36).substring(2, 9);

    // Prepare Relworx request
    const relworxPayload = {
      account_no: BUSINESS_ACCOUNT,
      reference: reference,
      msisdn: msisdn,
      currency: 'UGX',
      amount: parseFloat(amount),
      description: `Rams WiFi - ${plan} plan`
    };

    console.log('Requesting payment:', relworxPayload);

    // Call Relworx API
    const response = await fetch(RELWORX_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/vnd.relworx.v2',
        'Authorization': `Bearer ${RELWORX_API_KEY}`
      },
      body: JSON.stringify(relworxPayload)
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('Relworx API error:', data);
      return res.status(response.status).json({ 
        error: 'Payment request failed', 
        details: data 
      });
    }

    // Store payment info
    payments.set(reference, {
      phone: msisdn,
      amount,
      plan,
      status: 'pending',
      createdAt: new Date().toISOString(),
      relworxResponse: data
    });

    console.log('Payment requested successfully:', data);

    res.json({
      success: true,
      reference: reference,
      message: 'Payment request sent. Please check your phone to complete the payment.',
      data: data
    });

  } catch (error) {
    console.error('Error requesting payment:', error);
    res.status(500).json({ 
      error: 'Internal server error', 
      message: error.message 
    });
  }
});

// Check payment status endpoint
app.get('/api/payment-status/:reference', async (req, res) => {
  try {
    const { reference } = req.params;
    const payment = payments.get(reference);

    if (!payment) {
      return res.status(404).json({ error: 'Payment not found' });
    }

    res.json(payment);
  } catch (error) {
    console.error('Error checking payment status:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Webhook endpoint for Relworx callbacks
app.post('/api/webhook/relworx', express.json(), (req, res) => {
  try {
    console.log('Webhook received:', req.body);

    const { reference, status } = req.body;

    if (reference && payments.has(reference)) {
      const payment = payments.get(reference);
      payment.status = status;
      payment.webhookData = req.body;
      payment.completedAt = new Date().toISOString();
      payments.set(reference, payment);

      console.log('Payment updated:', payment);
    }

    res.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(port, () => {
  console.log(`Relworx API server running on http://localhost:${port}`);
  console.log(`Business Account: ${BUSINESS_ACCOUNT}`);
});
