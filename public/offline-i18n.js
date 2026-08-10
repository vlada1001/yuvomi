(async function localizeOfflinePage() {
  var candidates = [];
  try {
    var stored = localStorage.getItem('yuvomi-locale');
    if (stored) candidates.push(stored);
  } catch (error) {
    // Storage can be unavailable in private or restricted browser contexts.
  }

  var browserLocales = navigator.languages || [navigator.language || ''];
  for (var i = 0; i < browserLocales.length; i += 1) {
    candidates.push(String(browserLocales[i]).split('-')[0].toLowerCase());
  }
  candidates.push('en', 'de');

  var locale = null;
  var messages = null;
  var seen = Object.create(null);
  for (var j = 0; j < candidates.length; j += 1) {
    var candidate = String(candidates[j] || '').split('-')[0].toLowerCase();
    if (!/^[a-z]{2,3}$/.test(candidate) || seen[candidate]) continue;
    seen[candidate] = true;
    try {
      var response = await fetch('/locales/' + candidate + '.json');
      if (!response.ok) continue;
      messages = await response.json();
      locale = candidate;
      break;
    } catch (error) {
      // Try the next cached locale.
    }
  }
  if (!locale || !messages) return;

  document.documentElement.lang = locale === 'sr' ? 'sr-Latn' : locale;
  document.documentElement.dir = locale === 'ar' || locale === 'fa' ? 'rtl' : 'ltr';

  var heading = messages.offline && messages.offline.banner;
  var description = messages.common && messages.common.errorOffline;
  var retry = messages.common && messages.common.retry;
  if (heading) document.getElementById('offline-title').textContent = heading;
  if (description) document.getElementById('offline-description').textContent = description;
  if (retry) document.getElementById('offline-retry-label').textContent = retry;
  document.title = (heading || 'Yuvomi') + ' – Yuvomi';
})();
