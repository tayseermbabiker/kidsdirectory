const fs = require('fs');
const path = require('path');

// Same page Netlify serves for unmatched URLs, so a wrong URL looks the same everywhere.
// netlify.toml bundles public/404.html with the functions.
const FALLBACK = '<!DOCTYPE html><html lang="en"><head><title>Page not found | KiddosCompass</title><meta name="robots" content="noindex"></head><body><h1>Page not found</h1><p><a href="/">Go to the KiddosCompass homepage</a></p></body></html>';
let cached404 = null;
function notFoundHtml() {
  if (!cached404) {
    const file = [process.env.LAMBDA_TASK_ROOT, process.cwd(), path.join(__dirname, '..')]
      .filter(Boolean).map(dir => path.join(dir, 'public', '404.html')).find(f => fs.existsSync(f));
    cached404 = file ? fs.readFileSync(file, 'utf8') : FALLBACK;
  }
  return cached404;
}

const notFound = () => ({
  statusCode: 404,
  headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=300' },
  body: notFoundHtml()
});

const redirect = location => ({
  statusCode: 301,
  headers: { Location: location, 'Cache-Control': 'public, max-age=3600, s-maxage=86400' },
  body: ''
});

module.exports = { notFound, redirect };
