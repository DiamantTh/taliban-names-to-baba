const api = globalThis.browser || globalThis.chrome;
const DEFAULT_URL = 'https://gist.githubusercontent.com/DiamantTh/690f251548dece479d028e4301e592a5/raw/baba-replacer.txt';
const form = document.querySelector('#settings');
const url = document.querySelector('#url');
const status = document.querySelector('#status');
api.storage.local.get('babaSettings').then(({ babaSettings }) => {
  url.value = babaSettings?.url || DEFAULT_URL;
  if (babaSettings) status.textContent = `${babaSettings.entries.length} Namen geladen.`;
});
form.addEventListener('submit', async event => {
  event.preventDefault();
  const button = form.querySelector('button');
  button.disabled = true;
  status.textContent = 'Liste wird geladen …';
  try {
    const parsedUrl = new URL(url.value);
    if (parsedUrl.protocol !== 'https:' || parsedUrl.username || parsedUrl.password) {
      throw new Error('Bitte eine HTTPS-Adresse ohne Zugangsdaten angeben.');
    }
    const granted = await api.permissions.request({ origins: [`${parsedUrl.origin}/*`] });
    if (!granted) throw new Error('Der Zugriff auf den Listenserver wurde nicht erteilt.');
    const result = await api.runtime.sendMessage({ type: 'refresh-list', url: url.value });
    status.textContent = result.error || `${result.count} Namen geladen.`;
  } catch (error) { status.textContent = error.message; }
  finally { button.disabled = false; }
});
