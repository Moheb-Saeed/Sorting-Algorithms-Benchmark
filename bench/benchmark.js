const { quickSort, quickSortInPlace, quickSortInPlaceIterative, introSort, bubbleSort } = require('../src/quickSort');

function randArray(n, max = 1e6) {
  const a = new Array(n);
  for (let i = 0; i < n; i++) a[i] = Math.floor(Math.random() * max);
  return a;
}

function runOnce(name, fn) {
  const t0 = performance.now();
  fn();
  const t1 = performance.now();
  return t1 - t0;
}

function benchmark(size, distribution) {
  console.log(`\nBenchmark size=${size} distribution=${distribution}`);
  let base;
  if (distribution === 'random') base = randArray(size);
  else if (distribution === 'sorted') base = Array.from({length: size}, (_,i)=> i);
  else if (distribution === 'reversed') base = Array.from({length: size}, (_,i)=> size - i);
  else if (distribution === 'few-unique') {
    base = new Array(size);
    for (let i = 0; i < size; i++) base[i] = i % 5;
  }

  // warmup
  Array.prototype.sort.call(base.slice(), (a,b)=>a-b);

  const runners = [
    ['builtin (Array.sort)', ()=> Array.prototype.sort.call(base.slice(), (a,b)=>a-b)],
    ['quickSort (non-mutating)', ()=> quickSort(base.slice())],
    ['quickSortInPlace', ()=> quickSortInPlace(base.slice())],
    ['quickSortInPlaceIterative', ()=> quickSortInPlaceIterative(base.slice())],
    ['introSort', ()=> introSort(base.slice())],
  ];

  for (const [name, fn] of runners) {
    // run multiple times and take min to reduce noise
    const runs = 3;
    const times = [];
    for (let i = 0; i < runs; i++) {
      const t = runOnce(name, fn);
      times.push(t);
    }
    console.log(`${name.padEnd(28)} : ${Math.min(...times).toFixed(3)} ms (min of ${runs})`);
  }
}

(async function main(){
  // Node doesn't expose performance by default in older versions; use global if available
  if (typeof performance === 'undefined') global.performance = require('perf_hooks').performance;

  const sizes = [1000, 5000, 20000];
  const dists = ['random', 'sorted', 'reversed', 'few-unique'];
  for (const size of sizes) for (const d of dists) benchmark(size, d);
})();
