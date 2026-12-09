// Збирає версію для GitHub Pages: Firebase замість кімнат claude.ai + прев'ю для месенджерів
const fs = require('fs');
const BASE = process.env.SITE_URL || 'https://example.github.io/analytics-monopoly/';
let h = fs.readFileSync('index.html', 'utf8');
h = h.replace(/<link rel="artifact-thumbnail"[^>]*>\n?/, '').replace(/<meta name="claude:search"[^>]*>\n?/, '');
const V = '10.12.2', sdk = ['app', 'auth', 'database'].map((m) => `<script src="https://www.gstatic.com/firebasejs/${V}/firebase-${m}-compat.js"></script>`).join('\n');
const desc = 'Настільна гра з кейсами з продуктової, платіжної та маркетингової аналітики. Грай сам, компанією за одним екраном або онлайн.';
const meta = `<meta name="description" content="${desc}">
<meta property="og:type" content="website">
<meta property="og:title" content="Аналітична монополія">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${BASE}">
<meta property="og:image" content="${BASE}thumb.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${BASE}thumb.png">
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="6" y="6" width="52" height="52" rx="14" fill="#183A5E"/><circle cx="24" cy="24" r="5" fill="#fff"/><circle cx="40" cy="40" r="5" fill="#fff"/><circle cx="40" cy="24" r="5" fill="#D62839"/></svg>')}">`;
h = h.replace('</title>\n', '</title>\n' + meta + '\n' + sdk + '\n<script>\n' + fs.readFileSync('fbshim.js', 'utf8') + '\n</script>\n');
fs.mkdirSync('site', { recursive: true });
fs.writeFileSync('site/index.html', h);
fs.copyFileSync('thumb.png', 'site/thumb.png');
fs.writeFileSync('site/.nojekyll', '');
console.log('site built', h.length);
