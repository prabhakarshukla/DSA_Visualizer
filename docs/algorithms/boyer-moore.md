# Boyer–Moore String Matching

## Problem Statement

Given a text string `T` of length `n` and a pattern string `P` of length `m`, find all starting indices in `T` where `P` occurs as a contiguous substring. The algorithm reports every occurrence, including overlapping matches.

## Algorithm — Boyer–Moore String Matching

The Boyer–Moore algorithm is a string-searching algorithm that improves on naive search by scanning the pattern **right to left** and using two precomputed heuristics to skip ahead on mismatches:

1. **Bad Character Heuristic**: When a mismatch occurs at pattern position `j` with text character `c`, the pattern is shifted so that the rightmost occurrence of `c` in the pattern (to the left of position `j`) aligns with `c` in the text. If `c` does not appear in the pattern to the left of `j`, the pattern is shifted past `c`.

2. **Good Suffix Heuristic**: When a mismatch occurs, the algorithm looks at the matched suffix of the pattern (the characters that already matched to the right of the mismatch position). If this suffix occurs elsewhere in the pattern, the pattern is shifted to align that occurrence. Otherwise, it shifts based on the longest prefix that matches a suffix.

On each mismatch, the algorithm takes the **maximum** of the two shifts, guaranteeing at least as much progress as either heuristic alone.

### Pseudocode

```
function boyerMooreMatch(text T, pattern P):
    n = length(T)
    m = length(P)
    matches = []
    comparisons = 0

    if m == 0 or n == 0 or m > n:
        return matches, comparisons

    // Preprocessing
    badChar = buildBadCharTable(P)       // rightmost occurrence of each char
    suff = computeSuffixes(P)             // suffix match lengths
    bmGs = computeGoodSuffixShifts(P, suff)

    i = 0
    while i <= n - m:
        j = m - 1
        while j >= 0 and T[i + j] == P[j]:
            j = j - 1
        if j < 0:
            matches.add(i)
            i += bmGs[0]                 // shift after full match
        else:
            bcShift = max(1, j - badChar[T[i + j]])
            gsShift = bmGs[j]
            i += max(bcShift, gsShift)

    return matches, comparisons
```

### Bad Character Heuristic

Preprocessing: For each character in the pattern, record its **rightmost occurrence index**. Characters not in the pattern have no entry (treated as -1).

On mismatch at pattern position `j` with text character `c = T[i + j]`:
- Let `lastOcc` = rightmost index of `c` in `P[0..j-1]` (or -1 if not present to the left)
- Bad character shift = `max(1, j - lastOcc)`
- If `c` does not appear to the left of `j`, shift past it (`j + 1`)

### Good Suffix Heuristic

Preprocessing: Compute two tables:
- **Suffix table** `suff[i]`: length of the longest suffix of the pattern that ends at position `i`
- **Good suffix shift table** `bmGs[j]`: how far to shift when a mismatch occurs at pattern position `j`

Two cases are handled:
1. The matched suffix occurs elsewhere in the pattern → shift to align that occurrence
2. A prefix of the pattern matches a suffix of the matched portion → shift to align the prefix

### How Visualization Works

#### Character Comparison (Right-to-Left)

At each alignment, the pattern is compared against the text **from right to left** (starting at the last pattern character). Each comparison produces a snapshot showing:
- The text character `T[i + j]` and pattern character `P[j]` being compared, highlighted as **comparing**
- If they match, both are highlighted as **active**
- If they mismatch, both are highlighted as **eliminated**

#### Pattern Alignment

At each starting index `i`, the pattern row is aligned under the text row starting at position `i`. Characters within the alignment window are highlighted as **comparing** unless they have a more specific state (matching, mismatch, found).

#### Heuristic Display

On mismatch, the snapshot shows:
- **Bad character shift**: how far to shift based on the mismatched text character's last occurrence in the pattern
- **Good suffix shift**: how far to shift based on the matched suffix
- **Actual shift**: the maximum of the two

#### Confirmed Matches

When a full match is found, all characters in the matched range are highlighted as **found** on both text and pattern rows. The starting index is added to the match list.

## Complexity

