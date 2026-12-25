export const DATA_STRUCTURE_LIBRARY = [
  {
    id: 'array',
    name: 'Array',
    shortDesc: 'Contiguous indexed elements',
    badge: 'O(1) access',
    accent: 'accent',
    defaultInput: '42, 18, 67, 29, 84',
    inputPlaceholder: 'e.g. 42, 18, 67, 29, 84',
    operations: [
      { id: 'append', label: 'Append', args: [{ name: 'value', label: 'Value', type: 'number', placeholder: '55' }], complexity: 'O(1)' },
      { id: 'insert', label: 'Insert', args: [{ name: 'index', label: 'Index', type: 'number', placeholder: '1' }, { name: 'value', label: 'Value', type: 'number', placeholder: '99' }], complexity: 'O(n)' },
      { id: 'remove', label: 'Remove', args: [{ name: 'index', label: 'Index', type: 'number', placeholder: '0' }], complexity: 'O(n)' },
      { id: 'get', label: 'Access', args: [{ name: 'index', label: 'Index', type: 'number', placeholder: '2' }], complexity: 'O(1)' },
      { id: 'sort', label: 'Sort', args: [], complexity: 'O(n log n)' },
    ],
  },
  {
    id: 'linked-list',
    name: 'Linked List',
    shortDesc: 'Pointer-linked dynamic nodes',
    badge: 'O(1) head',
    accent: 'cyan',
    defaultInput: '12, 24, 36, 48',
    inputPlaceholder: 'e.g. 12, 24, 36, 48',
    operations: [
      { id: 'prepend', label: 'Prepend', args: [{ name: 'value', label: 'Value', type: 'number', placeholder: '6' }], complexity: 'O(1)' },
      { id: 'append', label: 'Append', args: [{ name: 'value', label: 'Value', type: 'number', placeholder: '60' }], complexity: 'O(n)' },
      { id: 'delete', label: 'Delete', args: [{ name: 'value', label: 'Value', type: 'number', placeholder: '24' }], complexity: 'O(n)' },
      { id: 'search', label: 'Search', args: [{ name: 'value', label: 'Value', type: 'number', placeholder: '36' }], complexity: 'O(n)' },
      { id: 'reverse', label: 'Reverse', args: [], complexity: 'O(n)' },
    ],
  },
  {
    id: 'stack',
    name: 'Stack',
    shortDesc: 'LIFO ordered collection',
    badge: 'Push / Pop',
    accent: 'amber',
    defaultInput: '10, 20, 30, 40',
    inputPlaceholder: 'e.g. 10, 20, 30, 40',
    operations: [
      { id: 'push', label: 'Push', args: [{ name: 'value', label: 'Value', type: 'number', placeholder: '50' }], complexity: 'O(1)' },
      { id: 'pop', label: 'Pop', args: [], complexity: 'O(1)' },
      { id: 'peek', label: 'Peek Top', args: [], complexity: 'O(1)' },
    ],
  },
  {
    id: 'queue',
    name: 'Queue',
    shortDesc: 'FIFO scheduling buffer',
    badge: 'Enqueue',
    accent: 'emerald',
    defaultInput: '5, 15, 25, 35',
    inputPlaceholder: 'e.g. 5, 15, 25, 35',
    operations: [
      { id: 'enqueue', label: 'Enqueue', args: [{ name: 'value', label: 'Value', type: 'number', placeholder: '45' }], complexity: 'O(1)' },
      { id: 'dequeue', label: 'Dequeue', args: [], complexity: 'O(1)' },
      { id: 'front', label: 'Peek Front', args: [], complexity: 'O(1)' },
    ],
  },
  {
    id: 'hash-map',
    name: 'Hash Map',
    shortDesc: 'Key-value bucket storage',
    badge: 'O(1) avg',
    accent: 'accent',
    defaultInput: 'alpha:10, beta:25, gamma:42',
    inputPlaceholder: 'e.g. alpha:10, beta:25',
    operations: [
      { id: 'set', label: 'Set Entry', args: [{ name: 'key', label: 'Key', type: 'text', placeholder: 'delta' }, { name: 'value', label: 'Value', type: 'text', placeholder: '99' }], complexity: 'O(1)' },
      { id: 'get', label: 'Get Key', args: [{ name: 'key', label: 'Key', type: 'text', placeholder: 'beta' }], complexity: 'O(1)' },
      { id: 'delete', label: 'Delete Key', args: [{ name: 'key', label: 'Key', type: 'text', placeholder: 'alpha' }], complexity: 'O(1)' },
    ],
  },
  {
    id: 'binary-tree',
    name: 'Binary Tree',
    shortDesc: 'Binary search tree nodes',
    badge: 'O(log n)',
    accent: 'cyan',
    defaultInput: '50, 30, 70, 20, 40, 60, 80',
    inputPlaceholder: 'e.g. 50, 30, 70, 20, 40',
    operations: [
      { id: 'insert', label: 'Insert Node', args: [{ name: 'value', label: 'Value', type: 'number', placeholder: '45' }], complexity: 'O(log n)' },
      { id: 'search', label: 'Search Node', args: [{ name: 'value', label: 'Value', type: 'number', placeholder: '60' }], complexity: 'O(log n)' },
      { id: 'inorder', label: 'Inorder', args: [], complexity: 'O(n)' },
    ],
  },
  {
    id: 'heap',
    name: 'Heap',
    shortDesc: 'Min-heap priority queue',
    badge: 'Extract Min',
    accent: 'amber',
    defaultInput: '35, 12, 48, 8, 22, 19',
    inputPlaceholder: 'e.g. 35, 12, 48, 8, 22',
    operations: [
      { id: 'insert', label: 'Insert', args: [{ name: 'value', label: 'Value', type: 'number', placeholder: '5' }], complexity: 'O(log n)' },
      { id: 'extract_min', label: 'Extract Min', args: [], complexity: 'O(log n)' },
      { id: 'peek_min', label: 'Peek Min', args: [], complexity: 'O(1)' },
    ],
  },
  {
    id: 'graph',
    name: 'Graph',
    shortDesc: 'Vertices & weighted edges',
    badge: 'Adj. List',
    accent: 'rose',
    defaultInput: 'A-B:4, A-C:2, B-D:5, C-D:1',
    inputPlaceholder: 'e.g. A-B:4, A-C:2, B-D:5',
    operations: [
      { id: 'add_vertex', label: 'Add Vertex', args: [{ name: 'vertex', label: 'Vertex', type: 'text', placeholder: 'E' }], complexity: 'O(1)' },
      { id: 'add_edge', label: 'Add Edge', args: [{ name: 'from', label: 'From', type: 'text', placeholder: 'D' }, { name: 'to', label: 'To', type: 'text', placeholder: 'E' }, { name: 'weight', label: 'Weight', type: 'number', placeholder: '3' }], complexity: 'O(1)' },
      { id: 'bfs', label: 'BFS Order', args: [{ name: 'start', label: 'Start', type: 'text', placeholder: 'A' }], complexity: 'O(V+E)' },
    ],
  },
  {
    id: 'trie',
    name: 'Trie',
    shortDesc: 'Prefix tree for strings',
    badge: 'Prefix O(m)',
    accent: 'emerald',
    defaultInput: 'algo, array, bfs, binary, tree',
    inputPlaceholder: 'e.g. algo, array, bfs, tree',
    operations: [
      { id: 'insert', label: 'Insert Word', args: [{ name: 'word', label: 'Word', type: 'text', placeholder: 'trie' }], complexity: 'O(m)' },
      { id: 'search', label: 'Search Word', args: [{ name: 'word', label: 'Word', type: 'text', placeholder: 'algo' }], complexity: 'O(m)' },
      { id: 'starts_with', label: 'Starts With', args: [{ name: 'prefix', label: 'Prefix', type: 'text', placeholder: 'bi' }], complexity: 'O(p)' },
    ],
  },
];

