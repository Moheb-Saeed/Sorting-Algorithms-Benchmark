const { quickSort, quickSortInPlace, quickSortInPlaceIterative } = require('../src/quickSort');
const { introSort, bubbleSort } = require('../src/sortingAlgorithms');

function arraysEqual(a, b) {
  return a.length === b.length && a.every((v, i) => v === b[i]);
}

test('quickSort basic', () => {
  const input = [5, 3, 8, 1, 2, 7, 4, 6];
  const expected = [1,2,3,4,5,6,7,8];
  const out = quickSort(input);
  expect(arraysEqual(out, expected)).toBe(true);
  // original shouldn't be mutated
  expect(arraysEqual(input, [5,3,8,1,2,7,4,6])).toBe(true);
});

test('quickSort duplicates', () => {
  const input = [3,1,2,3,3,0];
  const expected = [0,1,2,3,3,3];
  expect(arraysEqual(quickSort(input), expected)).toBe(true);
});

test('quickSort strings', () => {
  const input = ['b','a','d','c'];
  const expected = ['a','b','c','d'];
  expect(arraysEqual(quickSort(input), expected)).toBe(true);
});

test('quickSort comparator', () => {
  const input = [1,2,3,4];
  const expected = [4,3,2,1];
  const out = quickSort(input, (a,b)=> b - a);
  expect(arraysEqual(out, expected)).toBe(true);
});

test('quickSortInPlaceIterative basic', () => {
  const input = [5,3,8,1,2,7,4,6];
  const expected = [1,2,3,4,5,6,7,8];
  const out = quickSortInPlaceIterative(input.slice());
  expect(arraysEqual(out, expected)).toBe(true);
});

test('introSort basic', () => {
  const input = [5,3,8,1,2,7,4,6];
  const expected = [1,2,3,4,5,6,7,8];
  const out = introSort(input.slice());
  expect(arraysEqual(out, expected)).toBe(true);
});

test('quickSortInPlace basic', () => {
  const input = [5,3,8,1,2,7,4,6];
  const expected = [1,2,3,4,5,6,7,8];
  const out = quickSortInPlace(input);
  expect(arraysEqual(out, expected)).toBe(true);
  // should mutate original
  expect(arraysEqual(input, expected)).toBe(true);
});

test('sorted and reversed', () => {
  const sorted = Array.from({length: 100}, (_,i)=> i);
  expect(arraysEqual(quickSort(sorted), sorted)).toBe(true);
  expect(arraysEqual(quickSortInPlace(sorted.slice()), sorted)).toBe(true);
  const rev = sorted.slice().reverse();
  expect(arraysEqual(quickSort(rev), sorted)).toBe(true);
  expect(arraysEqual(quickSortInPlace(rev.slice()), sorted)).toBe(true);
});

test('many duplicates', () => {
  const arr = [];
  for (let i = 0; i < 100; i++) arr.push(i % 5);
  const expected = arr.slice().sort((a,b)=> a-b);
  expect(arraysEqual(quickSort(arr), expected)).toBe(true);
  expect(arraysEqual(quickSortInPlace(arr.slice()), expected)).toBe(true);
});

test('empty and single', () => {
  expect(arraysEqual(quickSort([]), [])).toBe(true);
  expect(arraysEqual(quickSort([1]), [1])).toBe(true);
  expect(arraysEqual(quickSortInPlace([]), [])).toBe(true);
  expect(arraysEqual(quickSortInPlace([2]), [2])).toBe(true);
});

test('large random dataset', () => {
  const N = 10000;
  const arr = new Array(N);
  for (let i = 0; i < N; i++) arr[i] = Math.floor(Math.random() * 1000000);

  function isSorted(a){ for (let i=1;i<a.length;i++) if (a[i-1] > a[i]) return false; return true; }

  const out1 = quickSort(arr);
  expect(isSorted(out1)).toBe(true);

  const in1 = arr.slice();
  quickSortInPlace(in1);
  expect(isSorted(in1)).toBe(true);

  const in2 = arr.slice();
  quickSortInPlaceIterative(in2);
  expect(isSorted(in2)).toBe(true);

  expect(out1.length).toBe(in1.length);
});

test('invalid input checks', () => {
  expect(() => quickSort(null)).toThrow();
  expect(() => quickSortInPlace({})).toThrow();
});
