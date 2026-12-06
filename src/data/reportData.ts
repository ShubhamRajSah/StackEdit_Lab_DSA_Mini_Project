export interface ComplexityRow {
  operation: string;
  cFunction: string;
  timeComplexity: string;
  spaceComplexity: string;
  justification: string;
}

export interface ComparisonRow {
  criterion: string;
  arrayStack: string;
  linkedListStack: string;
}

export const REPORT_METADATA = {
  title: 'Implementation of an Undo/Redo Text Editor Simulation Using Stacks in C',
  course: 'Data Structures and Algorithms (DSA) — 3rd Semester B.Tech / B.E.',
  language: 'C (ISO C11 Standard)',
  dataStructure: 'Two Array-Based Stacks (LIFO Abstract Data Type)',
};

export const ARRAY_VS_LINKED_COMPARISON: ComparisonRow[] = [
  {
    criterion: 'Memory Allocation',
    arrayStack: 'Static, contiguous block allocated at compile time (MAX_STACK × MAX_TEXT bytes).',
    linkedListStack: 'Dynamic, non-contiguous nodes allocated at runtime via malloc() / free().',
  },
  {
    criterion: 'Capacity Constraint',
    arrayStack: 'Fixed upper bound (MAX_STACK); susceptible to Stack Overflow once full.',
    linkedListStack: 'Grows dynamically until system heap memory is exhausted.',
  },
  {
    criterion: 'Memory Overhead',
    arrayStack: 'Zero pointer overhead, though unused slots in fixed strings remain reserved.',
    linkedListStack: 'Requires an extra next pointer (8 bytes on 64-bit systems) per node.',
  },
  {
    criterion: 'Cache Locality',
    arrayStack: 'High spatial locality because consecutive states sit adjacently in RAM.',
    linkedListStack: 'Lower locality due to scattered heap allocations and pointer chasing.',
  },
  {
    criterion: 'Implementation Safety',
    arrayStack: 'Simple index arithmetic (top++ / top--); eliminates memory leak risks.',
    linkedListStack: 'Requires careful pointer manipulation and explicit free() on pop/clear.',
  },
  {
    criterion: 'Best Fit for Mini-Project',
    arrayStack: 'Ideal for bounded undo histories (e.g., last 20–100 edits) with predictable memory.',
    linkedListStack: 'Preferred in production editors needing unbounded history or variable-length deltas.',
  },
];

export const COMPLEXITY_MATRIX: ComplexityRow[] = [
  {
    operation: 'Initialize Stack',
    cFunction: 'initStack()',
    timeComplexity: 'O(1)',
    spaceComplexity: 'O(1)',
    justification: 'Assigns s->top = -1 in a single constant-time statement.',
  },
  {
    operation: 'Empty / Full Check',
    cFunction: 'isEmpty() / isFull()',
    timeComplexity: 'O(1)',
    spaceComplexity: 'O(1)',
    justification: 'Evaluates one integer comparison against -1 or MAX_STACK - 1.',
  },
  {
    operation: 'Inspect Top Element',
    cFunction: 'peek()',
    timeComplexity: 'O(1)',
    spaceComplexity: 'O(1)',
    justification: 'Returns direct pointer to s->items[s->top] without copying characters.',
  },
  {
    operation: 'Push Text State',
    cFunction: 'push()',
    timeComplexity: 'O(L)',
    spaceComplexity: 'O(1) aux',
    justification: 'Increments top in O(1) and copies up to L characters (L < MAX_TEXT) via strncpy().',
  },
  {
    operation: 'Pop Text State',
    cFunction: 'pop()',
    timeComplexity: 'O(L)',
    spaceComplexity: 'O(1) aux',
    justification: 'Copies the top string of length L into output buffer and decrements top.',
  },
  {
    operation: 'Clear Redo History',
    cFunction: 'clearStack()',
    timeComplexity: 'O(1)',
    spaceComplexity: 'O(1)',
    justification: 'Logically discards all redo entries by resetting top = -1 without looping.',
  },
  {
    operation: 'Type / Append Text',
    cFunction: 'typeOrAppendText()',
    timeComplexity: 'O(L + K)',
    spaceComplexity: 'O(MAX_TEXT)',
    justification: 'Pushes current text O(L), appends K new characters O(K), and clears Redo stack in O(1).',
  },
  {
    operation: 'Undo Last Action',
    cFunction: 'undoAction()',
    timeComplexity: 'O(L)',
    spaceComplexity: 'O(1) aux',
    justification: 'Performs one push() to Redo stack and one pop() from Undo stack.',
  },
  {
    operation: 'Redo Last Action',
    cFunction: 'redoAction()',
    timeComplexity: 'O(L)',
    spaceComplexity: 'O(1) aux',
    justification: 'Performs one push() to Undo stack and one pop() from Redo stack.',
  },
  {
    operation: 'Display Stack',
    cFunction: 'display()',
    timeComplexity: 'O(N · L)',
    spaceComplexity: 'O(1) aux',
    justification: 'Iterates over all N stored states (0 to top) and prints strings up to length L.',
  },
];

