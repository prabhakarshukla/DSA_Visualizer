# Brute Force String Matching

## Problem Statement

Given a text string `T` of length `n` and a pattern string `P` of length `m`, find all starting indices in `T` where `P` occurs as a contiguous substring. The algorithm reports every occurrence, including overlapping matches.

### Example

```
Text:    A B C A B A B
Pattern:   A B
Matches:   ^     ^     ^
Indices:   0     3     5
```

## Algorithm — Naive String Matching

The brute force (naive) string matching algorithm slides the pattern across the text one position at a time. At each starting position, it compares pattern characters sequentially with the corresponding text characters. On the first mismatch, it shifts the pattern by exactly one position and continues.

### Pseudocode

```
function bruteForceMatch(text T, pattern P):
    n = length(T)
    m = length(P)
    matches = []
    comparisons = 0

    if m == 0 or n == 0 or m > n:
        return matches, comparisons

    for i = 0 to n - m:
        j = 0
        while j < m:
            comparisons = comparisons + 1
            if T[i + j] != P[j]:
                break
            j = j + 1
        if j == m:
            matches.add(i)

    return matches, comparisons
```

### How It Works

1. **Initialization**: Set `n = length(text)`, `m = length(pattern)`, and an empty match list.
2. **Outer loop**: For each starting index `i` from `0` to `n - m` (inclusive):
   - Align the pattern under the text starting at index `i`.
   - Set `j = 0` (pattern index).
3. **Inner loop**: Compare `T[i + j]` with `P[j]` sequentially:
   - If `T[i + j] != P[j]`, stop the inner loop (mismatch).
   - Otherwise, increment `j` and continue.
4. **Match detection**: If `j == m` after the inner loop, every character matched — record `i` as a match.
5. **Shift**: Move to the next starting position `i + 1` and repeat.
6. **Termination**: When all starting positions have been examined, return the list of match indices.

## Complexity

| Metric | Complexity | Notes |
|--------|-----------|-------|
| Best case | O(n) | Pattern matches at the first position, or first character mismatches immediately at every position |
| Worst case | O(n × m) | Repeated partial matches, e.g., `T = "AAAAA"`, `P = "AAA"` |
| Auxiliary space | O(1) | Excluding visualization snapshots and stored result indices |

## Visualization Behavior

### Character Comparison

Each character comparison produces a snapshot showing:
- The text character `T[i + j]` and pattern character `P[j]` being compared, highlighted as **comparing**.
- If they match, both are highlighted as **active**.
- If they mismatch, both are highlighted as **eliminated**.

### Pattern Alignment

At each starting index `i`, the pattern row is aligned under the text row starting at position `i`. Characters within the alignment window are highlighted as **comparing** unless they have a more specific state (matching, mismatch, found).

### Confirmed Matches

When a full match is found, all characters in the matched range are highlighted as **found** on both text and pattern rows. The starting index is added to the match list.

### Edge Cases

| Case | Behavior |
|------|----------|
| Empty text | Rejected before search: "Text is empty." |
| Empty pattern | Rejected before search: "Pattern is empty." |
| Pattern longer than text | Rejected before search: "Pattern (length m) is longer than text (length n)." |
| No match | Reports zero matches; search completes normally |
| Multiple matches | All start indices recorded and displayed |
| Overlapping matches | Supported (shift is always 1), e.g., `T = "AAAA"`, `P = "AA"` → matches at `[0, 1, 2]` |
| Case-sensitive | Native string comparison (`!==`) is case-sensitive: `"a" != "A"` |
| Pattern equals text | Single match at index `0` |
| Match at index 0 | Detected correctly |
| Match at last valid index | Detected correctly |
| Single-character pattern | Works normally |
| Single-character text | Works normally if pattern length ≤ 1 |

### Empty Pattern Behavior

An empty pattern is explicitly rejected before search begins. While one could argue that an empty pattern matches at every position (including after the last character), the visualizer treats it as invalid input and prompts the user to enter a non-empty pattern. This keeps the visualization meaningful and avoids degenerate output.

## Dry Run

**Text:** `"ABCABAB"` (n = 7)  
**Pattern:** `"AB"` (m = 2)

| Step | Start (i) | Pattern (j) | Comparison | Result |
|------|-----------|-------------|------------|--------|
| 1 | — | — | — | Initialize |
| 2 | 0 | 0 | T[0]='A' vs P[0]='A' | Match |
| 3 | 0 | 1 | T[1]='B' vs P[1]='B' | Match → found at 0 |
| 4 | 1 | 0 | T[1]='B' vs P[0]='A' | Mismatch → shift |
| 5 | 2 | 0 | T[2]='C' vs P[0]='A' | Mismatch → shift |
| 6 | 3 | 0 | T[3]='A' vs P[0]='A' | Match |
| 7 | 3 | 1 | T[4]='B' vs P[1]='B' | Match → found at 3 |
| 8 | 4 | 0 | T[4]='B' vs P[0]='A' | Mismatch → shift |
| 9 | 5 | 0 | T[5]='A' vs P[0]='A' | Match |
| 10 | 5 | 1 | T[6]='B' vs P[1]='B' | Match → found at 5 |
| 11 | — | — | — | Complete: matches at [0, 3, 5] |

## Usage

1. Enter text in the "Text" field (max 60 characters).
2. Enter a pattern in the "Pattern" field (max 20 characters).
3. Click **Match** to start the visualization.
4. Use **Pause**, **Resume**, **Step Forward**, **Step Back**, and **Reset** to control playback.
5. Adjust speed with the slider.
6. View match indices in the "Matches Found" panel after completion.
