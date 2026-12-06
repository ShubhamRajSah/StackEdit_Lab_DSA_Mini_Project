import React, { useState } from 'react';
import { Copy, Check, FileDown } from 'lucide-react';
import {
  REPORT_METADATA,
  ARRAY_VS_LINKED_COMPARISON,
  COMPLEXITY_MATRIX,
  FULL_REPORT_PLAIN_TEXT,
} from '../data/reportData';

export const CaseStudyView: React.FC = () => {
  const [copiedReport, setCopiedReport] = useState(false);

  const handleCopyReport = async () => {
    try {
      await navigator.clipboard.writeText(FULL_REPORT_PLAIN_TEXT);
      setCopiedReport(true);
      window.setTimeout(() => setCopiedReport(false), 1800);
    } catch {
      // Clipboard API fallback
    }
  };

  const handleDownloadWordDoc = () => {
    const htmlDoc = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<title>${REPORT_METADATA.title}</title>
<style>
  body { font-family: Calibri, Arial, sans-serif; line-height: 1.55; color: #111827; max-width: 780px; margin: 32px auto; }
  h1 { font-size: 20pt; color: #0f172a; margin-bottom: 6px; }
  h2 { font-size: 14pt; color: #1e3a8a; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; margin-top: 24px; }
  h3 { font-size: 11.5pt; color: #0f172a; margin-top: 14px; }
  p, li { font-size: 11pt; }
  table { border-collapse: collapse; width: 100%; margin: 14px 0; font-size: 10pt; }
  th, td { border: 1px solid #cbd5e1; padding: 7px 10px; text-align: left; }
  th { background-color: #f1f5f9; font-weight: bold; }
  pre { background: #f8fafc; border: 1px solid #cbd5e1; padding: 12px; font-family: Consolas, monospace; font-size: 9.5pt; white-space: pre-wrap; }
</style>
</head>
<body>
  <h1>${REPORT_METADATA.title}</h1>
  <p><strong>Course:</strong> ${REPORT_METADATA.course}<br/>
  <strong>Implementation Language:</strong> ${REPORT_METADATA.language}<br/>
  <strong>Data Structure:</strong> ${REPORT_METADATA.dataStructure}</p>

  <h2>1. Abstract &amp; Problem Statement</h2>
  <h3>1.1 Abstract</h3>
  <p>Modern text editors, integrated development environments (IDEs), and document processors rely heavily on responsive state-reversion mechanisms—commonly known as Undo (Ctrl+Z) and Redo (Ctrl+Y)—to protect users from accidental edits and enable non-destructive exploration. This project presents the design and implementation of a menu-driven Undo/Redo Text Editor Simulation written in ISO C11 using two array-based Stack data structures: an Undo Stack and a Redo Stack. Each stack stores historical snapshots of the active document string and enforces Last-In, First-Out (LIFO) ordering through standard Abstract Data Type (ADT) primitives: push(), pop(), peek(), isEmpty(), isFull(), clearStack(), and display(). By pairing bounded string operations with strict stack-invariant management—specifically clearing the Redo Stack whenever a new edit creates a divergent timeline—the system delivers predictable O(L) state transitions, deterministic memory usage, and complete protection against buffer overflows, stack overflow, and stack underflow.</p>
  <h3>1.2 Problem Statement</h3>
  <p>Users editing text frequently introduce typographical errors or unwanted modifications. Recovering earlier states manually is error-prone and inefficient. A reliable Undo/Redo engine must satisfy three strict behavioral constraints: (1) the most recent edit must always be undone first (LIFO), (2) the most recently undone edit must always be redone first (LIFO), and (3) performing a new edit after one or more Undo steps must clear stale Redo states to preserve timeline consistency. This project models and solves these requirements in C by coordinating two stacks around a single document buffer.</p>

  <h2>2. Theoretical Background of Stack Data Structure</h2>
  <p>A Stack is a linear Abstract Data Type (ADT) that restricts all insertions (push) and deletions (pop) to a single end called the TOP. Because the last item inserted is always the first item removed, stacks follow the Last-In, First-Out (LIFO) principle. Core operations include push(), pop(), peek(), isEmpty(), isFull(), and display().</p>
  <h3>Array-Based vs. Linked List-Based Stack Comparison</h3>
  <table>
    <thead><tr><th>Criterion</th><th>Array-Based Stack</th><th>Linked List-Based Stack</th></tr></thead>
    <tbody>
      ${ARRAY_VS_LINKED_COMPARISON.map(
        (r) => `<tr><td><strong>${r.criterion}</strong></td><td>${r.arrayStack}</td><td>${r.linkedListStack}</td></tr>`
      ).join('')}
    </tbody>
  </table>

  <h2>3. System Design &amp; Algorithms</h2>
  <p><strong>Timeline Invariant:</strong> Bottom of Undo Stack &rarr; ... &rarr; Top of Undo Stack &rarr; [currentText] &rarr; Top of Redo Stack &rarr; ... &rarr; Bottom of Redo Stack.</p>
  <h3>3.1 Algorithm: Type / Append New Text</h3>
  <ol>
    <li>Check if <code>isFull(undoStack)</code> is true; if so, display Stack Overflow warning and return.</li>
    <li>Read user input string safely via <code>fgets()</code> and strip the trailing newline.</li>
    <li>Ignore empty input; verify <code>strlen(currentText) + strlen(input) &lt; MAX_TEXT</code>.</li>
    <li>Call <code>push(&amp;undoStack, currentText)</code> to archive the pre-edit state.</li>
    <li>Append new input onto <code>currentText</code> using bounded <code>strncat()</code>.</li>
    <li>Call <code>clearStack(&amp;redoStack)</code> (sets <code>top = -1</code>) to invalidate obsolete Redo history.</li>
  </ol>
  <h3>3.2 Algorithm: Undo Last Action</h3>
  <ol>
    <li>Check if <code>isEmpty(undoStack)</code> is true; if so, notify user ("Nothing to Undo") and return.</li>
    <li>Verify <code>!isFull(redoStack)</code> so current state can be archived safely.</li>
    <li>Call <code>push(&amp;redoStack, currentText)</code> to store the current document state.</li>
    <li>Call <code>pop(&amp;undoStack, currentText)</code> to restore the previous snapshot.</li>
  </ol>
  <h3>3.3 Algorithm: Redo Last Action</h3>
  <ol>
    <li>Check if <code>isEmpty(redoStack)</code> is true; if so, notify user ("Nothing to Redo") and return.</li>
    <li>Verify <code>!isFull(undoStack)</code> so current state can be archived safely.</li>
    <li>Call <code>push(&amp;undoStack, currentText)</code> to archive the active state.</li>
    <li>Call <code>pop(&amp;redoStack, currentText)</code> to reapply the previously undone snapshot.</li>
  </ol>

  <h2>4. Time and Space Complexity Analysis</h2>
  <p>Let N be the number of stored states (N &le; MAX_STACK), L be the active string length (L &lt; MAX_TEXT), and K be the appended text length.</p>
  <table>
    <thead><tr><th>Operation</th><th>C Function</th><th>Time Complexity</th><th>Space Complexity</th><th>Justification</th></tr></thead>
    <tbody>
      ${COMPLEXITY_MATRIX.map(
        (r) => `<tr><td>${r.operation}</td><td><code>${r.cFunction}</code></td><td>${r.timeComplexity}</td><td>${r.spaceComplexity}</td><td>${r.justification}</td></tr>`
      ).join('')}
    </tbody>
  </table>
  <p><strong>Total Memory Footprint:</strong> S = O(2 &times; MAX_STACK &times; MAX_TEXT). For MAX_STACK = 20 and MAX_TEXT = 256, total stack memory is 10,240 bytes (~10 KB), completely static and leak-free.</p>

  <h2>5. Real-World Applications, Advantages &amp; Limitations</h2>
  <h3>5.1 Real-World Applications</h3>
  <ul>
    <li><strong>Text Editors &amp; Design Tools:</strong> Undo/Redo engines in VS Code, Microsoft Word, Photoshop, and Figma.</li>
    <li><strong>Web Browsers:</strong> Back and Forward page navigation uses an identical dual-stack architecture.</li>
    <li><strong>Function Call Stack &amp; Recursion:</strong> Operating systems and compilers push/pop activation records on every function call.</li>
    <li><strong>Expression Evaluation &amp; Parsing:</strong> Infix-to-Postfix conversion, delimiter matching, and compiler syntax analysis.</li>
    <li><strong>Backtracking Algorithms:</strong> Depth-First Search (DFS), pathfinding, and constraint solvers.</li>
  </ul>
  <h3>5.2 Advantages</h3>
  <ul>
    <li>Natural LIFO alignment with reverse-chronological editing workflows.</li>
    <li>Constant-time O(1) boundary checks, top inspection, and Redo-stack invalidation.</li>
    <li>Predictable static memory footprint with zero dynamic heap leak risk.</li>
  </ul>
  <h3>5.3 Limitations &amp; Production Enhancements</h3>
  <ul>
    <li><strong>Fixed Capacity:</strong> Array stacks cap Undo depth at MAX_STACK. A circular stack or doubly linked list can drop oldest states automatically.</li>
    <li><strong>Snapshot Redundancy:</strong> Copying full strings duplicates unchanged text. Production editors use Delta/Command objects or Piece Tables / Ropes.</li>
    <li><strong>Linear History Only:</strong> Clearing Redo discards alternate edit branches; tools like Vim use Undo Trees to keep every branch.</li>
  </ul>
</body>
</html>`;

    const blob = new Blob([htmlDoc], { type: 'application/msword;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'DSA_Undo_Redo_Case_Study_Report.doc';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div className="max-w-2xl">
          <div className="text-xs font-medium text-slate-500 mb-2">
            Deliverable 2 <span aria-hidden="true">·</span> Technical Case Study &amp; Word Report{' '}
            <span aria-hidden="true">·</span> 5 Structured Sections
          </div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-900 [text-wrap:balance]">
            Case Study &amp; Academic Report Content
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
            Structured, professor-reviewed technical prose ready to paste directly into Microsoft
            Word or export as a formatted <code className="font-mono text-xs">.doc</code> file.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleCopyReport}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copiedReport ? (
              <Check className="w-4 h-4 text-emerald-600" />
            ) : (
              <Copy className="w-4 h-4" />
            )}
            {copiedReport ? 'Copied Full Report' : 'Copy Full Text'}
          </button>
          <button
            type="button"
            onClick={handleDownloadWordDoc}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg bg-blue-700 text-white hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileDown className="w-4 h-4" />
            Export Word (.doc)
          </button>
        </div>
      </div>

      {/* Report Document Body */}
      <article className="bg-white border border-slate-200 rounded-xl p-6 sm:p-10 space-y-10 max-w-5xl">
        {/* Document Metadata Header */}
        <header className="pb-6 border-b border-slate-200 space-y-2">
          <h2 className="font-display text-2xl font-semibold text-slate-900">
            {REPORT_METADATA.title}
          </h2>
          <div className="text-xs sm:text-sm text-slate-500">
            {REPORT_METADATA.course} <span aria-hidden="true">·</span> {REPORT_METADATA.language}{' '}
            <span aria-hidden="true">·</span> {REPORT_METADATA.dataStructure}
          </div>
        </header>

        {/* Section 1: Abstract & Problem Statement */}
        <section className="space-y-4">
          <h3 className="font-display text-xl font-semibold text-slate-900">
            1. Abstract &amp; Problem Statement
          </h3>

          <div className="space-y-3 text-[15px] text-slate-700 leading-relaxed max-w-[75ch]">
            <h4 className="text-sm font-semibold text-slate-900">1.1 Abstract</h4>
            <p>
              Modern text editors, integrated development environments (IDEs), and document
              processors depend on responsive state-reversion controls—commonly known as{' '}
              <strong>Undo (Ctrl+Z)</strong> and <strong>Redo (Ctrl+Y)</strong>—to safeguard users
              against accidental edits and allow non-destructive experimentation. This project
              presents the architecture and C implementation of a menu-driven Undo/Redo Text Editor
              Simulation powered by two array-based Stack data structures: an{' '}
              <strong>Undo Stack</strong> and a <strong>Redo Stack</strong>. Each stack archives
              complete text snapshots and enforces Last-In, First-Out (LIFO) discipline using the
              core Abstract Data Type (ADT) primitives:{' '}
              <code className="font-mono text-xs">push()</code>,{' '}
              <code className="font-mono text-xs">pop()</code>,{' '}
              <code className="font-mono text-xs">peek()</code>,{' '}
              <code className="font-mono text-xs">isEmpty()</code>,{' '}
              <code className="font-mono text-xs">isFull()</code>,{' '}
              <code className="font-mono text-xs">clearStack()</code>, and{' '}
              <code className="font-mono text-xs">display()</code>. By clearing the Redo Stack
              whenever a new edit branches off from an undone state, the system preserves a
              consistent linear timeline with deterministic memory usage and strict protection
              against buffer overflow, stack overflow, and stack underflow.
            </p>

            <h4 className="text-sm font-semibold text-slate-900 pt-2">1.2 Problem Statement</h4>
            <p>
              When composing text, users routinely make typographical mistakes, accidental
              insertions, or experimental rewrites. Recovering an earlier state manually is slow and
              error-prone. An effective history controller must guarantee three invariants:
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                The <strong>most recent modification</strong> must always be the first one reverted
                during an Undo operation (LIFO ordering).
              </li>
              <li>
                The <strong>most recently undone modification</strong> must always be the first one
                reapplied during a Redo operation (symmetric LIFO ordering).
              </li>
              <li>
                Entering a <strong>new edit after one or more Undos</strong> must immediately
                invalidate the obsolete Redo history so divergent timelines cannot collide.
              </li>
            </ul>
          </div>
        </section>

        {/* Section 2: Theoretical Background */}
        <section className="space-y-4 pt-6 border-t border-slate-200">
          <h3 className="font-display text-xl font-semibold text-slate-900">
            2. Theoretical Background of the Stack Data Structure
          </h3>

          <div className="space-y-3 text-[15px] text-slate-700 leading-relaxed max-w-[75ch]">
            <p>
              A <strong>Stack</strong> is a linear Abstract Data Type (ADT) in which all insertions
              and deletions occur exclusively at one designated end called the{' '}
              <strong>TOP</strong>. This structural constraint enforces the{' '}
              <strong>Last-In, First-Out (LIFO)</strong> access policy: the final element pushed
              onto the stack is always the very first element popped off. An empty stack is
              represented by <code className="font-mono text-xs">top = -1</code>, and a full
              fixed-capacity stack reaches{' '}
              <code className="font-mono text-xs">top = MAX_STACK - 1</code>.
            </p>
          </div>

          {/* Comparison Table */}
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-900">
                  <th className="py-3 px-4 font-semibold w-44">Criterion</th>
                  <th className="py-3 px-4 font-semibold">Array-Based Stack (Used in Project)</th>
                  <th className="py-3 px-4 font-semibold">Linked List-Based Stack</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-700">
                {ARRAY_VS_LINKED_COMPARISON.map((row) => (
                  <tr key={row.criterion} className="hover:bg-slate-50/60">
                    <td className="py-3 px-4 font-medium text-slate-900 align-top">
                      {row.criterion}
                    </td>
                    <td className="py-3 px-4 align-top">{row.arrayStack}</td>
                    <td className="py-3 px-4 align-top">{row.linkedListStack}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Section 3: System Design & Algorithm */}
        <section className="space-y-5 pt-6 border-t border-slate-200">
          <h3 className="font-display text-xl font-semibold text-slate-900">
            3. System Design &amp; Step-by-Step Algorithms
          </h3>

          <p className="text-[15px] text-slate-700 leading-relaxed max-w-[75ch]">
            The system coordinates three memory objects: an active string buffer (
            <code className="font-mono text-xs">currentText</code>) flanked by two symmetric stacks
            (<code className="font-mono text-xs">undoStack</code> for past snapshots and{' '}
            <code className="font-mono text-xs">redoStack</code> for reverted snapshots).
          </p>

          {/* Clean Inline SVG Architecture Diagram */}
          <figure className="rounded-lg border border-slate-200 bg-slate-50 p-5">
            <svg
              viewBox="0 0 820 210"
              className="w-full h-auto"
              role="img"
              aria-label="Two-Stack Undo and Redo System Architecture Diagram"
            >
              <defs>
                <marker
                  id="arrow-blue"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#1D4ED8" />
                </marker>
                <marker
                  id="arrow-amber"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#B45309" />
                </marker>
              </defs>

              {/* Undo Stack Box */}
              <rect x="20" y="24" width="205" height="162" rx="10" fill="#EFF6FF" stroke="#93C5FD" strokeWidth="1.5" />
              <text x="122" y="48" textAnchor="middle" fill="#1E3A8A" fontSize="13" fontWeight="600">
                UNDO STACK (LIFO)
              </text>
              <rect x="38" y="64" width="169" height="28" rx="5" fill="#DBEAFE" stroke="#3B82F6" strokeWidth="1.2" />
              <text x="122" y="82" textAnchor="middle" fill="#1E3A8A" fontSize="11" fontFamily="monospace">
                [2] &quot;Data Structures&quot; (TOP)
              </text>
              <rect x="38" y="100" width="169" height="28" rx="5" fill="#FFFFFF" stroke="#BFDBFE" strokeWidth="1" />
              <text x="122" y="118" textAnchor="middle" fill="#334155" fontSize="11" fontFamily="monospace">
                [1] &quot;Data&quot;
              </text>
              <rect x="38" y="136" width="169" height="28" rx="5" fill="#FFFFFF" stroke="#BFDBFE" strokeWidth="1" />
              <text x="122" y="154" textAnchor="middle" fill="#64748B" fontSize="11" fontFamily="monospace">
                [0] &quot;(empty)&quot;
              </text>

              {/* Active Current Text Box */}
              <rect x="305" y="54" width="210" height="102" rx="10" fill="#0F172A" />
              <text x="410" y="82" textAnchor="middle" fill="#94A3B8" fontSize="11" fontWeight="600">
                ACTIVE DOCUMENT BUFFER
              </text>
              <text x="410" y="109" textAnchor="middle" fill="#FFFFFF" fontSize="12.5" fontFamily="monospace">
                &quot;Data Structures in C&quot;
              </text>
              <text x="410" y="136" textAnchor="middle" fill="#34D399" fontSize="11" fontFamily="monospace">
                currentText[256]
              </text>

              {/* Redo Stack Box */}
              <rect x="595" y="24" width="205" height="162" rx="10" fill="#FFFBEB" stroke="#FCD34D" strokeWidth="1.5" />
              <text x="697" y="48" textAnchor="middle" fill="#92400E" fontSize="13" fontWeight="600">
                REDO STACK (LIFO)
              </text>
              <rect x="613" y="64" width="169" height="28" rx="5" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="1.2" />
              <text x="697" y="82" textAnchor="middle" fill="#92400E" fontSize="11" fontFamily="monospace">
                [0] Undone State (TOP)
              </text>
              <rect x="613" y="100" width="169" height="28" rx="5" fill="#FFFFFF" stroke="#FDE68A" strokeWidth="1" strokeDasharray="4 3" />
              <text x="697" y="118" textAnchor="middle" fill="#94A3B8" fontSize="11" fontFamily="monospace">
                cleared on new edit
              </text>
              <rect x="613" y="136" width="169" height="28" rx="5" fill="#FFFFFF" stroke="#FDE68A" strokeWidth="1" strokeDasharray="4 3" />
              <text x="697" y="154" textAnchor="middle" fill="#94A3B8" fontSize="11" fontFamily="monospace">
                top = -1 when empty
              </text>

              {/* Arrows Left <-> Center */}
              <line x1="302" y1="86" x2="232" y2="86" stroke="#1D4ED8" strokeWidth="2" markerEnd="url(#arrow-blue)" />
              <text x="266" y="77" textAnchor="middle" fill="#1D4ED8" fontSize="10.5" fontFamily="monospace">
                Type / Redo
              </text>
              <line x1="229" y1="126" x2="299" y2="126" stroke="#1D4ED8" strokeWidth="2" markerEnd="url(#arrow-blue)" />
              <text x="266" y="143" textAnchor="middle" fill="#1D4ED8" fontSize="10.5" fontFamily="monospace">
                Undo pop()
              </text>

              {/* Arrows Center <-> Right */}
              <line x1="518" y1="86" x2="588" y2="86" stroke="#B45309" strokeWidth="2" markerEnd="url(#arrow-amber)" />
              <text x="554" y="77" textAnchor="middle" fill="#B45309" fontSize="10.5" fontFamily="monospace">
                Undo push()
              </text>
              <line x1="591" y1="126" x2="521" y2="126" stroke="#B45309" strokeWidth="2" markerEnd="url(#arrow-amber)" />
              <text x="554" y="143" textAnchor="middle" fill="#B45309" fontSize="10.5" fontFamily="monospace">
                Redo pop()
              </text>
            </svg>
            <figcaption className="mt-3 text-xs text-slate-500 text-center">
              Figure 1: Dual-Stack Architecture showing LIFO snapshot transfers between Undo Stack,
              currentText, and Redo Stack.
            </figcaption>
          </figure>

          {/* 3 Algorithms Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="rounded-lg border border-slate-200 p-4 space-y-2.5">
              <h4 className="font-display text-sm font-semibold text-slate-900">
                Algorithm 1: Type / Append
              </h4>
              <ol className="list-decimal pl-4 space-y-1.5 text-xs text-slate-700 leading-relaxed">
                <li>Check <code className="font-mono">isFull(&amp;undoStack)</code>; abort on overflow.</li>
                <li>Read line safely via <code className="font-mono">fgets()</code>; ignore empty input.</li>
                <li>Verify combined length fits inside <code className="font-mono">MAX_TEXT</code>.</li>
                <li>Execute <code className="font-mono">push(&amp;undoStack, currentText)</code>.</li>
                <li>Append new characters using <code className="font-mono">strncat()</code>.</li>
                <li>Call <code className="font-mono">clearStack(&amp;redoStack)</code> (<code className="font-mono">top = -1</code>).</li>
              </ol>
            </div>

            <div className="rounded-lg border border-slate-200 p-4 space-y-2.5">
              <h4 className="font-display text-sm font-semibold text-slate-900">
                Algorithm 2: Undo Action
              </h4>
              <ol className="list-decimal pl-4 space-y-1.5 text-xs text-slate-700 leading-relaxed">
                <li>Check <code className="font-mono">isEmpty(&amp;undoStack)</code>; warn if empty.</li>
                <li>Check <code className="font-mono">isFull(&amp;redoStack)</code> to guard capacity.</li>
                <li>Archive current document via <code className="font-mono">push(&amp;redoStack, currentText)</code>.</li>
                <li>Restore previous state via <code className="font-mono">pop(&amp;undoStack, currentText)</code>.</li>
                <li>Print confirmation and updated text buffer.</li>
              </ol>
            </div>

            <div className="rounded-lg border border-slate-200 p-4 space-y-2.5">
              <h4 className="font-display text-sm font-semibold text-slate-900">
                Algorithm 3: Redo Action
              </h4>
              <ol className="list-decimal pl-4 space-y-1.5 text-xs text-slate-700 leading-relaxed">
                <li>Check <code className="font-mono">isEmpty(&amp;redoStack)</code>; warn if empty.</li>
                <li>Check <code className="font-mono">isFull(&amp;undoStack)</code> to guard capacity.</li>
                <li>Save active buffer via <code className="font-mono">push(&amp;undoStack, currentText)</code>.</li>
                <li>Reapply undone snapshot via <code className="font-mono">pop(&amp;redoStack, currentText)</code>.</li>
                <li>Print confirmation and restored text buffer.</li>
              </ol>
            </div>
          </div>
        </section>

        {/* Section 4: Complexity Analysis */}
        <section className="space-y-4 pt-6 border-t border-slate-200">
          <h3 className="font-display text-xl font-semibold text-slate-900">
            4. Time and Space Complexity Analysis
          </h3>
          <p className="text-[15px] text-slate-700 leading-relaxed max-w-[75ch]">
            Let <code className="font-mono text-xs">N</code> be the number of stored states (
            <code className="font-mono text-xs">N &le; MAX_STACK</code>),{' '}
            <code className="font-mono text-xs">L</code> be the current document length (
            <code className="font-mono text-xs">L &lt; MAX_TEXT</code>), and{' '}
            <code className="font-mono text-xs">K</code> be the newly appended string length.
          </p>

          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-900">
                  <th className="py-3 px-4 font-semibold">Operation</th>
                  <th className="py-3 px-4 font-semibold">C Function</th>
                  <th className="py-3 px-4 font-semibold">Time</th>
                  <th className="py-3 px-4 font-semibold">Space</th>
                  <th className="py-3 px-4 font-semibold">Complexity Justification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-700">
                {COMPLEXITY_MATRIX.map((row) => (
                  <tr key={row.operation} className="hover:bg-slate-50/60">
                    <td className="py-2.5 px-4 font-medium text-slate-900">{row.operation}</td>
                    <td className="py-2.5 px-4 font-mono text-xs text-blue-800">{row.cFunction}</td>
                    <td className="py-2.5 px-4 font-mono text-xs font-semibold tabular-nums text-slate-900">
                      {row.timeComplexity}
                    </td>
                    <td className="py-2.5 px-4 font-mono text-xs tabular-nums text-slate-700">
                      {row.spaceComplexity}
                    </td>
                    <td className="py-2.5 px-4 text-xs sm:text-sm">{row.justification}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 leading-relaxed">
            <strong>Total Space Footprint:</strong>{' '}
            <span className="font-mono text-xs tabular-nums text-slate-900">
              S = O(2 &times; MAX_STACK &times; MAX_TEXT)
            </span>
            . For <code className="font-mono text-xs">MAX_STACK = 20</code> and{' '}
            <code className="font-mono text-xs">MAX_TEXT = 256</code>, both stacks together consume
            exactly <span className="font-mono tabular-nums font-semibold">10,240 bytes (~10 KB)</span>
            . Because <code className="font-mono text-xs">MAX_TEXT</code> is a fixed compile-time
            constant, string copies inside <code className="font-mono text-xs">push()</code> and{' '}
            <code className="font-mono text-xs">pop()</code> are bounded by{' '}
            <code className="font-mono text-xs">O(L) &le; O(256)</code>, yielding near-instantaneous
            response times.
          </div>
        </section>

        {/* Section 5: Real-World Applications, Advantages & Limitations */}
        <section className="space-y-4 pt-6 border-t border-slate-200">
          <h3 className="font-display text-xl font-semibold text-slate-900">
            5. Real-World Applications, Advantages, and Limitations
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-slate-700 leading-relaxed">
            <div className="space-y-2.5">
              <h4 className="font-display text-base font-semibold text-slate-900">
                Real-World Applications
              </h4>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>
                  <strong>Text &amp; Code Editors:</strong> Undo/Redo queues in VS Code, Microsoft
                  Word, Photoshop, and CAD suites.
                </li>
                <li>
                  <strong>Browser Navigation:</strong> Back and Forward buttons share this exact
                  two-stack architecture.
                </li>
                <li>
                  <strong>CPU Call Stack:</strong> Function invocation frames and recursion state
                  management.
                </li>
                <li>
                  <strong>Compilers &amp; Parsers:</strong> Syntax validation, balanced brackets,
                  and postfix expression evaluation.
                </li>
                <li>
                  <strong>Backtracking:</strong> Depth-First Search (DFS) and puzzle solvers.
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <h4 className="font-display text-base font-semibold text-slate-900">Advantages</h4>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>
                  Directly models human reverse-chronological editing expectations via LIFO.
                </li>
                <li>
                  <code className="font-mono text-xs">O(1)</code> empty/full guards, top peek, and
                  Redo-branch invalidation.
                </li>
                <li>
                  Zero dynamic memory leaks when implemented with bounded static arrays in C.
                </li>
                <li>
                  Clean modular separation between Stack ADT primitives and editor business logic.
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <h4 className="font-display text-base font-semibold text-slate-900">
                Limitations &amp; Upgrades
              </h4>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>
                  <strong>Fixed Undo Depth:</strong> Static arrays stop recording at{' '}
                  <code className="font-mono text-xs">MAX_STACK</code> (upgrade: circular buffer or
                  linked list).
                </li>
                <li>
                  <strong>Full Snapshot Memory Cost:</strong> Duplicating large documents wastes
                  RAM (upgrade: Delta/Command Pattern or Piece Tables).
                </li>
                <li>
                  <strong>Single Linear Timeline:</strong> Clearing Redo discards alternate edit
                  branches (upgrade: Undo Tree as in Vim).
                </li>
              </ul>
            </div>
          </div>
        </section>
      </article>
    </div>
  );
};
