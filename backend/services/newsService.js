'use strict';

const GDELT_ENDPOINT = 'https://api.gdeltproject.org/api/v2/doc/doc';
const MAX_RECORDS = 10;
const DEFAULT_TIMEOUT_MS = 20000;
const MAX_TIMEOUT_MS = 60000;
const MAX_NETWORK_RETRIES = 1;
const NEWS_CACHE_TTL_MS = 120000;
const MAX_CACHE_ENTRIES = 200;
const GDELT_SOURCE = 'GDELT DOC 2.0';
const newsCache = new Map();
const inFlightSearches = new Map();
const { searchRssNews } = require('./rssNewsService');

class NewsSearchError extends Error {
  constructor(statusCode, code, message) {
    super(message);
    this.name = 'NewsSearchError';
    this.statusCode = statusCode;
    this.code = code;
  }
}

function getTimeoutMs() {
  const configuredTimeout = process.env.GDELT_TIMEOUT_MS;
  if (configuredTimeout === undefined || !configuredTimeout.trim()) {
    return DEFAULT_TIMEOUT_MS;
  }

  const timeoutMs = Number(configuredTimeout);
  if (!Number.isInteger(timeoutMs) || timeoutMs < 1000 || timeoutMs > MAX_TIMEOUT_MS) {
    throw new NewsSearchError(
      500,
      'GDELT_TIMEOUT_CONFIG_INVALID',
      'GDELT_TIMEOUT_MS must be an integer between 1000 and 60000.'
    );
  }
  return timeoutMs;
}

function isTemporaryNetworkError(error) {
  const code = error && error.cause && error.cause.code
    ? error.cause.code
    : error && error.code;
  return Boolean(error && error.name === 'AbortError') || new Set([
    'ECONNRESET',
    'ETIMEDOUT',
    'EAI_AGAIN',
    'ENOTFOUND',
    'ECONNREFUSED',
    'ENETUNREACH',
    'EHOSTUNREACH',
    'UND_ERR_CONNECT_TIMEOUT',
    'UND_ERR_SOCKET'
  ]).has(code);
}

async function fetchWithRetry(requestUrl, timeoutMs) {
  for (let attempt = 0; attempt <= MAX_NETWORK_RETRIES; attempt += 1) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);

    try {
      return await fetch(requestUrl, {
        headers: { Accept: 'application/json' },
        signal: controller.signal
      });
    } catch (error) {
      const temporaryNetworkError = isTemporaryNetworkError(error);
      if (temporaryNetworkError && attempt < MAX_NETWORK_RETRIES) {
        await new Promise((resolve) => setTimeout(resolve, 250));
        continue;
      }

      if (temporaryNetworkError && error && error.name === 'AbortError') {
        throw new NewsSearchError(
          504,
          'GDELT_TIMEOUT',
          'The news search provider did not respond within the configured timeout. Please try again later.'
        );
      }
      throw new NewsSearchError(
        502,
        'GDELT_UNAVAILABLE',
        'The news search provider is unavailable. Please try again later.'
      );
    } finally {
      clearTimeout(timeout);
    }
  }
}

function getOptionalString(value) {
  return typeof value === 'string' && value.trim()
    ? value.trim()
    : null;
}

function getHttpUrl(value) {
  if (typeof value !== 'string') {
    return null;
  }

  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:'
      ? url.toString()
      : null;
  } catch {
    return null;
  }
}

function mapArticle(article) {
  if (!article || typeof article !== 'object') {
    return null;
  }

  const title = getOptionalString(article.title);
  const url = getHttpUrl(article.url);
  if (!title || !url) {
    return null;
  }

  const parsedUrl = new URL(url);
  return {
    title,
    publisher: getOptionalString(article.domain) || parsedUrl.hostname,
    publicationDate: getOptionalString(
      article.publicationDate || article.publishedDate || article.publishedAt
    ),
    gdeltSeenDate: getOptionalString(article.seendate),
    source: GDELT_SOURCE,
    url
  };
}

async function searchGdeltNews(query) {
  const timeoutMs = getTimeoutMs();
  const requestUrl = new URL(GDELT_ENDPOINT);
  requestUrl.search = new URLSearchParams({
    query,
    mode: 'artlist',
    format: 'json',
    maxrecords: String(MAX_RECORDS),
    sort: 'hybridrel'
  }).toString();

  try {
    const response = await fetchWithRetry(requestUrl, timeoutMs);

    if (!response.ok) {
      if (response.status === 429) {
        throw new NewsSearchError(
          503,
          'GDELT_RATE_LIMITED',
          'The news search provider is rate-limiting requests. Please wait and try again.'
        );
      }
      throw new NewsSearchError(
        response.status >= 500 ? 503 : 502,
        'GDELT_REQUEST_FAILED',
        'The news search provider could not complete the request.'
      );
    }

    let payload;
    try {
      payload = await response.json();
    } catch {
      throw new NewsSearchError(
        502,
        'GDELT_INVALID_RESPONSE',
        'The news search provider returned an invalid response.'
      );
    }

    if (!payload || !Array.isArray(payload.articles)) {
      throw new NewsSearchError(
        502,
        'GDELT_INVALID_RESPONSE',
        'The news search provider returned an invalid response.'
      );
    }

    const articles = payload.articles
      .map(mapArticle)
      .filter(Boolean)
      .filter((article, index, allArticles) =>
        allArticles.findIndex((candidate) => candidate.url === article.url) === index
      )
      .slice(0, MAX_RECORDS);

    return {
      query,
      count: articles.length,
      articles
    };
  } catch (error) {
    if (error instanceof NewsSearchError) {
      throw error;
    }
    throw new NewsSearchError(
      502,
      'GDELT_REQUEST_FAILED',
      'The news search request could not be completed.'
    );
  }
}

