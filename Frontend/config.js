(function (global) {
  const BUILD_TIME_BACKEND_URL = '';
  const DEFAULT_VERCEL_BACKEND_URL = 'https://smart-pds-automated-time-slot-booking.onrender.com';

  /**
   * Resolves the active backend base URL across local file://, localhost, Render, and Vercel hosts.
   * @returns {string}
   */
  function resolveSmartPdsBackendUrl() {
    const runtimeOverride = typeof global.SMART_PDS_BACKEND_URL === 'string'
      ? global.SMART_PDS_BACKEND_URL.trim()
      : '';
    if (runtimeOverride) {
      return runtimeOverride.replace(/\/+$/, '');
    }

    if (BUILD_TIME_BACKEND_URL) {
      return BUILD_TIME_BACKEND_URL.replace(/\/+$/, '');
    }

    if (global.location && global.location.protocol === 'file:') {
      return 'http://localhost:5000';
    }

    if (global.location && /\.vercel\.app$/i.test(global.location.hostname || '')) {
      return DEFAULT_VERCEL_BACKEND_URL;
    }

    return (global.location && global.location.origin) || 'http://localhost:5000';
  }

  /**
   * Silently wakes the backend on page load (important for cold-starting hosted instances).
   */
  function prewarmSmartPdsBackend() {
    if (typeof global.fetch !== 'function') return Promise.resolve();
    const baseUrl = resolveSmartPdsBackendUrl();
    if (!baseUrl) return Promise.resolve();
    return global.fetch(`${baseUrl}/health`, { method: 'GET', cache: 'no-store' }).catch(() => {});
  }

  /**
   * Executes an auth/API fetch with automatic retry for hosted cold starts (502/503/504/network)
   * and optional same-origin Vercel rewrite fallback.
   */
  async function smartPdsAuthFetch(endpoint, options = {}, onStatus = null) {
    const baseUrl = resolveSmartPdsBackendUrl();
    const isVercelHost = Boolean(global.location && /\.vercel\.app$/i.test(global.location.hostname || ''));
    const sameOriginUrl = isVercelHost && global.location && global.location.origin
      ? `${global.location.origin}${endpoint}`
      : null;

    const retryDelaysMs = [0, 2000, 4000];
    let lastError = null;
    let lastResponse = null;

    for (let i = 0; i < retryDelaysMs.length; i += 1) {
      if (retryDelaysMs[i] > 0) {
        if (typeof onStatus === 'function') {
          onStatus('Waking server, retrying...');
        }
        await new Promise((resolve) => setTimeout(resolve, retryDelaysMs[i]));
      }
      try {
        const res = await global.fetch(`${baseUrl}${endpoint}`, options);
        if (res.status !== 502 && res.status !== 503 && res.status !== 504) {
          return res;
        }
        lastResponse = res;
      } catch (err) {
        lastError = err;
      }
    }

    // Secondary fallback via Vercel same-origin /api/* proxy if direct cross-origin failed
    if (sameOriginUrl && sameOriginUrl !== `${baseUrl}${endpoint}`) {
      try {
        return await global.fetch(sameOriginUrl, options);
      } catch (proxyErr) {
        lastError = proxyErr;
      }
    }

    if (lastResponse) return lastResponse;
    throw lastError || new Error('Unable to reach server.');
  }

  global.resolveSmartPdsBackendUrl = resolveSmartPdsBackendUrl;
  global.prewarmSmartPdsBackend = prewarmSmartPdsBackend;
  global.smartPdsAuthFetch = smartPdsAuthFetch;
})(typeof window !== 'undefined' ? window : globalThis);
