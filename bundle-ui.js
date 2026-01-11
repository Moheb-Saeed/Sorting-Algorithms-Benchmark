// bundle-ui.js - merged visualize, demo, and inline worker
(function(){
  /* --- inline worker code (parallel-worker.js) --- */
  const workerCode = `self.onmessage = function(e){\n  const { cmd, array } = e.data || {};\n  if (cmd === 'sort') {\n    try {\n      const a = array.slice();\n      a.sort((x,y)=> x - y);\n      self.postMessage({ sorted: a });\n    } catch (err) {\n      self.postMessage({ error: String(err) });\n    }\n  }\n};`;

  const workerBlob = new Blob([workerCode], { type: 'application/javascript' });
  const workerUrl = URL.createObjectURL(workerBlob);

  /* --- visualize.js (merged, slightly namespaced) --- */
  (function Visualizer(){
    const sizeEl = document.getElementById('viz-size');
    const randBtn = document.getElementById('viz-random');
    const runBtn = document.getElementById('viz-run');
    const playBtn = document.getElementById('viz-play');
    const stepBtn = document.getElementById('viz-step');
    const speedEl = document.getElementById('viz-speed');
    const metricsEl = document.getElementById('viz-metrics');

    const algChecks = Array.from(document.querySelectorAll('.viz-alg-check'));
    const canvas = document.getElementById('viz-canvas');
    const ctx = canvas.getContext('2d');

    let N = Number(sizeEl.value);
    let baseArray = randomArray(N);
    let panes = [];
    let playing = false;
    let rafId = null;

    function randomArray(n){ const a = new Array(n); for(let i=0;i<n;i++) a[i]=Math.random(); return a; }

    function quicksortOps(a){ const ops=[]; function swap(i,j){ const t=a[i]; a[i]=a[j]; a[j]=t; ops.push({type:'swap',i,j}); } function partition(l,r){ const pivot=a[Math.floor((l+r)/2)]; let i=l,j=r; while(i<=j){ while(a[i]<pivot) i++; while(a[j]>pivot) j--; if(i<=j){ swap(i,j); i++; j--; }} return i; } function qs(l,r){ if(l>=r) return; const p = partition(l,r); qs(l,p-1); qs(p,r); } qs(0,a.length-1); return ops; }
    function mergeSortOps(a){ const ops=[]; function merge(l,m,r){ const left=a.slice(l,m+1), right=a.slice(m+1,r+1); let i=0,j=0,k=l; while(i<left.length||j<right.length){ if(j>=right.length||(i<left.length&&left[i]<=right[j])){ a[k]=left[i++]; ops.push({type:'set',i:k,val:a[k]}); } else { a[k]=right[j++]; ops.push({type:'set',i:k,val:a[k]}); } k++; } } function ms(l,r){ if(l>=r) return; const m=Math.floor((l+r)/2); ms(l,m); ms(m+1,r); merge(l,m,r); } ms(0,a.length-1); return ops; }
    function heapSortOps(a){ const ops=[]; function swap(i,j){ const t=a[i]; a[i]=a[j]; a[j]=t; ops.push({type:'swap',i,j}); } function heapify(n,i){ let largest=i; const l=2*i+1, r=2*i+2; if(l<n && a[l]>a[largest]) largest=l; if(r<n && a[r]>a[largest]) largest=r; if(largest!==i){ swap(i,largest); heapify(n,largest); } } const n=a.length; for(let i=Math.floor(n/2)-1;i>=0;i--) heapify(n,i); for(let i=n-1;i>0;i--){ swap(0,i); heapify(i,0); } return ops; }
    function insertionSortOps(a){ const ops=[]; for(let i=1;i<a.length;i++){ let j=i-1; const key=a[i]; while(j>=0 && a[j]>key){ a[j+1]=a[j]; ops.push({type:'set',i:j+1,val:a[j+1]}); j--; } a[j+1]=key; ops.push({type:'set',i:j+1,val:key}); } return ops; }
    function bubbleSortOps(a){ const ops=[]; const n=a.length; for(let i=0;i<n-1;i++){ let swapped=false; for(let j=0;j<n-1-i;j++){ if(a[j]>a[j+1]){ const t=a[j]; a[j]=a[j+1]; a[j+1]=t; ops.push({type:'swap',i:j,j:j+1}); swapped=true; } } if(!swapped) break; } return ops; }

    function buildPanes(){ panes = []; const sel = algChecks.filter(c=>c.checked).map(c=>c.value); sel.forEach(name=>{ let ops = []; if (name === 'quick') ops = quicksortOps(baseArray.slice()); else if (name === 'merge') ops = mergeSortOps(baseArray.slice()); else if (name === 'heap') ops = heapSortOps(baseArray.slice()); else if (name === 'insertion') ops = insertionSortOps(baseArray.slice()); else if (name === 'bubble') ops = bubbleSortOps(baseArray.slice()); else if (name === 'parallel') ops = []; panes.push({ name, arr: baseArray.slice(), ops, pos: 0, startTime: null, elapsed: 0, completed: false, opsCount: ops.length }); }); renderStatic(); updateMetrics(); }

    function resizeCanvasForDPR(){ const dpr = window.devicePixelRatio || 1; const rect = canvas.getBoundingClientRect(); canvas.width = Math.round(rect.width * dpr); canvas.height = Math.round(rect.height * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    function renderStatic(){ resizeCanvasForDPR(); const w = canvas.width / (window.devicePixelRatio || 1), h = canvas.height / (window.devicePixelRatio || 1); ctx.clearRect(0,0,w,h); if (panes.length === 0) return; const paneW = w / panes.length; panes.forEach((p, pi)=> drawPane(p, pi * paneW, paneW, h)); }
    function drawPane(pane, x, w, h){ const a = pane.arr; ctx.fillStyle = 'rgba(255,255,255,0.02)'; ctx.fillRect(x+8,8,w-16,h-16); ctx.fillStyle = '#000'; ctx.font = '13px Inter, Arial'; ctx.fillText(pane.name.toUpperCase(), x+12, 26); const innerH = h - 48; const barW = Math.max(1, (w-32) / Math.max(1, a.length)); for (let i=0;i<a.length;i++){ const val = a[i]; const bx = x+16 + i*barW; const by = 40 + innerH*(1-val); const bh = innerH*val; ctx.fillStyle = '#60a5fa'; ctx.fillRect(bx, by, Math.max(1,barW-2), bh); } ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fillRect(x+12, h-10, (w-24) * Math.min(1, (pane.opsCount? pane.pos/pane.opsCount : 1)), 6); }

    function advanceOnce(){ const speed = Number(speedEl.value) || 8; const steps = Math.max(1, Math.floor(speed / 4)); panes.forEach(p=>{ if (p.name === 'parallel' || p.completed) return; if (p.startTime === null) p.startTime = performance.now(); for (let s=0;s<steps;s++){ const op = p.ops[p.pos++]; if (!op) { p.completed = true; p.elapsed = performance.now() - p.startTime; break; } if (op.type === 'swap') { const t = p.arr[op.i]; p.arr[op.i] = p.arr[op.j]; p.arr[op.j] = t; } else if (op.type === 'set') p.arr[op.i] = op.val; } }); }

    function tick(){ if (!playing) return; advanceOnce(); renderStatic(); updateMetrics(); rafId = requestAnimationFrame(tick); }
    function play(){ if (!playing){ playing = true; playBtn.textContent = 'Pause'; rafId = requestAnimationFrame(tick); } else { playing = false; playBtn.textContent = 'Play'; if (rafId) cancelAnimationFrame(rafId); rafId = null; }}
    function step(){ advanceOnce(); renderStatic(); updateMetrics(); }
    function updateMetrics(){ if (!metricsEl) return; const lines = panes.map(p=>{ const name = p.name; const opsDone = Math.min(p.pos, p.opsCount); const total = p.opsCount; const elapsed = p.completed ? (p.elapsed/1000).toFixed(3) : (p.startTime ? ((performance.now()-p.startTime)/1000).toFixed(3) : '-'); const status = p.completed ? 'done' : (p.startTime ? 'running' : 'idle'); return `${name}: ${status} | ${opsDone}/${total} ops | ${elapsed}s`; }); metricsEl.textContent = lines.join('\n'); }

    runBtn.addEventListener('click', async ()=>{ N = Number(sizeEl.value); baseArray = randomArray(N); buildPanes(); const parallelPane = panes.find(p=>p.name === 'parallel'); if (parallelPane){ if (typeof Worker !== 'undefined'){ parallelPane.startTime = performance.now(); const w = new Worker(workerUrl); w.postMessage({ cmd: 'sort', array: baseArray.slice() }); w.onmessage = (e)=>{ parallelPane.arr = e.data.sorted.map(v=>v); parallelPane.elapsed = performance.now() - parallelPane.startTime; parallelPane.completed = true; renderStatic(); updateMetrics(); w.terminate(); }; w.onerror = ()=>{ parallelPane.arr = baseArray.slice().sort((x,y)=>x-y); parallelPane.completed = true; renderStatic(); updateMetrics(); }; } else { parallelPane.startTime = performance.now(); parallelPane.arr = baseArray.slice().sort((x,y)=>x-y); parallelPane.elapsed = performance.now() - parallelPane.startTime; parallelPane.completed = true; } } renderStatic(); updateMetrics(); });

    playBtn.addEventListener('click', ()=> play());
    stepBtn.addEventListener('click', ()=> step());
    randBtn.addEventListener('click', ()=>{ baseArray = randomArray(Number(sizeEl.value)); buildPanes(); });
    window.addEventListener('resize', ()=>{ renderStatic(); });
    buildPanes(); renderStatic(); updateMetrics();
  })();

  /* --- demo.js (merged) --- */
  (function Demo(){
    const quickSort = window.quickSort;
    const quickSortInPlace = window.quickSortInPlace;
    const quickSortInPlaceIterative = window.quickSortInPlaceIterative;
    const introSort = window.introSort;
  const bubbleSort = window.bubbleSort;

    if (!quickSort || !quickSortInPlace || !quickSortInPlaceIterative || !introSort) {
      console.warn('Production quicksort implementations not found - demo will not work until dist/quicksort.browser.js is included.');
      return;
    }

    const input = document.getElementById('nums');
    const out = document.getElementById('out');
    const outInfo = document.getElementById('out-info');
    const outError = document.getElementById('out-error');
    const run = document.getElementById('run');
    const clearBtn = document.getElementById('clear');
    const algSelect = document.getElementById('alg-select');

    function parseNumbers(text) { if (!text) return []; const parts = text.split(',').map(s=>s.trim()).filter(Boolean); return parts.map((p, idx) => { const n = Number(p); if (Number.isNaN(n)) throw new Error('Invalid number at position ' + (idx+1) + ': "' + p + '"'); return n; }); }
    function previewArray(arr, max=200){ if (arr.length <= max) return JSON.stringify(arr); return JSON.stringify(arr.slice(0, max)) + ` ... (showing ${max} of ${arr.length})`; }

    clearBtn.addEventListener('click', ()=>{ input.value = ''; out.textContent = '---'; outInfo.textContent = 'Time: - | Count: -'; outError.textContent = ''; });

    run.addEventListener('click', ()=>{
      outError.textContent = '';
      try {
        // validate input pattern (requires comma-separated numbers)
        if (input && !input.checkValidity()) {
          throw new Error(input.title || 'Please enter numbers separated by commas.');
        }
        const text = input.value.trim();
        const arr = parseNumbers(text);
        if (arr.length > 200000) throw new Error('Input too large for browser demo (max 200k items)');
        const alg = algSelect.value;
        const t0 = performance.now();
        let result;
        if (alg === 'quick') result = quickSort(arr);
        else if (alg === 'bubble') result = bubbleSort(arr);
        else if (alg === 'inplace') result = quickSortInPlace(arr.slice());
        else if (alg === 'inplace-iterative') result = quickSortInPlaceIterative(arr.slice());
        else if (alg === 'intro') result = introSort(arr.slice());
        else if (alg === 'parallel') {
          const w = new Worker(workerUrl);
          out.textContent = 'Sorting (worker)...';
          w.postMessage({ cmd:'sort', array: arr });
          w.onmessage = (e) => { const t1 = performance.now(); const sorted = e.data.sorted || []; out.textContent = 'Sorted: ' + previewArray(sorted, 200); outInfo.textContent = `Time: ${(t1-t0).toFixed(3)} ms | Count: ${sorted.length}`; w.terminate(); };
          w.onerror = (err) => { outError.textContent = 'Worker error: ' + err.message; w.terminate(); };
          return;
        } else result = quickSort(arr);
        const t1 = performance.now(); out.textContent = 'Sorted: ' + previewArray(result, 200); outInfo.textContent = `Time: ${(t1-t0).toFixed(3)} ms | Count: ${result.length}`;
      } catch (e) { outError.textContent = e && e.message ? e.message : String(e); }
    });
  })();

})();
