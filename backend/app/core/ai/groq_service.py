from __future__ import annotations

import json
from typing import Any, Dict, List

import httpx

from app.core.ai.validator import validate_generated_code
from app.core.config import get_settings


def _build_fallback_response(prompt: str, pseudocode: str = "") -> Dict[str, Any]:
    lower = (prompt + " " + pseudocode).lower()
    if "binary" in lower or "search" in lower:
        name = "Binary Search"
        ds = "array"
        explanation = (
            "Binary Search repeatedly halves the sorted search interval using low, mid, and high pointers "
            "until the target value is located or the interval becomes empty."
        )
        time_c = "O(log n)"
        space_c = "O(1)"
        generated_pseudo = pseudocode.strip() or """function binarySearch(A, target)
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
end"""
        python_code = """def binary_search(arr: list[int], target: int) -> int:
    lo, hi = 0, len(arr) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if arr[mid] == target:
            return mid
        if arr[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1"""
        cpp_code = """#include <vector>

int binarySearch(const std::vector<int>& arr, int target) {
    int lo = 0, hi = static_cast<int>(arr.size()) - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (arr[mid] == target) return mid;
        if (arr[mid] < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;
}"""
        java_code = """public class Solution {
    public static int binarySearch(int[] arr, int target) {
        int lo = 0, hi = arr.length - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (arr[mid] == target) return mid;
            if (arr[mid] < target) lo = mid + 1;
            else hi = mid - 1;
        }
        return -1;
    }
}"""
    elif "quick" in lower:
        name = "Quick Sort"
        ds = "array"
        explanation = (
            "Quick Sort chooses a pivot element, partitions smaller values to the left and larger values "
            "to the right, and recursively sorts both sub-arrays."
        )
        time_c = "O(n log n)"
        space_c = "O(log n)"
        generated_pseudo = pseudocode.strip() or """procedure quickSort(A, low, high)
    if low < high then
        p := partition(A, low, high)
        quickSort(A, low, p - 1)
        quickSort(A, p + 1, high)
    end
end"""
        python_code = """def quick_sort(arr: list[int]) -> list[int]:
    a = arr.copy()
    def partition(lo: int, hi: int) -> int:
        pivot = a[hi]
        i = lo
        for j in range(lo, hi):
            if a[j] <= pivot:
                a[i], a[j] = a[j], a[i]
                i += 1
        a[i], a[hi] = a[hi], a[i]
        return i

    def sort(lo: int, hi: int) -> None:
        if lo < hi:
            p = partition(lo, hi)
            sort(lo, p - 1)
            sort(p + 1, hi)

    sort(0, len(a) - 1)
    return a"""
        cpp_code = """#include <vector>
#include <algorithm>

int partition(std::vector<int>& a, int lo, int hi) {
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
}"""
        java_code = """public class Solution {
    private static int partition(int[] a, int lo, int hi) {
        int pivot = a[hi], i = lo;
        for (int j = lo; j < hi; j++) {
            if (a[j] <= pivot) {
                int t = a[i]; a[i] = a[j]; a[j] = t;
                i++;
            }
        }
        int t = a[i]; a[i] = a[hi]; a[hi] = t;
        return i;
    }

    public static void quickSort(int[] a, int lo, int hi) {
        if (lo < hi) {
            int p = partition(a, lo, hi);
            quickSort(a, lo, p - 1);
            quickSort(a, p + 1, hi);
        }
    }
}"""
    else:
        name = "Bubble Sort"
        ds = "array"
        explanation = (
            "Bubble Sort iteratively compares adjacent elements and swaps out-of-order pairs. "
            "An early-exit flag stops execution once a full pass completes without swaps."
        )
        time_c = "O(n²)"
        space_c = "O(1)"
        generated_pseudo = pseudocode.strip() or """procedure bubbleSort(A)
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
end"""
        python_code = """def bubble_sort(arr: list[int]) -> list[int]:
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
    return a"""
        cpp_code = """#include <vector>
#include <algorithm>

void bubbleSort(std::vector<int>& a) {
    int n = static_cast<int>(a.size());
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
}"""
        java_code = """public class Solution {
    public static void bubbleSort(int[] a) {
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
    }
}"""

    validations = {
        "python": validate_generated_code("python", python_code),
        "cpp": validate_generated_code("cpp", cpp_code),
        "java": validate_generated_code("java", java_code),
    }

    return {
        "provider": "local-fallback",
        "model": "deterministic-template",
        "algorithmName": name,
        "recommendedDataStructure": ds,
        "timeComplexity": time_c,
        "spaceComplexity": space_c,
        "explanation": explanation,
        "pseudocode": generated_pseudo,
        "code": {
            "python": python_code,
            "cpp": cpp_code,
            "java": java_code,
        },
        "validation": validations,
        "traceMapping": [
            {"event": "COMPARE", "description": "Element comparison highlighted in amber"},
            {"event": "SWAP", "description": "Element exchange highlighted in rose"},
            {"event": "DONE", "description": "Final sorted/found state highlighted in emerald"},
        ],
    }


async def generate_with_groq(prompt: str, pseudocode: str = "") -> Dict[str, Any]:
    settings = get_settings()
    if not settings.GROQ_API_KEY:
        return _build_fallback_response(prompt, pseudocode)

    system_prompt = (
        "You are an expert algorithms engineer. Respond ONLY with a valid JSON object "
        "having keys: algorithmName, recommendedDataStructure, timeComplexity, spaceComplexity, "
        "explanation, pseudocode, code (object with keys python, cpp, java), and traceMapping "
        "(array of {event, description}). Pseudocode must use end to close function/for/while/if blocks."
    )
    user_prompt = f"Task: {prompt}\n"
    if pseudocode.strip():
        user_prompt += f"\nReference Pseudocode:\n{pseudocode}\n"

    headers = {
        "Authorization": f"Bearer {settings.GROQ_API_KEY}",
        "Content-Type": "application/json",
    }
    payload = {
        "model": settings.GROQ_MODEL,
        "temperature": 0.2,
        "response_format": {"type": "json_object"},
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
    }

    try:
        async with httpx.AsyncClient(timeout=25.0) as client:
            resp = await client.post(settings.GROQ_API_URL, headers=headers, json=payload)
            resp.raise_for_status()
            data = resp.json()
            content = data["choices"][0]["message"]["content"]
            parsed = json.loads(content)

        code_map = parsed.get("code", {})
        py_code = str(code_map.get("python", ""))
        cpp_code = str(code_map.get("cpp", ""))
        java_code = str(code_map.get("java", ""))

        validations = {
            "python": validate_generated_code("python", py_code),
            "cpp": validate_generated_code("cpp", cpp_code),
            "java": validate_generated_code("java", java_code),
        }

        return {
            "provider": "groq",
            "model": settings.GROQ_MODEL,
            "algorithmName": parsed.get("algorithmName", "Custom Algorithm"),
            "recommendedDataStructure": parsed.get("recommendedDataStructure", "array"),
            "timeComplexity": parsed.get("timeComplexity", "O(n)"),
            "spaceComplexity": parsed.get("spaceComplexity", "O(1)"),
            "explanation": parsed.get("explanation", ""),
            "pseudocode": parsed.get("pseudocode", pseudocode),
            "code": {
                "python": py_code,
                "cpp": cpp_code,
                "java": java_code,
            },
            "validation": validations,
            "traceMapping": parsed.get("traceMapping", []),
        }
    except Exception:
        return _build_fallback_response(prompt, pseudocode)
