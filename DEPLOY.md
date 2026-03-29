# 🚀 Deploy GhostDial FREE — Step by Step

Both Railway and Render are free. Pick one below.

---

## OPTION A — Railway (Recommended, easiest)

### Step 1: Push code to GitHub
1. Go to https://github.com and create a new repository called `ghostdial`
2. On your computer, open terminal in the `ghostdial` folder and run:
```bash
git init
git add .
git commit -m "first commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/ghostdial.git
git push -u origin main
```

### Step 2: Deploy on Railway
1. Go to https://railway.app
2. Click **"Start a New Project"**
3. Click **"Deploy from GitHub repo"**
4. Select your `ghostdial` repo
5. Railway will auto-detect Node.js and deploy it ✅

### Step 3: Add your Twilio environment variables
1. In Railway dashboard, click your project → **Variables** tab
2. Add these one by one:
```
TWILIO_ACCOUNT_SID   =  ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN    =  your_auth_token
TWILIO_CALLER_ID     =  +441234567890
PORT                 =  3000
```
3. For `BASE_URL` — first get your Railway URL (next step), then come back and add it

### Step 4: Get your public URL
1. Click **Settings** → **Domains** → **Generate Domain**
2. You'll get something like: `https://ghostdial-production-xxxx.up.railway.app`
3. Copy this URL
4. Go back to **Variables** and add:
```
BASE_URL  =  https://ghostdial-production-xxxx.up.railway.app
```
5. Railway will auto-redeploy

### Step 5: Open the app
Visit your Railway URL → the app loads, server shows **ONLINE** ✅

---

## OPTION B — Render (Also free)

### Step 1: Push code to GitHub
Same as Railway Step 1 above.

### Step 2: Deploy on Render
1. Go to https://render.com
2. Click **"New +"** → **"Web Service"**
3. Connect your GitHub account and select `ghostdial`
4. Settings:
   - **Name:** ghostdial
   - **Runtime:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`
   - **Plan:** Free
5. Click **"Create Web Service"**

### Step 3: Add environment variables
In Render dashboard → your service → **Environment** tab, add:
```
TWILIO_ACCOUNT_SID   =  ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN    =  your_auth_token
TWILIO_CALLER_ID     =  +441234567890
PORT                 =  3000
BASE_URL             =  https://ghostdial.onrender.com   ← your Render URL
```

### Step 4: Open the app
Visit your Render URL → done ✅

---

## ⚠️ Important Notes

**Render free tier sleeps after 15 mins of inactivity.**
The first load after inactivity takes ~30 seconds to wake up.
Railway free tier does NOT sleep — better for this app.

**BASE_URL must match your deployed URL exactly** (no trailing slash).
Twilio uses it to send call status callbacks back to your server.

---

## Where to find Twilio credentials

1. Go to https://console.twilio.com
2. Account SID and Auth Token are on the main dashboard
3. Buy a phone number: Phone Numbers → Manage → Buy a Number
   - Search by country (UK, Germany, etc.)
   - Cost: ~$1/month
   - This number = what recipient SEES on their phone

---

## Test it works

Once deployed, open your app URL and:
1. The status badge should show **SERVER ONLINE** (green)
2. Enter a test number
3. Select a country (masked caller ID)
4. Click **PLACE CALL**
5. Recipient's phone rings and shows your Twilio number 📞
