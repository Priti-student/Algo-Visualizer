export const DATA_STRUCTURES = [
  {
    id: 'array',
    name: 'Array',
    shortDesc: 'Contiguous indexed elements',
    badge: 'O(1) access',
    accent: 'accent',
  },
  {
    id: 'linked-list',
    name: 'Linked List',
    shortDesc: 'Pointer-linked dynamic nodes',
    badge: 'O(1) insert',
    accent: 'cyan',
  },
  {
    id: 'stack',
    name: 'Stack',
    shortDesc: 'LIFO ordered collection',
    badge: 'Push / Pop',
    accent: 'amber',
  },
  {
    id: 'queue',
    name: 'Queue',
    shortDesc: 'FIFO scheduling buffer',
    badge: 'Enqueue',
    accent: 'emerald',
  },
  {
    id: 'tree',
    name: 'Binary Tree',
    shortDesc: 'Hierarchical branch nodes',
    badge: 'O(log n)',
    accent: 'cyan',
  },
  {
    id: 'graph',
    name: 'Graph',
    shortDesc: 'Vertices & weighted edges',
    badge: 'BFS / DFS',
    accent: 'rose',
  },
];

export const ALGORITHMS = [
  {
    id: 'bubble-sort',
    name: 'Bubble Sort',
    category: 'Sorting',
    dataStructure: 'array',
    timeComplexity: 'O(n²)',
    spaceComplexity: 'O(1)',
    description:
      'Repeatedly steps through the list, compares adjacent elements, and swaps them when they are in the wrong order.',
    defaultPrompt:
      'Sort the input array in ascending order using Bubble Sort with early termination optimization when a pass makes no swaps.',
    pseudocode: `procedure bubbleSort(A)
    n := length(A)
    for i := 0 to n - 1 do
        swapped := false
        for j := 0 to n - i - 2 do
            if A[j] > A[j + 1] then
                swap(A[j], A[j + 1])
                swapped := true
            end
        end
        if not swapped then
            break
        end
    end
end`,
    code: {
      python: `def bubble_sort(arr: list[int]) -> list[int]:
    a = arr.copy()
    n = len(a)
    for i in range(n):
        swapped = False
        for j in range(0, n - i - 1):
            if a[j] > a[j + 1]:
                a[j], a[j + 1] = a[j + 1], a[j]
                swapped = True
        if not swapped:
            break
    return a`,
      javascript: `export function bubbleSort(arr) {
  const a = [...arr];
  const n = a.length;
  for (let i = 0; i < n; i++) {
    let swapped = false;
    for (let j = 0; j < n - i - 1; j++) {
      if (a[j] > a[j + 1]) {
        [a[j], a[j + 1]] = [a[j + 1], a[j]];
        swapped = true;
      }
    }
    if (!swapped) break;
  }
  return a;
}`,
      cpp: `void bubbleSort(std::vector<int>& a) {
    int n = a.size();
    for (int i = 0; i < n; ++i) {
        bool swapped = false;
        for (int j = 0; j < n - i - 1; ++j) {
            if (a[j] > a[j + 1]) {
                std::swap(a[j], a[j + 1]);
                swapped = true;
            }
        }
        if (!swapped) break;
    }
}`,
      java: `public static void bubbleSort(int[] a) {
    int n = a.length;
    for (int i = 0; i < n; i++) {
        boolean swapped = false;
        for (int j = 0; j < n - i - 1; j++) {
            if (a[j] > a[j + 1]) {
                int tmp = a[j];
                a[j] = a[j + 1];
                a[j + 1] = tmp;
                swapped = true;
            }
        }
        if (!swapped) break;
    }
}`,
    },
  },
  {
    id: 'quick-sort',
    name: 'Quick Sort',
    category: 'Sorting',
    dataStructure: 'array',
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(log n)',
    description:
      'Divide-and-conquer sorting algorithm that partitions elements around a chosen pivot and recursively sorts sub-arrays.',
    defaultPrompt:
      'Partition the array around the last element as pivot using the Lomuto scheme and recursively sort both halves.',
    pseudocode: `procedure quickSort(A, low, high)
    if low < high then
        p := partition(A, low, high)
        quickSort(A, low, p - 1)
        quickSort(A, p + 1, high)
    end
end`,
    code: {
      python: `def quick_sort(arr: list[int]) -> list[int]:
    a = arr.copy()
    def _partition(lo: int, hi: int) -> int:
        pivot = a[hi]
        i = lo
        for j in range(lo, hi):
            if a[j] <= pivot:
                a[i], a[j] = a[j], a[i]
                i += 1
        a[i], a[hi] = a[hi], a[i]
        return i

    def _sort(lo: int, hi: int) -> None:
        if lo < hi:
            p = _partition(lo, hi)
            _sort(lo, p - 1)
            _sort(p + 1, hi)

    _sort(0, len(a) - 1)
    return a`,
      javascript: `export function quickSort(arr) {
  const a = [...arr];
  const partition = (lo, hi) => {
    const pivot = a[hi];
    let i = lo;
    for (let j = lo; j < hi; j++) {
      if (a[j] <= pivot) {
        [a[i], a[j]] = [a[j], a[i]];
        i++;
      }
    }
    [a[i], a[hi]] = [a[hi], a[i]];
    return i;
  };
  const sort = (lo, hi) => {
    if (lo < hi) {
      const p = partition(lo, hi);
      sort(lo, p - 1);
      sort(p + 1, hi);
    }
  };
  sort(0, a.length - 1);
  return a;
}`,
      cpp: `int partition(std::vector<int>& a, int lo, int hi) {
    int pivot = a[hi], i = lo;
    for (int j = lo; j < hi; ++j) {
        if (a[j] <= pivot) std::swap(a[i++], a[j]);
    }
    std::swap(a[i], a[hi]);
    return i;
}

void quickSort(std::vector<int>& a, int lo, int hi) {
    if (lo < hi) {
        int p = partition(a, lo, hi);
        quickSort(a, lo, p - 1);
        quickSort(a, p + 1, hi);
    }
}`,
      java: `private static int partition(int[] a, int lo, int hi) {
    int pivot = a[hi], i = lo;
    for (int j = lo; j < hi; j++) {
        if (a[j] <= pivot) {
            int t = a[i]; a[i] = a[j]; a[j] = t;
            i++;
        }
    }
    int t = a[i]; a[i] = a[hi]; a[hi] = t;
    return i;
}`,
    },
  },
  {
    id: 'insertion-sort',
    name: 'Insertion Sort',
    category: 'Sorting',
    dataStructure: 'array',
    timeComplexity: 'O(n²)',
    spaceComplexity: 'O(1)',
    description:
      'Builds the sorted array one item at a time by shifting larger elements rightward and inserting the current key.',
    defaultPrompt:
      'Use Insertion Sort to sort nearly-ordered data efficiently while tracking shifts and comparisons at each iteration.',
    pseudocode: `procedure insertionSort(A)
    for i := 1 to length(A) - 1 do
        key := A[i]
        j := i - 1
        while j >= 0 and A[j] > key do
            A[j + 1] := A[j]
            j := j - 1
        end
        A[j + 1] := key
    end
end`,
    code: {
      python: `def insertion_sort(arr: list[int]) -> list[int]:
    a = arr.copy()
    for i in range(1, len(a)):
        key = a[i]
        j = i - 1
        while j >= 0 and a[j] > key:
            a[j + 1] = a[j]
            j -= 1
        a[j + 1] = key
    return a`,
      javascript: `export function insertionSort(arr) {
  const a = [...arr];
  for (let i = 1; i < a.length; i++) {
    const key = a[i];
    let j = i - 1;
    while (j >= 0 && a[j] > key) {
      a[j + 1] = a[j];
      j--;
    }
    a[j + 1] = key;
  }
  return a;
}`,
      cpp: `void insertionSort(std::vector<int>& a) {
    for (int i = 1; i < (int)a.size(); ++i) {
        int key = a[i], j = i - 1;
        while (j >= 0 && a[j] > key) {
            a[j + 1] = a[j];
            --j;
        }
        a[j + 1] = key;
    }
}`,
      java: `public static void insertionSort(int[] a) {
    for (int i = 1; i < a.length; i++) {
        int key = a[i], j = i - 1;
        while (j >= 0 && a[j] > key) {
            a[j + 1] = a[j];
            j--;
        }
        a[j + 1] = key;
    }
}`,
    },
  },
  {
    id: 'binary-search',
    name: 'Binary Search',
    category: 'Searching',
    dataStructure: 'array',
    timeComplexity: 'O(log n)',
    spaceComplexity: 'O(1)',
    description:
      'Efficiently finds a target value within a sorted array by repeatedly halving the active search interval.',
    defaultPrompt:
      'Sort the input dataset first, then execute Binary Search to locate the target value while visualizing low, mid, and high pointers.',
    pseudocode: `function binarySearch(A, target)
    lo := 0
    hi := length(A) - 1
    while lo <= hi do
        mid := floor((lo + hi) / 2)
        if A[mid] == target then
            return mid
        elif A[mid] < target then
            lo := mid + 1
        else
            hi := mid - 1
        end
    end
    return -1
end`,
    code: {
      python: `def binary_search(arr: list[int], target: int) -> int:
    lo, hi = 0, len(arr) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if arr[mid] == target:
            return mid
        if arr[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1`,
      javascript: `export function binarySearch(arr, target) {
  let lo = 0, hi = arr.length - 1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (arr[mid] === target) return mid;
    if (arr[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}`,
      cpp: `int binarySearch(const std::vector<int>& a, int target) {
    int lo = 0, hi = (int)a.size() - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == target) return mid;
        if (a[mid] < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;
}`,
      java: `public static int binarySearch(int[] a, int target) {
    int lo = 0, hi = a.length - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == target) return mid;
        if (a[mid] < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;
}`,
    },
  },
];

