const api = globalThis.browser || globalThis.chrome;
const KEY = 'babaSettings';
const DEFAULT_URL = 'https://gist.githubusercontent.com/DiamantTh/690f251548dece479d028e4301e592a5/raw/baba-replacer.txt';

function parseList(text) {
  return text.replace(/^\uFEFF/, '').split(/\r?\n/).map(line => line.trim())
    .filter(line => line && !line.startsWith('#'))
    .map(line => {
      const [name, replacement = 'Baba'] = line.split('\t');
      return { name: name.trim(), replacement: replacement.trim() || 'Baba' };
    }).filter(entry => entry.name);
}

async function refresh(url) {
  const parsed = new URL(url);
  if (parsed.protocol !== 'https:') throw new Error('Die Listenadresse muss HTTPS verwenden.');
  if (parsed.username || parsed.password) throw new Error('Die Listenadresse darf keine Zugangsdaten enthalten.');
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  let text;
  try {
    const response = await fetch(parsed.href, {
      cache: 'no-store', credentials: 'omit', signal: controller.signal
    });
    if (!response.ok) throw new Error(`Liste konnte nicht geladen werden (HTTP ${response.status}).`);
    text = await response.text();
  } catch (error) {
    if (error.name === 'AbortError') throw new Error('Zeitüberschreitung beim Laden der Liste.');
    throw error;
  } finally {
    clearTimeout(timeout);
  }
  const entries = parseList(text);
  if (!entries.length) throw new Error('Die Liste enthält keine Namen.');
  await api.storage.local.set({ [KEY]: { url: parsed.href, entries, updatedAt: Date.now() } });
  return entries.length;
}

api.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type !== 'refresh-list' || sender.id !== api.runtime.id) return;
  refresh(message.url).then(count => sendResponse({ count }), error => sendResponse({ error: error.message }));
  return true;
});
api.alarms.create('refresh-list', { periodInMinutes: 360 });
api.alarms.onAlarm.addListener(async alarm => {
  if (alarm.name !== 'refresh-list') return;
  const { [KEY]: settings } = await api.storage.local.get(KEY);
  if (settings?.url) refresh(settings.url).catch(console.error);
});

// Bestehende eigene Einstellungen bei Updates erhalten.
api.runtime.onInstalled.addListener(async () => {
  const { [KEY]: settings } = await api.storage.local.get(KEY);
  const oldDefault = 'https://gist.githubusercontent.com/DiamantTh/690f251548dece479d028e4301e592a5/raw/taliban-namen.txt';
  const previousDefault = 'https://gist.githubusercontent.com/DiamantTh/690f251548dece479d028e4301e592a5/raw/entries.txt';
  const textfilterDefault = 'https://gist.githubusercontent.com/DiamantTh/690f251548dece479d028e4301e592a5/raw/textfilter.txt';
  if (!settings?.url || settings.url === oldDefault || settings.url === previousDefault || settings.url === textfilterDefault) {
    try { await refresh(DEFAULT_URL); }
    catch (error) {
      console.error('Standardliste konnte nicht geladen werden:', error);
      await api.storage.local.set({ [KEY]: { ...settings, url: DEFAULT_URL, entries: settings?.entries || [] } });
    }
  }
});