async function performNewsSearch(query) {
  let fallbackReason;
  try {
    const gdeltResult = await searchGdeltNews(query);
    if (gdeltResult.articles.length > 0) {
      return {
        ...gdeltResult,
        sourcesUsed: [GDELT_SOURCE],
        sourceWarnings: [],
        fallbackUsed: false,
        fallbackReason: null
      };
    }
    fallbackReason = 'GDELT_NO_RESULTS';
  } catch (error) {
    if (!(error instanceof NewsSearchError)) {
      throw error;
    }
    fallbackReason = error.code;
  }

  let rssResult;
  try {
    rssResult = await searchRssNews(query);
  } catch {
    throw new NewsSearchError(
      503,
      'NEWS_SOURCES_UNAVAILABLE',
      'GDELT and the alternative news feeds are currently unavailable.'
    );
  }

  if (rssResult.feedsAvailable === 0) {
    throw new NewsSearchError(
      503,
      'NEWS_SOURCES_UNAVAILABLE',
      'GDELT and the alternative news feeds are currently unavailable.'
    );
  }

  return {
    query,
    count: rssResult.articles.length,
    articles: rssResult.articles,
    sourcesUsed: rssResult.sourcesUsed,
    sourceWarnings: rssResult.sourceWarnings,
    fallbackUsed: true,
    fallbackReason
  };
}

function pruneNewsCache(now) {
  for (const [key, entry] of newsCache) {
    if (now >= entry.expiresAt) {
      newsCache.delete(key);
    }
  }
  while (newsCache.size > MAX_CACHE_ENTRIES) {
    newsCache.delete(newsCache.keys().next().value);
  }
}

function searchNews(query) {
  const cacheKey = query.toLowerCase().replace(/\s+/g, ' ').trim();
  const now = Date.now();
  const cached = newsCache.get(cacheKey);
  if (cached && now < cached.expiresAt) {
    return Promise.resolve({
      ...cached.result,
      query,
      cached: true
    });
  }
  if (cached) {
    newsCache.delete(cacheKey);
  }

  const inFlightSearch = inFlightSearches.get(cacheKey);
  if (inFlightSearch) {
    return inFlightSearch;
  }

  const search = performNewsSearch(query)
    .then((result) => {
      const cachedResult = {
        ...result,
        cached: false
      };
      newsCache.set(cacheKey, {
        expiresAt: Date.now() + NEWS_CACHE_TTL_MS,
        result: cachedResult
      });
      pruneNewsCache(Date.now());
      return cachedResult;
    })
    .finally(() => {
      inFlightSearches.delete(cacheKey);
    });

  inFlightSearches.set(cacheKey, search);
  return search;
}

function searchAlternativeNews(query) {
  const cacheKey = `rss:${query.toLowerCase().replace(/\s+/g, ' ').trim()}`;
  const now = Date.now();
  const cached = newsCache.get(cacheKey);
  if (cached && now < cached.expiresAt) {
    return Promise.resolve({
      ...cached.result,
      query,
      cached: true
    });
  }
  if (cached) {
    newsCache.delete(cacheKey);
  }

  const inFlightSearch = inFlightSearches.get(cacheKey);
  if (inFlightSearch) {
    return inFlightSearch;
  }

  const search = searchRssNews(query)
    .then((result) => {
      const cachedResult = {
        query,
        count: result.articles.length,
        articles: result.articles,
        sourcesUsed: result.sourcesUsed,
        sourceWarnings: result.sourceWarnings,
        fallbackUsed: true,
        cached: false
      };
      newsCache.set(cacheKey, {
        expiresAt: Date.now() + NEWS_CACHE_TTL_MS,
        result: cachedResult
      });
      pruneNewsCache(Date.now());
      return cachedResult;
    })
    .finally(() => {
      inFlightSearches.delete(cacheKey);
    });

  inFlightSearches.set(cacheKey, search);
  return search;
}

module.exports = {
  searchNews,
  searchAlternativeNews,
  NewsSearchError
};
