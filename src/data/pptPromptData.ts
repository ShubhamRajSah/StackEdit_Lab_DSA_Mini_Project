export interface SlideBlueprint {
  number: number;
  title: string;
  bullets: string[];
  speakerNotes: string;
  diagramSuggestion: string;
}

export const GEMINI_PPT_PROMPT = `Act as a Computer Science Professor and Technical Presentation Designer. Create a complete, well-structured 12-slide PowerPoint presentation (PPT) for my 3rd-semester engineering Data Structures and Algorithms (DSA) mini-project.

PROJECT DETAILS:
- Project Title: Implementation of an Undo/Redo Text Editor Simulation Using Stacks in C
- Course: Data Structures & Algorithms (3rd Semester B.Tech / B.E. Computer Science)
- Core Architecture: Two Array-Based Stacks (Undo Stack & Redo Stack) in ISO C11
- Core Stack Operations Implemented: push(), pop(), peek(), isEmpty(), isFull(), clearStack(), display()
- Menu Operations: (1) Type / Append Text, (2) Undo Last Action, (3) Redo Last Action, (4) View Current Text & Stack Status, (5) Exit

FORMATTING REQUIREMENTS FOR EVERY SLIDE:
For each of the 12 slides, provide:
1. Slide Number & Crisp Title
2. 4–5 concise, presentation-ready bullet points (max 12–15 words per bullet; avoid dense paragraphs)
3. Suggested Diagram, Flowchart, or Visual Layout (specific visual elements I should draw in PowerPoint / Canva)
4. Speaker Notes (60–90 words written in natural spoken English for my live viva presentation)

SLIDE-BY-SLIDE STRUCTURE TO GENERATE:
- Slide 1: Title Slide — Project Title, Course Name, Student Name / Roll No. placeholders, College Name, Academic Year.
- Slide 2: Introduction & Problem Statement — Why Undo/Redo matters in editors, the challenge of non-destructive editing, and why linear arrays alone fail without LIFO discipline.
- Slide 3: Project Objectives & Scope — Menu-driven C console simulator, two-stack coordination, safe string input handling, overflow/underflow protection.
- Slide 4: Stack Data Structure Fundamentals — LIFO principle, TOP pointer semantics, core ADT operations (push, pop, peek, isEmpty, isFull).
- Slide 5: Array vs. Linked List Representation — Clean comparison table (memory allocation, capacity, cache locality, pointer overhead) and justification for choosing bounded arrays in C.
- Slide 6: System Architecture (Two-Stack Model) — How currentText interacts with Undo Stack and Redo Stack; timeline invariant diagram.
- Slide 7: Step-by-Step Algorithms (Type, Undo, Redo) — Concise pseudocode for Type/Append (push to Undo + clear Redo), Undo (current -> Redo, pop Undo), and Redo (current -> Undo, pop Redo).
- Slide 8: Core C Data Structure & Implementation Highlights — Show the Stack struct (char items[MAX_STACK][MAX_TEXT]; int top;) and key highlights of safe push()/pop()/readLine().
- Slide 9: Dry Run / Live Execution Trace — Walk through a concrete 4-step sequence ("Data" -> "Data Structures" -> Undo -> Redo -> New Edit clears Redo Stack) with stack states at each step.
- Slide 10: Time & Space Complexity Analysis — Clean Big-O table comparing O(1) pointer checks (isEmpty, isFull, peek, clearStack) vs. O(L) snapshot copy (push, pop, Undo, Redo) and O(2 * MAX_STACK * MAX_TEXT) memory footprint.
- Slide 11: Real-World Applications, Advantages & Limitations — Browser Back/Forward, IDEs, call stack, plus memory trade-offs of full snapshots vs. Command/Delta pattern.
- Slide 12: Conclusion, Future Enhancements & Q&A — Summary of learnings, future upgrades (Linked List / Circular Stack, Delta compression, File I/O persistence, Undo Tree), and closing Thank You prompt.

STYLE & TONE GUIDELINES:
- Keep technical terminology accurate for a university DSA evaluation panel.
- Suggest a clean academic visual theme (Navy/Slate primary, Sky Blue for Undo Stack, Amber for Redo Stack, crisp sans-serif + monospace code blocks).
- Include 3 likely Viva Q&A questions at the very end so I can prepare for professor follow-ups.`;

