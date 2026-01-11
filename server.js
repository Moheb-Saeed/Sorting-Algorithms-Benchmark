const http = require('http');
const url = require('url');
const { quickSort, quickSortInPlace, quickSortInPlaceIterative } = require('./src/quickSort');
const { introSort, bubbleSort } = require('./src/sortingAlgorithms');

function parseJSONBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => { body += chunk; if (body.length > 1e7) req.destroy(); });
    req.on('end', () => {
      if (!body) return resolve(null);
      try { resolve(JSON.parse(body)); } catch (err) { reject(err); }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  const parsed = url.parse(req.url, true);
  if (req.method === 'POST' && parsed.pathname === '/sort') {
    try {
      const body = await parseJSONBody(req);
      // expected shape: { array: [...], algorithm: 'copy'|'inplace'|'iterative'|'intro' }
      if (!body || !Array.isArray(body.array)) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: 'Request body must be JSON with an `array` field (array).' }));
      }

      const arrCopy = body.array.slice();
      const algo = (body.algorithm || 'copy');
      let result;
      const t0 = Date.now();
      if (algo === 'copy') result = quickSort(arrCopy);
      else if (algo === 'inplace') result = quickSortInPlace(arrCopy);
      else if (algo === 'iterative') result = quickSortInPlaceIterative(arrCopy);
      else if (algo === 'intro') result = introSort(arrCopy);
      else if (algo === 'bubble') result = bubbleSort(arrCopy);
      else {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: 'Unknown algorithm: ' + algo }));
      }
      const t1 = Date.now();
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ sorted: result, algorithm: algo, timeMs: t1 - t0 }));
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: String(err && err.message ? err.message : err) }));
    }
    return;
  }

  // simple index page
  if (req.method === 'GET' && parsed.pathname === '/') {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('QuickSort API server. POST JSON to /sort with { array: [...], algorithm: "copy"|"inplace"|"iterative"|"intro" }');
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not found' }));
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log('QuickSort API listening on http://localhost:' + PORT);
});

module.exports = server;
