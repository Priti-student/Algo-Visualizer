export function generateDataset(size = 14, preset = 'random', maxVal = 95) {
  const safeSize = Math.max(5, Math.min(32, Number(size) || 14));
  const minVal = 10;
  const range = Math.max(20, maxVal - minVal);

  if (preset === 'sorted') {
    return Array.from({ length: safeSize }, (_, i) =>
      Math.round(minVal + (i / (safeSize - 1 || 1)) * range)
    );
  }

  if (preset === 'reversed') {
    return Array.from({ length: safeSize }, (_, i) =>
      Math.round(minVal + ((safeSize - 1 - i) / (safeSize - 1 || 1)) * range)
    );
  }

  if (preset === 'nearly-sorted') {
    const arr = Array.from({ length: safeSize }, (_, i) =>
      Math.round(minVal + (i / (safeSize - 1 || 1)) * range)
    );
    const swaps = Math.max(1, Math.floor(safeSize / 4));
    for (let s = 0; s < swaps; s++) {
      const i = Math.floor(Math.random() * (safeSize - 1));
      [arr[i], arr[i + 1]] = [arr[i + 1], arr[i]];
    }
    return arr;
  }

  return Array.from({ length: safeSize }, () =>
    Math.floor(Math.random() * range) + minVal
  );
}

export function parseCustomArray(text) {
  const nums = text
    .split(/[\s,]+/)
    .map((token) => Number(token.trim()))
    .filter((n) => Number.isFinite(n) && n > 0 && n <= 999);
  return nums.length >= 2 ? nums.slice(0, 32) : null;
}

function createStep({
  array,
  comparing = [],
  swapping = [],
  sorted = [],
  pivot = null,
  found = null,
  comparisons = 0,
  swaps = 0,
  message = '',
}) {
  return {
    array: [...array],
    comparing,
    swapping,
    sorted: [...sorted],
    pivot,
    found,
    comparisons,
    swaps,
    message,
  };
}

