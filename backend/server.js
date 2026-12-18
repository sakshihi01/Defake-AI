'use strict';

require('dotenv').config();

const express = require('express');
const cors = require('cors');
const { analyzeClaim, GeminiServiceError } = require('./services/geminiService');
const { searchNews, NewsSearchError } = require('./services/newsService');
const {
  analyzeWithNewsFallback,
  NewsFallbackError
} = require('./services/analysisFallbackService');

const app = express();
const port = Number(process.env.PORT || 3000);
const corsOrigin = process.env.CORS_ORIGIN || '*';
const NEWS_RATE_LIMIT_WINDOW_MS = 60 * 1000;
const NEWS_RATE_LIMIT_MAX_REQUESTS = 20;
const newsSearchClients = new Map();

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be an integer between 1 and 65535.');
}

app.use(cors({ origin: corsOrigin }));
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Defake AI backend is running'
  });
});

app.post('/api/analyze', async (req, res, next) => {
  const claim = req.body && req.body.claim;
  if (typeof claim !== 'string' || !claim.trim()) {
    return res.status(400).json({
      success: false,
      verdict: 'UNVERIFIED',
      explanation: 'A non-empty claim string is required.',
      confidence: 0,
      supportingEvidence: [],
      contradictingEvidence: [],
      sources: [],
      error: 'Invalid input.'
    });
  }

  if (claim.trim().length > 2000) {
    return res.status(400).json({
      success: false,
      verdict: 'UNVERIFIED',
      explanation: 'The claim must be 2000 characters or fewer.',
      confidence: 0,
      supportingEvidence: [],
      contradictingEvidence: [],
      sources: [],
      error: 'Invalid input.'
    });
  }

  try {
    const analysis = await analyzeClaim(claim.trim());
    return res.status(200).json({
      success: true,
      ...analysis
    });
  } catch (error) {
    if (error instanceof GeminiServiceError) {
      try {
        const fallbackAnalysis = await analyzeWithNewsFallback(claim.trim(), error);
        return res.status(200).json({
          success: true,
          ...fallbackAnalysis
        });
      } catch (fallbackError) {
        if (fallbackError instanceof NewsFallbackError) {
          return res.status(fallbackError.statusCode).json({
            success: false,
            verdict: 'UNVERIFIED',
            explanation: fallbackError.message,
            confidence: 0,
            supportingEvidence: [],
            contradictingEvidence: [],
            sources: [],
            fallbackUsed: true,
            fallbackMode: 'NEWS_SEARCH',
            fallbackReason: error.code,
            errorCode: fallbackError.code,
            error: fallbackError.message
          });
        }
        return next(fallbackError);
      }

    }
    return next(error);
  }
});

app.get('/api/news/search', async (req, res, next) => {
  const query = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  if (!query || query.length > 200 || /[\u0000-\u001f\u007f]/.test(query)) {
    return res.status(400).json({
      success: false,
      error: 'Provide a search query of 1 to 200 characters.'
    });
  }

  const now = Date.now();
  const clientKey = req.ip;
  let client = newsSearchClients.get(clientKey);
  if (!client || now >= client.resetAt) {
    client = { count: 0, resetAt: now + NEWS_RATE_LIMIT_WINDOW_MS };
  }

  if (client.count >= NEWS_RATE_LIMIT_MAX_REQUESTS) {
    const retryAfterSeconds = Math.ceil((client.resetAt - now) / 1000);
    res.set('Retry-After', String(retryAfterSeconds));
    return res.status(429).json({
      success: false,
      error: 'News search request limit reached. Please wait before searching again.',
      retryAfterSeconds
    });
  }

  client.count += 1;
  newsSearchClients.set(clientKey, client);

  if (newsSearchClients.size > 1000) {
    for (const [key, entry] of newsSearchClients) {
      if (now >= entry.resetAt) {
        newsSearchClients.delete(key);
      }
    }
  }

  try {
    const result = await searchNews(query);
    return res.status(200).json({
      success: true,
      ...result
    });
  } catch (error) {
    if (error instanceof NewsSearchError) {
      return res.status(error.statusCode).json({
        success: false,
        error: error.message,
        errorCode: error.code
      });
    }
    return next(error);
  }
});

app.use((req, res) => {
  res.status(404).json({
    status: 'error',
    message: 'Route not found.'
  });
});

app.use((err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      status: 'error',
      message: 'Request body contains invalid JSON.'
    });
  }

  if (err.type === 'entity.too.large') {
    return res.status(413).json({
      status: 'error',
      message: 'Request body exceeds the 1 MB limit.'
    });
  }

  console.error('Unhandled request error:', err);
  return res.status(500).json({
    status: 'error',
    message: 'An unexpected server error occurred.'
  });
});

const server = app.listen(port, () => {
  console.log(`Defake AI backend listening on http://localhost:${port}`);
});

server.on('error', (err) => {
  console.error('Failed to start Defake AI backend:', err);
  process.exitCode = 1;
});