function parseNumberList(raw) {
  return String(raw || '')
    .split(/[\s,;]+/)
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isFinite(n));
}

function bstInsert(node, value) {
  if (!node) return { value, left: null, right: null };
  if (value < node.value) node.left = bstInsert(node.left, value);
  else if (value > node.value) node.right = bstInsert(node.right, value);
  return node;
}

function bstInorder(node, out = []) {
  if (!node) return out;
  bstInorder(node.left, out);
  out.push(node.value);
  bstInorder(node.right, out);
  return out;
}

function bstSearch(node, value) {
  const path = [];
  let cur = node;
  while (cur) {
    path.push(cur.value);
    if (cur.value === value) return { found: true, path };
    cur = value < cur.value ? cur.left : cur.right;
  }
  return { found: false, path };
}

function heapSiftUp(heap, i) {
  while (i > 0) {
    const parent = Math.floor((i - 1) / 2);
    if (heap[parent] <= heap[i]) break;
    [heap[parent], heap[i]] = [heap[i], heap[parent]];
    i = parent;
  }
}

function heapSiftDown(heap, i) {
  const n = heap.length;
  while (true) {
    let smallest = i;
    const left = 2 * i + 1;
    const right = 2 * i + 2;
    if (left < n && heap[left] < heap[smallest]) smallest = left;
    if (right < n && heap[right] < heap[smallest]) smallest = right;
    if (smallest === i) break;
    [heap[i], heap[smallest]] = [heap[smallest], heap[i]];
    i = smallest;
  }
}

