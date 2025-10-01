# Rams WiFi Payment API

Backend API for processing WiFi payments via Relworx Mobile Money.

## Deployment to Render.com

### Step 1: Push to GitHub
1. Create a new repository on GitHub
2. Push your `api` folder to GitHub

### Step 2: Deploy on Render
1. Go to [render.com](https://render.com) and sign up/login
2. Click "New +" → "Web Service"
3. Connect your GitHub repository
4. Configure:
   - **Name**: rams-wifi-api
   - **Root Directory**: api
   - **Environment**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`

### Step 3: Add Environment Variables
In Render dashboard, add these environment variables:
- `RELWORX_API_KEY`: aec794ba8e5946.kKOSA3AI8HzTxHGhhTX0uQ
- `BUSINESS_ACCOUNT`: REL0F13FB824F

### Step 4: Get your Static IP
After deployment, Render will show you:
- Your service URL (e.g., `https://rams-wifi-api.onrender.com`)
- Your static outbound IP address

Add this IP to your Relworx dashboard!

## Local Development

```bash
npm install
npm start
```

Server runs on `http://localhost:3000`

## API Endpoints

- `POST /api/request-payment` - Request a mobile money payment
- `GET /api/payment-status/:reference` - Check payment status
- `POST /api/webhook/relworx` - Webhook for Relworx callbacks
- `GET /api/health` - Health check endpoint