export const FULL_REPORT_PLAIN_TEXT = `================================================================================
DATA STRUCTURES AND ALGORITHMS (DSA) MINI-PROJECT REPORT
Title: Implementation of an Undo/Redo Text Editor Simulation Using Stacks in C
================================================================================

1. ABSTRACT & PROBLEM STATEMENT
--------------------------------------------------------------------------------
1.1 Abstract
Modern text editors, integrated development environments (IDEs), and document
processors rely heavily on responsive state-reversion mechanisms—commonly known
as Undo (Ctrl+Z) and Redo (Ctrl+Y)—to protect users from accidental edits and
enable non-destructive exploration. This project presents the design and
implementation of a menu-driven Undo/Redo Text Editor Simulation written in
ISO C11 using two array-based Stack data structures: an Undo Stack and a Redo
Stack. Each stack stores historical snapshots of the active document string and
enforces Last-In, First-Out (LIFO) ordering through standard Abstract Data Type
(ADT) primitives: push(), pop(), peek(), isEmpty(), isFull(), clearStack(), and
display(). By pairing bounded string operations with strict stack-invariant
management—specifically clearing the Redo Stack whenever a new edit creates a
divergent timeline—the system delivers predictable O(L) state transitions,
deterministic memory footprint, and complete protection against buffer
overflows, stack overflow, and stack underflow.

1.2 Problem Statement
Users interacting with plain text buffers frequently introduce typographical
errors, unwanted deletions, or experimental modifications. Without a
structured history mechanism, recovering an earlier document state requires
manual retyping or saving redundant files. Furthermore, reverting multiple
changes in reverse chronological order and selectively reapplying reverted
changes requires a strict ordering discipline:
  • The most recent edit must always be the first one undone (LIFO).
  • The most recently undone edit must always be the first one redone (LIFO).
  • Introducing a brand-new edit after one or more Undo operations must
    invalidate the obsolete Redo history to preserve timeline consistency.

This mini-project models and solves these requirements in C by coordinating two
independent stacks around a single active document buffer.

2. THEORETICAL BACKGROUND OF STACK DATA STRUCTURE
--------------------------------------------------------------------------------
2.1 The LIFO Principle
A Stack is a linear Abstract Data Type (ADT) that restricts all insertions and
deletions to a single end called the TOP. Because the last element inserted
onto the stack is always the first element removed, stacks follow the
Last-In, First-Out (LIFO) principle. A physical analogy is a stack of trays in
a cafeteria: a new tray is placed on top (push), and the next person takes the
topmost tray (pop).

2.2 Core Stack ADT Operations
  • push(S, x)   : Inserts element x onto the top of stack S if not full.
  • pop(S)       : Removes and returns the top element of stack S if not empty.
  • peek(S)      : Inspects the top element without modifying stack S.
  • isEmpty(S)   : Checks whether top == -1 (prevents Stack Underflow).
  • isFull(S)    : Checks whether top == MAX_STACK - 1 (prevents Stack Overflow).
  • display(S)   : Traverses elements from top down to index 0 for diagnostics.

2.3 Array Representation vs. Linked List Representation
  [Criterion]           | [Array-Based Stack]              | [Linked List-Based Stack]
  ----------------------+----------------------------------+-----------------------------------
  Memory Allocation     | Static contiguous array          | Dynamic heap nodes (malloc/free)
  Capacity Limit        | Fixed (MAX_STACK)                | Bounded only by available RAM
  Pointer Overhead      | None                             | Extra next pointer per node
  Cache Performance     | High spatial locality            | Lower due to non-contiguous nodes
  Leak / Safety Risk    | Zero heap leak risk              | Requires strict free() discipline
  Project Suitability   | Ideal for bounded undo history   | Ideal for unbounded delta logs

Why Array-Based Stacks Were Chosen for This Simulation:
For an educational C simulation with a well-defined history window (MAX_STACK =
20, MAX_TEXT = 256), a contiguous 2D character array struct (items[MAX_STACK][MAX_TEXT])
guarantees zero dynamic memory leaks, simplifies clearStack() to a single O(1)
statement (top = -1), and demonstrates explicit overflow/underflow handling.

3. SYSTEM DESIGN & ALGORITHM
--------------------------------------------------------------------------------
3.1 Architectural Components
The editor maintains three primary memory structures:
  1. currentText[MAX_TEXT] : Active string buffer displayed to the user.
  2. undoStack (Stack)     : Stores prior snapshots ready to be restored via Undo.
  3. redoStack (Stack)     : Stores undone snapshots ready to be reapplied via Redo.

Invariant Rule:
At any moment, the chronological timeline of the document is:
  Bottom of undoStack -> ... -> Top of undoStack -> [currentText] -> Top of redoStack -> ... -> Bottom of redoStack.

3.2 Algorithm 1: Type / Append New Text
  Step 1: Start.
  Step 2: Check if isFull(undoStack) is true. If so, print Stack Overflow
          warning and return.
  Step 3: Read new text string 'input' safely using fgets() and strip '\\n'.
  Step 4: If length(input) == 0, ignore empty edit and return.
  Step 5: Verify length(currentText) + length(input) < MAX_TEXT. If exceeded,
          report buffer capacity error and return.
  Step 6: Call push(undoStack, currentText) to archive the pre-edit snapshot.
  Step 7: Append 'input' onto currentText using bounded strncat().
  Step 8: Call clearStack(redoStack) to discard stale future states.
  Step 9: Display confirmation and updated currentText. Stop.

3.3 Algorithm 2: Undo Last Action
  Step 1: Start.
  Step 2: Check if isEmpty(undoStack) is true. If so, print "Nothing to Undo"
          (Underflow guard) and return.
  Step 3: Check if isFull(redoStack) is true. If so, report Redo Stack full
          error and return.
  Step 4: Call push(redoStack, currentText) to preserve current state for Redo.
  Step 5: Call pop(undoStack, currentText) to restore the previous snapshot.
  Step 6: Display confirmation and restored currentText. Stop.

3.4 Algorithm 3: Redo Last Action
  Step 1: Start.
  Step 2: Check if isEmpty(redoStack) is true. If so, print "Nothing to Redo"
          (Underflow guard) and return.
  Step 3: Check if isFull(undoStack) is true. If so, report Undo Stack full
          error and return.
  Step 4: Call push(undoStack, currentText) to move current state back to Undo.
  Step 5: Call pop(redoStack, currentText) to reapply the undone snapshot.
  Step 6: Display confirmation and reapplied currentText. Stop.

4. TIME AND SPACE COMPLEXITY ANALYSIS
--------------------------------------------------------------------------------
Let N = number of states stored in a stack (N <= MAX_STACK),
    L = length of the current text string (L < MAX_TEXT),
    K = length of newly appended text.

  Operation          | Time Complexity | Auxiliary Space | Explanation
  -------------------+-----------------+-----------------+----------------------------
  initStack()        | O(1)            | O(1)            | Sets top = -1
  isEmpty()          | O(1)            | O(1)            | Checks top == -1
  isFull()           | O(1)            | O(1)            | Checks top == MAX_STACK - 1
  peek()             | O(1)            | O(1)            | Returns pointer to top item
  push()             | O(L)            | O(1)            | Copies L chars into slot
  pop()              | O(L)            | O(1)            | Copies L chars out of slot
  clearStack()       | O(1)            | O(1)            | Resets top = -1 directly
  Type / Append      | O(L + K)        | O(MAX_TEXT)     | Push O(L) + concat O(K)
  Undo Action        | O(L)            | O(1)            | Push O(L) + Pop O(L)
  Redo Action        | O(L)            | O(1)            | Push O(L) + Pop O(L)
  display()          | O(N * L)        | O(1)            | Prints all N stack strings

Total Space Complexity:
  Two stacks of size MAX_STACK storing strings of MAX_TEXT bytes require:
  S(MAX_STACK, MAX_TEXT) = O(2 * MAX_STACK * MAX_TEXT)
  With MAX_STACK = 20 and MAX_TEXT = 256, total stack memory is 10,240 bytes
  (~10 KB), which is fixed, deterministic, and lightweight.
  Note: If strings were stored by pointer (or fixed-size primitives like int),
  push() and pop() pointer manipulations are strictly O(1). Because full C-string
  snapshots are copied by value to prevent aliasing bugs, copy time scales
  linearly with string length L (O(L)), which is bounded by constant MAX_TEXT.

5. REAL-WORLD APPLICATIONS, ADVANTAGES, AND LIMITATIONS OF STACKS
--------------------------------------------------------------------------------
5.1 Real-World Applications
  1. Text Editors & Creative Software: Undo/Redo history in VS Code, Microsoft
     Word, Adobe Photoshop, and Figma.
  2. Web Browser History Navigation: Back and Forward buttons use the exact
     same dual-stack architecture (Back Stack + Forward Stack).
  3. Function Call Stack & Recursion: Compilers and CPUs push stack frames
     (return addresses, local variables, saved registers) on every function call.
  4. Expression Evaluation & Syntax Parsing: Infix-to-Postfix conversion,
     parenthesis balancing, and compiler AST evaluation.
  5. Backtracking Algorithms: Depth-First Search (DFS), maze solvers, and
     Sudoku solvers rely on explicit or implicit stacks.

5.2 Advantages of Stack-Based Undo/Redo
  • Natural LIFO alignment with human temporal editing expectations.
  • Fast O(1) stack pointer updates and O(1) Redo-branch invalidation.
  • Clean modular separation between document state and history management.
  • Simple to test, verify, and reason about formally during debugging.

5.3 Limitations & Production Enhancements
  • Fixed History Window: Static arrays cap Undo depth at MAX_STACK states.
    (Enhancement: Use a circular stack or doubly linked list to drop oldest
    states gracefully rather than refusing new edits.)
  • Full Snapshot Memory Redundancy: Storing entire document copies per edit
    uses O(N * L) memory for large files.
    (Enhancement: Production editors apply the Command Pattern or Delta/Diff
    Encoding—storing only inserted/deleted substrings and cursor offsets—or
    Piece Tables / Rope data structures.)
  • Linear History Only: Clearing the Redo stack discards alternate branches.
    (Enhancement: Editors like Vim and Emacs support Undo Trees to preserve
    branching edit histories.)
`;
