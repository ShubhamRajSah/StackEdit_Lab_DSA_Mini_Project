import React, { useState, useRef, useEffect } from 'react';
import {
  Undo2,
  Redo2,
  Plus,
  Eye,
  RotateCcw,
  Play,
  ArrowRight,
  ArrowLeft,
  AlertTriangle,
  CheckCircle2,
  Terminal,
  Trash2,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ConsoleEntry {
  id: number;
  menuOption: string;
  cCalls: string;
  output: string;
  status: 'success' | 'notice' | 'error' | 'info';
}

interface LastOperationInfo {
  title: string;
  cSignature: string;
  steps: string[];
  complexity: string;
  direction: 'to-undo' | 'undo-to-redo' | 'redo-to-undo' | 'inspect' | 'idle';
  status: 'nominal' | 'warning' | 'error';
  message: string;
}

const MAX_TEXT = 255;

const QUICK_PHRASES = [
  'Data',
  ' Structures',
  ' in C',
  ' & Algorithms',
  ' Lab',
];

const DEMO_SEQUENCE: Array<
  | { type: 'append'; text: string }
  | { type: 'undo' }
  | { type: 'redo' }
  | { type: 'status' }
> = [
  { type: 'append', text: 'Data' },
  { type: 'append', text: ' Structures' },
  { type: 'append', text: ' in C' },
  { type: 'undo' },
  { type: 'undo' },
  { type: 'redo' },
  { type: 'append', text: ' & Algorithms' },
  { type: 'status' },
];

export const StackSimulator: React.FC = () => {
  const [maxStack, setMaxStack] = useState<number>(6);
  const [currentText, setCurrentText] = useState<string>('');
  const [undoStack, setUndoStack] = useState<string[]>([]);
  const [redoStack, setRedoStack] = useState<string[]>([]);
  const [inputText, setInputText] = useState<string>('');
  const [isRunningDemo, setIsRunningDemo] = useState<boolean>(false);
  const [demoStepIndex, setDemoStepIndex] = useState<number | null>(null);

  const [lastOp, setLastOp] = useState<LastOperationInfo>({
    title: 'Editor Initialized',
    cSignature: 'initStack(&undoStack); initStack(&redoStack);',
    steps: [
      'undoStack.top = -1 (isEmpty = 1, isFull = 0)',
      'redoStack.top = -1 (isEmpty = 1, isFull = 0)',
      'currentText[0] = "\\0" (0 / 255 chars)',
    ],
    complexity: 'Time: O(1) · Space: O(1)',
    direction: 'idle',
    status: 'nominal',
    message: 'Ready. Append text below or run the guided sample trace.',
  });

  const [consoleLog, setConsoleLog] = useState<ConsoleEntry[]>([
    {
      id: 1,
      menuOption: 'INIT',
      cCalls: 'initStack(&undoStack); initStack(&redoStack);',
      output: 'Undo/Redo Text Editor initialized. Both stacks are empty (top = -1).',
      status: 'info',
    },
  ]);

  const logIdRef = useRef<number>(2);
  const consoleEndRef = useRef<HTMLDivElement | null>(null);
  const demoTimerRef = useRef<number | null>(null);

  useEffect(() => {
    consoleEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [consoleLog]);

  useEffect(() => {
    return () => {
      if (demoTimerRef.current !== null) {
        window.clearTimeout(demoTimerRef.current);
      }
    };
  }, []);

  const appendLog = (
    menuOption: string,
    cCalls: string,
    output: string,
    status: ConsoleEntry['status']
  ) => {
    const id = logIdRef.current++;
    setConsoleLog((prev) => [...prev.slice(-24), { id, menuOption, cCalls, output, status }]);
  };

  const formatTextLabel = (val: string) => (val === '' ? '(empty string)' : `"${val}"`);

  const executeAppend = (
    textToAdd: string,
    stateOverride?: { cur: string; undo: string[]; redo: string[] }
  ) => {
    const cur = stateOverride ? stateOverride.cur : currentText;
    const undo = stateOverride ? stateOverride.undo : undoStack;

    if (undo.length >= maxStack) {
      setLastOp({
        title: 'Stack Overflow Guard Triggered',
        cSignature: 'isFull(&undoStack) == 1',
        steps: [
          `undoStack.top == ${maxStack - 1} (MAX_STACK - 1)`,
          'push(&undoStack, currentText) aborted to prevent overflow.',
        ],
        complexity: 'Time: O(1) · Space: O(1)',
        direction: 'idle',
        status: 'error',
        message: `Undo Stack is full (${maxStack}/${maxStack}). Increase MAX_STACK or undo before appending.`,
      });
      appendLog(
        'Menu 1',
        'isFull(&undoStack) -> 1',
        `[Error] Stack Overflow! Undo Stack reached MAX_STACK (${maxStack}).`,
        'error'
      );
      return stateOverride ?? { cur, undo, redo: redoStack };
    }

    if (textToAdd.length === 0) {
      setLastOp({
        title: 'Empty Input Ignored',
        cSignature: 'strlen(input) == 0',
        steps: ['Empty input does not modify document or stack pointers.'],
        complexity: 'Time: O(1) · Space: O(1)',
        direction: 'idle',
        status: 'warning',
        message: 'Enter at least one character to append to the document.',
      });
      appendLog(
        'Menu 1',
        'readLine(input) -> ""',
        '[Notice] Empty input ignored. Document unchanged.',
        'notice'
      );
      return stateOverride ?? { cur, undo, redo: redoStack };
    }

    if (cur.length + textToAdd.length > MAX_TEXT) {
      setLastOp({
        title: 'Buffer Capacity Guard Triggered',
        cSignature: 'strlen(currentText) + strlen(input) >= MAX_TEXT',
        steps: [`Document limit is ${MAX_TEXT} characters; edit rejected safely.`],
        complexity: 'Time: O(1) · Space: O(1)',
        direction: 'idle',
        status: 'error',
        message: `Exceeds MAX_TEXT (${MAX_TEXT} chars).`,
      });
      appendLog(
        'Menu 1',
        'buffer guard triggered',
        `[Error] Text exceeds maximum buffer capacity (${MAX_TEXT} characters).`,
        'error'
      );
      return stateOverride ?? { cur, undo, redo: redoStack };
    }

    const nextUndo = [...undo, cur];
    const nextCur = cur + textToAdd;
    const nextRedo: string[] = [];

    setUndoStack(nextUndo);
    setCurrentText(nextCur);
    setRedoStack(nextRedo);

    setLastOp({
      title: 'Type / Append New Text',
      cSignature: 'push(&undoStack, currentText); strncat(...); clearStack(&redoStack);',
      steps: [
        `push(&undoStack, ${formatTextLabel(cur)}) -> undoStack.top = ${nextUndo.length - 1}`,
        `strncat(currentText, "${textToAdd}") -> "${nextCur}"`,
        'clearStack(&redoStack) -> redoStack.top = -1 (stale branch cleared)',
      ],
      complexity: `Time: O(L + K) [L=${cur.length}, K=${textToAdd.length}] · Space: O(MAX_TEXT)`,
      direction: 'to-undo',
      status: 'nominal',
      message: `Appended "${textToAdd}". Previous state saved on Undo Stack; Redo Stack cleared.`,
    });

    appendLog(
      'Menu 1',
      `push(&undo, ${formatTextLabel(cur)}); clearStack(&redo);`,
      `[Success] Appended "${textToAdd}". Current Document: "${nextCur}"`,
      'success'
    );

    return { cur: nextCur, undo: nextUndo, redo: nextRedo };
  };

  const executeUndo = (stateOverride?: { cur: string; undo: string[]; redo: string[] }) => {
    const cur = stateOverride ? stateOverride.cur : currentText;
    const undo = stateOverride ? stateOverride.undo : undoStack;
    const redo = stateOverride ? stateOverride.redo : redoStack;

    if (undo.length === 0) {
      setLastOp({
        title: 'Stack Underflow Guard Triggered',
        cSignature: 'isEmpty(&undoStack) == 1',
        steps: [
          'undoStack.top == -1 (no earlier states available).',
          'pop(&undoStack, currentText) skipped safely.',
        ],
        complexity: 'Time: O(1) · Space: O(1)',
        direction: 'idle',
        status: 'warning',
        message: 'Nothing to Undo! Undo Stack is currently empty.',
      });
      appendLog(
        'Menu 2',
        'isEmpty(&undoStack) -> 1',
        '[Notice] Nothing to Undo! Undo Stack is empty (top = -1).',
        'notice'
      );
      return { cur, undo, redo };
    }

    if (redo.length >= maxStack) {
      setLastOp({
        title: 'Redo Stack Full',
        cSignature: 'isFull(&redoStack) == 1',
        steps: [`redoStack.top == ${maxStack - 1}. Cannot archive current state.`],
        complexity: 'Time: O(1) · Space: O(1)',
        direction: 'idle',
        status: 'error',
        message: 'Redo Stack is full. Increase MAX_STACK to continue.',
      });
      appendLog(
        'Menu 2',
        'isFull(&redoStack) -> 1',
        `[Error] Redo Stack is full (${maxStack}/${maxStack}).`,
        'error'
      );
      return { cur, undo, redo };
    }

    const poppedState = undo[undo.length - 1];
    const nextUndo = undo.slice(0, -1);
    const nextRedo = [...redo, cur];

    setRedoStack(nextRedo);
    setUndoStack(nextUndo);
    setCurrentText(poppedState);

    setLastOp({
      title: 'Undo Last Action',
      cSignature: 'push(&redoStack, currentText); pop(&undoStack, currentText);',
      steps: [
        `push(&redoStack, ${formatTextLabel(cur)}) -> redoStack.top = ${nextRedo.length - 1}`,
        `pop(&undoStack, currentText) -> restored ${formatTextLabel(poppedState)}`,
        `undoStack.top decremented to ${nextUndo.length - 1}`,
      ],
      complexity: `Time: O(L) [L=${Math.max(cur.length, poppedState.length)}] · Aux Space: O(1)`,
      direction: 'undo-to-redo',
      status: 'nominal',
      message: `Reverted from ${formatTextLabel(cur)} to ${formatTextLabel(poppedState)}.`,
    });

    appendLog(
      'Menu 2',
      'push(&redo, current); pop(&undo, current);',
      `[Undo Complete] Current Document: ${formatTextLabel(poppedState)}`,
      'success'
    );

    return { cur: poppedState, undo: nextUndo, redo: nextRedo };
  };

  const executeRedo = (stateOverride?: { cur: string; undo: string[]; redo: string[] }) => {
    const cur = stateOverride ? stateOverride.cur : currentText;
    const undo = stateOverride ? stateOverride.undo : undoStack;
    const redo = stateOverride ? stateOverride.redo : redoStack;

    if (redo.length === 0) {
      setLastOp({
        title: 'Redo Stack Underflow Guard',
        cSignature: 'isEmpty(&redoStack) == 1',
        steps: [
          'redoStack.top == -1 (no undone states available).',
          'pop(&redoStack, currentText) skipped safely.',
        ],
        complexity: 'Time: O(1) · Space: O(1)',
        direction: 'idle',
        status: 'warning',
        message: 'Nothing to Redo! Redo Stack is currently empty.',
      });
      appendLog(
        'Menu 3',
        'isEmpty(&redoStack) -> 1',
        '[Notice] Nothing to Redo! Redo Stack is empty (top = -1).',
        'notice'
      );
      return { cur, undo, redo };
    }

    if (undo.length >= maxStack) {
      setLastOp({
        title: 'Undo Stack Full',
        cSignature: 'isFull(&undoStack) == 1',
        steps: [`undoStack.top == ${maxStack - 1}. Cannot push state back to Undo.`],
        complexity: 'Time: O(1) · Space: O(1)',
        direction: 'idle',
        status: 'error',
        message: 'Undo Stack is full. Increase MAX_STACK to continue.',
      });
      appendLog(
        'Menu 3',
        'isFull(&undoStack) -> 1',
        `[Error] Undo Stack is full (${maxStack}/${maxStack}).`,
        'error'
      );
      return { cur, undo, redo };
    }

    const poppedState = redo[redo.length - 1];
    const nextRedo = redo.slice(0, -1);
    const nextUndo = [...undo, cur];

    setUndoStack(nextUndo);
    setRedoStack(nextRedo);
    setCurrentText(poppedState);

    setLastOp({
      title: 'Redo Last Action',
      cSignature: 'push(&undoStack, currentText); pop(&redoStack, currentText);',
      steps: [
        `push(&undoStack, ${formatTextLabel(cur)}) -> undoStack.top = ${nextUndo.length - 1}`,
        `pop(&redoStack, currentText) -> restored ${formatTextLabel(poppedState)}`,
        `redoStack.top decremented to ${nextRedo.length - 1}`,
      ],
      complexity: `Time: O(L) [L=${Math.max(cur.length, poppedState.length)}] · Aux Space: O(1)`,
      direction: 'redo-to-undo',
      status: 'nominal',
      message: `Reapplied ${formatTextLabel(poppedState)} from Redo Stack.`,
    });

    appendLog(
      'Menu 3',
      'push(&undo, current); pop(&redo, current);',
      `[Redo Complete] Current Document: ${formatTextLabel(poppedState)}`,
      'success'
    );

    return { cur: poppedState, undo: nextUndo, redo: nextRedo };
  };

  const executeInspect = (stateOverride?: { cur: string; undo: string[]; redo: string[] }) => {
    const cur = stateOverride ? stateOverride.cur : currentText;
    const undo = stateOverride ? stateOverride.undo : undoStack;
    const redo = stateOverride ? stateOverride.redo : redoStack;

    const undoTop = undo.length > 0 ? formatTextLabel(undo[undo.length - 1]) : 'NULL';
    const redoTop = redo.length > 0 ? formatTextLabel(redo[redo.length - 1]) : 'NULL';

    setLastOp({
      title: 'View Current Text & Stack Status',
      cSignature: 'peek(&undoStack); peek(&redoStack); display(...);',
      steps: [
        `peek(&undoStack) -> ${undoTop} (top = ${undo.length - 1})`,
        `peek(&redoStack) -> ${redoTop} (top = ${redo.length - 1})`,
        `display() iterated ${undo.length + redo.length} total stack frames.`,
      ],
      complexity: `Time: O(N · L) [N=${undo.length + redo.length}] · Aux Space: O(1)`,
      direction: 'inspect',
      status: 'nominal',
      message: `Current: ${formatTextLabel(cur)} | Undo size: ${undo.length} | Redo size: ${redo.length}`,
    });

    appendLog(
      'Menu 4',
      'viewStatus(currentText, &undoStack, &redoStack);',
      `Current=${formatTextLabel(cur)} | Undo(top=${undo.length - 1}, peek=${undoTop}) | Redo(top=${redo.length - 1}, peek=${redoTop})`,
      'info'
    );
  };

  const handleReset = () => {
    if (demoTimerRef.current !== null) {
      window.clearTimeout(demoTimerRef.current);
      demoTimerRef.current = null;
    }
    setIsRunningDemo(false);
    setDemoStepIndex(null);
    setCurrentText('');
    setUndoStack([]);
    setRedoStack([]);
    setInputText('');
    setLastOp({
      title: 'Stacks & Document Reset',
      cSignature: 'initStack(&undoStack); initStack(&redoStack); currentText[0] = "\\0";',
      steps: ['Both stacks reset to top = -1.', 'Document buffer cleared.'],
      complexity: 'Time: O(1) · Space: O(1)',
      direction: 'idle',
      status: 'nominal',
      message: 'Simulation reset to clean initial state.',
    });
    appendLog('Reset', 'initStack(&undoStack); initStack(&redoStack);', 'Editor reset to empty state.', 'info');
  };

  const handleCapacityChange = (newCap: number) => {
    setMaxStack(newCap);
    setUndoStack((prev) => prev.slice(0, newCap));
    setRedoStack((prev) => prev.slice(0, newCap));
  };

  const handleRunSampleTrace = () => {
    if (isRunningDemo) return;
    if (maxStack < 5) {
      setMaxStack(6);
    }
    setIsRunningDemo(true);
    setCurrentText('');
    setUndoStack([]);
    setRedoStack([]);
    setConsoleLog([
      {
        id: logIdRef.current++,
        menuOption: 'DEMO',
        cCalls: 'Starting guided 8-step trace matching C sample console output...',
        output: 'Watch Undo Stack fill, pop to Redo Stack, and see Redo clear on new edit.',
        status: 'info',
      },
    ]);

    let simState = { cur: '', undo: [] as string[], redo: [] as string[] };

    const runStep = (idx: number) => {
      if (idx >= DEMO_SEQUENCE.length) {
        setIsRunningDemo(false);
        setDemoStepIndex(null);
        return;
      }
      setDemoStepIndex(idx + 1);
      const step = DEMO_SEQUENCE[idx];
      if (step.type === 'append') {
        simState = executeAppend(step.text, simState);
      } else if (step.type === 'undo') {
        simState = executeUndo(simState);
      } else if (step.type === 'redo') {
        simState = executeRedo(simState);
      } else {
        executeInspect(simState);
      }
      demoTimerRef.current = window.setTimeout(() => runStep(idx + 1), 950);
    };

    demoTimerRef.current = window.setTimeout(() => runStep(0), 250);
  };

  const handleAppendSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeAppend(inputText);
    setInputText('');
  };

  const undoTopIndex = undoStack.length - 1;
  const redoTopIndex = redoStack.length - 1;
  const undoIsEmpty = undoStack.length === 0;
  const undoIsFull = undoStack.length >= maxStack;
  const redoIsEmpty = redoStack.length === 0;
  const redoIsFull = redoStack.length >= maxStack;

  const renderStackSlots = (
    items: string[],
    kind: 'undo' | 'redo',
    capacity: number
  ) => {
    const slots = Array.from({ length: capacity }, (_, i) => capacity - 1 - i);
    const isUndo = kind === 'undo';

    return (
      <div className="space-y-2">
        {slots.map((slotIndex) => {
          const hasItem = slotIndex < items.length;
          const isTop = slotIndex === items.length - 1;
          const value = hasItem ? items[slotIndex] : null;

          return (
            <div
              key={`${kind}-${slotIndex}`}
              className={`flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg border text-sm transition-colors duration-150 ${
                hasItem
                  ? isTop
                    ? isUndo
                      ? 'bg-blue-50 border-blue-400 text-slate-900'
                      : 'bg-amber-50 border-amber-400 text-slate-900'
                    : 'bg-white border-slate-200 text-slate-800'
                  : 'bg-slate-50/70 border-dashed border-slate-200 text-slate-400'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="font-mono text-xs tabular-nums text-slate-500 shrink-0">
                  [{slotIndex}]
                </span>
                <AnimatePresence mode="popLayout">
                  {hasItem ? (
                    <motion.span
                      key={`${kind}-${slotIndex}-${value}`}
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                      className="font-mono text-xs truncate font-medium"
                      title={value === '' ? '(empty string)' : value ?? ''}
                    >
                      {value === '' ? '(empty string)' : `"${value}"`}
                    </motion.span>
                  ) : (
                    <span className="font-mono text-xs text-slate-400">empty slot</span>
                  )}
                </AnimatePresence>
              </div>
              {isTop && (
                <span
                  className={`font-mono text-[11px] font-semibold tracking-tight shrink-0 ${
                    isUndo ? 'text-blue-700' : 'text-amber-700'
                  }`}
                >
                  TOP
                </span>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="space-y-8">
      {/* Intro Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div className="max-w-2xl">
          <div className="text-xs font-medium text-slate-500 mb-2">
            Interactive Two-Stack Visualizer <span aria-hidden="true">·</span> ISO C11 Logic Mirror{' '}
            <span aria-hidden="true">·</span> LIFO State Inspector
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 [text-wrap:balance]">
            Undo/Redo Text Editor Stack Simulation
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
            Test every menu operation from the C program live. Watch how{' '}
            <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">
              push()
            </code>
            ,{' '}
            <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">
              pop()
            </code>
            ,{' '}
            <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">
              peek()
            </code>
            , and{' '}
            <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">
              clearStack()
            </code>{' '}
            coordinate the Undo and Redo stacks in real time.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleRunSampleTrace}
            disabled={isRunningDemo}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg bg-blue-700 text-white hover:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Play className="w-4 h-4" />
            {isRunningDemo
              ? `Running Step ${demoStepIndex ?? 1} / ${DEMO_SEQUENCE.length}`
              : 'Run Sample Trace'}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Reset
          </button>
        </div>
      </div>

      {/* Two-Zone Sandbox Layout (65% Left Interactive Stage / 35% Right Control & Concept Deck) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT ZONE: Interactive Visual Stage (8 cols on lg) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Active Document Buffer Stage */}
          <section className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h2 className="font-display text-lg font-semibold text-slate-900">
                Active Document Buffer (currentText)
              </h2>
              <div className="font-mono text-xs tabular-nums text-slate-500">
                Length: {currentText.length} / {MAX_TEXT} chars <span aria-hidden="true">·</span>{' '}
                Null-terminated C-string
              </div>
            </div>

            <div className="rounded-lg bg-slate-900 text-slate-100 px-4 py-4 font-mono text-base min-h-[64px] flex items-center justify-between gap-4">
              <div className="break-all">
                {currentText.length > 0 ? (
                  <>
                    <span>{currentText}</span>
                    <span className="inline-block w-2 h-5 ml-0.5 bg-blue-400 align-middle" />
                  </>
                ) : (
                  <span className="text-slate-400 italic">
                    (empty string — &quot;\0&quot;) Type text on the right to begin editing
                  </span>
                )}
              </div>
              <span className="font-mono text-xs text-emerald-400 shrink-0">ACTIVE</span>
            </div>

            {/* State Transfer Direction Strip */}
            <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
              <div className="flex items-center gap-2 font-medium">
                {lastOp.status === 'error' ? (
                  <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                ) : lastOp.status === 'warning' ? (
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                )}
                <span
                  className={
                    lastOp.status === 'error'
                      ? 'text-red-700'
                      : lastOp.status === 'warning'
                      ? 'text-amber-800'
                      : 'text-slate-800'
                  }
                >
                  {lastOp.message}
                </span>
              </div>

              <div className="flex items-center gap-2 font-mono text-xs text-slate-500 shrink-0">
                {lastOp.direction === 'to-undo' && (
                  <>
                    <span className="text-blue-700 font-semibold">currentText</span>
                    <ArrowLeft className="w-3.5 h-3.5 text-blue-700" />
                    <span className="text-blue-700 font-semibold">push(Undo)</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-amber-700">clear(Redo)</span>
                  </>
                )}
                {lastOp.direction === 'undo-to-redo' && (
                  <>
                    <span className="text-blue-700 font-semibold">pop(Undo)</span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
                    <span className="text-emerald-700 font-semibold">currentText</span>
                    <ArrowRight className="w-3.5 h-3.5 text-amber-700" />
                    <span className="text-amber-700 font-semibold">push(Redo)</span>
                  </>
                )}
                {lastOp.direction === 'redo-to-undo' && (
                  <>
                    <span className="text-blue-700 font-semibold">push(Undo)</span>
                    <ArrowLeft className="w-3.5 h-3.5 text-blue-700" />
                    <span className="text-emerald-700 font-semibold">currentText</span>
                    <ArrowLeft className="w-3.5 h-3.5 text-slate-500" />
                    <span className="text-amber-700 font-semibold">pop(Redo)</span>
                  </>
                )}
              </div>
            </div>
          </section>

          {/* Dual-Stack LIFO Chambers */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* UNDO STACK */}
            <section className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col">
              <div className="flex items-baseline justify-between gap-2 mb-1">
                <h3 className="font-display text-base font-semibold text-slate-900">
                  Undo Stack (Past States)
                </h3>
                <span className="font-mono text-xs tabular-nums font-medium text-blue-700">
                  top = {undoTopIndex}
                </span>
              </div>

              <div className="text-xs font-mono tabular-nums text-slate-500 mb-4 pb-3 border-b border-slate-100">
                Size: {undoStack.length}/{maxStack} <span aria-hidden="true">·</span> isEmpty:{' '}
                <span className="text-slate-800 font-medium">{undoIsEmpty ? '1' : '0'}</span>{' '}
                <span aria-hidden="true">·</span> isFull:{' '}
                <span className={undoIsFull ? 'text-red-700 font-semibold' : 'text-slate-800 font-medium'}>
                  {undoIsFull ? '1 (FULL)' : '0'}
                </span>
              </div>

              {renderStackSlots(undoStack, 'undo', maxStack)}

              <div className="mt-4 pt-3 border-t border-slate-100 text-xs font-mono text-slate-600 truncate">
                peek(&amp;undoStack) ={' '}
                <span className="text-slate-900 font-medium">
                  {undoIsEmpty ? 'NULL' : formatTextLabel(undoStack[undoTopIndex])}
                </span>
              </div>
            </section>

            {/* REDO STACK */}
            <section className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col">
              <div className="flex items-baseline justify-between gap-2 mb-1">
                <h3 className="font-display text-base font-semibold text-slate-900">
                  Redo Stack (Undone States)
                </h3>
                <span className="font-mono text-xs tabular-nums font-medium text-amber-700">
                  top = {redoTopIndex}
                </span>
              </div>

              <div className="text-xs font-mono tabular-nums text-slate-500 mb-4 pb-3 border-b border-slate-100">
                Size: {redoStack.length}/{maxStack} <span aria-hidden="true">·</span> isEmpty:{' '}
                <span className="text-slate-800 font-medium">{redoIsEmpty ? '1' : '0'}</span>{' '}
                <span aria-hidden="true">·</span> isFull:{' '}
                <span className={redoIsFull ? 'text-red-700 font-semibold' : 'text-slate-800 font-medium'}>
                  {redoIsFull ? '1 (FULL)' : '0'}
                </span>
              </div>

              {renderStackSlots(redoStack, 'redo', maxStack)}

              <div className="mt-4 pt-3 border-t border-slate-100 text-xs font-mono text-slate-600 truncate">
                peek(&amp;redoStack) ={' '}
                <span className="text-slate-900 font-medium">
                  {redoIsEmpty ? 'NULL' : formatTextLabel(redoStack[redoTopIndex])}
                </span>
              </div>
            </section>
          </div>

          {/* Live C-Style Console Trace */}
          <section className="bg-[#0F172A] text-slate-200 rounded-xl p-5 border border-slate-800">
            <div className="flex items-center justify-between gap-3 mb-3 pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-sky-400" />
                <h3 className="font-display text-sm font-semibold text-white">
                  Simulated C Console Trace
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setConsoleLog([])}
                className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear Log
              </button>
            </div>

            <div className="h-44 overflow-y-auto space-y-2 font-mono text-xs pr-1">
              {consoleLog.length === 0 ? (
                <div className="text-slate-500">Console log cleared. Perform an operation to record trace.</div>
              ) : (
                consoleLog.map((entry) => (
                  <div key={entry.id} className="leading-relaxed">
                    <span className="text-slate-500">[{entry.menuOption}]</span>{' '}
                    <span className="text-sky-300">{entry.cCalls}</span>
                    <div
                      className={`pl-3 ${
                        entry.status === 'error'
                          ? 'text-rose-400'
                          : entry.status === 'notice'
                          ? 'text-amber-300'
                          : entry.status === 'success'
                          ? 'text-emerald-300'
                          : 'text-slate-300'
                      }`}
                    >
                      {entry.output}
                    </div>
                  </div>
                ))
              )}
              <div ref={consoleEndRef} />
            </div>
          </section>
        </div>

        {/* RIGHT ZONE: Control & Concept Deck (4 cols on lg) */}
        <aside className="lg:col-span-4 space-y-6">
          {/* Menu-Driven Operations Panel */}
          <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-5">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                Menu Operations (C Program Mirror)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Trigger the same 5 options implemented in <code className="font-mono">main()</code>.
              </p>
            </div>

            {/* Option 1: Type / Append */}
            <form onSubmit={handleAppendSubmit} className="space-y-3">
              <label
                htmlFor="append-text-input"
                className="block text-xs font-semibold text-slate-700"
              >
                1. Type / Append New Text
              </label>
              <div className="flex gap-2">
                <input
                  id="append-text-input"
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder='e.g. "Hello" or " World"'
                  disabled={isRunningDemo}
                  className="flex-1 min-w-0 px-3 py-2 text-sm font-mono bg-slate-50 border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                />
                <button
                  type="submit"
                  disabled={isRunningDemo}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Append
                </button>
              </div>

              {/* Quick sample tokens */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-xs text-slate-500 mr-1">Quick append:</span>
                {QUICK_PHRASES.map((phrase) => (
                  <button
                    key={phrase}
                    type="button"
                    disabled={isRunningDemo}
                    onClick={() => executeAppend(phrase)}
                    className="px-2.5 py-1 text-xs font-mono rounded-md border border-slate-200 bg-slate-50 text-slate-700 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-800 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    &quot;{phrase}&quot;
                  </button>
                ))}
              </div>
            </form>

            <div className="border-t border-slate-100 pt-4 space-y-2.5">
              {/* Option 2: Undo */}
              <button
                type="button"
                onClick={() => executeUndo()}
                disabled={isRunningDemo}
                className="w-full flex items-center justify-between gap-3 px-4 py-2.5 text-sm font-medium rounded-lg border border-blue-200 bg-blue-50/70 text-blue-900 hover:bg-blue-100/80 disabled:opacity-50 transition-colors cursor-pointer"
              >
                <span className="inline-flex items-center gap-2 whitespace-nowrap">
                  <Undo2 className="w-4 h-4 text-blue-700" />
                  2. Undo Last Action
                </span>
                <span className="font-mono text-xs text-blue-700 tabular-nums shrink-0">
                  {undoIsEmpty ? 'Underflow test' : `${undoStack.length} left`}
                </span>
              </button>

              {/* Option 3: Redo */}
              <button
                type="button"
                onClick={() => executeRedo()}
                disabled={isRunningDemo}
                className="w-full flex items-center justify-between gap-3 px-4 py-2.5 text-sm font-medium rounded-lg border border-amber-200 bg-amber-50/70 text-amber-900 hover:bg-amber-100/80 disabled:opacity-50 transition-colors cursor-pointer"
              >
                <span className="inline-flex items-center gap-2 whitespace-nowrap">
                  <Redo2 className="w-4 h-4 text-amber-700" />
                  3. Redo Last Action
                </span>
                <span className="font-mono text-xs text-amber-700 tabular-nums shrink-0">
                  {redoIsEmpty ? 'Underflow test' : `${redoStack.length} left`}
                </span>
              </button>

              {/* Option 4: View Status */}
              <button
                type="button"
                onClick={() => executeInspect()}
                disabled={isRunningDemo}
                className="w-full flex items-center justify-between gap-3 px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-200 bg-white text-slate-800 hover:bg-slate-50 disabled:opacity-50 transition-colors cursor-pointer"
              >
                <span className="inline-flex items-center gap-2 whitespace-nowrap">
                  <Eye className="w-4 h-4 text-slate-600" />
                  4. View Current &amp; Stack Status
                </span>
                <span className="font-mono text-xs text-slate-500 shrink-0">peek / display</span>
              </button>
            </div>

            {/* Labeled MAX_STACK Capacity Slider */}
            <div className="border-t border-slate-100 pt-4">
              <div className="flex items-center justify-between text-xs mb-2">
                <label htmlFor="max-stack-slider" className="font-semibold text-slate-700">
                  Stack Capacity (MAX_STACK)
                </label>
                <span className="font-mono tabular-nums font-semibold text-slate-900">
                  {maxStack} states
                </span>
              </div>
              <input
                id="max-stack-slider"
                type="range"
                min={3}
                max={10}
                step={1}
                value={maxStack}
                disabled={isRunningDemo}
                onChange={(e) => handleCapacityChange(Number(e.target.value))}
                className="w-full accent-blue-700 cursor-pointer"
              />
              <div className="flex justify-between font-mono text-[11px] text-slate-400 tabular-nums mt-1">
                <span>3 (easy overflow test)</span>
                <span>6</span>
                <span>10</span>
              </div>
            </div>
          </section>

          {/* Concept & C Function Execution Inspector */}
          <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <div className="text-xs font-medium text-slate-500">
              Last Executed Operation <span aria-hidden="true">·</span> C Trace
            </div>
            <h3 className="font-display text-base font-semibold text-slate-900">
              {lastOp.title}
            </h3>
            <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 font-mono text-xs text-blue-900 overflow-x-auto">
              {lastOp.cSignature}
            </div>
            <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-4 leading-relaxed">
              {lastOp.steps.map((step, index) => (
                <li key={index} className="font-mono text-[11.5px]">
                  {step}
                </li>
              ))}
            </ul>
            <div className="pt-2 border-t border-slate-100 font-mono text-xs text-slate-600 tabular-nums">
              {lastOp.complexity}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
};
