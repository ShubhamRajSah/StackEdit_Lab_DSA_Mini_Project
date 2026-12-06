export const C_PROGRAM_FILENAME = 'undo_redo_editor.c';

export const C_SOURCE_CODE = `/*
 * ============================================================================
 * Project Title : Implementation of an Undo/Redo Text Editor Simulation
 *                 Using Two Stacks in C
 * Course        : Data Structures and Algorithms (DSA) — 3rd Semester
 * Standard      : ISO C11 (GCC / MinGW compatible, compiles with -Wall -Wextra)
 * Compile       : gcc -Wall -Wextra -std=c11 undo_redo_editor.c -o editor
 * Run           : ./editor   (or editor.exe on Windows)
 * ============================================================================
 */

#include <stdio.h>
#include <stdlib.h>
#include <string.h>

/* ----------------------------------------------------------------------------
 * Configuration Constants
 * ---------------------------------------------------------------------------- */
#define MAX_STACK 20    /* Maximum number of text states stored per stack */
#define MAX_TEXT  256   /* Maximum character capacity of the text buffer  */

/* ----------------------------------------------------------------------------
 * Stack Abstract Data Type (Array-Based Representation)
 * Each stack element stores a complete text snapshot (C-string).
 * ---------------------------------------------------------------------------- */
typedef struct {
    char items[MAX_STACK][MAX_TEXT];
    int top;
} Stack;

/* ----------------------------------------------------------------------------
 * Core Stack Operation Prototypes
 * ---------------------------------------------------------------------------- */
void initStack(Stack *s);
int  isEmpty(const Stack *s);
int  isFull(const Stack *s);
int  push(Stack *s, const char *state);
int  pop(Stack *s, char *outState);
const char *peek(const Stack *s);
void clearStack(Stack *s);
void display(const Stack *s, const char *stackName);

/* Helper function for safe line input */
void readLine(char *buffer, size_t size);

/* ============================================================================
 * Core Stack Operations
 * ============================================================================ */

/* Initializes a stack by setting top pointer to -1 (empty state) */
void initStack(Stack *s) {
    s->top = -1;
}

/* Returns 1 (true) if stack has no elements, 0 otherwise — Time: O(1) */
int isEmpty(const Stack *s) {
    return (s->top == -1);
}

/* Returns 1 (true) if stack reached MAX_STACK capacity, 0 otherwise — Time: O(1) */
int isFull(const Stack *s) {
    return (s->top == MAX_STACK - 1);
}

/*
 * Pushes a text snapshot onto the top of the stack.
 * Returns 1 on success, 0 on Stack Overflow.
 * Time Complexity: O(L) where L is the string length (bounded by MAX_TEXT).
 */
int push(Stack *s, const char *state) {
    if (isFull(s)) {
        printf("[Error] Stack Overflow! Maximum capacity (%d states) reached.\\n", MAX_STACK);
        return 0;
    }
    s->top++;
    strncpy(s->items[s->top], state, MAX_TEXT - 1);
    s->items[s->top][MAX_TEXT - 1] = '\\0'; /* Guarantee null termination */
    return 1;
}

/*
 * Pops the top text snapshot from the stack into outState.
 * Returns 1 on success, 0 on Stack Underflow.
 * Time Complexity: O(L) where L is the string length.
 */
int pop(Stack *s, char *outState) {
    if (isEmpty(s)) {
        printf("[Error] Stack Underflow! No states available to pop.\\n");
        return 0;
    }
    strncpy(outState, s->items[s->top], MAX_TEXT - 1);
    outState[MAX_TEXT - 1] = '\\0';
    s->top--;
    return 1;
}

/*
 * Returns a read-only pointer to the top element without removing it.
 * Returns NULL if the stack is empty — Time: O(1).
 */
const char *peek(const Stack *s) {
    if (isEmpty(s)) {
        return NULL;
    }
    return s->items[s->top];
}

/*
 * Logically empties the stack by resetting top to -1 — Time: O(1).
 */
void clearStack(Stack *s) {
    s->top = -1;
}

/*
 * Displays all states stored in the stack from TOP down to index 0.
 * Time Complexity: O(N * L) where N is the number of stored states.
 */
void display(const Stack *s, const char *stackName) {
    int i;
    printf("\\n--- %s (Size: %d / %d, top = %d) ---\\n",
           stackName, s->top + 1, MAX_STACK, s->top);

    if (isEmpty(s)) {
        printf("  [Empty Stack]\\n");
        return;
    }

    for (i = s->top; i >= 0; i--) {
        const char *label = (s->items[i][0] == '\\0') ? "(empty string)" : s->items[i];
        if (i == s->top) {
            printf("  [%2d] \\"%s\\"  <-- TOP\\n", i, label);
        } else {
            printf("  [%2d] \\"%s\\"\\n", i, label);
        }
    }
}

/* ============================================================================
 * Input Utility
 * ============================================================================ */

/* Safely reads a full line of text (including spaces) and strips '\\n' */
void readLine(char *buffer, size_t size) {
    if (fgets(buffer, (int)size, stdin) != NULL) {
        size_t len = strlen(buffer);
        if (len > 0 && buffer[len - 1] == '\\n') {
            buffer[len - 1] = '\\0';
        } else {
            /* Flush any remaining characters if input exceeded buffer size */
            int ch;
            while ((ch = getchar()) != '\\n' && ch != EOF) {
                /* discard */
            }
        }
    } else {
        buffer[0] = '\\0';
    }
}

/* ============================================================================
 * Editor Operations (Two-Stack Architecture)
 * ============================================================================ */

/*
 * Option 1: Type / Append New Text
 * 1. Validate buffer capacity and Undo stack availability.
 * 2. Push the CURRENT text state onto undoStack.
 * 3. Append the newly typed text to currentText.
 * 4. Clear redoStack because a new edit invalidates forward redo history.
 */
void typeOrAppendText(char *currentText, Stack *undoStack, Stack *redoStack) {
    char input[MAX_TEXT];
    size_t currentLen = strlen(currentText);
    size_t inputLen;

    if (isFull(undoStack)) {
        printf("\\n[Warning] Undo Stack is full (%d/%d). Cannot record another edit.\\n",
               MAX_STACK, MAX_STACK);
        return;
    }

    printf("\\nEnter text to append (spaces allowed): ");
    readLine(input, sizeof(input));
    inputLen = strlen(input);

    if (inputLen == 0) {
        printf("[Notice] Empty input ignored. Document unchanged.\\n");
        return;
    }

    if (currentLen + inputLen >= MAX_TEXT) {
        printf("[Error] Text exceeds maximum buffer capacity (%d characters).\\n",
               MAX_TEXT - 1);
        return;
    }

    /* Step 1: Save current document snapshot to Undo Stack */
    if (!push(undoStack, currentText)) {
        return;
    }

    /* Step 2: Apply the append edit to the active document */
    strncat(currentText, input, MAX_TEXT - currentLen - 1);

    /* Step 3: Invalidate stale Redo branch */
    clearStack(redoStack);

    printf("[Success] Text appended. Previous state pushed to Undo Stack; Redo Stack cleared.\\n");
    printf("Current Document: \\"%s\\"\\n", currentText);
}

/*
 * Option 2: Undo Last Action
 * 1. Verify undoStack is not empty.
 * 2. Push currentText onto redoStack (so it can be restored later).
 * 3. Pop the top state from undoStack into currentText.
 */
void undoAction(char *currentText, Stack *undoStack, Stack *redoStack) {
    if (isEmpty(undoStack)) {
        printf("\\n[Notice] Nothing to Undo! Undo Stack is empty.\\n");
        return;
    }

    if (isFull(redoStack)) {
        printf("\\n[Error] Redo Stack is full! Cannot save current state for Redo.\\n");
        return;
    }

    push(redoStack, currentText);
    pop(undoStack, currentText);

    printf("\\n[Undo Complete] Reverted to previous state.\\n");
    printf("Current Document: \\"%s\\"\\n",
           (currentText[0] == '\\0') ? "(empty string)" : currentText);
}

/*
 * Option 3: Redo Last Action
 * 1. Verify redoStack is not empty.
 * 2. Push currentText back onto undoStack.
 * 3. Pop the top state from redoStack into currentText.
 */
void redoAction(char *currentText, Stack *undoStack, Stack *redoStack) {
    if (isEmpty(redoStack)) {
        printf("\\n[Notice] Nothing to Redo! Redo Stack is empty.\\n");
        return;
    }

    if (isFull(undoStack)) {
        printf("\\n[Error] Undo Stack is full! Cannot save current state for Undo.\\n");
        return;
    }

    push(undoStack, currentText);
    pop(redoStack, currentText);

    printf("\\n[Redo Complete] Reapplied previously undone state.\\n");
    printf("Current Document: \\"%s\\"\\n",
           (currentText[0] == '\\0') ? "(empty string)" : currentText);
}

/*
 * Option 4: View Current Text & Full Stack Diagnostics
 */
void viewStatus(const char *currentText, const Stack *undoStack, const Stack *redoStack) {
    const char *undoTop = peek(undoStack);
    const char *redoTop = peek(redoStack);

    printf("\\n============================================================\\n");
    printf("                 TEXT EDITOR & STACK STATUS                 \\n");
    printf("============================================================\\n");
    printf("Current Text : \\"%s\\" (%zu / %d chars)\\n",
           (currentText[0] == '\\0') ? "(empty string)" : currentText,
           strlen(currentText), MAX_TEXT - 1);
    printf("Undo Peek    : %s\\n",
           undoTop ? (undoTop[0] == '\\0' ? "\\"(empty string)\\"" : undoTop) : "NULL (Empty)");
    printf("Redo Peek    : %s\\n",
           redoTop ? (redoTop[0] == '\\0' ? "\\"(empty string)\\"" : redoTop) : "NULL (Empty)");
    printf("Undo Flags   : isEmpty=%d | isFull=%d\\n",
           isEmpty(undoStack), isFull(undoStack));
    printf("Redo Flags   : isEmpty=%d | isFull=%d\\n",
           isEmpty(redoStack), isFull(redoStack));

    display(undoStack, "UNDO STACK");
    display(redoStack, "REDO STACK");
    printf("============================================================\\n");
}

/* ============================================================================
 * Main Menu-Driven Driver
 * ============================================================================ */
int main(void) {
    Stack undoStack;
    Stack redoStack;
    char currentText[MAX_TEXT] = "";
    char choiceLine[32];
    int choice = 0;

    initStack(&undoStack);
    initStack(&redoStack);

    printf("============================================================\\n");
    printf("     UNDO / REDO TEXT EDITOR SIMULATION USING STACKS (C)    \\n");
    printf("============================================================\\n");

    while (1) {
        printf("\\n------------------------ MAIN MENU -------------------------\\n");
        printf("  1. Type / Append New Text\\n");
        printf("  2. Undo Last Action\\n");
        printf("  3. Redo Last Action\\n");
        printf("  4. View Current Text & Stack Status\\n");
        printf("  5. Exit\\n");
        printf("------------------------------------------------------------\\n");
        printf("Enter your choice (1-5): ");

        readLine(choiceLine, sizeof(choiceLine));
        if (sscanf(choiceLine, "%d", &choice) != 1) {
            printf("[Error] Invalid input! Please enter a number between 1 and 5.\\n");
            continue;
        }

        switch (choice) {
            case 1:
                typeOrAppendText(currentText, &undoStack, &redoStack);
                break;
            case 2:
                undoAction(currentText, &undoStack, &redoStack);
                break;
            case 3:
                redoAction(currentText, &undoStack, &redoStack);
                break;
            case 4:
                viewStatus(currentText, &undoStack, &redoStack);
                break;
            case 5:
                printf("\\nExiting Undo/Redo Text Editor Simulation. Goodbye!\\n");
                return 0;
            default:
                printf("[Error] Choice out of range. Please select 1 to 5.\\n");
                break;
        }
    }

    return 0;
}
`;

