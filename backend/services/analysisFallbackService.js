'use strict';

const { searchNews } = require('./newsService');

const SEARCH_STOP_WORDS = new Set([
  'about', 'after', 'against', 'among', 'and', 'are', 'been', 'before', 'being',
  'between', 'but', 'claim', 'could', 'did', 'does', 'during', 'from', 'have',
  'into', 'is', 'its', 'more', 'most', 'news', 'not', 'that', 'the', 'their',
  'there', 'these', 'they', 'this', 'those', 'through', 'was', 'were', 'what',
  'when', 'where', 'which', 'while', 'will', 'with', 'would'
]);

class NewsFallbackError extends Error {
  constructor(message) {
    super(message);
    this.name = 'NewsFallbackError';
    this.statusCode = 503;
    this.code = 'NEWS_FALLBACK_UNAVAILABLE';
  }
}

function getNewsSearchQuery(claim) {
  const words = claim
    .replace(/https?:\/\/\S+/gi, ' ')
    .toLowerCase()
    .match(/[a-z0-9\u0900-\u097f]+/g) || [];
  const keywords = [];
  const seen = new Set();

  for (const word of words) {
    if ((word.length < 3 && !/^\d{2,}$/.test(word)) || SEARCH_STOP_WORDS.has(word) || seen.has(word)) {
      continue;
    }
    seen.add(word);
    keywords.push(word.slice(0, 40));
    if (keywords.length === 4) {
      break;
    }
  }

  return keywords.join(' ') || claim.trim().slice(0, 100);
}

function getProviderAvailabilityMessage(errorCode) {
  if (errorCode === 'GEMINI_QUOTA_EXCEEDED') {
    return 'Gemini quota is exhausted';
  }
  if (errorCode === 'GEMINI_RATE_LIMITED') {
    return 'Gemini is rate-limiting requests';
  }
  return 'Gemini is unavailable';
}

async function analyzeWithNewsFallback(claim, geminiError) {
  const query = getNewsSearchQuery(claim);
  let news;

  try {
    news = await searchNews(query);
  } catch (error) {
    console.error('RSS analysis fallback failed.', {
      errorName: error && error.name ? error.name : 'UnknownError'
    });
    throw new NewsFallbackError(
      'Gemini is unavailable and alternative news sources could not be retrieved.'
    );
  }

  if (news.sourcesUsed.length === 0) {
    throw new NewsFallbackError(
      'Gemini is unavailable and none of the alternative news sources could be reached.'
    );
  }

  const sources = news.articles.map((article) => ({
    title: article.title,
    url: article.url,
    date: article.publicationDate,
    publisher: article.publisher,
    source: article.source,
    description: article.description
  }));
  const availability = getProviderAvailabilityMessage(geminiError.code);
  const comparisonNote = sources.length
    ? `Compared the claim keywords with ${sources.length} retrieved news article${sources.length === 1 ? '' : 's'} from alternative sources. These reports are topical context only; titles and snippets do not establish whether the claim is true or false. No supporting or contradicting evidence could be independently verified.`
    : 'The available alternative news sources returned no matching articles for this claim. There is not enough retrieved evidence to establish whether it is true or false.';

  return {
    verdict: 'UNVERIFIED',
    explanation: `${availability}. ${comparisonNote}`,
    confidence: 0,
    supportingEvidence: [],
    contradictingEvidence: [],
    sources,
    fallbackUsed: true,
    fallbackMode: 'NEWS_SEARCH',
    fallbackReason: geminiError.code,
    fallbackQuery: query,
    evidenceComparison: {
      method: 'Alternative news keyword matching',
      articlesReviewed: sources.length,
      conclusion: 'INSUFFICIENT_EVIDENCE',
      note: comparisonNote
    }
  };
}

module.exports = {
  analyzeWithNewsFallback,
  NewsFallbackError
};
