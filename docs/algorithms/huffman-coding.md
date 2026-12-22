# Huffman Coding

## Problem Statement

Huffman Coding is a greedy algorithm for lossless data compression. Given a set of characters with associated frequencies, it constructs an optimal prefix-free binary code where more frequent characters get shorter codes and less frequent characters get longer codes. No code is a prefix of another, which guarantees unambiguous decoding.

## Core Intuition

The greedy strategy for Huffman Coding is to repeatedly combine the two least-frequent nodes into a new parent node whose frequency is the sum of its children. By always merging the two smallest frequencies first, the algorithm ensures that the most frequent characters end up closest to the root (shortest codes), minimizing the total encoded bit length.

## Step-by-Step Working

1. **Count frequencies**: Scan the input text and count occurrences of each unique character (or use user-provided frequency pairs).
2. **Create leaf nodes**: One leaf node per unique character, each storing `{char, frequency}`.
3. **Build min-priority queue**: Insert all leaf nodes into a binary min-heap ordered by frequency.
4. **Merge loop**: While more than one node remains:
   - Extract the two nodes with minimum frequencies.
   - Create a parent node with frequency = left.frequency + right.frequency.
   - Assign first-extracted node as **left child** (bit `0`), second-extracted node as **right child** (bit `1`).
   - Insert the parent back into the queue.
5. **Tree complete**: The last remaining node is the root.
6. **Generate codes**: Traverse the tree from root; left edge appends `0`, right edge appends `1`. At each leaf, record the character's code.
7. **Encode**: Replace each character in the original text with its Huffman code.

## Deterministic Tie-Breaking

Every node (leaf or internal) is assigned a **globally increasing sequence number** when created. The min-priority queue comparator is:

1. Lower frequency first (primary sort).
2. Lower sequence number first (secondary sort — earlier-created nodes win ties).

This rule is applied uniformly to leaf and internal nodes, ensuring reproducible snapshots: the same input always produces the same tree, codes, and playback sequence.

## Pseudocode

```
Input: text (or manual frequencies)
for each char in text:
    frequency[char]++
for each (char, freq) in frequency:
    create leaf node {char, freq}
    insert into min-priority queue
while queue size > 1:
    left = extractMin(queue)
    right = extractMin(queue)
    parent = {freq: left.freq + right.freq, left, right}
    insert parent into queue
root = queue.extractMin()
generateCodes(root, "")
    if node is leaf: codes[node.char] = currentCode
    else: generateCodes(node.left, code + "0"), generateCodes(node.right, code + "1")
encoded = ""
for each char in text:
    encoded += codes[char]
return {codes, encoded, compressionStats}
```

## Compression Statistics

**Compression ratio** = encoded bits / original bits (a value between 0 and 1).
**Percentage space saved** = (1 − compression ratio) × 100%.

**Original bit count** = UTF-8 byte length of the text × 8 (not `text.length × 8`). JavaScript strings are UTF-16, so `text.length` counts UTF-16 code units, which can overcount multi-byte characters.

**Encoded bit count** = sum of `codes[char].length × charFrequency` across all characters.

**Tree/header overhead** is excluded from all compression calculations. The encoded bit sequence alone is measured; storing the Huffman tree or frequency table would add additional bits not accounted for.

### Example — `"ABRACADABRA"`

Frequencies: A=5, B=2, R=2, C=1, D=1

Codes (one valid deterministic assignment): A=0, B=111, C=1100, D=1101, R=10

Encoded: `0 111 10 0 1100 0 1101 0 111 10 0` = 30 bits

Original: 11 characters × 8 bits = 88 bits

Compression ratio: 30 / 88 = 0.341 (34.1%)

Percentage space saved: 65.9%

### Example — `"AAAAAA"` (ASCII baseline)

Original: 6 characters × 8 bits = 48 bits

Encoded: 'A' = code `"0"` (1 bit) × 6 = 6 bits

Compression ratio: 6 / 48 = 0.125 (12.5%)

Percentage space saved: 87.5%

## Time and Space Complexity

| Metric | Complexity | Notes |
|--------|-----------|-------|
| Time | O(n + Σ log Σ) | n = text length, Σ = unique characters |
| Space (algorithm) | O(Σ + n × L) | Σ = unique chars, L = max code length |
| Space (snapshots) | O(Σ² + n × L) | Precomputed deep-copied snapshots for playback |

## Edge Cases

| Case | Behavior |
|------|----------|
| Empty input | Immediate completed state; no tree, no codes |
| Single unique character | Code = `"0"` (single bit); tree = single root leaf |
| Repeated characters | Frequency counts correctly; codes assigned by frequency |
| Equal frequencies | Deterministic tie-breaking by sequence number |
| Spaces and punctuation | Treated as regular characters |
| Unicode characters and emoji | Processed as Unicode code points via `Array.from(text)` |
| Zero frequency | Rejected — cannot be in priority queue |
| Negative frequency | Rejected as invalid input |
| Non-finite frequency (NaN, Infinity) | Rejected as invalid input |
| Duplicate manual character entries | Rejected — each character may appear only once |

## Single Character Convention

When the input contains only one unique character (e.g., `"AAAAA"`), that character is assigned code `"0"` (a single-bit code). This avoids an empty code string and is a well-defined convention.

## Manual Frequency Mode

Tree/code generation and actual message encoding are **distinct operations**:

- **Tree generation**: Manual character:frequency pairs build the Huffman tree and code table. No original text is required.
- **Message encoding**: Requires a separately supplied text string. Each character in the text is replaced with its Huffman code to produce the encoded bit sequence.
- **No text supplied**: If frequencies are provided without text, the visualization displays the generated codes and the weighted encoded-bit cost, but no encoded bit sequence or compression ratio is shown.

## Visualization Implementation

- **Route:** `/greedy/huffman-coding`
- **Source:** `app/greedy/huffman-coding/page.tsx`
- **Visualization areas:**
  - Frequency Table: Characters, frequencies, generated codes
  - Min Priority Queue: Current queue contents, extract-min, insert-parent
  - Huffman Binary Tree: Hierarchical top-down layout, 0/1 edge labels, node highlighting
  - Encoding Panel: Original text, character-to-code mapping, encoded bit sequence, bit counts, compression ratio
- **Snapshot phases:** `count-freq`, `build-queue`, `merge-nodes`, `build-tree`, `generate-codes`, `encode`, `complete`
- **Statistics:** comparisons, merges, unique chars, total frequency, original/encoded bits, compression ratio, space saved
- **Controls:** Start/Pause/Resume/Reset/Step Forward/Step Backward/speed/Random Text
- **Input:** Editable text input or comma-separated `char:frequency` pairs
- **Original input:** Never mutated during algorithm execution

## Source File Reference

- `app/greedy/huffman-coding/page.tsx` — Complete visualizer implementation
