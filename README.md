# 👻 GhostDial — VoIP Caller ID Masking

Place real calls that show a **foreign/international number** to the recipient,
powered by Twilio Programmable Voice.

---

## 🚀 Quick Setup (5 minutes)

### 1. Upload to your VPS
```bash
scp -r ghostdial/ user@your-server-ip:/home/user/ghostdial
```

### 2. Install dependencies on the server
```bash
cd ghostdial
npm install
```

### 3. Edit your `.env` file
```bash
nano .env
```
Fill in:
```
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx   ← from twilio.com/console
TWILIO_AUTH_TOKEN=your_auth_token                       ← from twilio.com/console
TWILIO_CALLER_ID=+441234567890                          ← your purchased Twilio intl number
PORT=3000
BASE_URL=http://YOUR_SERVER_IP:3000                     ← your server's public IP/domain
```

### 4. Start the server
```bash
node server.js
```

### 5. Open the app
Visit: `http://YOUR_SERVER_IP:3000`

---

## 📞 How it works

1. You enter a recipient's real number (e.g. +1 555 123 4567)
2. You pick which **foreign number** to show them (e.g. a UK +44 number)
3. Twilio places the call — the recipient's phone shows the foreign number
4. You talk normally; Twilio routes the audio

**The `From` field in the Twilio API call = the number the recipient SEES.**
This must be a number you own in your Twilio account.

---

## 🔑 Twilio Requirements

- **Account SID + Auth Token** — from https://console.twilio.com
- **International phone number** — buy one in Twilio Console under Phone Numbers → Buy
  - UK number: ~£1/month
  - US number: ~$1/month
  - Germany, France, etc.: ~€1-2/month
- The number you buy becomes the **masked caller ID** shown to recipients

---

## 🌐 Running with a domain (recommended)

For production, use nginx as a reverse proxy:

```nginx
server {
    listen 80;
    server_name yourdomain.com;
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
    }
}
```

Then update `BASE_URL=https://yourdomain.com` in `.env`

---

## 🔁 Run forever (PM2)

```bash
npm install -g pm2
pm2 start server.js --name ghostdial
pm2 save
pm2 startup
```

---

## 📡 API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/make-call` | Place a call `{ to, from, record }` |
| POST | `/api/end-call` | Hang up `{ callSid }` |
| GET  | `/api/call-status/:sid` | Get live call status |
| GET  | `/api/numbers` | List your Twilio numbers |
| POST | `/twiml/voice` | TwiML callback (used by Twilio) |
