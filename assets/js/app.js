// Defake Verification Platform — Interactive Application Logic

(function () {
  'use strict';

  const DATA = window.DEFAKE_DATA;
  const API_BASE_URL = 'http://localhost:3000';
  const VALID_VERDICTS = new Set(['TRUE', 'FALSE', 'MISLEADING', 'UNVERIFIED']);
  const VALID_VIEWS = ['home', 'analyzer', 'screenshot-verify', 'voice-assistant', 'history', 'about'];

  // Application State
  const state = {
    currentView: 'home',
    selectedLang: 'auto',
    activeCaseKey: 'false',
    lastResult: null,
    archiveCases: DATA.archiveOrder.map((k) => ({ ...DATA.samples[k] })),
    archiveVerdictFilter: 'all',
    archiveModeFilter: 'all',
    archiveSearch: '',
    activeOcrPresetId: 'transit',
    uploadedImageUrl: null,
    voiceListening: false,
    voiceMuted: false,
    voiceSeconds: 14,
    voiceTimerId: null,
    recognition: null,
    speaking: false
  };

  // ---------- Utility Helpers ----------
  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function safeHttpUrl(value) {
    if (typeof value !== 'string') return null;
    try {
      const url = new URL(value);
      return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : null;
    } catch {
      return null;
    }
  }

  async function requestApi(path, options = {}) {
    let response;
    try {
      response = await fetch(API_BASE_URL + path, options);
    } catch {
      throw new Error('Could not reach the Defake backend. Make sure it is running at http://localhost:3000.');
    }

    let payload;
    try {
      payload = await response.json();
    } catch {
      throw new Error('The backend returned an invalid response. Please try again later.');
    }

    if (!response.ok) {
      throw new Error(
        payload && typeof payload.error === 'string'
          ? payload.error
          : payload && typeof payload.message === 'string'
            ? payload.message
            : `The backend request failed (HTTP ${response.status}).`
      );
    }
    return payload;
  }

  function normalizeAnalysis(payload, text, options = {}) {
    if (!payload || payload.success !== true || !VALID_VERDICTS.has(payload.verdict) ||
        typeof payload.explanation !== 'string' || typeof payload.confidence !== 'number' ||
        !Number.isFinite(payload.confidence) ||
        !Array.isArray(payload.supportingEvidence) || !Array.isArray(payload.contradictingEvidence) ||
        !Array.isArray(payload.sources)) {
      throw new Error('The backend returned an incomplete analysis. No verdict was displayed.');
    }

    const sources = payload.sources
      .filter((source) => source && typeof source.title === 'string')
      .map((source) => ({
        title: source.title,
        url: safeHttpUrl(source.url),
        date: typeof source.date === 'string' ? source.date : null,
        publisher: typeof source.publisher === 'string' ? source.publisher : null,
        source: typeof source.source === 'string' ? source.source : null,
        description: typeof source.description === 'string' ? source.description : null
      }));

    return {
      id: `LIVE-${Date.now()}`,
      key: `live_${Date.now()}`,
      text,
      shortTitle: text.length > 78 ? `${text.slice(0, 75)}...` : text,
      lang: detectLanguage(text),
      modeCode: options.modeCode || 'text',
      modeLabel: options.modeLabel || 'Text / URL',
      filedDate: new Date().toLocaleDateString('en-GB'),
      verdict: payload.verdict,
      archiveCategory: payload.verdict === 'TRUE' ? 'verified' : payload.verdict === 'UNVERIFIED' ? 'insufficient' : 'misleading',
      archiveStamp: payload.verdict === 'TRUE' ? 'Verified' : payload.verdict === 'UNVERIFIED' ? 'Insufficient Evidence' : 'Potentially Misleading',
      confidence: `${Math.round(Math.max(0, Math.min(1, payload.confidence)) * 100)}%`,
      recordType: payload.fallbackUsed ? 'NEWS SEARCH FALLBACK · UNVERIFIED' : 'Live Gemini Analysis',
      explanation: payload.explanation,
      highlighted: escapeHtml(text),
      supporting: payload.supportingEvidence.filter((item) => typeof item === 'string'),
      contradicting: payload.contradictingEvidence.filter((item) => typeof item === 'string'),
      sources,
      viralCluster: null,
      investigation: [],
      fallbackUsed: payload.fallbackUsed === true
    };
  }

  function detectLanguage(text) {
    if (state.selectedLang !== 'auto') return state.selectedLang;
    if (/[\u0900-\u097F]/.test(text)) return 'हिन्दी';
    if (/\b(hai|hogi|kal|sabhi|nahi|kya|aur|par|se|yeh|asli)\b/i.test(text)) return 'Hinglish';
    return 'English';
  }

  function formatDuration(sec) {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  }

  // ---------- Toast Feedback ----------
  let toastTimeout = null;
  function showToast(message) {
    const toast = document.getElementById('app-toast');
    const toastMsg = document.getElementById('app-toast-msg');
    if (!toast || !toastMsg) return;
    toastMsg.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toast.hidden = true;
    }, 2800);
  }

  // ---------- Theme Persistence ----------
  function initTheme() {
    const saved = localStorage.getItem('defake-theme');
    if (saved === 'light') {
      document.documentElement.classList.remove('dark');
    } else if (saved === 'dark') {
      document.documentElement.classList.add('dark');
    }
    const toggleBtn = document.getElementById('theme-toggle');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        const isDark = document.documentElement.classList.toggle('dark');
        localStorage.setItem('defake-theme', isDark ? 'dark' : 'light');
      });
    }
  }

  // ---------- Broadsheet Dateline ----------
  function initDateline() {
    const dateEls = document.querySelectorAll('.js-live-date');
    const now = new Date();
    const formatted = now.toLocaleDateString('en-GB', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
    dateEls.forEach((el) => {
      el.textContent = formatted;
    });
  }

  // ---------- Routing & Mobile Menu ----------
  const DESK_LABELS = {
    home: 'AI-Powered Verification Desk',
    analyzer: 'AI News Analyzer & Viral Risk Desk',
    'screenshot-verify': 'Visual Verification Desk',
    'voice-assistant': 'Broadcast Verification Desk',
    history: 'Case Archive & Analytics',
    about: 'Editorial Standards & Methodology'
  };

  function navigateTo(view, options = {}) {
    if (!VALID_VIEWS.includes(view)) view = 'home';
    state.currentView = view;

    if (window.location.hash !== '#' + view) {
      history.replaceState(null, '', '#' + view);
    }

    // Show active section
    VALID_VIEWS.forEach((v) => {
      const panel = document.getElementById('view-' + v);
      if (panel) panel.hidden = v !== view;
    });

    // Update Desk label in dateline
    const deskEl = document.getElementById('dateline-desk-label');
    if (deskEl) deskEl.textContent = DESK_LABELS[view] || DESK_LABELS.home;

    // Update desktop nav active folder tab
    document.querySelectorAll('[data-nav-link]').forEach((link) => {
      const target = link.getAttribute('data-nav-link');
      const isActive = target === view;
      link.setAttribute('aria-current', isActive ? 'page' : 'false');
      if (isActive) {
        link.className =
          'px-3 py-1.5 rounded-t bg-light-surface-elevated dark:bg-dark-surface-elevated border border-b-0 border-light-outline dark:border-dark-outline border-t-2 border-t-light-teal-accent dark:border-t-dark-teal-accent text-light-on-surface dark:text-dark-on-surface transition-colors duration-state-change ease-state-change font-label text-label-lg whitespace-nowrap';
      } else {
        link.className =
          'px-2.5 py-1.5 rounded-t border border-transparent text-light-on-surface-muted dark:text-dark-on-surface-muted hover:text-light-on-surface hover:dark:text-dark-on-surface hover:bg-light-surface-elevated/60 dark:hover:bg-dark-surface-elevated/60 transition-colors duration-state-change ease-state-change font-label text-label-md whitespace-nowrap';
      }
    });

    // Update mobile nav active link
    document.querySelectorAll('[data-mobile-nav-link]').forEach((link) => {
      const target = link.getAttribute('data-mobile-nav-link');
      const isActive = target === view;
      link.setAttribute('aria-current', isActive ? 'page' : 'false');
      if (isActive) {
        link.className =
          'flex items-center justify-between px-3 py-2.5 rounded bg-light-teal-tint dark:bg-dark-teal-tint border border-light-teal-accent dark:border-dark-teal-accent text-light-on-teal-tint dark:text-dark-on-teal-tint font-label text-label-lg';
      } else {
        link.className =
          'flex items-center justify-between px-3 py-2.5 rounded bg-light-surface dark:bg-dark-surface border border-light-outline-subtle dark:border-dark-outline-subtle text-light-on-surface-muted dark:text-dark-on-surface-muted hover:text-light-on-surface dark:hover:text-dark-on-surface font-label text-label-md';
      }
    });

    closeMobileMenu();

    if (!options.skipScroll) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function closeMobileMenu() {
    const drawer = document.getElementById('mobile-nav-drawer');
    const btn = document.getElementById('mobile-menu-toggle');
    if (drawer && !drawer.hidden) {
      drawer.hidden = true;
    }
    if (btn) {
      btn.setAttribute('aria-expanded', 'false');
      const icon = btn.querySelector('.material-symbols-outlined');
      if (icon) icon.textContent = 'menu';
    }
  }

  function initNavigation() {
    const menuBtn = document.getElementById('mobile-menu-toggle');
    const drawer = document.getElementById('mobile-nav-drawer');

    if (menuBtn && drawer) {
      menuBtn.addEventListener('click', () => {
        const opening = drawer.hidden;
        drawer.hidden = !opening;
        menuBtn.setAttribute('aria-expanded', opening ? 'true' : 'false');
        const icon = menuBtn.querySelector('.material-symbols-outlined');
        if (icon) icon.textContent = opening ? 'close' : 'menu';
      });
    }

    document.addEventListener('click', (e) => {
      const routeTrigger = e.target.closest('[data-route]');
      if (routeTrigger) {
        e.preventDefault();
        const targetView = routeTrigger.getAttribute('data-route');
        const sampleKey = routeTrigger.getAttribute('data-load-sample');
        navigateTo(targetView);
        if (sampleKey && DATA.samples[sampleKey]) {
          loadSampleIntoAnalyzer(sampleKey, true);
        }
      }
    });

    window.addEventListener('hashchange', () => {
      const hash = window.location.hash.replace('#', '');
      if (VALID_VIEWS.includes(hash)) {
        navigateTo(hash, { skipScroll: false });
      }
    });

    const initialHash = window.location.hash.replace('#', '');
    navigateTo(VALID_VIEWS.includes(initialHash) ? initialHash : 'home', { skipScroll: true });
  }

  // ---------- Home View ----------
  function initHome() {
    const homeAnalyzeBtn = document.getElementById('home-analyze-btn');
    const homeInput = document.getElementById('home-claim-input');

    if (homeAnalyzeBtn && homeInput) {
      homeAnalyzeBtn.addEventListener('click', () => {
        const text = (homeInput.value || '').trim();
        if (!text) {
          homeInput.focus();
          showToast('Enter a headline, claim, or URL to analyze.');
          return;
        }
        const analyzerInput = document.getElementById('live-claim-input');
        if (analyzerInput) analyzerInput.value = text;
        navigateTo('analyzer');
        runAnalysis();
      });
    }
  }

  function renderNewsArticles(articles) {
    const resultsEl = document.getElementById('news-search-results');
    if (!resultsEl) return;
    resultsEl.replaceChildren();

    articles.forEach((article) => {
      if (!article || typeof article.title !== 'string') return;
      const url = safeHttpUrl(article.url);
      const item = document.createElement('li');
      item.className = 'bg-light-surface dark:bg-dark-surface border border-light-outline-subtle dark:border-dark-outline-subtle rounded p-gutter-md';

      const articleTitle = document.createElement(url ? 'a' : 'p');
      articleTitle.className = 'font-label text-label-md text-light-on-surface dark:text-dark-on-surface';
      articleTitle.textContent = article.title;
      if (url) {
        articleTitle.href = url;
        articleTitle.target = '_blank';
        articleTitle.rel = 'noopener noreferrer';
      }

      const details = document.createElement('p');
      details.className = 'mt-1 font-body text-body-sm text-light-on-surface-subtle dark:text-dark-on-surface-subtle';
      const metadata = [article.publisher, article.publicationDate].filter(Boolean);
      details.textContent = metadata.join(' · ') || 'Publication details not provided';

      const attribution = document.createElement('p');
      attribution.className = 'mt-2 font-label text-label-sm uppercase tracking-wider text-light-teal-text dark:text-dark-teal-text';
      attribution.textContent = `Source: ${article.source || article.publisher || 'News feed'}`;

      item.append(articleTitle, details, attribution);
      if (typeof article.description === 'string' && article.description.trim()) {
        const description = document.createElement('p');
        description.className = 'mt-2 font-body text-body-sm text-light-on-surface-muted dark:text-dark-on-surface-muted';
        description.textContent = article.description;
        item.append(description);
      }
      resultsEl.append(item);
    });
  }

  function initNewsSearch() {
    const form = document.getElementById('news-search-form');
    const input = document.getElementById('news-search-input');
    const button = document.getElementById('news-search-btn');
    const status = document.getElementById('news-search-status');
    const results = document.getElementById('news-search-results');
    if (!form || !input || !button || !status || !results) return;

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const query = input.value.trim();
      if (!query) {
        input.focus();
        return;
      }

      button.disabled = true;
      status.hidden = false;
      status.textContent = 'Searching available news sources...';
      results.replaceChildren();

      try {
        const payload = await requestApi(`/api/news/search?q=${encodeURIComponent(query)}`);
        if (payload.success !== true || !Array.isArray(payload.articles)) {
          throw new Error('The news service returned an incomplete response.');
        }
        renderNewsArticles(payload.articles);
        status.textContent = payload.articles.length
          ? `${payload.articles.length} real article${payload.articles.length === 1 ? '' : 's'} found${payload.cached ? ' (cached)' : ''}.`
          : 'No matching articles were returned by the available sources.';
      } catch (error) {
        status.textContent = error.message || 'News search failed. Please try again.';
      } finally {
        button.disabled = false;
      }
    });
  }

  // ---------- Analyzer & Viral Tracker ----------
  function styleVerdictBadge(verdict) {
    const badge = document.getElementById('result-verdict-badge');
    const icon = document.getElementById('result-verdict-icon');
    const text = document.getElementById('result-verdict-text');
    if (!badge || !icon || !text) return;

    const styles = {
      TRUE: {
        cls: 'verdict-stamp inline-flex items-center gap-2 px-4 py-1.5 rounded border-2 border-light-verified dark:border-dark-verified bg-light-verified-tint dark:bg-dark-verified-tint text-light-on-verified-tint dark:text-dark-on-verified-tint uppercase tracking-wider',
        icon: 'verified'
      },
      FALSE: {
        cls: 'verdict-stamp inline-flex items-center gap-2 px-4 py-1.5 rounded border-2 border-light-false-claim dark:border-dark-false-claim bg-light-false-claim-tint dark:bg-dark-false-claim-tint text-light-on-false-claim-tint dark:text-dark-on-false-claim-tint uppercase tracking-wider',
        icon: 'cancel'
      },
      MISLEADING: {
        cls: 'verdict-stamp inline-flex items-center gap-2 px-4 py-1.5 rounded border-2 border-light-uncertain dark:border-dark-uncertain bg-light-uncertain-tint dark:bg-dark-uncertain-tint text-light-on-uncertain-tint dark:text-dark-on-uncertain-tint uppercase tracking-wider',
        icon: 'warning'
      },
      UNVERIFIED: {
        cls: 'verdict-stamp inline-flex items-center gap-2 px-4 py-1.5 rounded border-2 border-light-outline dark:border-dark-outline bg-light-surface-elevated dark:bg-dark-surface-elevated text-light-on-surface dark:text-dark-on-surface uppercase tracking-wider',
        icon: 'help'
      }
    };
    const cfg = styles[verdict] || styles.UNVERIFIED;
    badge.className = cfg.cls;
    icon.textContent = cfg.icon;
    text.textContent = verdict;
  }

  function renderViralTracker(clusterData, fallbackText) {
    const cluster = clusterData || {
      quote: '"' + fallbackText + '"',
      summary: 'No coordinated cross-channel amplification cluster matched in sample index',
      riskLabel: 'Unindexed · Monitor Primary Sources',
      riskLevel: 'elevated',
      windowLabel: 'Live Check',
      indexedCount: 0,
      sources: [],
      timeline: []
    };

    const quoteEl = document.getElementById('viral-cluster-quote');
    const summaryEl = document.getElementById('viral-cluster-summary');
    const riskBadgeEl = document.getElementById('viral-risk-badge');
    const riskTextEl = document.getElementById('viral-risk-text');
    const sourceCountEl = document.getElementById('viral-sources-count');
    const sourceListEl = document.getElementById('viral-sources-list');
    const windowEl = document.getElementById('viral-window-label');
    const timelineEl = document.getElementById('viral-timeline-list');

    if (quoteEl) quoteEl.textContent = cluster.quote;
    if (summaryEl) summaryEl.textContent = cluster.summary;
    if (riskTextEl) riskTextEl.textContent = cluster.riskLabel;
    if (sourceCountEl) sourceCountEl.textContent = `${cluster.indexedCount} Indexed`;
    if (windowEl) windowEl.textContent = cluster.windowLabel;

    if (riskBadgeEl) {
      const toneMap = {
        high: 'inline-flex items-center gap-1.5 bg-light-false-claim-tint dark:bg-dark-false-claim-tint text-light-on-false-claim-tint dark:text-dark-on-false-claim-tint border border-light-false-claim/40 dark:border-dark-false-claim/40 px-3.5 py-1.5 rounded-full',
        elevated: 'inline-flex items-center gap-1.5 bg-light-uncertain-tint dark:bg-dark-uncertain-tint text-light-on-uncertain-tint dark:text-dark-on-uncertain-tint border border-light-uncertain/40 dark:border-dark-uncertain/40 px-3.5 py-1.5 rounded-full',
        low: 'inline-flex items-center gap-1.5 bg-light-verified-tint dark:bg-dark-verified-tint text-light-on-verified-tint dark:text-dark-on-verified-tint border border-light-verified/40 dark:border-dark-verified/40 px-3.5 py-1.5 rounded-full'
      };
      riskBadgeEl.className = toneMap[cluster.riskLevel] || toneMap.elevated;
    }

    if (sourceListEl) {
      if (!cluster.sources.length) {
        sourceListEl.innerHTML =
          '<p class="font-body text-body-sm italic text-light-on-surface-subtle dark:text-dark-on-surface-subtle">No matching sample channel entries indexed for this custom query.</p>';
      } else {
        const tagClasses = {
          false: 'bg-light-false-claim-tint dark:bg-dark-false-claim-tint text-light-on-false-claim-tint dark:text-dark-on-false-claim-tint',
          uncertain: 'bg-light-uncertain-tint dark:bg-dark-uncertain-tint text-light-on-uncertain-tint dark:text-dark-on-uncertain-tint',
          verified: 'bg-light-verified-tint dark:bg-dark-verified-tint text-light-on-verified-tint dark:text-dark-on-verified-tint'
        };
        sourceListEl.innerHTML = cluster.sources
          .map(
            (s) => `
          <div class="bg-light-surface dark:bg-dark-surface border border-light-outline-subtle dark:border-dark-outline-subtle rounded p-gutter-md flex items-center justify-between gap-gutter-md">
            <div class="min-w-0">
              <p class="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface truncate">${escapeHtml(s.name)}</p>
              <p class="font-body text-body-sm text-light-on-surface-subtle dark:text-dark-on-surface-subtle text-pretty">${escapeHtml(s.detail)}</p>
            </div>
            <span class="font-label text-label-sm ${tagClasses[s.tone] || tagClasses.uncertain} border border-light-outline dark:border-dark-outline px-2 py-0.5 rounded uppercase tracking-wider shrink-0">${escapeHtml(s.tag)}</span>
          </div>`
          )
          .join('');
      }
    }

    if (timelineEl) {
      if (!cluster.timeline.length) {
        timelineEl.innerHTML =
          '<li class="font-body text-body-sm italic text-light-on-surface-subtle dark:text-dark-on-surface-subtle">Timeline tracking activates when a claim appears across multiple indexed sources.</li>';
      } else {
        const circleMap = {
          neutral: 'bg-light-surface-elevated dark:bg-dark-surface-elevated text-light-teal-text dark:text-dark-teal-text',
          uncertain: 'bg-light-uncertain-tint dark:bg-dark-uncertain-tint text-light-on-uncertain-tint dark:text-dark-on-uncertain-tint',
          verified: 'bg-light-verified-tint dark:bg-dark-verified-tint text-light-on-verified-tint dark:text-dark-on-verified-tint'
        };
        timelineEl.innerHTML = cluster.timeline
          .map(
            (t) => `
          <li class="flex items-start gap-gutter-md">
            <span class="w-8 h-8 rounded-full ${circleMap[t.tone] || circleMap.neutral} border border-light-outline dark:border-dark-outline flex items-center justify-center shrink-0 mt-0.5">
              <span class="material-symbols-outlined text-[16px]" style="font-variation-settings: 'wght' 300;" aria-hidden="true">${escapeHtml(t.icon)}</span>
            </span>
            <div class="flex-1 bg-light-surface dark:bg-dark-surface border border-light-outline-subtle dark:border-dark-outline-subtle rounded p-gutter-md flex flex-col gap-gutter-xs">
              <div class="flex flex-wrap items-center justify-between gap-gutter-sm">
                <span class="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">${escapeHtml(t.step)}</span>
                <span class="font-body text-body-sm text-light-on-surface-subtle dark:text-dark-on-surface-subtle tabular-nums">${escapeHtml(t.time)}</span>
              </div>
              <p class="font-body text-body-sm text-light-on-surface-muted dark:text-dark-on-surface-muted">${escapeHtml(t.detail)}</p>
            </div>
          </li>`
          )
          .join('');
      }
    }
  }

  function renderAnalysisResult(data) {
    state.lastResult = data;

    document.getElementById('result-lang-badge').textContent = 'Language: ' + (data.lang || 'Unknown');
    document.getElementById('result-mode-badge').textContent = data.recordType || data.mode || 'Verification Record';
    document.getElementById('result-case-id-badge').textContent = data.id || 'LIVE-CHECK';
    document.getElementById('result-explanation').textContent = data.explanation || '';
    document.getElementById('result-confidence').textContent = data.confidence || '0%';
    document.getElementById('result-highlighted-claim').innerHTML = data.highlighted || escapeHtml(data.text);
    styleVerdictBadge(data.verdict);

    const supportingList = document.getElementById('supporting-list');
    const supportingCount = document.getElementById('supporting-count');
    const supporting = Array.isArray(data.supporting) ? data.supporting : [];
    supportingCount.textContent = `${supporting.length} ${supporting.length === 1 ? 'item' : 'items'}`;
    supportingList.innerHTML = supporting.length
      ? supporting.map((item) => `<li>${escapeHtml(item)}</li>`).join('')
      : '<li class="italic text-light-on-surface-subtle dark:text-dark-on-surface-subtle">No supporting primary evidence found in this record.</li>';

    const contradictingList = document.getElementById('contradicting-list');
    const contradictingCount = document.getElementById('contradicting-count');
    const contradicting = Array.isArray(data.contradicting) ? data.contradicting : [];
    contradictingCount.textContent = `${contradicting.length} ${contradicting.length === 1 ? 'item' : 'items'}`;
    contradictingList.innerHTML = contradicting.length
      ? contradicting.map((item) => `<li>${escapeHtml(item)}</li>`).join('')
      : '<li class="italic text-light-on-surface-subtle dark:text-dark-on-surface-subtle">No contradicting primary evidence found in this record.</li>';

    const sourcesList = document.getElementById('sources-list');
    const sources = Array.isArray(data.sources) ? data.sources : [];
    sourcesList.innerHTML = sources.length
      ? sources
          .map(
            (src) => {
              const url = safeHttpUrl(src.url);
              const title = escapeHtml(src.title || 'Retrieved source');
              const date = escapeHtml(src.date || 'Publication date not provided');
              const publisher = escapeHtml(src.publisher || '');
              const source = escapeHtml(src.source || '');
              const description = escapeHtml(src.description || '');
              return `
          <a ${url ? `href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer"` : ''} class="${url ? '' : 'js-open-investigation '}text-left flex items-center justify-between gap-2 p-3 rounded bg-light-surface-card dark:bg-dark-surface-card border border-light-outline-subtle dark:border-dark-outline-subtle hover:border-light-teal-accent dark:hover:border-dark-teal-accent transition-colors">
            <div class="min-w-0">
              <p class="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface truncate">${title}</p>
              <p class="font-body text-body-sm text-light-on-surface-subtle dark:text-dark-on-surface-subtle tabular-nums">${[publisher, date, source].filter(Boolean).join(' · ')}</p>
              ${description ? `<p class="mt-1 font-body text-body-sm text-light-on-surface-muted dark:text-dark-on-surface-muted">${description}</p>` : ''}
            </div>
            <span class="material-symbols-outlined text-[16px] text-light-teal-text dark:text-dark-teal-text shrink-0" aria-hidden="true">open_in_new</span>
          </a>`;
            }
          )
          .join('')
      : '<p class="font-body text-body-sm italic text-light-on-surface-subtle dark:text-dark-on-surface-subtle sm:col-span-2">No source URLs were retrieved for this analysis.</p>';

    const trackedSummary = document.getElementById('tracked-claim-summary');
    if (trackedSummary) trackedSummary.hidden = !data.viralCluster;
    const indexedTimeline = document.getElementById('indexed-sources-timeline');
    if (indexedTimeline) indexedTimeline.hidden = !data.viralCluster;
    if (data.viralCluster) renderViralTracker(data.viralCluster, data.text);
  }

  async function runAnalysis(options = {}) {
    const inputEl = document.getElementById('live-claim-input');
    const loadingEl = document.getElementById('analyzer-loading');
    const loadingTextEl = document.getElementById('loading-stage-text');
    const progressBarEl = document.getElementById('loading-progress-bar');
    const resultsEl = document.getElementById('analyzer-results');
    const errorEl = document.getElementById('analyzer-error');
    const analyzeBtn = document.getElementById('run-analyzer-btn');
    const demoPanel = document.getElementById('demo-mode-panel');
    if (!inputEl || !loadingEl || !resultsEl) return;

    const text = (inputEl.value || '').trim();
    if (!text) {
      inputEl.focus();
      showToast('Paste a claim, headline, or URL to analyze.');
      return;
    }

    state.lastResult = null;
    resultsEl.hidden = true;
    const trackedSummary = document.getElementById('tracked-claim-summary');
    const indexedTimeline = document.getElementById('indexed-sources-timeline');
    if (trackedSummary) trackedSummary.hidden = true;
    if (indexedTimeline) indexedTimeline.hidden = true;
    if (errorEl) {
      errorEl.hidden = true;
      errorEl.textContent = '';
    }
    if (demoPanel) demoPanel.hidden = true;
    loadingEl.hidden = false;
    if (progressBarEl) progressBarEl.style.width = '70%';
    loadingTextEl.textContent = 'Submitting claim to Gemini for source-grounded analysis...';
    if (analyzeBtn) analyzeBtn.disabled = true;

    try {
      const payload = await requestApi('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ claim: text })
      });
      const result = normalizeAnalysis(payload, text, options);
      renderAnalysisResult(result);
      resultsEl.hidden = false;
      if (demoPanel) demoPanel.hidden = !result.fallbackUsed;
      if (progressBarEl) progressBarEl.style.width = '100%';
      state.archiveCases.unshift(result);
      renderArchive();
    } catch (error) {
      if (demoPanel) demoPanel.hidden = false;
      if (errorEl) {
        errorEl.textContent = error.message || 'The claim could not be analyzed.';
        errorEl.hidden = false;
      } else {
        showToast(error.message || 'The claim could not be analyzed.');
      }
    } finally {
      loadingEl.hidden = true;
      if (analyzeBtn) analyzeBtn.disabled = false;
    }
  }

  function loadSampleIntoAnalyzer(sampleKey) {
    const sample = DATA.samples[sampleKey];
    if (!sample) return;
    const inputEl = document.getElementById('live-claim-input');
    if (inputEl) inputEl.value = sample.text;
    runAnalysis();
  }

  function renderDemoSample(sampleKey) {
    const sample = DATA.samples[sampleKey];
    if (!sample) return;

    const errorEl = document.getElementById('analyzer-error');
    const resultsEl = document.getElementById('analyzer-results');
    if (errorEl) {
      errorEl.hidden = true;
      errorEl.textContent = '';
    }
    renderAnalysisResult({
      ...sample,
      id: `DEMO-${sample.id}`,
      recordType: 'DEMO MODE · SAMPLE DATA'
    });
    if (resultsEl) resultsEl.hidden = false;
    showToast('Demo sample only — this is not a live verification.');
  }

  function initAnalyzer() {
    const analyzeBtn = document.getElementById('run-analyzer-btn');
    const copyBtn = document.getElementById('copy-report-btn');
    const speakBtn = document.getElementById('speak-report-btn');

    document.querySelectorAll('.lang-btn').forEach((b) => {
      b.addEventListener('click', () => {
        state.selectedLang = b.getAttribute('data-lang') || 'auto';
        document.querySelectorAll('.lang-btn').forEach((other) => {
          const active = other === b;
          other.classList.toggle('border-light-teal-accent', active);
          other.classList.toggle('dark:border-dark-teal-accent', active);
          other.classList.toggle('bg-light-teal-tint', active);
          other.classList.toggle('dark:bg-dark-teal-tint', active);
          other.classList.toggle('text-light-on-teal-tint', active);
          other.classList.toggle('dark:text-dark-on-teal-tint', active);
          other.classList.toggle('border-light-outline', !active);
          other.classList.toggle('dark:border-dark-outline', !active);
          other.classList.toggle('bg-light-surface', !active);
          other.classList.toggle('dark:bg-dark-surface', !active);
          other.classList.toggle('text-light-on-surface-muted', !active);
          other.classList.toggle('dark:text-dark-on-surface-muted', !active);
        });
      });
    });

    document.querySelectorAll('.preset-btn').forEach((b) => {
      b.addEventListener('click', () => {
        const key = b.getAttribute('data-preset');
        loadSampleIntoAnalyzer(key);
      });
    });

    document.querySelectorAll('.demo-sample-btn').forEach((button) => {
      button.addEventListener('click', () => {
        renderDemoSample(button.getAttribute('data-demo-sample'));
      });
    });

    if (analyzeBtn) {
      analyzeBtn.addEventListener('click', () => runAnalysis());
    }

    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        const r = state.lastResult;
        if (!r) return;
        const summary = `[Defake ${r.id}] Verdict: ${r.verdict} (${r.confidence})\nClaim: ${r.text}\nSummary: ${r.explanation}`;
        try {
          await navigator.clipboard.writeText(summary);
          showToast('Verification report copied to clipboard.');
        } catch {
          showToast('Clipboard permission unavailable in this preview.');
        }
      });
    }

    if (speakBtn) {
      speakBtn.addEventListener('click', () => {
        const r = state.lastResult;
        if (!r) return;
        speakText(`Defake verdict: ${r.verdict}. Confidence ${r.confidence}. ${r.explanation}`, speakBtn);
      });
    }

  }

  // ---------- Investigation Modal ----------
  function openInvestigationModal(caseData) {
    const modal = document.getElementById('investigation-modal');
    if (!modal || !caseData) return;

    document.getElementById('modal-case-id').textContent = caseData.id || 'CASE FILE';
    document.getElementById('modal-case-verdict').textContent = `${caseData.verdict} · ${caseData.confidence}`;
    document.getElementById('modal-case-claim').textContent = caseData.text;
    document.getElementById('modal-case-summary').textContent = caseData.explanation;

    const stepsEl = document.getElementById('modal-investigation-steps');
    const steps = caseData.investigation || [];
    stepsEl.innerHTML = steps.length
      ? steps
          .map(
            (st) => `
          <li class="bg-light-surface dark:bg-dark-surface border border-light-outline-subtle dark:border-dark-outline-subtle rounded p-gutter-md flex flex-col gap-1">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <span class="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">${escapeHtml(st.stage)}</span>
              <span class="font-label text-label-sm px-2 py-0.5 rounded bg-light-surface-elevated dark:bg-dark-surface-elevated border border-light-outline dark:border-dark-outline text-light-teal-text dark:text-dark-teal-text uppercase">${escapeHtml(st.status)}</span>
            </div>
            <p class="font-body text-body-sm text-light-on-surface-muted dark:text-dark-on-surface-muted">${escapeHtml(st.detail)}</p>
          </li>`
          )
          .join('')
      : '<li class="font-body text-body-sm italic text-light-on-surface-subtle dark:text-dark-on-surface-subtle">No additional trail steps logged.</li>';

    const sourcesEl = document.getElementById('modal-investigation-sources');
    const sources = caseData.sources || [];
    sourcesEl.innerHTML = sources.length
      ? sources
          .map(
            (src) => `
          <div class="bg-light-surface dark:bg-dark-surface border border-light-outline-subtle dark:border-dark-outline-subtle rounded p-gutter-md flex flex-col gap-1">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <span class="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface">${escapeHtml(src.title)}</span>
              <span class="font-body text-body-sm text-light-on-surface-subtle dark:text-dark-on-surface-subtle tabular-nums">${escapeHtml(src.date)}</span>
            </div>
            ${src.excerpt ? `<p class="font-body text-body-sm text-light-on-surface-muted dark:text-dark-on-surface-muted">${escapeHtml(src.excerpt)}</p>` : ''}
          </div>`
          )
          .join('')
      : '<p class="font-body text-body-sm italic text-light-on-surface-subtle dark:text-dark-on-surface-subtle">No primary sources indexed for this case.</p>';

    modal.hidden = false;
    document.body.classList.add('overflow-hidden');
  }

  function closeInvestigationModal() {
    const modal = document.getElementById('investigation-modal');
    if (modal && !modal.hidden) {
      modal.hidden = true;
      document.body.classList.remove('overflow-hidden');
    }
  }

  function initModal() {
    const closeBtn = document.getElementById('close-investigation-modal');
    const backdrop = document.getElementById('investigation-backdrop');
    if (closeBtn) closeBtn.addEventListener('click', closeInvestigationModal);
    if (backdrop) backdrop.addEventListener('click', closeInvestigationModal);

    document.addEventListener('click', (e) => {
      if (e.target.closest('.js-open-investigation')) {
        openInvestigationModal(state.lastResult);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeInvestigationModal();
        closeMobileMenu();
      }
    });
  }

  // ---------- Screenshot Verify (Upload + Paste + Sample OCR) ----------
  function splitClaimsFromText(text) {
    const clean = text.trim();
    if (!clean) return [];
    const parts = clean
      .split(/(?<=[.!?।])\s+|\s+—\s+|\s*;\s*/)
      .map((s) => s.trim())
      .filter((s) => s.length > 8);
    return parts.length ? parts.slice(0, 4) : [clean];
  }

  function renderDetectedClaims(claims) {
    const container = document.getElementById('ocr-claims-list');
    const countEl = document.getElementById('ocr-claims-count');
    if (!container || !countEl) return;
    countEl.textContent = `${claims.length} ${claims.length === 1 ? 'claim' : 'claims'} identified`;
    if (!claims.length) {
      container.innerHTML =
        '<p class="font-body text-body-sm italic text-light-on-surface-subtle dark:text-dark-on-surface-subtle">Enter or extract text above to isolate verifiable claims.</p>';
      return;
    }
    container.innerHTML = claims
      .map(
        (c, idx) => `
      <div class="bg-light-surface dark:bg-dark-surface border border-light-outline-subtle dark:border-dark-outline-subtle rounded p-gutter-md flex items-start justify-between gap-gutter-md">
        <p class="font-body text-body-sm text-light-on-surface-muted dark:text-dark-on-surface-muted text-pretty">${escapeHtml(c)}</p>
        <span class="font-label text-label-sm text-light-on-surface-subtle dark:text-dark-on-surface-subtle bg-light-surface-elevated dark:bg-dark-surface-elevated px-2.5 py-1 rounded shrink-0">Claim ${idx + 1}</span>
      </div>`
      )
      .join('');
  }

  function loadOcrPreset(presetId) {
    const preset = DATA.ocrPresets.find((p) => p.id === presetId) || DATA.ocrPresets[0];
    state.activeOcrPresetId = preset.id;
    state.uploadedImageUrl = null;

    const previewWrap = document.getElementById('ocr-uploaded-preview-wrap');
    const emptyWrap = document.getElementById('ocr-dropzone-empty');
    const samplePreview = document.getElementById('ocr-sample-preview');
    const uploadedImg = document.getElementById('ocr-uploaded-img');

    if (emptyWrap) emptyWrap.hidden = true;
    if (previewWrap) previewWrap.hidden = false;
    if (uploadedImg) uploadedImg.hidden = true;
    if (samplePreview) {
      samplePreview.hidden = false;
      document.getElementById('ocr-sample-headline').textContent = preset.headline;
      document.getElementById('ocr-sample-subline').textContent = preset.subline;
      document.getElementById('ocr-sample-body').textContent = preset.body;
    }

    document.getElementById('ocr-file-name').textContent = preset.filename;
    document.getElementById('ocr-file-meta').textContent = preset.meta;
    document.getElementById('ocr-match-badge').textContent = preset.matchScore;
    document.getElementById('extracted-text').value = preset.body;
    renderDetectedClaims(preset.claims);

    document.querySelectorAll('.ocr-preset-btn').forEach((btn) => {
      const active = btn.getAttribute('data-ocr-preset') === preset.id;
      btn.classList.toggle('border-light-teal-accent', active);
      btn.classList.toggle('dark:border-dark-teal-accent', active);
      btn.classList.toggle('bg-light-teal-tint', active);
      btn.classList.toggle('dark:bg-dark-teal-tint', active);
      btn.classList.toggle('text-light-on-teal-tint', active);
      btn.classList.toggle('dark:text-dark-on-teal-tint', active);
    });
  }

  function handleUploadedImageFile(file) {
    if (!file || !file.type.startsWith('image/')) {
      showToast('Please select a PNG, JPG, or WebP screenshot.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      showToast('File exceeds the 10 MB limit.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target.result;
      state.uploadedImageUrl = dataUrl;
      const img = new Image();
      img.onload = () => {
        const sizeStr = file.size > 1024 * 1024
          ? (file.size / (1024 * 1024)).toFixed(1) + ' MB'
          : Math.max(1, Math.round(file.size / 1024)) + ' KB';

        document.getElementById('ocr-dropzone-empty').hidden = true;
        document.getElementById('ocr-uploaded-preview-wrap').hidden = false;
        document.getElementById('ocr-sample-preview').hidden = true;

        const uploadedImg = document.getElementById('ocr-uploaded-img');
        uploadedImg.src = dataUrl;
        uploadedImg.hidden = false;

        document.getElementById('ocr-file-name').textContent = file.name || 'clipboard_screenshot.png';
        document.getElementById('ocr-file-meta').textContent = `${sizeStr} · ${img.naturalWidth} × ${img.naturalHeight} px · Ready`;
        document.getElementById('ocr-match-badge').textContent = 'Client Preview';
        runOcrScanAnimation(() => {
          showToast('Screenshot loaded. Review or edit extracted text to verify.');
        });
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  }

  function runOcrScanAnimation(done) {
    const line = document.getElementById('ocr-scan-line');
    if (line) line.hidden = false;
    setTimeout(() => {
      if (line) line.hidden = true;
      const textArea = document.getElementById('extracted-text');
      if (textArea) {
        renderDetectedClaims(splitClaimsFromText(textArea.value));
      }
      if (typeof done === 'function') done();
    }, 850);
  }

  function initScreenshotVerify() {
    const dropzone = document.getElementById('ocr-dropzone');
    const fileInput = document.getElementById('ocr-file-input');
    const chooseBtn = document.getElementById('ocr-choose-btn');
    const clearBtn = document.getElementById('ocr-clear-btn');
    const rerunBtn = document.getElementById('ocr-rerun-btn');
    const verifyBtn = document.getElementById('ocr-verify-btn');
    const textArea = document.getElementById('extracted-text');

    if (chooseBtn && fileInput) {
      chooseBtn.addEventListener('click', () => fileInput.click());
    }

    if (fileInput) {
      fileInput.addEventListener('change', () => {
        if (fileInput.files && fileInput.files[0]) {
          handleUploadedImageFile(fileInput.files[0]);
          fileInput.value = '';
        }
      });
    }

    if (dropzone) {
      ['dragenter', 'dragover'].forEach((evt) => {
        dropzone.addEventListener(evt, (e) => {
          e.preventDefault();
          dropzone.classList.add('dropzone-active');
        });
      });
      ['dragleave', 'drop'].forEach((evt) => {
        dropzone.addEventListener(evt, (e) => {
          e.preventDefault();
          dropzone.classList.remove('dropzone-active');
        });
      });
      dropzone.addEventListener('drop', (e) => {
        const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
        if (file) handleUploadedImageFile(file);
      });
    }

    // Clipboard Paste support while on Screenshot Verify
    document.addEventListener('paste', (e) => {
      if (state.currentView !== 'screenshot-verify') return;
      const items = e.clipboardData && e.clipboardData.items;
      if (!items) return;
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) handleUploadedImageFile(file);
          break;
        }
      }
    });

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        state.uploadedImageUrl = null;
        document.getElementById('ocr-dropzone-empty').hidden = false;
        document.getElementById('ocr-uploaded-preview-wrap').hidden = true;
        document.getElementById('ocr-file-name').textContent = 'No screenshot selected';
        document.getElementById('ocr-file-meta').textContent = 'Drop, paste, or select a sample screenshot';
        document.getElementById('ocr-match-badge').textContent = 'Awaiting Image';
      });
    }

    if (rerunBtn) {
      rerunBtn.addEventListener('click', () => {
        runOcrScanAnimation(() => {
          showToast('OCR claim parsing refreshed.');
        });
      });
    }

    if (textArea) {
      textArea.addEventListener('input', () => {
        renderDetectedClaims(splitClaimsFromText(textArea.value));
      });
    }

    document.querySelectorAll('.ocr-preset-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        loadOcrPreset(btn.getAttribute('data-ocr-preset'));
      });
    });

    if (verifyBtn) {
      verifyBtn.addEventListener('click', () => {
        const text = (textArea ? textArea.value : '').trim();
        if (!text) {
          showToast('Extract or enter claim text before verifying.');
          return;
        }
        const analyzerInput = document.getElementById('live-claim-input');
        if (analyzerInput) analyzerInput.value = text;
        navigateTo('analyzer');
        runAnalysis({ modeCode: 'ocr', modeLabel: 'Screenshot OCR' });
      });
    }

    loadOcrPreset('transit');
  }

  // ---------- Voice Assistant & Speech Synthesis ----------
  function speakText(text, triggerBtn) {
    if (!('speechSynthesis' in window)) {
      showToast('Audio playback is not supported in this browser.');
      return;
    }
    window.speechSynthesis.cancel();
    if (state.speaking) {
      state.speaking = false;
      if (triggerBtn) triggerBtn.querySelector('.js-audio-label')?.replaceWith(document.createTextNode('Play Audio Summary'));
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.98;
    utterance.onend = () => {
      state.speaking = false;
      const lbl = document.getElementById('voice-play-label');
      if (lbl) lbl.textContent = 'Play Audio Summary';
    };
    state.speaking = true;
    const lbl = document.getElementById('voice-play-label');
    if (lbl) lbl.textContent = 'Stop Audio';
    window.speechSynthesis.speak(utterance);
  }

  function updateVoiceUi() {
    const stage = document.getElementById('voice-waveform-stage');
    const statusBadge = document.getElementById('voice-status-badge');
    const subtitle = document.getElementById('voice-mic-subtitle');
    const muteLabel = document.getElementById('voice-mute-label');
    const timerEl = document.getElementById('voice-timer');

    if (timerEl) timerEl.textContent = formatDuration(state.voiceSeconds);
    if (stage) stage.classList.toggle('voice-listening', state.voiceListening && !state.voiceMuted);
    if (statusBadge) {
      statusBadge.textContent = state.voiceMuted ? 'Muted' : state.voiceListening ? 'Listening' : 'Standby';
    }
    if (subtitle) {
      subtitle.textContent = state.voiceMuted
        ? 'Microphone muted'
        : state.voiceListening
          ? 'Microphone input active'
          : 'Tap microphone to begin live voice check';
    }
    if (muteLabel) {
      muteLabel.textContent = state.voiceMuted ? 'Unmute Mic' : 'Mute Mic';
    }
  }

  function stopVoiceListening() {
    state.voiceListening = false;
    clearInterval(state.voiceTimerId);
    state.voiceTimerId = null;
    if (state.recognition) {
      try {
        state.recognition.stop();
      } catch {
        // Ignore stop errors
      }
      state.recognition = null;
    }
    updateVoiceUi();
  }

  function startVoiceListening() {
    state.voiceMuted = false;
    state.voiceListening = true;
    updateVoiceUi();

    clearInterval(state.voiceTimerId);
    state.voiceTimerId = setInterval(() => {
      if (state.voiceListening && !state.voiceMuted) {
        state.voiceSeconds += 1;
        const timerEl = document.getElementById('voice-timer');
        if (timerEl) timerEl.textContent = formatDuration(state.voiceSeconds);
      }
    }, 1000);

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRec) {
      try {
        const rec = new SpeechRec();
        rec.lang = 'en-IN';
        rec.interimResults = true;
        rec.continuous = true;
        rec.onresult = (event) => {
          let transcript = '';
          for (let i = 0; i < event.results.length; i++) {
            transcript += event.results[i][0].transcript + ' ';
          }
          const tEl = document.getElementById('voice-transcript');
          if (tEl && transcript.trim()) {
            tEl.value = transcript.trim();
          }
        };
        rec.onerror = () => {
          showToast('Live browser mic unavailable; use text query or quick voice presets.');
          stopVoiceListening();
        };
        rec.start();
        state.recognition = rec;
      } catch {
        showToast('Listening in studio demo mode. Type or select a quick prompt.');
      }
    } else {
      showToast('Browser speech API unavailable — studio demo timer active.');
    }
  }

  async function evaluateVoiceQuery(queryText) {
    const transcriptEl = document.getElementById('voice-transcript');
    const combined = (queryText || (transcriptEl ? transcriptEl.value : '') || '').trim();
    if (!combined) {
      showToast('Speak or enter a claim to verify.');
      return;
    }

    const badge = document.getElementById('voice-response-badge');
    const body = document.getElementById('voice-response-text');
    const count = document.getElementById('voice-sources-count');

    if (!badge || !body || !count) return;
    const sendBtn = document.getElementById('voice-send-btn');
    const toneClasses = {
      TRUE: 'bg-light-verified-tint dark:bg-dark-verified-tint text-light-on-verified-tint dark:text-dark-on-verified-tint border-light-verified dark:border-dark-verified',
      FALSE: 'bg-light-false-claim-tint dark:bg-dark-false-claim-tint text-light-on-false-claim-tint dark:text-dark-on-false-claim-tint border-light-false-claim dark:border-dark-false-claim',
      MISLEADING: 'bg-light-uncertain-tint dark:bg-dark-uncertain-tint text-light-on-uncertain-tint dark:text-dark-on-uncertain-tint border-light-uncertain dark:border-dark-uncertain',
      UNVERIFIED: 'bg-light-surface-elevated dark:bg-dark-surface-elevated text-light-on-surface dark:text-dark-on-surface border-light-outline dark:border-dark-outline'
    };
    const labelMap = { TRUE: 'Verified', FALSE: 'False Claim', MISLEADING: 'Misleading', UNVERIFIED: 'Unverified' };
    badge.textContent = 'Checking';
    body.textContent = 'Sending this claim to Gemini for source-grounded analysis...';
    count.textContent = 'Waiting for source results';
    if (sendBtn) sendBtn.disabled = true;

    try {
      const payload = await requestApi('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ claim: combined })
      });
      if (payload.success !== true || !VALID_VERDICTS.has(payload.verdict) ||
          typeof payload.explanation !== 'string' || !Array.isArray(payload.sources)) {
        throw new Error('The backend returned an incomplete analysis. No verdict was displayed.');
      }
      badge.className = `font-label text-label-sm border px-2.5 py-0.5 rounded uppercase tracking-wider shrink-0 ${toneClasses[payload.verdict]}`;
      badge.textContent = labelMap[payload.verdict];
      body.textContent = payload.explanation;
      const sources = payload.sources.filter((source) => source && safeHttpUrl(source.url));
      count.textContent = `${sources.length} source${sources.length === 1 ? '' : 's'} cited`;
    } catch (error) {
      badge.className = 'font-label text-label-sm bg-light-surface-elevated dark:bg-dark-surface-elevated text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline px-2.5 py-0.5 rounded uppercase tracking-wider shrink-0';
      badge.textContent = 'Unavailable';
      body.textContent = error.message || 'The claim could not be analyzed.';
      count.textContent = 'No sources retrieved';
    } finally {
      if (sendBtn) sendBtn.disabled = false;
    }
  }

  function initVoiceAssistant() {
    const micBtn = document.getElementById('voice-mic-btn');
    const muteBtn = document.getElementById('voice-mute-btn');
    const clearBtn = document.getElementById('voice-clear-btn');
    const sendBtn = document.getElementById('voice-send-btn');
    const queryInput = document.getElementById('voice-query-input');
    const playBtn = document.getElementById('voice-play-btn');

    if (micBtn) {
      micBtn.addEventListener('click', () => {
        if (state.voiceListening) stopVoiceListening();
        else startVoiceListening();
      });
    }

    if (muteBtn) {
      muteBtn.addEventListener('click', () => {
        state.voiceMuted = !state.voiceMuted;
        updateVoiceUi();
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        stopVoiceListening();
        state.voiceSeconds = 0;
        state.voiceMuted = false;
        const tEl = document.getElementById('voice-transcript');
        if (tEl) tEl.value = '';
        if (queryInput) queryInput.value = '';
        updateVoiceUi();
        showToast('Voice session cleared.');
      });
    }

    if (sendBtn) {
      sendBtn.addEventListener('click', () => {
        const q = (queryInput ? queryInput.value : '').trim();
        evaluateVoiceQuery(q);
      });
    }

    if (queryInput) {
      queryInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          evaluateVoiceQuery(queryInput.value.trim());
        }
      });
    }

    if (playBtn) {
      playBtn.addEventListener('click', () => {
        const resp = document.getElementById('voice-response-text')?.textContent || '';
        speakText(resp, playBtn);
      });
    }

    document.querySelectorAll('.voice-prompt-btn').forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        const prompt = DATA.voicePrompts[idx];
        if (!prompt) return;
        const tEl = document.getElementById('voice-transcript');
        if (tEl) tEl.value = prompt.transcript;
        if (queryInput) queryInput.value = prompt.query;
        evaluateVoiceQuery(prompt.transcript);
      });
    });

    updateVoiceUi();
  }

  // ---------- History Archive (Desktop Table + Mobile Dossier Cards) ----------
  function getStampClasses(category) {
    if (category === 'reliable') {
      return 'bg-light-verified-tint dark:bg-dark-verified-tint text-light-on-verified-tint dark:text-dark-on-verified-tint border-light-verified dark:border-dark-verified';
    }
    if (category === 'misleading') {
      return 'bg-light-false-claim-tint dark:bg-dark-false-claim-tint text-light-on-false-claim-tint dark:text-dark-on-false-claim-tint border-light-false-claim dark:border-dark-false-claim';
    }
    return 'bg-light-uncertain-tint dark:bg-dark-uncertain-tint text-light-on-uncertain-tint dark:text-dark-on-uncertain-tint border-light-uncertain dark:border-dark-uncertain';
  }

  function renderArchiveStats() {
    // Baseline 122 historical checks + live archive list so initial KPI matches 128 (54, 47, 27) and updates dynamically on new custom checks!
    const extraCases = state.archiveCases.slice(0, Math.max(0, state.archiveCases.length - 6));
    const total = 128 + extraCases.length;
    const reliable = 54 + extraCases.filter((c) => c.archiveCategory === 'reliable').length;
    const misleading = 47 + extraCases.filter((c) => c.archiveCategory === 'misleading').length;
    const insufficient = 27 + extraCases.filter((c) => c.archiveCategory === 'insufficient').length;

    const pRel = ((reliable / total) * 100).toFixed(1);
    const pMis = ((misleading / total) * 100).toFixed(1);
    const pIns = (100 - parseFloat(pRel) - parseFloat(pMis)).toFixed(1);

    document.getElementById('stat-total').textContent = total;
    document.getElementById('stat-reliable').textContent = reliable;
    document.getElementById('stat-reliable-pct').textContent = `${pRel}% of sample checks`;
    document.getElementById('stat-misleading').textContent = misleading;
    document.getElementById('stat-misleading-pct').textContent = `${pMis}% of sample checks`;
    document.getElementById('stat-insufficient').textContent = insufficient;
    document.getElementById('stat-insufficient-pct').textContent = `${pIns}% of sample checks`;

    document.getElementById('bar-reliable').style.width = pRel + '%';
    document.getElementById('bar-misleading').style.width = pMis + '%';
    document.getElementById('bar-insufficient').style.width = pIns + '%';
    document.getElementById('legend-reliable').textContent = `Reliable (${reliable})`;
    document.getElementById('legend-misleading').textContent = `Misleading (${misleading})`;
    document.getElementById('legend-insufficient').textContent = `Unverified (${insufficient})`;
    document.getElementById('pill-all-count').textContent = `All (${state.archiveCases.length})`;
  }

  function renderArchive() {
    renderArchiveStats();

    const tbody = document.getElementById('archive-rows');
    const mobileList = document.getElementById('archive-mobile-cards');
    const emptyState = document.getElementById('archive-empty-box');
    const countEl = document.getElementById('archive-count');
    if (!tbody || !mobileList) return;

    const q = state.archiveSearch.trim().toLowerCase();
    const filtered = state.archiveCases.filter((item) => {
      const matchVerdict = state.archiveVerdictFilter === 'all' || item.archiveCategory === state.archiveVerdictFilter;
      const matchMode = state.archiveModeFilter === 'all' || item.modeCode === state.archiveModeFilter;
      const haystack = `${item.id} ${item.shortTitle} ${item.text} ${item.lang} ${item.modeLabel}`.toLowerCase();
      const matchQuery = !q || haystack.includes(q);
      return matchVerdict && matchMode && matchQuery;
    });

    if (countEl) {
      countEl.textContent = `Showing ${filtered.length} of ${state.archiveCases.length} sample cases`;
    }
    if (emptyState) {
      emptyState.hidden = filtered.length > 0;
    }

    tbody.innerHTML = filtered
      .map((item) => {
        const stampCls = getStampClasses(item.archiveCategory);
        const srcCount = (item.sources && item.sources.length) || 0;
        return `
        <tr class="hover:bg-light-surface/60 dark:hover:bg-dark-surface/60 transition-colors">
          <td class="py-4 pr-4 font-label text-label-sm text-light-on-surface dark:text-dark-on-surface whitespace-nowrap tabular-nums">${escapeHtml(item.id)}</td>
          <td class="py-4 px-4">
            <p class="font-body text-body-md font-medium text-light-on-surface dark:text-dark-on-surface text-pretty">${escapeHtml(item.shortTitle)}</p>
            <span class="font-body text-body-sm text-light-on-surface-subtle dark:text-dark-on-surface-subtle">${escapeHtml(item.lang)} · ${srcCount} indexed ${srcCount === 1 ? 'source' : 'sources'}</span>
          </td>
          <td class="py-4 px-4 font-label text-label-sm text-light-on-surface-muted dark:text-dark-on-surface-muted whitespace-nowrap">${escapeHtml(item.modeLabel)}</td>
          <td class="py-4 px-4 font-label text-label-sm text-light-on-surface-subtle dark:text-dark-on-surface-subtle whitespace-nowrap tabular-nums">${escapeHtml(item.filedDate)}</td>
          <td class="py-4 px-4 whitespace-nowrap">
            <span class="inline-block font-label text-label-sm ${stampCls} border px-2.5 py-0.5 rounded uppercase tracking-wider">${escapeHtml(item.archiveStamp)}</span>
          </td>
          <td class="py-4 pl-4 text-right whitespace-nowrap">
            <div class="inline-flex items-center gap-2">
              <button type="button" data-archive-action="report" data-case-id="${escapeHtml(item.id)}" class="px-2.5 py-1.5 rounded bg-light-surface-elevated dark:bg-dark-surface-elevated border border-light-outline dark:border-dark-outline font-label text-label-sm text-light-on-surface dark:text-dark-on-surface hover:border-light-teal-accent dark:hover:border-dark-teal-accent transition-colors">View Report</button>
              <button type="button" data-archive-action="investigate" data-case-id="${escapeHtml(item.id)}" class="px-2.5 py-1.5 rounded bg-light-teal-accent dark:bg-dark-teal-accent font-label text-label-sm text-light-on-teal-accent dark:text-dark-on-teal-accent hover:bg-light-teal-hover dark:hover:bg-dark-teal-hover transition-colors">Show Investigation</button>
            </div>
          </td>
        </tr>`;
      })
      .join('');

    mobileList.innerHTML = filtered
      .map((item) => {
        const stampCls = getStampClasses(item.archiveCategory);
        const srcCount = (item.sources && item.sources.length) || 0;
        return `
        <article class="bg-light-surface dark:bg-dark-surface border border-light-outline-subtle dark:border-dark-outline-subtle rounded p-gutter-md flex flex-col gap-gutter-sm">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="font-label text-label-sm text-light-on-surface-subtle dark:text-dark-on-surface-subtle tabular-nums">${escapeHtml(item.id)} · ${escapeHtml(item.filedDate)}</span>
            <span class="inline-block font-label text-label-sm ${stampCls} border px-2 py-0.5 rounded uppercase tracking-wider">${escapeHtml(item.archiveStamp)}</span>
          </div>
          <p class="font-body text-body-md font-medium text-light-on-surface dark:text-dark-on-surface text-pretty">${escapeHtml(item.shortTitle)}</p>
          <span class="font-body text-body-sm text-light-on-surface-subtle dark:text-dark-on-surface-subtle">${escapeHtml(item.modeLabel)} · ${escapeHtml(item.lang)} · ${srcCount} ${srcCount === 1 ? 'source' : 'sources'}</span>
          <div class="grid grid-cols-2 gap-2 pt-2 border-t border-light-outline-subtle dark:border-dark-outline-subtle">
            <button type="button" data-archive-action="report" data-case-id="${escapeHtml(item.id)}" class="px-2.5 py-2 rounded bg-light-surface-elevated dark:bg-dark-surface-elevated border border-light-outline dark:border-dark-outline font-label text-label-sm text-light-on-surface dark:text-dark-on-surface text-center">View Report</button>
            <button type="button" data-archive-action="investigate" data-case-id="${escapeHtml(item.id)}" class="px-2.5 py-2 rounded bg-light-teal-accent dark:bg-dark-teal-accent font-label text-label-sm text-light-on-teal-accent dark:text-dark-on-teal-accent text-center">Show Investigation</button>
          </div>
        </article>`;
      })
      .join('');
  }

  function initHistory() {
    const searchInput = document.getElementById('archive-search');
    const modeSelect = document.getElementById('archive-mode');
    const pills = document.querySelectorAll('.verdict-pill');

    if (searchInput) {
      searchInput.addEventListener('input', () => {
        state.archiveSearch = searchInput.value;
        renderArchive();
      });
    }

    if (modeSelect) {
      modeSelect.addEventListener('change', () => {
        state.archiveModeFilter = modeSelect.value;
        renderArchive();
      });
    }

    pills.forEach((pill) => {
      pill.addEventListener('click', () => {
        state.archiveVerdictFilter = pill.getAttribute('data-verdict-filter') || 'all';
        pills.forEach((p) => {
          const isActive = p === pill;
          p.classList.toggle('bg-light-teal-tint', isActive);
          p.classList.toggle('dark:bg-dark-teal-tint', isActive);
          p.classList.toggle('border-light-teal-accent', isActive);
          p.classList.toggle('dark:border-dark-teal-accent', isActive);
          p.classList.toggle('text-light-on-teal-tint', isActive);
          p.classList.toggle('dark:text-dark-on-teal-tint', isActive);
          p.classList.toggle('bg-light-surface', !isActive);
          p.classList.toggle('dark:bg-dark-surface', !isActive);
          p.classList.toggle('border-light-outline', !isActive);
          p.classList.toggle('dark:border-dark-outline', !isActive);
          p.classList.toggle('text-light-on-surface-muted', !isActive);
          p.classList.toggle('dark:text-dark-on-surface-muted', !isActive);
        });
        renderArchive();
      });
    });

    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-archive-action]');
      if (!btn) return;
      const action = btn.getAttribute('data-archive-action');
      const caseId = btn.getAttribute('data-case-id');
      const found = state.archiveCases.find((c) => c.id === caseId);
      if (!found) return;

      if (action === 'report') {
        const inputEl = document.getElementById('live-claim-input');
        if (inputEl) inputEl.value = found.text;
        renderAnalysisResult(found);
        navigateTo('analyzer');
      } else if (action === 'investigate') {
        openInvestigationModal(found);
      }
    });

    renderArchive();
  }

  // ---------- Boot ----------
  document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initDateline();
    initNavigation();
    initHome();
    initNewsSearch();
    initAnalyzer();
    initModal();
    initScreenshotVerify();
    initVoiceAssistant();
    initHistory();
  });
})();
