import React, { useState } from 'react';
import { Copy, Check, Download, Terminal, Code2, BookCheck } from 'lucide-react';
import {
  C_SOURCE_CODE,
  C_PROGRAM_FILENAME,
  SAMPLE_CONSOLE_TRACE,
} from '../data/cProgramData';

interface CProgramViewProps {
  onDownloadC: () => void;
}

type CodeTab = 'source' | 'trace' | 'compile';

export const CProgramView: React.FC<CProgramViewProps> = ({ onDownloadC }) => {
  const [activeTab, setActiveTab] = useState<CodeTab>('source');
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedTrace, setCopiedTrace] = useState(false);

  const codeLines = C_SOURCE_CODE.trimEnd().split('\n');

  const handleCopy = async (text: string, type: 'code' | 'trace') => {
    try {
      await navigator.clipboard.writeText(text);
      if (type === 'code') {
        setCopiedCode(true);
        window.setTimeout(() => setCopiedCode(false), 1800);
      } else {
        setCopiedTrace(true);
        window.setTimeout(() => setCopiedTrace(false), 1800);
      }
    } catch {
      // Fallback if clipboard API restricted
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div className="max-w-2xl">
          <div className="text-xs font-medium text-slate-500 mb-2">
            Deliverable 1 <span aria-hidden="true">·</span> {C_PROGRAM_FILENAME}{' '}
            <span aria-hidden="true">·</span> ISO C11 <span aria-hidden="true">·</span>{' '}
            <span className="tabular-nums">{codeLines.length} lines</span>
          </div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-900 [text-wrap:balance]">
            Running C Code &amp; Sample Console Trace
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
            Complete, menu-driven C program implementing{' '}
            <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">push()</code>,{' '}
            <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">pop()</code>,{' '}
            <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">peek()</code>,{' '}
            <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">isEmpty()</code>,{' '}
            <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">isFull()</code>,
            and{' '}
            <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">display()</code>.
            Compiles cleanly on GCC and MinGW with zero warnings.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleCopy(C_SOURCE_CODE, 'code')}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copiedCode ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            {copiedCode ? 'Copied C Code' : 'Copy C Code'}
          </button>
          <button
            type="button"
            onClick={onDownloadC}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg bg-blue-700 text-white hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Download {C_PROGRAM_FILENAME}
          </button>
        </div>
      </div>

      {/* Interactive Segmented Control */}
      <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
        <button
          type="button"
          onClick={() => setActiveTab('source')}
          className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'source'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Code2 className="w-3.5 h-3.5" />
          Complete C Source Code
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('trace')}
          className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'trace'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Terminal className="w-3.5 h-3.5" />
          Sample Console I/O Trace
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('compile')}
          className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'compile'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <BookCheck className="w-3.5 h-3.5" />
          GCC / MinGW Compilation Guide
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'source' && (
        <section className="rounded-xl overflow-hidden border border-slate-800 bg-[#0B1120]">
          <div className="flex items-center justify-between px-5 py-3 bg-[#111827] border-b border-slate-800 text-xs text-slate-300 font-mono">
            <span>{C_PROGRAM_FILENAME}</span>
            <span className="tabular-nums text-slate-400">
              gcc -Wall -Wextra -std=c11 {C_PROGRAM_FILENAME} -o editor
            </span>
          </div>
          <div className="overflow-x-auto max-h-[680px] overflow-y-auto p-4">
            <pre className="font-mono text-[12.5px] leading-6 text-slate-100">
              {codeLines.map((line, index) => (
                <div key={index} className="table-row hover:bg-slate-800/40">
                  <span className="table-cell select-none pr-5 text-right text-slate-500 tabular-nums w-12">
                    {index + 1}
                  </span>
                  <span className="table-cell whitespace-pre">{line}</span>
                </div>
              ))}
            </pre>
          </div>
        </section>
      )}

      {activeTab === 'trace' && (
        <section className="rounded-xl overflow-hidden border border-slate-800 bg-[#0B1120]">
          <div className="flex items-center justify-between px-5 py-3 bg-[#111827] border-b border-slate-800">
            <span className="font-mono text-xs text-slate-300">
              Sample Input / Output Console Trace (Verified Test Case)
            </span>
            <button
              type="button"
              onClick={() => handleCopy(SAMPLE_CONSOLE_TRACE, 'trace')}
              className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedTrace ? (
                <Check className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              {copiedTrace ? 'Copied Trace' : 'Copy Trace'}
            </button>
          </div>
          <pre className="p-5 overflow-x-auto font-mono text-[12.5px] leading-6 text-emerald-200 whitespace-pre">
            {SAMPLE_CONSOLE_TRACE}
          </pre>
        </section>
      )}

      {activeTab === 'compile' && (
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
          <div>
            <h2 className="font-display text-xl font-semibold text-slate-900">
              Compiling &amp; Testing on GCC (Linux / macOS) and MinGW (Windows)
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Follow these exact commands to verify zero warnings and run the menu-driven simulation
              for your lab viva.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-2">
              <h3 className="text-sm font-semibold text-slate-900">
                1. Linux / macOS / WSL (GCC)
              </h3>
              <pre className="rounded-md bg-slate-900 text-slate-100 p-3 font-mono text-xs overflow-x-auto">
{`gcc -Wall -Wextra -std=c11 undo_redo_editor.c -o editor
./editor`}
              </pre>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-2">
              <h3 className="text-sm font-semibold text-slate-900">
                2. Windows PowerShell / CMD (MinGW-w64)
              </h3>
              <pre className="rounded-md bg-slate-900 text-slate-100 p-3 font-mono text-xs overflow-x-auto">
{`gcc -Wall -Wextra -std=c11 undo_redo_editor.c -o editor.exe
.\\editor.exe`}
              </pre>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-5 space-y-3">
            <h3 className="font-display text-base font-semibold text-slate-900">
              Key C Engineering Highlights to Mention in Your Viva
            </h3>
            <ul className="space-y-2 text-sm text-slate-700 list-disc pl-5 leading-relaxed">
              <li>
                <strong>Safe Line Input (<code className="font-mono text-xs">readLine</code>):</strong>{' '}
                Uses <code className="font-mono text-xs">fgets()</code> instead of deprecated{' '}
                <code className="font-mono text-xs">gets()</code> or bare{' '}
                <code className="font-mono text-xs">scanf()</code>, preserving spaces inside typed
                sentences and preventing infinite loops on invalid menu input.
              </li>
              <li>
                <strong>Null-Termination Safety:</strong> Every{' '}
                <code className="font-mono text-xs">strncpy()</code> explicitly terminates{' '}
                <code className="font-mono text-xs">[MAX_TEXT - 1] = &apos;\0&apos;</code> so no
                unterminated string can ever be printed.
              </li>
              <li>
                <strong>Strict Boundary Guards:</strong> Both{' '}
                <code className="font-mono text-xs">isFull()</code> (Overflow) and{' '}
                <code className="font-mono text-xs">isEmpty()</code> (Underflow) are verified before
                modifying either stack.
              </li>
              <li>
                <strong>O(1) Branch Reset:</strong>{' '}
                <code className="font-mono text-xs">clearStack(&amp;redoStack)</code> resets{' '}
                <code className="font-mono text-xs">top = -1</code> in constant time whenever new
                text is appended after an Undo.
              </li>
            </ul>
          </div>
        </section>
      )}
    </div>
  );
};
