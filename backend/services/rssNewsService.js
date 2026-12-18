'use strict';

const Parser = require('rss-parser');

const MAX_RSS_RESPONSE_BYTES = 2 * 1024 * 1024;
const DEFAULT_RSS_TIMEOUT_MS = 8000;
const MAX_RSS_TIMEOUT_MS = 30000;
const MAX_RESULTS = 10;

const FEEDS = [
  {
    source: 'BBC News RSS',
    publisher: 'BBC News',
    url: 'https://feeds.bbci.co.uk/news/rss.xml'
  },
  {
    source: 'The Guardian World RSS',
    publisher: 'The Guardian',
    url: 'https://www.theguardian.com/world/rss'
  },
  {
    source: 'NPR News RSS',
    publisher: 'NPR',
    url: 'https://feeds.npr.org/1001/rss.xml'
  },
  {
    source: 'DW English RSS',
    publisher: 'Deutsche Welle',
    url: 'https://rss.dw.com/rdf/rss-en-all'
  }
];

const parser = new Parser();

function getTimeoutMs() {
  const configuredTimeout = process.env.RSS_TIMEOUT_MS;
  if (configuredTimeout === undefined || !configuredTimeout.trim()) {
    return DEFAULT_RSS_TIMEOUT_MS;
  }

  const timeoutMs = Number(configuredTimeout);
  if (!Number.isInteger(timeoutMs) || timeoutMs < 1000 || timeoutMs > MAX_RSS_TIMEOUT_MS) {
    throw new Error('RSS_TIMEOUT_MS must be an integer between 1000 and 30000.');
  }
  return timeoutMs;
}

function toPlainText(value) {
  if (typeof value !== 'string') {
    return '';
  }
  return value.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
}

function matchesQuery(item, query) {
  const queryText = toPlainText(query);
  const itemText = toPlainText([
    item.title,
    item.contentSnippet,
    item.content,
    item.summary
  ].filter(Boolean).join(' '));
  const terms = queryText.split(/\s+/).filter(Boolean);

  return terms.length > 0 && terms.every((term) => itemText.includes(term));
}

function normalizePublicationDate(item) {
  const value = item.isoDate || item.pubDate || item.published || item.updated;
  if (typeof value !== 'string' || !value.trim()) {
    return null;
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value.trim() : date.toISOString();
}

function getDescription(item) {
  const value = item.contentSnippet || item.summary || item.content;
  if (typeof value !== 'string' || !value.trim()) {
    return null;
  }

  const description = value
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return description ? description.slice(0, 500) : null;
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

function mapItem(item, feed, query) {
  if (!item || typeof item !== 'object' || !matchesQuery(item, query)) {
    return null;
  }

  const title = typeof item.title === 'string' ? item.title.trim() : '';
  const url = getHttpUrl(item.link);
  if (!title || !url) {
    return null;
  }

  return {
    title,
    description: getDescription(item),
    publisher: feed.publisher,
    publicationDate: normalizePublicationDate(item),
    gdeltSeenDate: null,
    source: feed.source,
    url
  };
}

async function fetchFeed(feed, query, timeoutMs) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(feed.url, {
      headers: {
        Accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml',
        'User-Agent': 'DefakeAI-NewsSearch/1.0'
      },
      signal: controller.signal
    });

    if (!response.ok) {
      throw new Error('RSS source returned HTTP ' + response.status);
    }

    const contentLength = Number(response.headers.get('content-length'));
    if (Number.isFinite(contentLength) && contentLength > MAX_RSS_RESPONSE_BYTES) {
      throw new Error('RSS response exceeds the configured size limit.');
    }

    const xml = await response.text();
    if (Buffer.byteLength(xml, 'utf8') > MAX_RSS_RESPONSE_BYTES) {
      throw new Error('RSS response exceeds the configured size limit.');
    }

    const parsedFeed = await parser.parseString(xml);
    if (!parsedFeed || !Array.isArray(parsedFeed.items)) {
      throw new Error('RSS source returned an invalid feed.');
    }

    return {
      source: feed.source,
      articles: parsedFeed.items
        .map((item) => mapItem(item, feed, query))
        .filter(Boolean)
    };
  } finally {
    clearTimeout(timeout);
  }
}

async function searchRssNews(query) {
  const timeoutMs = getTimeoutMs();
  const results = await Promise.allSettled(
    FEEDS.map((feed) => fetchFeed(feed, query, timeoutMs))
  );
  const articles = [];
  const sourcesUsed = [];
  const sourceWarnings = [];

  results.forEach((result, index) => {
    if (result.status === 'fulfilled') {
      sourcesUsed.push(result.value.source);
      articles.push(...result.value.articles);
    } else {
      sourceWarnings.push(FEEDS[index].source);
    }
  });

  const uniqueArticles = [];
  const seenUrls = new Set();
  for (const article of articles) {
    const url = new URL(article.url);
    url.hash = '';
    for (const parameter of Array.from(url.searchParams.keys())) {
      if (/^(utm_.+|fbclid|gclid)$/i.test(parameter)) {
        url.searchParams.delete(parameter);
      }
    }
    const key = `${url.hostname.toLowerCase()}${url.pathname.replace(/\/+$/, '')}${url.search}`;
    if (!seenUrls.has(key)) {
      seenUrls.add(key);
      uniqueArticles.push(article);
    }
  }

  uniqueArticles.sort((left, right) => {
    const leftTime = left.publicationDate ? Date.parse(left.publicationDate) : 0;
    const rightTime = right.publicationDate ? Date.parse(right.publicationDate) : 0;
    return (Number.isNaN(rightTime) ? 0 : rightTime) -
      (Number.isNaN(leftTime) ? 0 : leftTime);
  });

  return {
    articles: uniqueArticles.slice(0, MAX_RESULTS),
    sourcesUsed,
    sourceWarnings,
    feedsAvailable: sourcesUsed.length
  };
}

module.exports = {
  searchRssNews
};
