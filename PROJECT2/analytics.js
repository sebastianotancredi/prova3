// analytics.js - Da includere in ogni pagina HTML

(function() {
  'use strict';
  
  let startTime = Date.now();
  let analyticsEnabled = true;

  // Funzione per raccogliere dati del browser
  function collectBrowserData() {
    return {
      userAgent: navigator.userAgent,
      referrer: document.referrer,
      screenSize: screen.width + 'x' + screen.height,
      language: navigator.language || navigator.browserLanguage
    };
  }

  // Funzione per inviare dati all'API
  function sendAnalytics(eventData) {
    if (!analyticsEnabled) return;

    const payload = {
      page: window.location.pathname,
      timestamp: new Date().toISOString(),
      ...collectBrowserData(),
      ...eventData
    };

    fetch('/api/track-analytics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      keepalive: true // Importante per eventi di chiusura pagina
    })
    .then(response => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    })
    .then(data => {
      if (data.success) {
        console.log('✅ Analytics:', data.message);
      }
    })
    .catch(error => {
      console.warn('⚠️ Analytics error:', error.message);
    });
  }

  // 📊 EVENTO 1: Caricamento pagina
  document.addEventListener('DOMContentLoaded', function() {
    sendAnalytics({
      event: 'pageview'
    });
  });

  // 📊 EVENTO 2: Chiusura pagina (per calcolare tempo di permanenza)
  window.addEventListener('beforeunload', function() {
    const timeOnPage = Math.round((Date.now() - startTime) / 1000); // in secondi
    
    sendAnalytics({
      event: 'pageclose',
      timeOnPage: timeOnPage
    });
  });

  // 📊 EVENTO 3: Cambio visibilità pagina (utente cambia tab)
  document.addEventListener('visibilitychange', function() {
    if (document.hidden) {
      const timeOnPage = Math.round((Date.now() - startTime) / 1000);
      sendAnalytics({
        event: 'pagehide',
        timeOnPage: timeOnPage
      });
    } else {
      startTime = Date.now(); // Reset timer quando torna
      sendAnalytics({
        event: 'pageshow'
      });
    }
  });

})();