export function generateAlgorithmSteps(algorithmId, inputArray, target = null) {
  const base = inputArray.length ? [...inputArray] : [42, 18, 67, 29, 84, 15];

  if (algorithmId === 'bubble-sort') {
    const a = [...base];
    const sorted = [];
    const steps = [
      createStep({ array: a, message: 'Initial array loaded. Ready to start Bubble Sort.' }),
    ];
    let comparisons = 0;
    let swaps = 0;

    for (let i = 0; i < a.length; i++) {
      let swapped = false;
      for (let j = 0; j < a.length - i - 1; j++) {
        comparisons++;
        steps.push(
          createStep({
            array: a,
            comparing: [j, j + 1],
            sorted,
            comparisons,
            swaps,
            message: `Comparing index ${j} (${a[j]}) and ${j + 1} (${a[j + 1]})`,
          })
        );
        if (a[j] > a[j + 1]) {
          [a[j], a[j + 1]] = [a[j + 1], a[j]];
          swaps++;
          swapped = true;
          steps.push(
            createStep({
              array: a,
              swapping: [j, j + 1],
              sorted,
              comparisons,
              swaps,
              message: `Swapped ${a[j + 1]} and ${a[j]}`,
            })
          );
        }
      }
      sorted.push(a.length - i - 1);
      if (!swapped) {
        for (let k = 0; k < a.length - i - 1; k++) sorted.push(k);
        steps.push(
          createStep({
            array: a,
            sorted: Array.from(new Set(sorted)),
            comparisons,
            swaps,
            message: 'Early exit triggered — no swaps in this pass.',
          })
        );
        break;
      }
    }
    steps.push(
      createStep({
        array: a,
        sorted: a.map((_, idx) => idx),
        comparisons,
        swaps,
        message: 'Bubble Sort completed.',
      })
    );
    return steps;
  }

  if (algorithmId === 'insertion-sort') {
    const a = [...base];
    const steps = [
      createStep({ array: a, sorted: [0], message: 'Initial array loaded. Element 0 is trivially sorted.' }),
    ];
    let comparisons = 0;
    let swaps = 0;

    for (let i = 1; i < a.length; i++) {
      const key = a[i];
      let j = i - 1;
      steps.push(
        createStep({
          array: a,
          pivot: i,
          sorted: Array.from({ length: i }, (_, k) => k),
          comparisons,
          swaps,
          message: `Selecting key ${key} at index ${i}`,
        })
      );
      while (j >= 0) {
        comparisons++;
        steps.push(
          createStep({
            array: a,
            comparing: [j, j + 1],
            pivot: j + 1,
            sorted: Array.from({ length: i }, (_, k) => k),
            comparisons,
            swaps,
            message: `Comparing ${a[j]} > ${key}`,
          })
        );
        if (a[j] > key) {
          a[j + 1] = a[j];
          a[j] = key;
          swaps++;
          steps.push(
            createStep({
              array: a,
              swapping: [j, j + 1],
              pivot: j,
              sorted: Array.from({ length: i + 1 }, (_, k) => k),
              comparisons,
              swaps,
              message: `Shifted ${a[j + 1]} right to insert ${key}`,
            })
          );
          j--;
        } else {
          break;
        }
      }
    }
    steps.push(
      createStep({
        array: a,
        sorted: a.map((_, idx) => idx),
        comparisons,
        swaps,
        message: 'Insertion Sort completed.',
      })
    );
    return steps;
  }

  if (algorithmId === 'quick-sort') {
    const a = [...base];
    const sortedSet = new Set();
    const steps = [
      createStep({ array: a, message: 'Initial array loaded. Ready to start Quick Sort.' }),
    ];
    let comparisons = 0;
    let swaps = 0;

    const partition = (lo, hi) => {
      const pivotVal = a[hi];
      let i = lo;
      steps.push(
        createStep({
          array: a,
          pivot: hi,
          sorted: Array.from(sortedSet),
          comparisons,
          swaps,
          message: `Partitioning [${lo}..${hi}] with pivot ${pivotVal}`,
        })
      );
      for (let j = lo; j < hi; j++) {
        comparisons++;
        steps.push(
          createStep({
            array: a,
            comparing: [j, hi],
            pivot: hi,
            sorted: Array.from(sortedSet),
            comparisons,
            swaps,
            message: `Comparing ${a[j]} with pivot ${pivotVal}`,
          })
        );
        if (a[j] <= pivotVal) {
          if (i !== j) {
            [a[i], a[j]] = [a[j], a[i]];
            swaps++;
            steps.push(
              createStep({
                array: a,
                swapping: [i, j],
                pivot: hi,
                sorted: Array.from(sortedSet),
                comparisons,
                swaps,
                message: `Swapped index ${i} (${a[i]}) and ${j} (${a[j]})`,
              })
            );
          }
          i++;
        }
      }
      if (i !== hi) {
        [a[i], a[hi]] = [a[hi], a[i]];
        swaps++;
        steps.push(
          createStep({
            array: a,
            swapping: [i, hi],
            pivot: i,
            sorted: Array.from(sortedSet),
            comparisons,
            swaps,
            message: `Placed pivot ${pivotVal} at final index ${i}`,
          })
        );
      }
      sortedSet.add(i);
      return i;
    };

    const sort = (lo, hi) => {
      if (lo < hi) {
        const p = partition(lo, hi);
        sort(lo, p - 1);
        sort(p + 1, hi);
      } else if (lo === hi) {
        sortedSet.add(lo);
      }
    };

    sort(0, a.length - 1);
    steps.push(
      createStep({
        array: a,
        sorted: a.map((_, idx) => idx),
        comparisons,
        swaps,
        message: 'Quick Sort completed.',
      })
    );
    return steps;
  }

  // Binary Search (sorts array first so invariant holds)
  const a = [...base].sort((x, y) => x - y);
  const searchTarget =
    target !== null && Number.isFinite(Number(target))
      ? Number(target)
      : a[Math.floor(a.length * 0.65)];

  const steps = [
    createStep({
      array: a,
      message: `Sorted array prepared. Searching for target ${searchTarget}.`,
    }),
  ];
  let lo = 0;
  let hi = a.length - 1;
  let comparisons = 0;

  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    comparisons++;
    const activeRange = [];
    for (let k = lo; k <= hi; k++) activeRange.push(k);

    steps.push(
      createStep({
        array: a,
        comparing: [lo, hi],
        pivot: mid,
        comparisons,
        message: `Checking midpoint index ${mid} (value ${a[mid]}) in range [${lo}..${hi}]`,
      })
    );

    if (a[mid] === searchTarget) {
      steps.push(
        createStep({
          array: a,
          found: mid,
          sorted: [mid],
          comparisons,
          message: `Target ${searchTarget} found at index ${mid}!`,
        })
      );
      return steps;
    }

    if (a[mid] < searchTarget) {
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }

  steps.push(
    createStep({
      array: a,
      comparisons,
      message: `Target ${searchTarget} not found in array.`,
    })
  );
  return steps;
}
