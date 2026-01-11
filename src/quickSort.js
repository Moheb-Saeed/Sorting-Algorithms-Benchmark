// QuickSort implementations with comparator support

const defaultComparator = (a, b) => a === b ? 0 : (a < b ? -1 : 1);

const validateArray = (arr) => {
  if (!Array.isArray(arr)) throw new TypeError('Input must be an array');
};

const validateComparator = (comp) => {
  if (typeof comp !== 'function') throw new TypeError('Comparator must be a function');
};

// Median-of-three pivot selection
const getMedianPivot = (arr, left, right, comparator) => {
  const mid = Math.floor((left + right) / 2);
  const [a, b, c] = [arr[left], arr[mid], arr[right]];
  
  if (comparator(a, b) <= 0) {
    return comparator(b, c) <= 0 ? b : (comparator(a, c) <= 0 ? c : a);
  }
  return comparator(a, c) <= 0 ? a : (comparator(b, c) <= 0 ? c : b);
};

// Insertion sort for small partitions
const insertionSort = (arr, left, right, comparator) => {
  for (let i = left + 1; i <= right; i++) {
    const key = arr[i];
    let j = i - 1;
    while (j >= left && comparator(arr[j], key) > 0) {
      arr[j + 1] = arr[j];
      j--;
    }
    arr[j + 1] = key;
  }
};

// Swap helper
const swap = (arr, i, j) => {
  [arr[i], arr[j]] = [arr[j], arr[i]];
};

// ============================================================================
// NON-MUTATING QUICKSORT
// ============================================================================
function quickSort(arr, comparator = defaultComparator) {
  validateArray(arr);
  validateComparator(comparator);
  
  const n = arr.length;
  if (n <= 1) return arr.slice();
  
  // Optimize small arrays and avoid deep recursion on large arrays
  if (n < 10 || n > 10000) {
    return arr.slice().sort((a, b) => comparator(a, b));
  }

  const pivot = getMedianPivot(arr, 0, n - 1, comparator);
  const partitions = { less: [], equal: [], greater: [] };

  for (const el of arr) {
    const cmp = comparator(el, pivot);
    if (typeof cmp !== 'number' || Number.isNaN(cmp)) {
      throw new TypeError('Comparator must return a number');
    }
    
    if (cmp < 0) partitions.less.push(el);
    else if (cmp > 0) partitions.greater.push(el);
    else partitions.equal.push(el);
  }

  return [
    ...quickSort(partitions.less, comparator),
    ...partitions.equal,
    ...quickSort(partitions.greater, comparator)
  ];
}

// ============================================================================
// IN-PLACE QUICKSORT (RECURSIVE)
// ============================================================================
function quickSortInPlace(arr, comparator = defaultComparator) {
  validateArray(arr);
  validateComparator(comparator);

  const CUTOFF = 16;
  const MAX_ITER = 10000;

  const partition = (left, right) => {
    const mid = Math.floor((left + right) / 2);
    
    // Median-of-three ordering
    if (comparator(arr[mid], arr[left]) < 0) swap(arr, mid, left);
    if (comparator(arr[right], arr[left]) < 0) swap(arr, right, left);
    if (comparator(arr[right], arr[mid]) < 0) swap(arr, right, mid);
    
    const pivotValue = arr[mid];
    swap(arr, mid, right - 1);
    
    let i = left;
    let j = right - 1;
    let iter = 0;

    while (true) {
      while (comparator(arr[++i], pivotValue) < 0 && iter++ < MAX_ITER);
      while (comparator(arr[--j], pivotValue) > 0 && iter++ < MAX_ITER);
      
      if (i >= j || iter > MAX_ITER) break;
      swap(arr, i, j);
    }
    
    swap(arr, i, right - 1);
    return i;
  };

  const sort = (left, right) => {
    while (left < right) {
      if (right - left + 1 <= CUTOFF) {
        insertionSort(arr, left, right, comparator);
        break;
      }
      
      const pivotIdx = partition(left, right);
      const leftSize = pivotIdx - 1 - left;
      const rightSize = right - pivotIdx - 1;
      
      // Recurse on smaller partition, tail-call optimize larger
      if (leftSize < rightSize) {
        sort(left, pivotIdx - 1);
        left = pivotIdx + 1;
      } else {
        sort(pivotIdx + 1, right);
        right = pivotIdx - 1;
      }
    }
  };

  sort(0, arr.length - 1);
  return arr;
}

// ============================================================================
// IN-PLACE QUICKSORT (ITERATIVE)
// ============================================================================
function quickSortInPlaceIterative(arr, comparator = defaultComparator) {
  validateArray(arr);
  validateComparator(comparator);
  
  if (arr.length <= 1) return arr;

  const CUTOFF = 16;
  const MAX_ITER = 10000;
  const stack = [0, arr.length - 1];

  while (stack.length) {
    const right = stack.pop();
    const left = stack.pop();
    
    if (left >= right) continue;
    
    if (right - left + 1 <= CUTOFF) {
      insertionSort(arr, left, right, comparator);
      continue;
    }

    // Median-of-three partition
    const mid = Math.floor((left + right) / 2);
    if (comparator(arr[mid], arr[left]) < 0) swap(arr, mid, left);
    if (comparator(arr[right], arr[left]) < 0) swap(arr, right, left);
    if (comparator(arr[right], arr[mid]) < 0) swap(arr, right, mid);
    
    const pivot = arr[mid];
    swap(arr, mid, right - 1);

    let i = left;
    let j = right - 1;
    let iter = 0;

    while (true) {
      while (comparator(arr[++i], pivot) < 0 && iter++ < MAX_ITER);
      while (comparator(arr[--j], pivot) > 0 && iter++ < MAX_ITER);
      
      if (i >= j || iter > MAX_ITER) break;
      swap(arr, i, j);
    }
    
    swap(arr, i, right - 1);

    // Push larger partition first (process smaller one next)
    const leftSize = i - 1 - left;
    const rightSize = right - i - 1;
    
    if (leftSize > rightSize) {
      stack.push(left, i - 1, i + 1, right);
    } else {
      stack.push(i + 1, right, left, i - 1);
    }
  }
  
  return arr;
}