function heapify(arr) {
  const heap = [...arr];
  for (let i = Math.floor(heap.length / 2) - 1; i >= 0; i--) {
    heapSiftDown(heap, i);
  }
  return heap;
}

function trieInsert(root, word) {
  const clean = String(word || '').trim().toLowerCase();
  if (!clean) return;
  let cur = root;
  for (const ch of clean) {
    if (!cur.children[ch]) cur.children[ch] = { char: ch, isEnd: false, children: {} };
    cur = cur.children[ch];
  }
  cur.isEnd = true;
}

function trieCollect(node, prefix = '', out = []) {
  if (node.isEnd) out.push(prefix);
  for (const ch of Object.keys(node.children).sort()) {
    trieCollect(node.children[ch], prefix + ch, out);
  }
  return out;
}

function trieFindNode(root, prefix) {
  let cur = root;
  for (const ch of String(prefix || '').toLowerCase()) {
    if (!cur.children[ch]) return null;
    cur = cur.children[ch];
  }
  return cur;
}

export function getDataStructureMeta(dsId) {
  return DATA_STRUCTURE_LIBRARY.find((d) => d.id === dsId) || DATA_STRUCTURE_LIBRARY[0];
}

export function initDataStructure(dsId, rawInput) {
  const meta = getDataStructureMeta(dsId);
  const source = rawInput && rawInput.trim() ? rawInput.trim() : meta.defaultInput;

  switch (dsId) {
    case 'array': {
      const data = parseNumberList(source);
      return {
        type: 'array',
        data,
        highlight: [],
        size: data.length,
        message: `Initialized Array with ${data.length} element(s).`,
      };
    }
    case 'linked-list': {
      const data = parseNumberList(source);
      const nodes = data.map((value, i) => ({
        id: `n${i}`,
        value,
        next: i + 1 < data.length ? `n${i + 1}` : null,
      }));
      return {
        type: 'linked-list',
        data,
        nodes,
        head: nodes[0]?.id || null,
        highlight: [],
        size: data.length,
        message: `Initialized Linked List with ${data.length} node(s).`,
      };
    }
    case 'stack': {
      const data = parseNumberList(source);
      return {
        type: 'stack',
        data,
        top: data.length ? data[data.length - 1] : null,
        highlight: data.length ? [data.length - 1] : [],
        size: data.length,
        message: `Initialized Stack (LIFO) with ${data.length} item(s).`,
      };
    }
    case 'queue': {
      const data = parseNumberList(source);
      return {
        type: 'queue',
        data,
        front: data.length ? data[0] : null,
        highlight: data.length ? [0] : [],
        size: data.length,
        message: `Initialized Queue (FIFO) with ${data.length} item(s).`,
      };
    }
    case 'hash-map': {
      const data = {};
      source.split(',').forEach((pair) => {
        const idx = pair.indexOf(':');
        if (idx === -1) return;
        const k = pair.slice(0, idx).trim();
        const v = pair.slice(idx + 1).trim();
        if (k) data[k] = v;
      });
      return {
        type: 'hash-map',
        data,
        highlight: [],
        size: Object.keys(data).length,
        message: `Initialized Hash Map with ${Object.keys(data).length} pair(s).`,
      };
    }
    case 'binary-tree': {
      const vals = parseNumberList(source);
      let root = null;
      vals.forEach((v) => {
        root = bstInsert(root, v);
      });
      const inorder = bstInorder(root);
      return {
        type: 'binary-tree',
        data: vals,
        root,
        inorder,
        highlight: [],
        size: inorder.length,
        message: `Initialized Binary Search Tree with ${inorder.length} node(s).`,
      };
    }
    case 'heap': {
      const data = heapify(parseNumberList(source));
      return {
        type: 'heap',
        data,
        min: data.length ? data[0] : null,
        highlight: data.length ? [0] : [],
        size: data.length,
        message: `Initialized Min-Heap with ${data.length} element(s).`,
      };
    }
    case 'graph': {
      const adjacency = {};
      source.split(',').forEach((token) => {
        const clean = token.trim();
        if (!clean) return;
        let edgePart = clean;
        let weight = 1;
        if (clean.includes(':')) {
          const [ep, wp] = clean.split(':', 2);
          edgePart = ep;
          const parsedW = Number(wp.trim());
          if (Number.isFinite(parsedW)) weight = parsedW;
        }
        if (edgePart.includes('-')) {
          const [u, v] = edgePart.split('-', 2).map((s) => s.trim().toUpperCase());
          if (u && v) {
            adjacency[u] = adjacency[u] || [];
            adjacency[v] = adjacency[v] || [];
            adjacency[u].push({ to: v, weight });
            adjacency[v].push({ to: u, weight });
          }
        } else {
          const v = edgePart.trim().toUpperCase();
          if (v) adjacency[v] = adjacency[v] || [];
        }
      });
      const vertices = Object.keys(adjacency).sort();
      return {
        type: 'graph',
        adjacency,
        vertices,
        highlight: [],
        size: vertices.length,
        message: `Initialized Graph with ${vertices.length} vertex/vertices.`,
      };
    }
    case 'trie': {
      const root = { char: '', isEnd: false, children: {} };
      source
        .split(/[\s,;]+/)
        .map((w) => w.trim().toLowerCase())
        .filter(Boolean)
        .forEach((w) => trieInsert(root, w));
      const words = trieCollect(root);
      return {
        type: 'trie',
        root,
        words,
        highlight: [],
        size: words.length,
        message: `Initialized Trie with ${words.length} word(s).`,
      };
    }
    default:
      return initDataStructure('array', source);
  }
}

