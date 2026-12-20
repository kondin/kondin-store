const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const products = require('./products.json');
const pages = ['/', '/catalog', '/favorites', '/compare', '/cart', '/checkout', '/account', '/about', '/contacts'];
const assets = {'/style.css':'text/css','/app.js':'text/javascript','/logo.svg':'image/svg+xml','/products.json':'application/json','/contacts.json':'application/json'};
const port = Number(process.env.PORT || 3030);
http.createServer((req,res)=>{
  const url = new URL(req.url,'http://localhost').pathname;
  const asset = Object.hasOwn(assets,url);
  const known = pages.includes(url) || products.some(p=>url==='/product/'+p.id);
  const file = asset ? url.slice(1) : 'index.html';
  res.writeHead(asset || known ? 200 : 404, {
    'Content-Type': (asset ? assets[url] : 'text/html')+'; charset=utf-8',
    'Cache-Control':'no-store'
  });
  fs.createReadStream(path.join(__dirname,file)).pipe(res);
}).listen(port,'127.0.0.1',()=>console.log('Kondin Store  http://127.0.0.1:'+port));
