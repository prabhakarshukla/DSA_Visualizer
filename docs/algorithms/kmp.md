# Knuth–Morris–Pratt (KMP) String Matching

## Problem Statement

Given a text string `T` of length `n` and a pattern string `P` of length `m`, find all starting indices in `T` where `P` occurs as a contiguous substring. The algorithm reports every occurrence, including overlapping matches.

## Algorithm — Knuth–Morris–Pratt

KMP is a linear-time string-matching algorithm that avoids re-examining text characters by precomputing an **LPS (Longest Proper Prefix which is also Suffix)** array for the pattern.

## Two Phases

### Phase A — LPS Preprocessing

For each position `i` in the pattern, `lps[i]` stores the length of the longest proper prefix of `P[0..i]` that is also a suffix of `P[0..i]`. A proper prefix is one that is not equal to the entire string.

Preprocessing uses two pointers:
- `len` — length of the current longest prefix-suffix match
- `i` — current position being processed

Algorithm:
```
lps[0] = 0
len = 0, i = 1
while i < m:
    if P[i] == P[len]:
        len += 1
        lps[i] = len
        i += 1
    else if len != 0:
        len = lps[len - 1]   // fall back using previously computed LPS
    else:
        lps[i] = 0
        i += 1
```

On a mismatch with `len > 0`, the algorithm falls back using `lps[len - 1]` rather than restarting from scratch. This is the key insight that makes LPS construction linear.

### Phase B — Pattern Searching

The search compares text and pattern left to right:
- `i` — text index
- `j` — pattern index

```
i = 0, j = 0
while i < n:
    if P[j] == T[i]:
        i += 1
        j += 1
    if j == m:
        matches.add(i - j)
        j = lps[j - 1]        // fall back to find overlapping matches
    else if i < n and P[j] != T[i]:
        if j != 0:
            j = lps[j - 1]    // fall back using LPS
        else:
            i += 1            // no prefix to fall back to, advance text
```

On a mismatch with `j > 0`, the pattern is shifted using `lps[j - 1]` without advancing the text index. On a mismatch with `j === 0`, the text index advances by one.

## Pseudocode

```
function kmpMatch(text T, pattern P):
    n = length(T)
    m = length(P)
    matches = []
    preprocessingComparisons = 0
    searchComparisons = 0

    if m == 0 or n == 0 or m > n:
        return matches, preprocessingComparisons, searchComparisons

    // Phase A: LPS preprocessing
    lps = computeLPS(P)
    len = 0, i = 1
    while i < m:
        preprocessingComparisons += 1
        if P[i] == P[len]:
            len += 1
            lps[i] = len
            i += 1
        else if len != 0:
            len = lps[len - 1]
        else:
            lps[i] = 0
            i += 1

    // Phase B: Search
    i = 0, j = 0
    while i < n:
        searchComparisons += 1
        if P[j] == T[i]:
            i += 1
            j += 1
        if j == m:
            matches.add(i - j)
            j = lps[j - 1]
        else if i < n and P[j] != T[i]:
            if j != 0:
                j = lps[j - 1]
            else:
                i += 1

    return matches, preprocessingComparisons, searchComparisons
```

## Complexity

| Metric | Complexity | Notes |
|--------|-----------|-------|
| LPS preprocessing | O(m) | Each iteration either increases `i` or decreases `len` |
| Search | O(n) | Each iteration either increases `i` or decreases `j` |
| Total time | O(n + m) | Linear in combined input size |
| Auxiliary space | O(m) | LPS array storage |

## Visualization Behavior

### LPS Preprocessing

During preprocessing, the visualizer shows:
- `lps` array construction with current `len` and `i` indices
- Character comparisons between `P[i]` and `P[len]`
- Fallback behavior when `len > 0` and characters mismatch
- LPS array values filled in as they are computed

### Pattern Searching

During the search phase:
- Text and pattern characters are compared left to right
- Current `i` (text index) and `j` (pattern index) are highlighted
- On match, both indices advance
- On mismatch with `j > 0`, `j` falls back to `lps[j - 1]` without advancing `i`
- On mismatch with `j === 0`, `i` advances by one
- Full matches are recorded and `j` falls back to `lps[j - 1]` to find overlapping matches

## Dry Run

**Text:** `"ABABABC"` (n = 7)  
**Pattern:** `"ABABC"` (m = 5)

**LPS Preprocessing:**
```
i=1: P[1]='B' vs P[0]='A' → mismatch, len=0 → lps[1]=0, i=2
i=2: P[2]='A' vs P[0]='A' → match, len=1 → lps[2]=1, i=3
i=3: P[3]='B' vs P[1]='B' → match, len=2 → lps[3]=2, i=4
i=4: P[4]='C' vs P[2]='A' → mismatch, len=2 → len=lps[1]=0
i=4: P[4]='C' vs P[0]='A' → mismatch, len=0 → lps[4]=0, i=5
LPS = [0, 0, 1, 2, 0]
```

**Search:**
```
i=0, j=0: T[0]='A' vs P[0]='A' → match, i=1, j=1
i=1, j=1: T[1]='B' vs P[1]='B' → match, i=2, j=2
i=2, j=2: T[2]='A' vs P[2]='A' → match, i=3, j=3
i=3, j=3: T[3]='B' vs P[3]='B' → match, i=4, j=4
i=4, j=4: T[4]='A' vs P[4]='C' → mismatch, j=lps[3]=2
i=4, j=2: T[4]='A' vs P[2]='A' → match, i=5, j=3
i=5, j=3: T[5]='B' vs P[3]='B' → match, i=6, j=4
i=6, j=4: T[6]='C' vs P[4]='C' → match, i=7, j=5
j=5==m: match at i-j=2, j=lps[4]=0
i=7, j=0: i==n, done
Matches: [2]
```

## Usage

1. Enter text in the "Text" field (max 60 characters).
2. Enter a pattern in the "Pattern" field (max 20 characters).
3. Click **Match** to start the visualization.
4. Use **Pause**, **Resume**, **Step Forward**, **Step Back**, and **Reset** to control playback.
5. Adjust speed with the slider.
6. View match indices, LPS array, and comparison counts in the statistics panel after completion.

## Comparison with Brute Force and Boyer–Moore

| Aspect | Brute Force | Boyer–Moore | KMP |
|--------|------------|-------------|-----|
| Comparison direction | Left to right | Right to left | Left to right |
| Preprocessing | None | O(m + k) | O(m) |
| Best case | O(n × m) | O(n/m) | O(n) |
| Worst case | O(n × m) | O(n × m) | O(n + m) |
| Space | O(1) | O(k) | O(m) |

KMP guarantees linear time O(n + m) in all cases, unlike Brute Force and Boyer–Moore which can degrade to O(n × m) in the worst case. It never re-examines a text character that has already been matched.