| Metric | Complexity | Notes |
|--------|-----------|-------|
| Preprocessing | O(m + k) | k = alphabet size (bad character table) |
| Best case | O(n/m) | Pattern matches at first position or first char always mismatches |
| Worst case | O(n × m) | Repeated partial matches, e.g., `T = "AAAAA"`, `P = "AAA"` |
| Auxiliary space | O(k) | Bad character table: k = alphabet size; good suffix table: O(m) |

**Important**: Boyer–Moore does **not** guarantee linear worst-case time. The worst case is O(n × m), though it is sublinear on average for natural language text.

## Visualization Behavior

### Character Comparison (Right-to-Left)

Each character comparison produces a snapshot showing:
- The text character `T[i + j]` and pattern character `P[j]` being compared, highlighted as **comparing**
- If they match, both are highlighted as **active**
- If they mismatch, both are highlighted as **eliminated**

### Pattern Alignment

At each starting index `i`, the pattern row is aligned under the text row starting at position `i`. Characters within the alignment window are highlighted as **comparing** unless they have a more specific state (matching, mismatch, found).

#### Heuristic Display

On mismatch, the snapshot shows:
- **Bad character shift**: how far to shift based on the mismatched text character's last occurrence in the pattern
- **Good suffix shift**: how far to shift based on the matched suffix
- **Actual shift**: the maximum of the two

#### Confirmed Matches

When a full match is found, all characters in the matched range are highlighted as **found** on both text and pattern rows. The starting index is added to the match list.

### Empty Pattern Behavior

An empty pattern is explicitly rejected before search begins. This keeps the visualization meaningful and avoids degenerate output.

## Dry Run

**Text:** `"ABCABAB"` (n = 7)  
**Pattern:** `"AB"` (m = 2)

Preprocessing:
- Bad character table: `{'A': 0, 'B': 1}`
- Suffix table: `[0, 2]`
- Good suffix shifts: `[2, 1]`

| Step | Start (i) | Pattern (j) | Comparison | Bad Shift | Good Suffix Shift | Actual Shift | Result |
|------|-----------|-------------|------------|-----------|-------------------|--------------|--------|
| 1 | — | — | — | — | — | — | Initialize |
| 2 | 0 | 1 | T[1]='B' vs P[1]='B' | — | — | — | Match |
| 3 | 0 | 0 | T[0]='A' vs P[0]='A' | — | — | — | Match → found at 0 |
| 4 | — | — | — | — | 2 | 2 | Shift by 2 |
| 5 | 2 | 1 | T[3]='A' vs P[1]='B' | — | — | — | Mismatch |
| 6 | — | — | — | 1 | 1 | 1 | Shift by 1 |
| 7 | 3 | 1 | T[4]='B' vs P[1]='B' | — | — | — | Match |
| 8 | 3 | 0 | T[3]='A' vs P[0]='A' | — | — | — | Match → found at 3 |
| 9 | — | — | — | — | 2 | 2 | Shift by 2 |
| 10 | 5 | 1 | T[6]='B' vs P[1]='B' | — | — | — | Match |
| 11 | 5 | 0 | T[5]='A' vs P[0]='A' | — | — | — | Match → found at 5 |
| 12 | — | — | — | — | 2 | 2 | Shift by 2 |
| 13 | — | — | — | — | — | — | Complete: matches at [0, 3, 5] |

## Usage

1. Enter text in the "Text" field (max 60 characters).
2. Enter a pattern in the "Pattern" field (max 20 characters).
3. Click **Match** to start the visualization.
4. Use **Pause**, **Resume**, **Step Forward**, **Step Back**, and **Reset** to control playback.
5. Adjust speed with the slider.
6. View match indices and shift values in the statistics panel after completion.

## Comparison with Brute Force

| Aspect | Brute Force | Boyer–Moore |
|--------|------------|-------------|
| Comparison direction | Left to right | Right to left |
| Worst case | O(n × m) | O(n × m) |
| Best case | O(n × m) | O(n/m) |
| Typical performance | Checks every position | Skips positions on mismatch |
| Preprocessing | None | O(m + k) |

Boyer–Moore is typically faster than brute force on natural language text because it skips ahead on mismatches rather than checking every position.
