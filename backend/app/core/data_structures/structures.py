from __future__ import annotations

import heapq
from typing import Any, Dict, List, Optional


DS_CATALOG: List[Dict[str, Any]] = [
    {
        "id": "array",
        "name": "Array",
        "shortDesc": "Contiguous indexed elements",
        "badge": "O(1) access",
        "accent": "accent",
        "defaultInput": "42, 18, 67, 29, 84",
        "operations": [
            {"id": "append", "label": "Append", "args": ["value"], "complexity": "O(1)"},
            {"id": "insert", "label": "Insert at Index", "args": ["index", "value"], "complexity": "O(n)"},
            {"id": "remove", "label": "Remove Index", "args": ["index"], "complexity": "O(n)"},
            {"id": "get", "label": "Access Index", "args": ["index"], "complexity": "O(1)"},
            {"id": "sort", "label": "Sort Ascending", "args": [], "complexity": "O(n log n)"},
        ],
    },
    {
        "id": "linked-list",
        "name": "Linked List",
        "shortDesc": "Pointer-linked dynamic nodes",
        "badge": "O(1) head",
        "accent": "cyan",
        "defaultInput": "12, 24, 36, 48",
        "operations": [
            {"id": "prepend", "label": "Prepend Head", "args": ["value"], "complexity": "O(1)"},
            {"id": "append", "label": "Append Tail", "args": ["value"], "complexity": "O(n)"},
            {"id": "delete", "label": "Delete Value", "args": ["value"], "complexity": "O(n)"},
            {"id": "search", "label": "Search Value", "args": ["value"], "complexity": "O(n)"},
            {"id": "reverse", "label": "Reverse List", "args": [], "complexity": "O(n)"},
        ],
    },
    {
        "id": "stack",
        "name": "Stack",
        "shortDesc": "LIFO ordered collection",
        "badge": "Push / Pop",
        "accent": "amber",
        "defaultInput": "10, 20, 30, 40",
        "operations": [
            {"id": "push", "label": "Push", "args": ["value"], "complexity": "O(1)"},
            {"id": "pop", "label": "Pop", "args": [], "complexity": "O(1)"},
            {"id": "peek", "label": "Peek Top", "args": [], "complexity": "O(1)"},
        ],
    },
    {
        "id": "queue",
        "name": "Queue",
        "shortDesc": "FIFO scheduling buffer",
        "badge": "Enqueue",
        "accent": "emerald",
        "defaultInput": "5, 15, 25, 35",
        "operations": [
            {"id": "enqueue", "label": "Enqueue", "args": ["value"], "complexity": "O(1)"},
            {"id": "dequeue", "label": "Dequeue", "args": [], "complexity": "O(1)"},
            {"id": "front", "label": "Peek Front", "args": [], "complexity": "O(1)"},
        ],
    },
    {
        "id": "hash-map",
        "name": "Hash Map",
        "shortDesc": "Key-value bucket storage",
        "badge": "O(1) avg",
        "accent": "accent",
        "defaultInput": "alpha:10, beta:25, gamma:42",
        "operations": [
            {"id": "set", "label": "Set (key:val)", "args": ["key", "value"], "complexity": "O(1)"},
            {"id": "get", "label": "Get Key", "args": ["key"], "complexity": "O(1)"},
            {"id": "delete", "label": "Delete Key", "args": ["key"], "complexity": "O(1)"},
        ],
    },
    {
        "id": "binary-tree",
        "name": "Binary Tree",
        "shortDesc": "Binary search tree nodes",
        "badge": "O(log n)",
        "accent": "cyan",
        "defaultInput": "50, 30, 70, 20, 40, 60, 80",
        "operations": [
            {"id": "insert", "label": "Insert", "args": ["value"], "complexity": "O(log n)"},
            {"id": "search", "label": "Search", "args": ["value"], "complexity": "O(log n)"},
            {"id": "inorder", "label": "Inorder Traversal", "args": [], "complexity": "O(n)"},
        ],
    },
    {
        "id": "heap",
        "name": "Heap",
        "shortDesc": "Min-heap priority queue",
        "badge": "Extract Min",
        "accent": "amber",
        "defaultInput": "35, 12, 48, 8, 22, 19",
        "operations": [
            {"id": "insert", "label": "Insert", "args": ["value"], "complexity": "O(log n)"},
            {"id": "extract_min", "label": "Extract Min", "args": [], "complexity": "O(log n)"},
            {"id": "peek_min", "label": "Peek Min", "args": [], "complexity": "O(1)"},
        ],
    },
    {
        "id": "graph",
        "name": "Graph",
        "shortDesc": "Vertices & weighted edges",
        "badge": "Adj. List",
        "accent": "rose",
        "defaultInput": "A-B:4, A-C:2, B-D:5, C-D:1",
        "operations": [
            {"id": "add_vertex", "label": "Add Vertex", "args": ["vertex"], "complexity": "O(1)"},
            {"id": "add_edge", "label": "Add Edge (u,v,w)", "args": ["from", "to", "weight"], "complexity": "O(1)"},
            {"id": "bfs", "label": "BFS Traversal", "args": ["start"], "complexity": "O(V+E)"},
        ],
    },
    {
        "id": "trie",
        "name": "Trie",
        "shortDesc": "Prefix tree for strings",
        "badge": "Prefix O(m)",
        "accent": "emerald",
        "defaultInput": "algo, array, bfs, binary, tree",
        "operations": [
            {"id": "insert", "label": "Insert Word", "args": ["word"], "complexity": "O(m)"},
            {"id": "search", "label": "Search Word", "args": ["word"], "complexity": "O(m)"},
            {"id": "starts_with", "label": "Starts With", "args": ["prefix"], "complexity": "O(p)"},
        ],
    },
]