export const SAMPLE_CONSOLE_TRACE = `$ gcc -Wall -Wextra -std=c11 undo_redo_editor.c -o editor
$ ./editor

============================================================
     UNDO / REDO TEXT EDITOR SIMULATION USING STACKS (C)    
============================================================

------------------------ MAIN MENU -------------------------
  1. Type / Append New Text
  2. Undo Last Action
  3. Redo Last Action
  4. View Current Text & Stack Status
  5. Exit
------------------------------------------------------------
Enter your choice (1-5): 1

Enter text to append (spaces allowed): Data
[Success] Text appended. Previous state pushed to Undo Stack; Redo Stack cleared.
Current Document: "Data"

Enter your choice (1-5): 1

Enter text to append (spaces allowed):  Structures
[Success] Text appended. Previous state pushed to Undo Stack; Redo Stack cleared.
Current Document: "Data Structures"

Enter your choice (1-5): 1

Enter text to append (spaces allowed):  in C
[Success] Text appended. Previous state pushed to Undo Stack; Redo Stack cleared.
Current Document: "Data Structures in C"

Enter your choice (1-5): 4

============================================================
                 TEXT EDITOR & STACK STATUS                 
============================================================
Current Text : "Data Structures in C" (20 / 255 chars)
Undo Peek    : Data Structures
Redo Peek    : NULL (Empty)
Undo Flags   : isEmpty=0 | isFull=0
Redo Flags   : isEmpty=1 | isFull=0

--- UNDO STACK (Size: 3 / 20, top = 2) ---
  [ 2] "Data Structures"  <-- TOP
  [ 1] "Data"
  [ 0] "(empty string)"

--- REDO STACK (Size: 0 / 20, top = -1) ---
  [Empty Stack]
============================================================

Enter your choice (1-5): 2

[Undo Complete] Reverted to previous state.
Current Document: "Data Structures"

Enter your choice (1-5): 2

[Undo Complete] Reverted to previous state.
Current Document: "Data"

Enter your choice (1-5): 4

============================================================
                 TEXT EDITOR & STACK STATUS                 
============================================================
Current Text : "Data" (4 / 255 chars)
Undo Peek    : "(empty string)"
Redo Peek    : Data Structures
Undo Flags   : isEmpty=0 | isFull=0
Redo Flags   : isEmpty=0 | isFull=0

--- UNDO STACK (Size: 1 / 20, top = 0) ---
  [ 0] "(empty string)"  <-- TOP

--- REDO STACK (Size: 2 / 20, top = 1) ---
  [ 1] "Data Structures"  <-- TOP
  [ 0] "Data Structures in C"
============================================================

Enter your choice (1-5): 3

[Redo Complete] Reapplied previously undone state.
Current Document: "Data Structures"

Enter your choice (1-5): 1

Enter text to append (spaces allowed):  & Algorithms
[Success] Text appended. Previous state pushed to Undo Stack; Redo Stack cleared.
Current Document: "Data Structures & Algorithms"

Enter your choice (1-5): 3

[Notice] Nothing to Redo! Redo Stack is empty.

Enter your choice (1-5): 5

Exiting Undo/Redo Text Editor Simulation. Goodbye!`;
