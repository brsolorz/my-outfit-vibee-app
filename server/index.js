require('dotenv').config();

const express = require('express');
const multer = require('multer');
const cors = require('cors');
const sharp = require('sharp');

const app = express();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 12 * 1024 * 1024 } });
const PORT = process.env.PORT || 3001;
const PHOTOROOM_API_KEY = process.env.PHOTOROOM_API_KEY;

app.use(cors());
app.use(express.json());

function quantizeChannel(value) {
  return Math.round(value / 32) * 32;
}

function normalizeHex(red, green, blue) {
  return `#${[red, green, blue]
    .map((channel) => quantizeChannel(channel).toString(16).padStart(2, '0'))
    .join('')}`.toUpperCase();
}

async function extractPaletteFromTransparentPng(buffer) {
  const { data, info } = await sharp(buffer)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const counts = new Map();
  const step = Math.max(1, Math.round(Math.max(info.width, info.height) / 64));

  for (let y = 0; y < info.height; y += step) {
    for (let x = 0; x < info.width; x += step) {
      const index = (y * info.width + x) * 4;
      const alpha = data[index + 3];
      if (alpha < 28) {
        continue;
      }

      const red = data[index];
      const green = data[index + 1];
      const blue = data[index + 2];
      const brightness = (red + green + blue) / 3;
      if (brightness < 18 || brightness > 245) {
        continue;
      }

      const hex = normalizeHex(red, green, blue);
      counts.set(hex, (counts.get(hex) ?? 0) + 1);
    }
  }

  const palette = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([color]) => color)
    .slice(0, 4);

  return palette.length > 0 ? palette : ['#D6D3D1', '#A8A29E', '#6B7280', '#E7E5E4'];
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.post('/api/remove-background', upload.single('image'), async (req, res) => {
  if (!PHOTOROOM_API_KEY) {
    return res.status(500).json({ error: 'Missing PHOTOROOM_API_KEY on the server.' });
  }

  if (!req.file) {
    return res.status(400).json({ error: 'Missing image upload.' });
  }

  try {
    const formData = new FormData();
    const blob = new Blob([req.file.buffer], { type: req.file.mimetype || 'image/jpeg' });
    formData.append('image_file', blob, req.file.originalname || 'upload.jpg');
    formData.append('channels', 'rgba');
    formData.append('crop', 'true');

    const response = await fetch('https://sdk.photoroom.com/v1/segment', {
      method: 'POST',
      headers: {
        Accept: 'image/png, application/json',
        'x-api-key': PHOTOROOM_API_KEY,
      },
      body: formData,
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Photoroom API error:', response.status, errorText);
      return res.status(response.status).json({ error: errorText || 'Photoroom request failed.' });
    }

    const arrayBuffer = await response.arrayBuffer();
    const outputBuffer = Buffer.from(arrayBuffer);
    const dominantColors = await extractPaletteFromTransparentPng(outputBuffer);

    return res.json({
      mimeType: 'image/png',
      imageBase64: outputBuffer.toString('base64'),
      dominantColors,
      provider: 'photoroom',
    });
  } catch (error) {
    console.error('Background removal server error:', error);
    return res.status(500).json({
      error: error instanceof Error ? error.message : 'Unexpected background removal failure.',
    });
  }
});

app.listen(PORT, () => {
  console.log(`Background removal server listening on http://localhost:${PORT}`);
});