export const DASHBOARD_STATS = [
  {
    id: 'runs',
    label: 'Total Visualizations',
    value: '1,284',
    delta: '+18.4%',
    tone: 'accent',
  },
  {
    id: 'algorithms',
    label: 'Active Algorithms',
    value: '16',
    delta: '4 live in studio',
    tone: 'cyan',
  },
  {
    id: 'runtime',
    label: 'Avg Trace Time',
    value: '4.2 ms',
    delta: '-12% faster',
    tone: 'emerald',
  },
  {
    id: 'projects',
    label: 'Saved Projects',
    value: '24',
    delta: '6 updated today',
    tone: 'amber',
  },
];

export const RECENT_PROJECTS = [
  {
    id: 'proj-1',
    name: 'Lomuto Quick Sort Benchmark',
    algorithmId: 'quick-sort',
    dataStructure: 'array',
    category: 'Sorting',
    complexity: 'O(n log n)',
    size: 16,
    dataset: [64, 25, 12, 22, 11, 90, 48, 33, 75, 18, 54, 82, 39, 71, 29, 44],
    updatedAt: '12 mins ago',
    status: 'Completed',
    statusTone: 'emerald',
  },
  {
    id: 'proj-2',
    name: 'Bubble Sort Early Exit Trace',
    algorithmId: 'bubble-sort',
    dataStructure: 'array',
    category: 'Sorting',
    complexity: 'O(n²)',
    size: 12,
    dataset: [42, 18, 67, 29, 84, 15, 53, 76, 31, 60, 23, 49],
    updatedAt: '1 hour ago',
    status: 'In Progress',
    statusTone: 'amber',
  },
  {
    id: 'proj-3',
    name: 'Binary Search Pointer Lab',
    algorithmId: 'binary-search',
    dataStructure: 'array',
    category: 'Searching',
    complexity: 'O(log n)',
    size: 14,
    dataset: [10, 16, 22, 28, 35, 41, 49, 56, 63, 70, 78, 84, 91, 97],
    target: 63,
    updatedAt: '3 hours ago',
    status: 'Verified',
    statusTone: 'cyan',
  },
  {
    id: 'proj-4',
    name: 'Insertion Sort Nearly Ordered',
    algorithmId: 'insertion-sort',
    dataStructure: 'array',
    category: 'Sorting',
    complexity: 'O(n²)',
    size: 12,
    dataset: [14, 19, 25, 21, 34, 41, 38, 55, 62, 58, 74, 88],
    updatedAt: 'Yesterday',
    status: 'Saved',
    statusTone: 'accent',
  },
];

export const CATEGORY_CARDS = [
  {
    id: 'sorting',
    title: 'Sorting Algorithms',
    count: '3 live',
    description: 'Compare Bubble, Quick, and Insertion Sort with step-by-step swaps.',
    algorithmId: 'quick-sort',
    tone: 'accent',
  },
  {
    id: 'searching',
    title: 'Searching Algorithms',
    count: '1 live',
    description: 'Trace pointer narrowing and interval halving with Binary Search.',
    algorithmId: 'binary-search',
    tone: 'cyan',
  },
  {
    id: 'structures',
    title: 'Data Structures',
    count: '6 types',
    description: 'Switch between Array, Linked List, Stack, Queue, Tree, and Graph specs.',
    algorithmId: 'bubble-sort',
    tone: 'emerald',
  },
];