export function applyDataStructureOperation(dsId, state, opId, args = {}) {
  switch (dsId) {
    case 'array': {
      const data = [...(state.data || [])];
      let msg = '';
      let highlight = [];
      if (opId === 'append') {
        const val = Number(args.value ?? 0);
        data.push(val);
        highlight = [data.length - 1];
        msg = `Appended ${val} at index ${data.length - 1}.`;
      } else if (opId === 'insert') {
        const idx = Math.max(0, Math.min(data.length, Number(args.index ?? 0)));
        const val = Number(args.value ?? 0);
        data.splice(idx, 0, val);
        highlight = [idx];
        msg = `Inserted ${val} at index ${idx}.`;
      } else if (opId === 'remove') {
        const idx = Number(args.index ?? 0);
        if (idx >= 0 && idx < data.length) {
          const [removed] = data.splice(idx, 1);
          msg = `Removed ${removed} from index ${idx}.`;
        } else {
          msg = `Index ${idx} is out of bounds.`;
        }
      } else if (opId === 'get') {
        const idx = Number(args.index ?? 0);
        if (idx >= 0 && idx < data.length) {
          highlight = [idx];
          msg = `arr[${idx}] = ${data[idx]}`;
        } else {
          msg = `Index ${idx} is out of bounds.`;
        }
      } else if (opId === 'sort') {
        data.sort((a, b) => a - b);
        msg = 'Sorted array in ascending order.';
      }
      return { type: 'array', data, highlight, size: data.length, message: msg };
    }
    case 'linked-list': {
      const data = [...(state.data || [])];
      let msg = '';
      let highlight = [];
      if (opId === 'prepend') {
        const val = Number(args.value ?? 0);
        data.unshift(val);
        highlight = [0];
        msg = `Prepended ${val} as new head.`;
      } else if (opId === 'append') {
        const val = Number(args.value ?? 0);
        data.push(val);
        highlight = [data.length - 1];
        msg = `Appended ${val} to tail.`;
      } else if (opId === 'delete') {
        const val = Number(args.value ?? 0);
        const idx = data.indexOf(val);
        if (idx !== -1) {
          data.splice(idx, 1);
          msg = `Deleted node ${val} (position ${idx}).`;
        } else {
          msg = `Value ${val} not found in list.`;
        }
      } else if (opId === 'search') {
        const val = Number(args.value ?? 0);
        const idx = data.indexOf(val);
        if (idx !== -1) {
          highlight = [idx];
          msg = `Found ${val} at node index ${idx}.`;
        } else {
          msg = `Value ${val} not found.`;
        }
      } else if (opId === 'reverse') {
        data.reverse();
        msg = 'Reversed linked list pointers.';
      }
      const nodes = data.map((value, i) => ({
        id: `n${i}`,
        value,
        next: i + 1 < data.length ? `n${i + 1}` : null,
      }));
      return {
        type: 'linked-list',
        data,
        nodes,
        head: nodes[0]?.id || null,
        highlight,
        size: data.length,
        message: msg,
      };
    }
    case 'stack': {
      const data = [...(state.data || [])];
      let msg = '';
      if (opId === 'push') {
        const val = Number(args.value ?? 0);
        data.push(val);
        msg = `Pushed ${val} onto top of stack.`;
      } else if (opId === 'pop') {
        msg = data.length ? `Popped ${data.pop()} from stack.` : 'Stack underflow — stack is empty.';
      } else if (opId === 'peek') {
        msg = data.length ? `Top element is ${data[data.length - 1]}.` : 'Stack is empty.';
      }
      return {
        type: 'stack',
        data,
        top: data.length ? data[data.length - 1] : null,
        highlight: data.length ? [data.length - 1] : [],
        size: data.length,
        message: msg,
      };
    }
    case 'queue': {
      const data = [...(state.data || [])];
      let msg = '';
      if (opId === 'enqueue') {
        const val = Number(args.value ?? 0);
        data.push(val);
        msg = `Enqueued ${val} at rear.`;
      } else if (opId === 'dequeue') {
        msg = data.length ? `Dequeued ${data.shift()} from front.` : 'Queue underflow — queue is empty.';
      } else if (opId === 'front') {
        msg = data.length ? `Front element is ${data[0]}.` : 'Queue is empty.';
      }
      return {
        type: 'queue',
        data,
        front: data.length ? data[0] : null,
        highlight: data.length ? [0] : [],
        size: data.length,
        message: msg,
      };
    }
    case 'hash-map': {
      const data = { ...(state.data || {}) };
      const key = String(args.key || '').trim();
      let msg = '';
      let highlight = [];
      if (opId === 'set') {
        if (key) {
          data[key] = args.value ?? '';
          highlight = [key];
          msg = `Set map['${key}'] = '${data[key]}'.`;
        } else {
          msg = 'Key cannot be empty.';
        }
      } else if (opId === 'get') {
        if (key in data) {
          highlight = [key];
          msg = `map['${key}'] = '${data[key]}'`;
        } else {
          msg = `Key '${key}' not found.`;
        }
      } else if (opId === 'delete') {
        if (key in data) {
          delete data[key];
          msg = `Deleted key '${key}'.`;
        } else {
          msg = `Key '${key}' not found.`;
        }
      }
      return {
        type: 'hash-map',
        data,
        highlight,
        size: Object.keys(data).length,
        message: msg,
      };
    }
    case 'binary-tree': {
      let root = state.root ? JSON.parse(JSON.stringify(state.root)) : null;
      const data = [...(state.data || [])];
      let msg = '';
      let highlight = [];
      if (opId === 'insert') {
        const val = Number(args.value ?? 0);
        root = bstInsert(root, val);
        data.push(val);
        highlight = [val];
        msg = `Inserted ${val} into BST.`;
      } else if (opId === 'search') {
        const val = Number(args.value ?? 0);
        const res = bstSearch(root, val);
        highlight = res.path;
        msg = res.found
          ? `Found ${val}! Path: ${res.path.join(' → ')}`
          : `${val} not found. Visited: ${res.path.join(' → ') || 'none'}`;
      } else if (opId === 'inorder') {
        const order = bstInorder(root);
        highlight = order;
        msg = `Inorder traversal: [${order.join(', ')}]`;
      }
      const inorder = bstInorder(root);
      return {
        type: 'binary-tree',
        data,
        root,
        inorder,
        highlight,
        size: inorder.length,
        message: msg,
      };
    }
    case 'heap': {
      const data = [...(state.data || [])];
      let msg = '';
      if (opId === 'insert') {
        const val = Number(args.value ?? 0);
        data.push(val);
        heapSiftUp(data, data.length - 1);
        msg = `Inserted ${val} and restored min-heap property.`;
      } else if (opId === 'extract_min') {
        if (!data.length) {
          msg = 'Heap is empty.';
        } else {
          const min = data[0];
          const last = data.pop();
          if (data.length) {
            data[0] = last;
            heapSiftDown(data, 0);
          }
          msg = `Extracted min ${min}.`;
        }
      } else if (opId === 'peek_min') {
        msg = data.length ? `Minimum element is ${data[0]}.` : 'Heap is empty.';
      }
      return {
        type: 'heap',
        data,
        min: data.length ? data[0] : null,
        highlight: data.length ? [0] : [],
        size: data.length,
        message: msg,
      };
    }
    case 'graph': {
      const adjacency = JSON.parse(JSON.stringify(state.adjacency || {}));
      let msg = '';
      let highlight = [];
      if (opId === 'add_vertex') {
        const v = String(args.vertex || '').trim().toUpperCase();
        if (v) {
          adjacency[v] = adjacency[v] || [];
          highlight = [v];
          msg = `Added vertex ${v}.`;
        } else {
          msg = 'Vertex label cannot be empty.';
        }
      } else if (opId === 'add_edge') {
        const u = String(args.from || '').trim().toUpperCase();
        const v = String(args.to || '').trim().toUpperCase();
        const w = Number(args.weight ?? 1);
        if (u && v) {
          adjacency[u] = adjacency[u] || [];
          adjacency[v] = adjacency[v] || [];
          adjacency[u].push({ to: v, weight: Number.isFinite(w) ? w : 1 });
          adjacency[v].push({ to: u, weight: Number.isFinite(w) ? w : 1 });
          highlight = [u, v];
          msg = `Added undirected edge ${u}—${v} (w=${Number.isFinite(w) ? w : 1}).`;
        } else {
          msg = 'Both endpoints are required.';
        }
      } else if (opId === 'bfs') {
        const start = String(args.start || Object.keys(adjacency)[0] || '').trim().toUpperCase();
        if (!adjacency[start]) {
          msg = `Vertex '${start}' does not exist.`;
        } else {
          const visited = new Set([start]);
          const q = [start];
          const order = [];
          while (q.length) {
            const cur = q.shift();
            order.push(cur);
            for (const edge of adjacency[cur] || []) {
              if (!visited.has(edge.to)) {
                visited.add(edge.to);
                q.push(edge.to);
              }
            }
          }
          highlight = order;
          msg = `BFS from ${start}: ${order.join(' → ')}`;
        }
      }
      const vertices = Object.keys(adjacency).sort();
      return {
        type: 'graph',
        adjacency,
        vertices,
        highlight,
        size: vertices.length,
        message: msg,
      };
    }
    case 'trie': {
      const root = state.root
        ? JSON.parse(JSON.stringify(state.root))
        : { char: '', isEnd: false, children: {} };
      let msg = '';
      let highlight = [];
      if (opId === 'insert') {
        const word = String(args.word || '').trim().toLowerCase();
        if (word) {
          trieInsert(root, word);
          highlight = [word];
          msg = `Inserted word '${word}' into Trie.`;
        } else {
          msg = 'Word cannot be empty.';
        }
      } else if (opId === 'search') {
        const word = String(args.word || '').trim().toLowerCase();
        const node = trieFindNode(root, word);
        if (node && node.isEnd) {
          highlight = [word];
          msg = `Exact word '${word}' found in Trie.`;
        } else {
          msg = `Word '${word}' not found in Trie.`;
        }
      } else if (opId === 'starts_with') {
        const prefix = String(args.prefix || '').trim().toLowerCase();
        const node = trieFindNode(root, prefix);
        if (node) {
          const matches = trieCollect(node, prefix);
          highlight = matches;
          msg = `Prefix '${prefix}' matches: [${matches.join(', ')}]`;
        } else {
          msg = `No words start with '${prefix}'.`;
        }
      }
      const words = trieCollect(root);
      return {
        type: 'trie',
        root,
        words,
        highlight,
        size: words.length,
        message: msg,
      };
    }
    default:
      return state;
  }
}
