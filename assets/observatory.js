// Keep each research link in the language selected for this edition.
(() => {
  const links = document.querySelectorAll('a[href^="https://thearchitectmax-observatory.vicodinzanax.chatgpt.site/en/#"]');
  const labels = {
    "de": [
      "Observatory · laufende Forschung ↗",
      "Forschung zu diesem Projekt ↗"
    ],
    "es": [
      "Observatory · investigaciones en curso ↗",
      "Investigación sobre este proyecto ↗"
    ],
    "fr": [
      "Observatory · recherches en cours ↗",
      "Recherches sur ce projet ↗"
    ],
    "it": [
      "Observatory · ricerche in corso ↗",
      "Ricerche su questo progetto ↗"
    ]
  };
  function localize() {
    const lang = document.documentElement.lang.slice(0, 2);
    if (!Object.hasOwn(labels, lang)) return;
    for (const link of links) {
      const url = new URL(link.href);
      url.pathname = '/' + lang + '/';
      link.href = url.href;
      link.textContent = labels[lang][url.hash === '#now' ? 0 : 1];
      link.hreflang = lang;
    }
  }
  if (window.readingReady) window.readingReady.then(localize);
  else localize();
})();
