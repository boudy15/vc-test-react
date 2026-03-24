const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;
const DAILY_API_KEY = process.env.DAILY_API_KEY;
const ALLOWED_ORIGINS = new Set([
  'https://boudy15.github.io',
  'https://boudy15.github.io/vc-test-react/',
]);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || ALLOWED_ORIGINS.has(origin)) {
        return callback(null, true);
      }

      return callback(new Error('Origin not allowed by CORS.'));
    },
  })
);
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.post('/create-room', async (req, res) => {
  // Never create a room if the backend is missing the secret API key.
  if (!DAILY_API_KEY) {
    return res.status(500).json({
      error: 'Missing DAILY_API_KEY in backend environment variables.',
    });
  }

  try {
    // Create a simple public room for local testing.
    const dailyResponse = await fetch('https://api.daily.co/v1/rooms', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${DAILY_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        privacy: 'public',
        properties: {
          // Enable Daily Prebuilt chat in the room.
          enable_chat: true,
          enable_shared_chat_history: true,
        },
      }),
    });

    const data = await dailyResponse.json();

    if (!dailyResponse.ok) {
      return res.status(dailyResponse.status).json({
        error: data?.info || 'Failed to create Daily room.',
        details: data,
      });
    }

    return res.json({
      roomUrl: data.url,
      roomName: data.name,
    });
  } catch (error) {
    return res.status(500).json({
      error: 'Something went wrong while creating the Daily room.',
      details: error.message,
    });
  }
});

app.listen(PORT, () => {
  console.log(`Daily backend listening on port ${PORT}`);
});
