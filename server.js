require('dotenv').config();
const express    = require('express');
const cors       = require('cors');
const bodyParser = require('body-parser');
const twilio     = require('twilio');
const path       = require('path');

const app    = express();
const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: false }));

// Serve the frontend HTML
app.use(express.static(path.join(__dirname, 'public')));

// ─────────────────────────────────────────────────────────────────────────────
// TwiML endpoint — Twilio calls this URL when the call connects
// It tells Twilio what to do: just keep the call alive / say something
// ─────────────────────────────────────────────────────────────────────────────
app.post('/twiml/voice', (req, res) => {
  const VoiceResponse = twilio.twiml.VoiceResponse;
  const twiml = new VoiceResponse();

  // Optional: say something when call connects, or just silence
  // twiml.say('Hello, you have a call.');

  // Keep the call open for up to 4 hours
  twiml.pause({ length: 14400 });

  res.type('text/xml');
  res.send(twiml.toString());
});

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/make-call
// Body: { to, from (optional override), record }
// Places a real Twilio call. The `from` number is what recipient sees.
// ─────────────────────────────────────────────────────────────────────────────
app.post('/api/make-call', async (req, res) => {
  try {
    const { to, from, record } = req.body;

    if (!to) {
      return res.status(400).json({ error: 'Missing `to` phone number.' });
    }

    // Use the `from` sent by frontend (selected country number),
    // or fall back to the number in .env
    const callerId = from || process.env.TWILIO_CALLER_ID;

    if (!callerId) {
      return res.status(400).json({ error: 'No caller ID configured. Set TWILIO_CALLER_ID in .env' });
    }

    const baseUrl  = process.env.BASE_URL || `http://localhost:${process.env.PORT || 3000}`;
    const twimlUrl = `${baseUrl}/twiml/voice`;

    const callOptions = {
      to:     to,
      from:   callerId,   // ← THIS is what the recipient's phone shows
      url:    twimlUrl,
    };

    if (record === true || record === 'true') {
      callOptions.record = true;
      callOptions.recordingStatusCallback = `${baseUrl}/api/recording-callback`;
    }

    const call = await client.calls.create(callOptions);

    console.log(`[CALL PLACED] SID: ${call.sid} | To: ${to} | Showing as: ${callerId}`);

    res.json({
      success: true,
      sid:     call.sid,
      status:  call.status,
      to:      call.to,
      from:    call.from,
    });

  } catch (err) {
    console.error('[CALL ERROR]', err.message);
    res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/end-call
// Body: { callSid }
// Hangs up an active call
// ─────────────────────────────────────────────────────────────────────────────
app.post('/api/end-call', async (req, res) => {
  try {
    const { callSid } = req.body;
    if (!callSid) return res.status(400).json({ error: 'Missing callSid' });

    await client.calls(callSid).update({ status: 'completed' });
    console.log(`[CALL ENDED] SID: ${callSid}`);
    res.json({ success: true });

  } catch (err) {
    console.error('[HANGUP ERROR]', err.message);
    res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/call-status
// Body: { callSid }
// Returns live status of a call (ringing, in-progress, completed, etc.)
// ─────────────────────────────────────────────────────────────────────────────
app.get('/api/call-status/:sid', async (req, res) => {
  try {
    const call = await client.calls(req.params.sid).fetch();
    res.json({ status: call.status, duration: call.duration });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/recording-callback  (optional)
// Twilio calls this when a recording is ready
// ─────────────────────────────────────────────────────────────────────────────
app.post('/api/recording-callback', (req, res) => {
  const { RecordingSid, RecordingUrl, CallSid } = req.body;
  console.log(`[RECORDING READY] CallSid: ${CallSid} | URL: ${RecordingUrl}.mp3`);
  res.sendStatus(200);
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/numbers
// Returns the configured Twilio caller ID numbers from .env
// ─────────────────────────────────────────────────────────────────────────────
app.get('/api/numbers', async (req, res) => {
  try {
    // Fetch all incoming phone numbers from your Twilio account
    const numbers = await client.incomingPhoneNumbers.list({ limit: 50 });
    res.json(numbers.map(n => ({
      sid:          n.sid,
      phoneNumber:  n.phoneNumber,
      friendlyName: n.friendlyName,
      country:      n.phoneNumber.slice(0, 3), // rough country code prefix
    })));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`\n🟢 GhostDial server running on port ${PORT}`);
  console.log(`   Frontend: http://localhost:${PORT}`);
  console.log(`   TwiML:    http://localhost:${PORT}/twiml/voice`);
  console.log(`   Make call: POST http://localhost:${PORT}/api/make-call\n`);
});
