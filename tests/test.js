const assert = require('assert');
const { quickSort, quickSortInPlace, quickSortInPlaceIterative } = require('../src/quickSort');
const { introSort, bubbleSort } = require('../src/sortingAlgorithms');

function arraysEqual(a, b) {
  return a.length === b.length && a.every((v, i) => v === b[i]);
}

// Happy path tests
(function testQuickSortBasic() {
  const input = [5, 3, 8, 1, 2, 7, 4, 6];
  const expected = [1,2,3,4,5,6,7,8];
  const out = quickSort(input);
  assert(arraysEqual(out, expected), 'quickSort basic failed');
  // original shouldn't be mutated
  assert(arraysEqual(input, [5,3,8,1,2,7,4,6]), 'quickSort mutated input');
  console.log('quickSort basic passed');
})();

(function testQuickSortDuplicates() {
  const input = [3,1,2,3,3,0];
  const expected = [0,1,2,3,3,3];
  const out = quickSort(input);
  assert(arraysEqual(out, expected), 'quickSort duplicates failed');
  console.log('quickSort duplicates passed');
})();

(function testQuickSortStrings() {
  const input = ['b','a','d','c'];
  const expected = ['a','b','c','d'];
  const out = quickSort(input);
  assert(arraysEqual(out, expected), 'quickSort strings failed');
  console.log('quickSort strings passed');
})();

(function testQuickSortComparator() {
  const input = [1,2,3,4];
  const expected = [4,3,2,1];
  const out = quickSort(input, (a,b)=> b - a);
  assert(arraysEqual(out, expected), 'quickSort comparator failed');
  console.log('quickSort comparator passed');
})();

(function testQuickSortInPlaceIterative() {
  const input = [5,3,8,1,2,7,4,6];
  const expected = [1,2,3,4,5,6,7,8];
  const out = quickSortInPlaceIterative(input.slice());
  assert(arraysEqual(out, expected), 'quickSortInPlaceIterative basic failed');
  console.log('quickSortInPlaceIterative basic passed');
})();

(function testIntroSortBasic() {
  const input = [5,3,8,1,2,7,4,6];
  const expected = [1,2,3,4,5,6,7,8];
  const out = introSort(input.slice());
  assert(arraysEqual(out, expected), 'introSort basic failed');
  console.log('introSort basic passed');
})();

(function testQuickSortInPlace() {
  const input = [5,3,8,1,2,7,4,6];
  const expected = [1,2,3,4,5,6,7,8];
  const out = quickSortInPlace(input);
  assert(arraysEqual(out, expected), 'quickSortInPlace basic failed');
  // should mutate original
  assert(arraysEqual(input, expected), 'quickSortInPlace did not mutate input');
  console.log('quickSortInPlace basic passed');
})();

(function testSortedAndReversed() {
  const sorted = Array.from({length: 100}, (_,i)=> i);
  assert(arraysEqual(quickSort(sorted), sorted), 'quickSort sorted input failed');
  assert(arraysEqual(quickSortInPlace(sorted.slice()), sorted), 'quickSortInPlace sorted input failed');
  const rev = sorted.slice().reverse();
  assert(arraysEqual(quickSort(rev), sorted), 'quickSort reversed input failed');
  assert(arraysEqual(quickSortInPlace(rev.slice()), sorted), 'quickSortInPlace reversed input failed');
  console.log('sorted and reversed passed');
})();

(function testManyDuplicates() {
  const arr = [];
  for (let i = 0; i < 100; i++) arr.push(i % 5);
  const expected = arr.slice().sort((a,b)=> a-b);
  assert(arraysEqual(quickSort(arr), expected), 'quickSort duplicates large failed');
  assert(arraysEqual(quickSortInPlace(arr.slice()), expected), 'quickSortInPlace duplicates large failed');
  console.log('many duplicates passed');
})();

// Edge cases
(function testEmptyAndSingle() {
  assert(arraysEqual(quickSort([]), []), 'empty array failed');
  assert(arraysEqual(quickSort([1]), [1]), 'single element failed');
  assert(arraysEqual(quickSortInPlace([]), []), 'inPlace empty failed');
  assert(arraysEqual(quickSortInPlace([2]), [2]), 'inPlace single failed');
  console.log('empty and single passed');
})();

(function testLargeRandomDataset() {
  // moderate-size test to keep runtime reasonable in CI
  const N = 10000;
  const arr = new Array(N);
  for (let i = 0; i < N; i++) arr[i] = Math.floor(Math.random() * 100000);

  // helper to verify sorted and multiset equality
  function isSorted(a, comp) {
    for (let i = 1; i < a.length; i++) if ((comp || ((x,y)=> x - y))(a[i-1], a[i]) > 0) return false;
    return true;
  }

  // non-mutating
  const out1 = quickSort(arr);
  assert(isSorted(out1), 'quickSort large not sorted');

  // in-place recursive
  const in1 = arr.slice();
  quickSortInPlace(in1);
  assert(isSorted(in1), 'quickSortInPlace large not sorted');

  // in-place iterative
  const in2 = arr.slice();
  quickSortInPlaceIterative(in2);
  assert(isSorted(in2), 'quickSortInPlaceIterative large not sorted');

  // ensure same multiset sizes
  assert(out1.length === in1.length && in1.length === in2.length, 'length mismatch large');
  console.log('large random dataset passed');
})();

(function testInvalidInput() {
  let threw = false;
  try { quickSort(null); } catch (e) { threw = true; }
  assert(threw, 'did not throw on null input');
  threw = false;
  try { quickSort([], 'notafn'); } catch (e) { threw = true; }
  assert(threw, 'did not throw on invalid comparator');
  console.log('invalid input checks passed');
})();

console.log('All tests passed');
