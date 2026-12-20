const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');

const app = express();
const PORT = process.env.PORT || 3000;

app.use('/', createProxyMiddleware({
  target: 'http://rgeode-index-cc.atwebpages.com', // HTTP target
  changeOrigin: true,
  secure: false,          // irrelevant for HTTP, but safe
  ws: true,
  followRedirects: true,
  cookieDomainRewrite: '', // rewrite cookie domain to proxy host
  autoRewrite: true,       // rewrite Location headers to proxy host
  pathRewrite: (path) => path,
  onProxyReq: (proxyReq, req) => {
    // Force the target to see HTTPS-ish host so redirect_uri matches
    proxyReq.setHeader('X-Forwarded-Proto', 'https');
    proxyReq.setHeader('X-Forwarded-Host', req.headers.host);
  },
  onProxyRes: (proxyRes) => {
    delete proxyRes.headers['content-security-policy'];
    delete proxyRes.headers['x-frame-options'];
  },
  onError: (err, req, res) => {
    console.error('Proxy error:', err.message);
    res.writeHead(502).end('Bad Gateway');
  },
}));

app.listen(PORT, () => console.log(`Proxy on :${PORT}`));
