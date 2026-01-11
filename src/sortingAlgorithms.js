// Sorting algorithms (non-quicksort ones)

// Introsort: QuickSort with HeapSort fallback for worst-case guarantees
function introSort(arr, comparator = (a,b)=> (a===b?0:(a<b?-1:1))) {
  if (!Array.isArray(arr)) throw new TypeError('Input must be an array');
  if (typeof comparator !== 'function') throw new TypeError('Comparator must be a function');
  const n = arr.length; if (n <= 1) return arr;
  const CUTOFF = 16;
  function insertionSortRange(left, right) { for (let i = left + 1; i <= right; i++) { const key = arr[i]; let j = i - 1; while (j >= left && comparator(arr[j], key) > 0) { arr[j + 1] = arr[j]; j--; } arr[j + 1] = key; } }
  function heapSortRange(left, right) {
    const size = right - left + 1;
    function siftDown(start, end) { let root = start; while (true) { let child = 2 * root + 1; if (child > end) break; let swapIdx = root; if (comparator(arr[left + swapIdx], arr[left + child]) < 0) swapIdx = child; if (child + 1 <= end && comparator(arr[left + swapIdx], arr[left + child + 1]) < 0) swapIdx = child + 1; if (swapIdx === root) return; const tmp = arr[left + root]; arr[left + root] = arr[left + swapIdx]; arr[left + swapIdx] = tmp; root = swapIdx; } }
    for (let start = Math.floor((size - 2) / 2); start >= 0; start--) siftDown(start, size - 1);
    for (let end = size - 1; end > 0; end--) { const tmp = arr[left + end]; arr[left + end] = arr[left]; arr[left] = tmp; siftDown(0, end - 1); }
  }
  function partition(left, right) {
    const mid = Math.floor((left + right) / 2);
    if (comparator(arr[mid], arr[left]) < 0) { const t = arr[mid]; arr[mid] = arr[left]; arr[left] = t; }
    if (comparator(arr[right], arr[left]) < 0) { const t = arr[right]; arr[right] = arr[left]; arr[left] = t; }
    if (comparator(arr[right], arr[mid]) < 0) { const t = arr[right]; arr[right] = arr[mid]; arr[mid] = t; }
    const pivot = arr[mid]; const tmpMid = arr[mid]; arr[mid] = arr[right - 1]; arr[right - 1] = tmpMid;
    let i = left, j = right - 1; const maxIter = (right - left + 1) * 4 + 100; let iter = 0;
    while (true) {
      while (true) { const c = comparator(arr[++i], pivot); if (typeof c !== 'number' || Number.isNaN(c)) throw new TypeError('Comparator must return a number'); if (c >= 0) break; if (++iter > maxIter) break; }
      while (true) { const c2 = comparator(arr[--j], pivot); if (typeof c2 !== 'number' || Number.isNaN(c2)) throw new TypeError('Comparator must return a number'); if (c2 <= 0) break; if (++iter > maxIter) break; }
      if (i >= j || iter > maxIter) break; const t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    const t2 = arr[i]; arr[i] = arr[right - 1]; arr[right - 1] = t2; return i;
  }
  function introsortUtil(left, right, depthLimit) {
    while (right - left + 1 > CUTOFF) {
      if (depthLimit === 0) { heapSortRange(left, right); return; }
      depthLimit--; const p = partition(left, right);
      if (p - left < right - p) { introsortUtil(left, p - 1, depthLimit); left = p + 1; } else { introsortUtil(p + 1, right, depthLimit); right = p - 1; }
    }
    if (left < right) insertionSortRange(left, right);
  }
  const maxDepth = Math.floor(Math.log2(n)) * 2; introsortUtil(0, n - 1, maxDepth); return arr;
}

// Bubble sort (non-mutating)
function bubbleSort(arr, comparator = (a,b)=> (a===b?0:(a<b?-1:1))) {
  if (!Array.isArray(arr)) throw new TypeError('Input must be an array');
  if (typeof comparator !== 'function') throw new TypeError('Comparator must be a function');
  const out = arr.slice(); const n = out.length; if (n <= 1) return out;
  for (let i = 0; i < n - 1; i++) { let swapped = false; for (let j = 0; j < n - 1 - i; j++) { const c = comparator(out[j], out[j + 1]); if (typeof c !== 'number' || Number.isNaN(c)) throw new TypeError('Comparator must return a number'); if (c > 0) { const t = out[j]; out[j] = out[j + 1]; out[j + 1] = t; swapped = true; } } if (!swapped) break; }
  return out;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { introSort, bubbleSort };
}

if (typeof window !== 'undefined') {
  try { window.introSort = introSort; window.bubbleSort = bubbleSort; } catch (e) {}
}