def _parse_int_list(raw: str) -> List[int]:
    if not raw or not raw.strip():
        return []
    out: List[int] = []
    for tok in raw.replace(";", ",").replace(" ", ",").split(","):
        tok = tok.strip()
        if not tok:
            continue
        try:
            out.append(int(float(tok)))
        except ValueError:
            continue
    return out


def _bst_insert(root: Optional[Dict[str, Any]], val: int) -> Dict[str, Any]:
    if root is None:
        return {"value": val, "left": None, "right": None}
    if val < root["value"]:
        root["left"] = _bst_insert(root["left"], val)
    elif val > root["value"]:
        root["right"] = _bst_insert(root["right"], val)
    return root


def _bst_inorder(node: Optional[Dict[str, Any]], out: List[int]) -> None:
    if node is None:
        return
    _bst_inorder(node["left"], out)
    out.append(node["value"])
    _bst_inorder(node["right"], out)


def _trie_insert(root: Dict[str, Any], word: str) -> None:
    cur = root
    for ch in word.lower():
        if ch not in cur["children"]:
            cur["children"][ch] = {"char": ch, "isEnd": False, "children": {}}
        cur = cur["children"][ch]
    cur["isEnd"] = True


def _trie_collect_words(node: Dict[str, Any], prefix: str, out: List[str]) -> None:
    if node.get("isEnd"):
        out.append(prefix)
    for ch in sorted(node.get("children", {}).keys()):
        _trie_collect_words(node["children"][ch], prefix + ch, out)


def init_structure(ds_id: str, raw_input: str = "") -> Dict[str, Any]:
    meta = next((m for m in DS_CATALOG if m["id"] == ds_id), None)
    if meta is None:
        raise ValueError(f"Unsupported data structure '{ds_id}'.")

    source = raw_input.strip() if raw_input and raw_input.strip() else meta["defaultInput"]

    if ds_id == "array":
        items = _parse_int_list(source)
        return {"type": ds_id, "data": items, "size": len(items), "message": f"Initialized Array with {len(items)} element(s)."}

    if ds_id == "linked-list":
        vals = _parse_int_list(source)
        nodes = [{"id": f"n{i}", "value": v, "next": f"n{i+1}" if i + 1 < len(vals) else None} for i, v in enumerate(vals)]
        return {"type": ds_id, "data": vals, "nodes": nodes, "head": "n0" if nodes else None, "size": len(vals), "message": f"Initialized Linked List with {len(vals)} node(s)."}

    if ds_id == "stack":
        items = _parse_int_list(source)
        return {"type": ds_id, "data": items, "top": items[-1] if items else None, "size": len(items), "message": f"Initialized Stack (LIFO) with {len(items)} item(s)."}

    if ds_id == "queue":
        items = _parse_int_list(source)
        return {"type": ds_id, "data": items, "front": items[0] if items else None, "size": len(items), "message": f"Initialized Queue (FIFO) with {len(items)} item(s)."}

    if ds_id == "hash-map":
        entries: Dict[str, Any] = {}
        for pair in source.split(","):
            pair = pair.strip()
            if ":" in pair:
                k, v = pair.split(":", 1)
                k = k.strip()
                v = v.strip()
                if k:
                    entries[k] = int(v) if v.isdigit() else v
        return {"type": ds_id, "data": entries, "size": len(entries), "message": f"Initialized Hash Map with {len(entries)} key-value pair(s)."}

    if ds_id == "binary-tree":
        vals = _parse_int_list(source)
        root: Optional[Dict[str, Any]] = None
        for v in vals:
            root = _bst_insert(root, v)
        inorder: List[int] = []
        _bst_inorder(root, inorder)
        return {"type": ds_id, "data": vals, "root": root, "inorder": inorder, "size": len(inorder), "message": f"Initialized Binary Search Tree with {len(inorder)} node(s)."}

    if ds_id == "heap":
        vals = _parse_int_list(source)
        heapq.heapify(vals)
        return {"type": ds_id, "data": vals, "min": vals[0] if vals else None, "size": len(vals), "message": f"Initialized Min-Heap with {len(vals)} element(s)."}

    if ds_id == "graph":
        adj: Dict[str, List[Dict[str, Any]]] = {}
        for token in source.split(","):
            token = token.strip()
            if not token:
                continue
            weight = 1
            if ":" in token:
                edge_part, w_part = token.split(":", 1)
                try:
                    weight = int(w_part.strip())
                except ValueError:
                    weight = 1
            else:
                edge_part = token
            if "-" in edge_part:
                u, v = [p.strip().upper() for p in edge_part.split("-", 1)]
                if u and v:
                    adj.setdefault(u, []).append({"to": v, "weight": weight})
                    adj.setdefault(v, []).append({"to": u, "weight": weight})
            else:
                v = edge_part.strip().upper()
                if v:
                    adj.setdefault(v, [])
        return {"type": ds_id, "adjacency": adj, "vertices": sorted(adj.keys()), "size": len(adj), "message": f"Initialized Graph with {len(adj)} vertex/vertices."}

    # Trie
    root_trie: Dict[str, Any] = {"char": "", "isEnd": False, "children": {}}
    words = [w.strip().lower() for w in source.replace(";", ",").split(",") if w.strip()]
    for w in words:
        _trie_insert(root_trie, w)
    collected: List[str] = []
    _trie_collect_words(root_trie, "", collected)
    return {"type": ds_id, "root": root_trie, "words": collected, "size": len(collected), "message": f"Initialized Trie with {len(collected)} word(s)."}