// ============================================================================
// INTROSORT (QuickSort with HeapSort fallback)
// ============================================================================
function introSort(arr, comparator = defaultComparator) {
  validateArray(arr);
  validateComparator(comparator);

  const n = arr.length;
  if (n <= 1) return arr;

  const CUTOFF = 16;
  const MAX_ITER = 10000;

  const heapSortRange = (left, right) => {
    const size = right - left + 1;
    
    const siftDown = (start, end) => {
      let root = start;
      while (true) {
        const child = 2 * root + 1;
        if (child > end) break;
        
        let maxIdx = root;
        if (comparator(arr[left + maxIdx], arr[left + child]) < 0) maxIdx = child;
        if (child + 1 <= end && comparator(arr[left + maxIdx], arr[left + child + 1]) < 0) {
          maxIdx = child + 1;
        }
        
        if (maxIdx === root) return;
        swap(arr, left + root, left + maxIdx);
        root = maxIdx;
      }
    };

    // Build max-heap
    for (let start = Math.floor((size - 2) / 2); start >= 0; start--) {
      siftDown(start, size - 1);
    }
    
    // Extract elements from heap
    for (let end = size - 1; end > 0; end--) {
      swap(arr, left + end, left);
      siftDown(0, end - 1);
    }
  };

  const partition = (left, right) => {
    const mid = Math.floor((left + right) / 2);
    
    if (comparator(arr[mid], arr[left]) < 0) swap(arr, mid, left);
    if (comparator(arr[right], arr[left]) < 0) swap(arr, right, left);
    if (comparator(arr[right], arr[mid]) < 0) swap(arr, right, mid);
    
    const pivot = arr[mid];
    swap(arr, mid, right - 1);
    
    let i = left;
    let j = right - 1;
    let iter = 0;

    while (true) {
      while (comparator(arr[++i], pivot) < 0 && iter++ < MAX_ITER);
      while (comparator(arr[--j], pivot) > 0 && iter++ < MAX_ITER);
      
      if (i >= j || iter > MAX_ITER) break;
      swap(arr, i, j);
    }
    
    swap(arr, i, right - 1);
    return i;
  };

  const introsortUtil = (left, right, depthLimit) => {
    while (right - left + 1 > CUTOFF) {
      if (depthLimit === 0) {
        heapSortRange(left, right);
        return;
      }
      
      depthLimit--;
      const p = partition(left, right);
      
      // Recurse on smaller partition
      if (p - left < right - p) {
        introsortUtil(left, p - 1, depthLimit);
        left = p + 1;
      } else {
        introsortUtil(p + 1, right, depthLimit);
        right = p - 1;
      }
    }
    
    if (left < right) insertionSort(arr, left, right, comparator);
  };

  const maxDepth = Math.floor(Math.log2(n)) * 2;
  introsortUtil(0, n - 1, maxDepth);
  return arr;
}

// ============================================================================
// EXPORTS & BROWSER INTEGRATION
// ============================================================================
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    quickSort,
    quickSortInPlace,
    quickSortInPlaceIterative,
    introSort,
    defaultComparator,
  };
}

// Browser UI wiring
if (typeof window !== 'undefined') {
  Object.assign(window, {
    quickSort,
    quickSortInPlace,
    quickSortInPlaceIterative,
    introSort
  });

  const parseInput = (text) => {
    if (!text?.trim()) return [];
    const parts = text.split(',').map(s => s.trim()).filter(Boolean);
    return parts.every(p => !Number.isNaN(Number(p))) 
      ? parts.map(Number) 
      : parts;
  };

  const getElements = () => ({
    input: document.getElementById('nums') || document.getElementById('input'),
    run: document.getElementById('run'),
    output: document.getElementById('out') || document.getElementById('output'),
    algo: document.getElementById('alg-select') || document.getElementById('algo'),
    info: document.getElementById('out-info'),
    error: document.getElementById('out-error')
  });

  const sortAlgorithms = {
    quick: quickSort,
    copy: quickSort,
    inplace: quickSortInPlace,
    'inplace-iterative': quickSortInPlaceIterative,
    iterative: quickSortInPlaceIterative,
    intro: introSort,
    parallel: quickSort // Fallback for parallel option
  };

  document.addEventListener('DOMContentLoaded', () => {
    const el = getElements();
    if (!el.input || !el.run || !el.output || !el.algo) return;

    el.run.addEventListener('click', () => {
      try {
        if (el.error) el.error.textContent = '';
        
        const arr = parseInput(el.input.value);
        const sortFn = sortAlgorithms[el.algo.value] || quickSort;
        
        const t0 = performance.now();
        const result = sortFn(arr.slice());
        const t1 = performance.now();
        
        el.output.textContent = JSON.stringify(result);
        if (el.info) {
          el.info.textContent = `Time: ${(t1 - t0).toFixed(3)} ms | Count: ${result.length}`;
        }
      } catch (e) {
        const errorMsg = `Error: ${e?.message || String(e)}`;
        if (el.error) el.error.textContent = errorMsg;
        else if (el.output) el.output.textContent = errorMsg;
      }
    });
  });
}