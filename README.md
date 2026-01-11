# Sorting Algorithms Benchmark

## Project Overview

This repository provides several JavaScript sorting implementations (non-mutating and in-place QuickSort, iterative variants, Introsort, and Bubble Sort for comparison), a browser-based visualization/benchmark UI, and a minimal Node.js REST endpoint for sorting arrays.

The project demonstrates performance optimization techniques including pivot selection strategies, recursion minimization, memory allocation reduction, and visual algorithm comparison tools.

## Technologies Used

- **JavaScript (ES6)** – Core algorithm implementations
- **Node.js** – Built-in `http` module for the REST API
- **HTML5 Canvas** – Real-time algorithm visualizations
- **Jest** – Unit testing framework
- **http-server** – Development server for static assets

## Features

- **Multiple sorting algorithms:**
  - `quickSort` (non-mutating, returns new sorted array)
  - `quickSortInPlace` (in-place, stack-conscious recursion)
  - `quickSortInPlaceIterative` (explicit stack-based, no recursion)
  - `introSort` (QuickSort with HeapSort fallback for worst-case guarantees)
  - `bubbleSort` (simple comparison sort for teaching/comparison)

- **Browser UI with:**
  - Real-time algorithm visualization with split canvas (one pane per selected algorithm)
  - Interactive controls for array size, speed, and algorithm selection
  - Performance metrics display (operations count, elapsed time)
  - Step-by-step or continuous animation modes

- **Node.js REST API:**
  - Simple HTTP endpoint: `POST /sort`
  - Accepts JSON: `{ "array": [...], "algorithm": "copy"|"inplace"|"iterative"|"intro"|"bubble" }`
  - Returns sorted array and timing information

- **Comprehensive testing:**
  - Unit tests for correctness on various inputs (duplicates, random sets, edge cases)
  - Validation of non-mutating vs. in-place behavior
  - Custom comparator support

## The Process

1. **Algorithm Implementation** – Developed multiple QuickSort variants in `src/quicksort.js` with focus on:
   - Median-of-three pivot selection to avoid pathological cases
   - Insertion sort cutoff (16 elements) to reduce recursion depth
   - Tail-call elimination to minimize stack usage
   - Single-copy strategy for non-mutating API (reduces memory churn vs. allocating multiple partitions)

2. **Bubble Sort Addition** – Implemented simple bubble sort as a teaching tool and performance comparison baseline.

3. **Browser UI Development** – Built interactive visualization using:
   - HTML5 Canvas with dynamic pane splitting (canvas width divided by number of selected algorithms)
   - Operation recording during sort execution
   - Smooth animation and metrics display

4. **REST API** – Created minimal Node.js server to expose sorting functions over HTTP.

## Testing

Run the Jest test suite:

```bash
npm install
npm test
```

Tests validate:
- Correctness on various input patterns (sorted, reversed, duplicates, random)
- Non-mutating behavior (input array unchanged)
- In-place behavior (input array modified)
- Edge cases (empty arrays, single elements)
- Custom comparators and invalid inputs

Example test output:
```
PASS  tests/quicksort.test.js
  ✓ quickSort basic
  ✓ quickSort duplicates
  ✓ quickSort strings
  ✓ quickSort comparator
  ✓ quickSortInPlace basic
  ✓ introSort basic
  ✓ large random dataset
  ...12 passed
```

## Running the Project

### Start the REST API Server

```bash
npm start
```

Runs `server.js` on port `3000` by default. Example POST request:

```bash
curl -X POST http://localhost:3000/sort \
  -H "Content-Type: application/json" \
  -d '{"array": [5,3,8,1,2], "algorithm": "copy"}'
```

Response:
```json
{
  "sorted": [1,2,3,5,8],
  "algorithm": "copy",
  "timeMs": 0.25
}
```

### Serve the Browser Demo

```bash
npm run serve
```

Opens a local static server (http-server). Visit `http://localhost:8080` (or shown port) and open `index.html` to:
- Enter comma-separated numbers (e.g., `5,3,8,1,2`)
- Select sorting algorithm from dropdown
- Click "Sort" to see results and timing
- Use visualization tab to compare multiple algorithms side-by-side with animated canvas rendering

## Key Lessons Learned

- **Pivot Selection is Critical:** Median-of-three and more advanced strategies (like Tukey's ninther for large partitions) drastically improve performance on adversarial inputs (sorted, reverse-sorted, many duplicates).

- **Minimize Memory Allocations:** A non-mutating API can still be efficient by performing a single array copy and then sorting in-place, reducing the overhead of creating multiple intermediate partition arrays.

- **Cutoff to Simpler Sorts:** Using insertion sort for small partitions (< 16 elements) eliminates recursion overhead and is faster in practice due to cache locality and fewer comparisons.

- **Tail-Call Elimination:** Recursing on the smaller partition first and using a loop for the larger one reduces stack depth, making QuickSort more robust on large datasets.

- **Visual Learning is Powerful:** Seeing multiple algorithms animate in parallel on the same dataset builds intuition about their relative performance and helps identify where algorithmic complexity becomes visible.

- **Test Edge Cases Thoroughly:** Duplicates, sorted inputs, and small arrays are common corner cases that break naive implementations; systematic testing catches these early.

---

For questions or contributions, feel free to extend with additional sorting algorithms or visualization features!