export const SLIDE_BLUEPRINTS: SlideBlueprint[] = [
  {
    number: 1,
    title: 'Title Slide: Undo/Redo Text Editor Simulation Using Stacks in C',
    bullets: [
      'Project Title: Implementation of an Undo/Redo Text Editor Simulation Using Stacks in C',
      'Subject: Data Structures and Algorithms (DSA) Mini-Project — 3rd Semester',
      'Presented By: [Your Name] | Roll No: [Your Roll Number] | Branch: CSE / IT',
      'Guided By: [Professor Name] | Department of Computer Science & Engineering',
    ],
    speakerNotes:
      'Good morning respected faculty and classmates. Today I am presenting my Data Structures and Algorithms mini-project: an Undo/Redo Text Editor Simulation implemented using two Stacks in C. In the next few minutes, I will walk through the problem statement, stack theory, two-stack architecture, C implementation, complexity analysis, and real-world relevance.',
    diagramSuggestion:
      'Minimalist header banner with two stylized vertical stack diagrams flanking a document window icon; clean deep-navy and slate academic palette.',
  },
  {
    number: 2,
    title: 'Introduction & Problem Statement',
    bullets: [
      'Accidental edits, deletions, and formatting mistakes are inevitable during text editing.',
      'Users expect instant Ctrl+Z (Undo) and Ctrl+Y (Redo) without manual retyping.',
      'Reversing edits strictly follows reverse chronological order (Last-In, First-Out).',
      'A new edit after an Undo must discard obsolete forward history to prevent conflicts.',
    ],
    speakerNotes:
      'Every modern software user relies on Undo and Redo daily, yet the underlying data structure is remarkably elegant. The core problem is managing document history so that the latest change is always undone first, undone actions can be reapplied in exact order, and branching edits cleanly reset stale future states.',
    diagramSuggestion:
      'Split visual: Left side shows a linear timeline of edits (State 0 -> State 1 -> State 2); right side highlights the Ctrl+Z / Ctrl+Y reversal loop.',
  },
  {
    number: 3,
    title: 'Project Objectives & System Scope',
    bullets: [
      'Build a clean, menu-driven C console application adhering to ISO C11 standards.',
      'Implement two synchronized stacks: Undo Stack and Redo Stack.',
      'Develop all core ADT functions: push(), pop(), peek(), isEmpty(), isFull(), display().',
      'Guarantee safety against buffer overflow, stack overflow, and stack underflow.',
    ],
    speakerNotes:
      'Our objective is not merely to mimic Undo and Redo, but to build a complete, modular Stack ADT in C. Every boundary condition—empty stack underflow, full stack overflow, and multi-word string input—is handled cleanly without crashes or compiler warnings.',
    diagramSuggestion:
      'Four-quadrant objective grid with numbered icons (01 Menu CLI, 02 Two Stacks, 03 Stack ADT, 04 Safety Guards).',
  },
  {
    number: 4,
    title: 'Theoretical Background: The Stack Data Structure',
    bullets: [
      'Linear Abstract Data Type governed by the Last-In, First-Out (LIFO) principle.',
      'All insertions (push) and removals (pop) occur strictly at the TOP pointer.',
      'Initial empty state represented by top = -1; full state by top = MAX - 1.',
      'Auxiliary operations include peek() for non-destructive inspection and display().',
    ],
    speakerNotes:
      'A stack restricts access to one end called the top. Just like a stack of books or cafeteria trays, the last item pushed onto the stack is the very first item popped off. Tracking a single integer index called top lets us test empty and full states in constant O(1) time.',
    diagramSuggestion:
      'Vertical stack container diagram with indexed slots [0..4], curved "push()" entry arrow on the left, "pop()" exit arrow on the right, and a bold "TOP" pointer indicator.',
  },
  {
    number: 5,
    title: 'Array vs. Linked List Stack Representation',
    bullets: [
      'Array Stack: Contiguous static memory, O(1) index access, zero pointer overhead.',
      'Linked List Stack: Dynamic heap growth via malloc()/free(), no fixed capacity limit.',
      'Array Stack offers superior cache locality and prevents dynamic memory leaks.',
      'Selected bounded Array Stack (MAX_STACK = 20) for predictable, safe mini-project design.',
    ],
    speakerNotes:
      'Stacks can be implemented using arrays or linked lists. While linked lists offer dynamic capacity, they add pointer overhead and require manual deallocation when clearing the Redo stack. For a bounded undo window in C, an array-based stack gives deterministic memory usage and allows O(1) stack clearing simply by resetting top to -1.',
    diagramSuggestion:
      'Two-column architectural comparison table with small memory layout sketches: contiguous array blocks vs. heap nodes linked by arrows.',
  },
  {
    number: 6,
    title: 'System Design: Two-Stack Undo/Redo Architecture',
    bullets: [
      'Active Document Buffer (currentText) holds the live visible text string.',
      'Undo Stack archives snapshots captured immediately before each new edit.',
      'Redo Stack stores snapshots popped away during Undo operations.',
      'Timeline Invariant: Undo Stack (past) <- [currentText] -> Redo Stack (future).',
    ],
    speakerNotes:
      'This slide captures the heart of the project. Picture the active document sitting right between two vertical stacks. Typing pushes the old document left into the Undo stack. Undoing pushes the current document right into the Redo stack and pops the previous state from Undo. Redoing simply reverses that arrow.',
    diagramSuggestion:
      'Centerpiece architecture diagram: [Undo Stack] <-- push/pop --> [Current Text Buffer] <-- push/pop --> [Redo Stack], color-coded in Blue (Undo), Emerald (Active), and Amber (Redo).',
  },
  {
    number: 7,
    title: 'Core Algorithms: Type, Undo, and Redo',
    bullets: [
      'Type / Append: push(undoStack, currentText) -> append input -> clearStack(redoStack).',
      'Undo: Guard !isEmpty(undoStack) -> push(redoStack, currentText) -> pop(undoStack, currentText).',
      'Redo: Guard !isEmpty(redoStack) -> push(undoStack, currentText) -> pop(redoStack, currentText).',
      'Clearing redoStack on new edits prevents inconsistent branching timelines.',
    ],
    speakerNotes:
      'Notice the symmetry between Undo and Redo: each performs one push and one pop across opposite stacks. The most important subtle rule is in Type/Append—once you undo back to an earlier sentence and type something new, the old Redo stack is cleared immediately so the timeline stays linear and unambiguous.',
    diagramSuggestion:
      'Three-lane horizontal flowchart showing decision diamonds for isEmpty() / isFull() guards and exact push/pop/clear actions for Type, Undo, and Redo.',
  },
  {
    number: 8,
    title: 'C Implementation & Safe Programming Highlights',
    bullets: [
      'typedef struct { char items[MAX_STACK][MAX_TEXT]; int top; } Stack;',
      'Uses fgets() + newline stripping instead of unsafe gets() or fragile scanf().',
      'Bounded strncpy() and strncat() prevent buffer overflows with guaranteed null bytes.',
      'Compiles cleanly on GCC & MinGW with strict flags: -Wall -Wextra -std=c11.',
    ],
    speakerNotes:
      'In C programming, string handling bugs are the most common source of crashes. Rather than using deprecated gets() or leaving leftover newlines from scanf(), our program uses a dedicated readLine() helper around fgets() and parses menu choices with sscanf(). Every string copy enforces strict bounds.',
    diagramSuggestion:
      'Monospace code callout showing the Stack struct definition alongside annotated callouts for safe push() and clearStack().',
  },
  {
    number: 9,
    title: 'Dry Run & Console Execution Trace',
    bullets: [
      'Step 1–2: Type "Data" then " Structures" -> Undo Stack holds ["", "Data"].',
      'Step 3: Execute Undo -> currentText becomes "Data"; Redo Stack holds ["Data Structures"].',
      'Step 4: Execute Redo -> currentText returns to "Data Structures"; Redo Stack empty.',
      'Step 5: Undo then Type " Lab" -> Redo Stack automatically clears (top = -1).',
    ],
    speakerNotes:
      'Walking through a concrete trace verifies our logic. After appending "Data" and " Structures", undoing once moves "Data Structures" onto the Redo stack and restores "Data". If we then type " Lab" instead of redoing, the Redo stack is immediately wiped clean, proving our branch-invalidation invariant works.',
    diagramSuggestion:
      'Step-by-step state transition matrix (4 columns: Action, currentText, Undo Stack, Redo Stack) paired with a dark terminal output snippet.',
  },
  {
    number: 10,
    title: 'Time & Space Complexity Analysis',
    bullets: [
      'O(1) Time: initStack(), isEmpty(), isFull(), peek(), and clearStack().',
      'O(L) Time: push(), pop(), Undo, and Redo (copying string of length L < MAX_TEXT).',
      'O(N · L) Time: display() traverses all N active snapshots in the stack.',
      'Fixed Space: O(2 × MAX_STACK × MAX_TEXT) ≈ 10 KB total for 20 states × 256 chars.',
    ],
    speakerNotes:
      'Let us analyze performance. Pointer checks and logical stack clearing execute in strict O(1) time. Because each stack frame stores a full C-string snapshot of length L, push and pop take O(L) time, which is bounded by MAX_TEXT. Total memory for both stacks is just 10 kilobytes—fast, predictable, and stack-friendly.',
    diagramSuggestion:
      'Clean Big-O complexity table with right-aligned tabular complexity notation and a compact memory-calculation callout box.',
  },
  {
    number: 11,
    title: 'Real-World Applications, Advantages & Limitations',
    bullets: [
      'Applications: VS Code / MS Word Undo-Redo, Browser Back/Forward, CPU Call Stacks.',
      'Advantages: Intuitive LIFO design, O(1) Redo invalidation, modular & bug-resistant.',
      'Limitation 1: Static array imposes a fixed history ceiling (MAX_STACK).',
      'Limitation 2: Full text snapshots duplicate unchanged characters on large documents.',
    ],
    speakerNotes:
      'This exact dual-stack pattern powers browser Back and Forward navigation as well as desktop text editors. While full-state snapshots are clean for small buffers, real-world editors scale to megabyte files by storing compact edit deltas—only the inserted or deleted characters—instead of copying the entire document.',
    diagramSuggestion:
      'Balanced 3-column summary layout: Applications (icons), Advantages (checkmarks), and Limitations (trade-off notes).',
  },
  {
    number: 12,
    title: 'Conclusion, Future Scope & Q&A',
    bullets: [
      'Successfully implemented a warning-free, menu-driven two-stack Undo/Redo editor in C.',
      'Verified LIFO state transitions, overflow/underflow guards, and Redo invalidation.',
      'Future Scope: Circular stack / Linked List, Delta (Command Pattern) storage, File I/O.',
      'Thank you for listening — Open for live demo and Viva questions.',
    ],
    speakerNotes:
      'To conclude, this project demonstrates how fundamental data structures like Stacks directly power everyday software features. Future iterations could replace fixed arrays with a circular buffer or store edit deltas with file-saving support. Thank you very much—I would be happy to run a live demonstration or answer your questions.',
    diagramSuggestion:
      'Clean roadmap timeline showing Current Simulation -> Linked/Circular History -> Delta Compression -> Persistent File Editor, plus a subtle Thank You / Q&A footer.',
  },
];
