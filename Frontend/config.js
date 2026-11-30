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

  global.resolveSmartPdsBackendUrl = resolveSmartPdsBackendUrl;
})(typeof window !== 'undefined' ? window : globalThis);
