# StackEdit Lab — Undo/Redo Text Editor Simulation Using Stacks in C

A 3rd-Semester **Data Structures and Algorithms (DSA)** mini-project demonstrating an **Undo (`Ctrl+Z`) / Redo (`Ctrl+Y`) Text Editor** using two array-based **Stack** data structures in ISO C11, paired with an interactive React + TypeScript visual simulator.

## Overview

Modern text editors and IDEs rely on Last-In, First-Out (LIFO) stacks to reverse and reapply edits without losing document history. **StackEdit Lab** models this behavior using:
- **`undo_redo_editor.c`**: A GCC-ready, menu-driven ISO C11 console application implementing two static stacks (`undoStack` and `redoStack`) around an active buffer (`currentText`).
- **Interactive Web Simulator**: A browser-based React + Vite lab that animates `push()`, `pop()`, `peek()`, `clearStack()`, and `TOP` pointer movements in real time.

## Features

- **Core Stack ADT Operations**: `initStack()`, `isEmpty()`, `isFull()`, `push()`, `pop()`, `peek()`, `clearStack()`, and `display()`.
- **Two-Stack Timeline Invariant**:
  - **Type / Append Text**: Pushes the current snapshot to `undoStack`, appends new text safely with `strncat()`, and clears `redoStack` in `O(1)` time.
  - **Undo Last Action**: Pushes `currentText` to `redoStack` and pops the previous snapshot from `undoStack`.
  - **Redo Last Action**: Pushes `currentText` to `undoStack` and pops the undone snapshot from `redoStack`.
- **Bounds & Memory Safety**: Uses `fgets()`, `strncpy()`, and `strncat()` with explicit Stack Overflow / Stack Underflow guards (`MAX_STACK = 20`, `MAX_TEXT = 256`, total static footprint = `10,240 bytes`).

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Core DSA Engine** | C (ISO C11), `<stdio.h>`, `<stdlib.h>`, `<string.h>`, GCC (`-Wall -Wextra`) |
| **Web Simulator** | React 19, TypeScript, Tailwind CSS, Vite 8, Lucide Icons |

## Time & Space Complexity

| Operation | C Function | Time Complexity | Auxiliary Space |
| :--- | :--- | :---: | :---: |
| Initialize / Clear | `initStack()`, `clearStack()` | `O(1)` | `O(1)` |
| Empty / Full / Peek | `isEmpty()`, `isFull()`, `peek()` | `O(1)` | `O(1)` |
| Push / Pop State | `push()`, `pop()` | `O(L)` | `O(1)` |
| Type / Append Text | `typeOrAppendText()` | `O(L + K)` | `O(MAX_TEXT)` |
| Undo / Redo Action | `undoAction()`, `redoAction()` | `O(L)` | `O(1)` |
| Display Stack | `display()` | `O(N * L)` | `O(1)` |

*(Where `N <= MAX_STACK`, `L < MAX_TEXT` is current string length, and `K` is appended string length.)*

## Getting Started

### 1. Run the Interactive Web Simulator

**Prerequisites:** Node.js (v18+ LTS) and npm

```bash
# Clone the repository
git clone https://github.com/ShubhamRajSah/StackEdit_Lab_DSA_Mini_Project
cd StackEdit_Lab_DSA_Mini_Project

# Install dependencies
npm install --legacy-peer-deps

# Start the development server
npm run dev
```

Open **`http://localhost:3000`** in your browser.

### 2. Compile & Run the C Program

Download `undo_redo_editor.c` from the web app (or compile directly if present in your repo):

```bash
gcc -Wall -Wextra -std=c11 undo_redo_editor.c -o editor
```

Run the executable:
- **Windows:** `editor.exe`
- **Linux / macOS:** `./editor`

## Team & Academic Details

- **Department:** Computer Science and Engineering (AI & ML)
- **Institution:** East Point College of Engineering & Technology (EPCET), Bengaluru
- **Guide:** Mrs. Kavana K, Assistant Professor
- **Team Members:**
  - Nitish Kumar Saw (`1EP25CI076`)
  - Pavan P (`1EP25CI079`)
  - Rajan Kumar Singh (`1EP25CI088`)
  - Shubham Raj Sah (`1EP25CI107`)