def operate_structure(ds_id: str, state: Dict[str, Any], operation: str, args: Dict[str, Any]) -> Dict[str, Any]:
    if ds_id == "array":
        arr = list(state.get("data", []))
        if operation == "append":
            val = int(args.get("value", 0))
            arr.append(val)
            msg = f"Appended {val}."
        elif operation == "insert":
            idx = max(0, min(len(arr), int(args.get("index", 0))))
            val = int(args.get("value", 0))
            arr.insert(idx, val)
            msg = f"Inserted {val} at index {idx}."
        elif operation == "remove":
            idx = int(args.get("index", 0))
            if 0 <= idx < len(arr):
                removed = arr.pop(idx)
                msg = f"Removed {removed} from index {idx}."
            else:
                msg = f"Index {idx} out of range."
        elif operation == "get":
            idx = int(args.get("index", 0))
            msg = f"arr[{idx}] = {arr[idx]}" if 0 <= idx < len(arr) else f"Index {idx} out of range."
        elif operation == "sort":
            arr.sort()
            msg = "Sorted array in ascending order."
        else:
            raise ValueError(f"Unknown operation '{operation}' for Array.")
        return {"type": ds_id, "data": arr, "size": len(arr), "message": msg}

    if ds_id == "stack":
        arr = list(state.get("data", []))
        if operation == "push":
            val = int(args.get("value", 0))
            arr.append(val)
            msg = f"Pushed {val} onto stack."
        elif operation == "pop":
            msg = f"Popped {arr.pop()} from stack." if arr else "Stack underflow — empty stack."
        elif operation == "peek":
            msg = f"Top element is {arr[-1]}." if arr else "Stack is empty."
        else:
            raise ValueError(f"Unknown operation '{operation}' for Stack.")
        return {"type": ds_id, "data": arr, "top": arr[-1] if arr else None, "size": len(arr), "message": msg}

    if ds_id == "queue":
        arr = list(state.get("data", []))
        if operation == "enqueue":
            val = int(args.get("value", 0))
            arr.append(val)
            msg = f"Enqueued {val}."
        elif operation == "dequeue":
            msg = f"Dequeued {arr.pop(0)}." if arr else "Queue underflow — empty queue."
        elif operation == "front":
            msg = f"Front element is {arr[0]}." if arr else "Queue is empty."
        else:
            raise ValueError(f"Unknown operation '{operation}' for Queue.")
        return {"type": ds_id, "data": arr, "front": arr[0] if arr else None, "size": len(arr), "message": msg}

    if ds_id == "heap":
        arr = list(state.get("data", []))
        heapq.heapify(arr)
        if operation == "insert":
            val = int(args.get("value", 0))
            heapq.heappush(arr, val)
            msg = f"Inserted {val} into min-heap."
        elif operation == "extract_min":
            msg = f"Extracted minimum {heapq.heappop(arr)}." if arr else "Heap is empty."
        elif operation == "peek_min":
            msg = f"Minimum element is {arr[0]}." if arr else "Heap is empty."
        else:
            raise ValueError(f"Unknown operation '{operation}' for Heap.")
        return {"type": ds_id, "data": arr, "min": arr[0] if arr else None, "size": len(arr), "message": msg}

    if ds_id == "hash-map":
        entries = dict(state.get("data", {}))
        key = str(args.get("key", "")).strip()
        if operation == "set":
            val = args.get("value", "")
            if key:
                entries[key] = val
                msg = f"Set '{key}' = '{val}'."
            else:
                msg = "Key cannot be empty."
        elif operation == "get":
            msg = f"map['{key}'] = {entries[key]}" if key in entries else f"Key '{key}' not found."
        elif operation == "delete":
            if key in entries:
                del entries[key]
                msg = f"Deleted key '{key}'."
            else:
                msg = f"Key '{key}' not found."
        else:
            raise ValueError(f"Unknown operation '{operation}' for Hash Map.")
        return {"type": ds_id, "data": entries, "size": len(entries), "message": msg}

    return {**state, "message": f"Executed '{operation}' on {ds_id}."}
