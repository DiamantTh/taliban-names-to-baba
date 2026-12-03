const api = globalThis.browser || globalThis.chrome;
let pattern = null;
let replacements = new Map();
const excluded = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEXTAREA', 'INPUT', 'SELECT', 'OPTION', 'CODE', 'PRE']);

function configure(entries) {
  replacements = new Map(entries.map(({ name, replacement }) => [name.toLocaleLowerCase(), replacement]));
  const names = [...replacements.keys()].sort((a, b) => b.length - a.length);
  pattern = names.length ? new RegExp(`(^|[^\\p{L}\\p{M}\\p{N}_])(${names.map(name => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})(?=$|[^\\p{L}\\p{M}\\p{N}_])`, 'giu') : null;
  scan(document.body);
}
function scan(root) {
  if (!root || !pattern) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const parent = node.parentElement;
      if (!parent || parent.closest('[contenteditable]:not([contenteditable="false"])')) return NodeFilter.FILTER_REJECT;
      for (let el = parent; el; el = el.parentElement) if (excluded.has(el.tagName)) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    }
  });
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const node of nodes) {
    const value = node.nodeValue.replace(pattern, (_, prefix, name) => prefix + replacements.get(name.toLocaleLowerCase()));
    if (value !== node.nodeValue) node.nodeValue = value;
  }
}
api.storage.local.get('babaSettings').then(({ babaSettings }) => configure(babaSettings?.entries || []));
api.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes.babaSettings) configure(changes.babaSettings.newValue?.entries || []);
});
new MutationObserver(records => {
  for (const record of records) {
    if (record.type === 'characterData') scan(record.target.parentNode);
    else for (const node of record.addedNodes) scan(node.nodeType === Node.TEXT_NODE ? node.parentNode : node);
  }
}).observe(document.documentElement, { childList: true, characterData: true, subtree: true });
