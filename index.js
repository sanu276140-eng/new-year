const fs = require('fs');
const path = require('path');
const page = fs.readFileSync(path.join(process.cwd(), 'template.html'), 'utf8');

const clean = v => [...String(v).replace(/[\u0000-\u001f\u007f<>\u202a-\u202e\u2066-\u2069]/g, ' ').replace(/\s+/g, ' ').trim()].slice(0, 30).join('').trim();
const esc = v => v.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

module.exports = (req, res) => {
  const q = new URL(req.url, 'http://x').searchParams.get('from') || [].concat((req.query || {}).from || '')[0];
  const name = clean(q);
  const origin = 'https://' + String(req.headers['x-forwarded-host'] || req.headers.host).replace(/[^\w.:-]/g, '');
  const title = esc(name ? `${name} ने आपके लिए नववर्ष 2027 का खास संदेश भेजा है! 🎉` : 'नया साल मुबारक 2027 🎉');
  const desc = 'इस खास नववर्ष शुभकामना संदेश को खोलें और 2027 का स्वागत करें।';
  const url = esc(origin + '/' + (name ? '?from=' + encodeURIComponent(name) : ''));
  const image = esc(origin + '/og.jpg');
  const og = [
    ['property', 'og:type', 'website'], ['property', 'og:locale', 'hi_IN'],
    ['property', 'og:title', title], ['property', 'og:description', desc],
    ['property', 'og:url', url], ['property', 'og:image', image],
    ['property', 'og:image:width', '1200'], ['property', 'og:image:height', '630'],
    ['name', 'description', desc], ['name', 'twitter:card', 'summary_large_image'],
    ['name', 'twitter:title', title], ['name', 'twitter:description', desc], ['name', 'twitter:image', image]
  ].map(([k, n, v]) => `<meta ${k}="${n}" content="${v}">`).join('\n');
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=300');
  res.end(page.replace(/<title>.*?<\/title>/, () => `<title>${title}</title>`).replace('<!--OG-->', () => og));
};
