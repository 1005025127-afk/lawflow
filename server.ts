import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config();

async function startServer() {
  try {
    const app = express();
    const PORT = 3000;

    app.use(express.json());

    // Proxy route for Aihubmix image generation
    app.post('/api/generate-image', async (req, res) => {
      const { prompt } = req.body;
      const apiKey = process.env.AIHUBMIX_API_KEY;

      if (!apiKey) {
        return res
          .status(500)
          .json({ error: 'AIHUBMIX_API_KEY not configured' });
      }

      try {
        const response = await fetch(
          'https://aihubmix.com/gemini/v1beta/models/gemini-3.1-flash-image-preview:generateContent',
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-goog-api-key': apiKey,
            },
            body: JSON.stringify({
              contents: [
                {
                  role: 'user',
                  parts: [
                    {
                      text: prompt,
                    },
                  ],
                },
              ],
              generationConfig: {
                responseModalities: ['TEXT', 'IMAGE'],
                imageConfig: {
                  aspectRatio: '1:1',
                  imageSize: '1k',
                },
              },
            }),
          },
        );

        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(`Aihubmix API error: ${errorText}`);
        }

        const data = await response.json();

        // Extract the image part from the response
        let imageUrl = null;
        if (
          data.candidates &&
          data.candidates[0] &&
          data.candidates[0].content &&
          data.candidates[0].content.parts
        ) {
          for (const part of data.candidates[0].content.parts) {
            if (part.inlineData && part.inlineData.data) {
              imageUrl = `data:image/png;base64,${part.inlineData.data}`;
              break;
            }
          }
        }

        if (!imageUrl) {
          throw new Error('No image data found in response');
        }

        res.json({ imageUrl });
      } catch (error: any) {
        console.error('Image generation error:', error);
        res.status(500).json({ error: error.message });
      }
    });

    // Vite middleware for development
    if (process.env.NODE_ENV !== 'production') {
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: 'spa',
      });
      app.use(vite.middlewares);
    } else {
      const distPath = path.join(process.cwd(), 'dist');
      app.use(express.static(distPath));
      app.get('*', (req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }

    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server1:', error);
    process.exit(1);
  }
}

startServer().catch((error) => {
  console.error('Unhandled error in startServer:', error);
  process.exit(1);
});
