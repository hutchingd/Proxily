const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');

const app = express();
const PORT = process.env.PORT || 3000;

app.use('/', createProxyMiddleware({
  target: 'https://rgeode-index.ccproject.serv00.net',
  changeOrigin: true,
  secure: true,
  ws: true,
  followRedirects: true,
  cookieDomainRewrite: '',           // fixes OAuth cookies
  autoRewrite: true,                 // rewrites Location headers
  pathRewrite: (path) => path,       // keep every path as-is
  onProxyRes: (proxyRes) => {
    // Only if you plan to iframe it:
    delete proxyRes.headers['content-security-policy'];
    delete proxyRes.headers['x-frame-options'];
  },
  onError: (err, req, res) => {
    console.error('Proxy error:', err.message);
    res.writeHead(502).end('Bad Gateway');
  },
}));

app.listen(PORT, () => console.log(`Proxy on :${PORT}`));
