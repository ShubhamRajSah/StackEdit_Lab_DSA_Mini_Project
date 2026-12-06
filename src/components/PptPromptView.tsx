import React, { useState } from 'react';
import { Copy, Check, ChevronDown, ChevronUp, Presentation, Mic, Shapes } from 'lucide-react';
import { GEMINI_PPT_PROMPT, SLIDE_BLUEPRINTS } from '../data/pptPromptData';

export const PptPromptView: React.FC = () => {
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [expandedSlide, setExpandedSlide] = useState<number | null>(1);
  const [expandAll, setExpandAll] = useState(false);

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(GEMINI_PPT_PROMPT);
      setCopiedPrompt(true);
      window.setTimeout(() => setCopiedPrompt(false), 1800);
    } catch {
      // Clipboard fallback
    }
  };

  const handleToggleAll = () => {
    setExpandAll((prev) => !prev);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div className="max-w-2xl">
          <div className="text-xs font-medium text-slate-500 mb-2">
            Deliverable 3 <span aria-hidden="true">·</span> Ready-to-Use Presentation Prompt{' '}
            <span aria-hidden="true">·</span> 12 Slides with Speaker Notes &amp; Diagrams
          </div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-900 [text-wrap:balance]">
            Copy-Paste Prompt for Gemini PPT Generation
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
            Copy the engineered prompt below directly into Gemini to generate your complete
            12-slide presentation deck, or inspect the structured 12-slide blueprint beneath it.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCopyPrompt}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg bg-blue-700 text-white hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start lg:self-auto"
        >
          {copiedPrompt ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          {copiedPrompt ? 'Copied Prompt to Clipboard' : 'Copy Gemini PPT Prompt'}
        </button>
      </div>

      {/* Ready-to-Copy Prompt Card */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="flex items-center justify-between gap-4 px-5 py-3.5 bg-slate-50 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <Presentation className="w-4 h-4 text-blue-700" />
            <h2 className="font-display text-sm font-semibold text-slate-900">
              Ready-to-Paste Prompt (12-Slide DSA Mini-Project Deck)
            </h2>
          </div>
          <button
            type="button"
            onClick={handleCopyPrompt}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copiedPrompt ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            {copiedPrompt ? 'Copied' : 'Copy'}
          </button>
        </div>
        <pre className="p-6 font-mono text-xs sm:text-[13px] leading-relaxed text-slate-800 whitespace-pre-wrap bg-white max-h-[420px] overflow-y-auto">
          {GEMINI_PPT_PROMPT}
        </pre>
      </section>

      {/* Complete 12-Slide Blueprint Preview */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-semibold text-slate-900">
              12-Slide Deck Blueprint Preview
            </h2>
            <p className="text-sm text-slate-600">
              Slide titles, crisp bullets, viva speaker notes, and PowerPoint diagram instructions
              ready for immediate slide creation.
            </p>
          </div>
          <button
            type="button"
            onClick={handleToggleAll}
            className="px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {expandAll ? 'Collapse All Slides' : 'Expand All 12 Slides'}
          </button>
        </div>

        <div className="space-y-3">
          {SLIDE_BLUEPRINTS.map((slide) => {
            const isOpen = expandAll || expandedSlide === slide.number;
            return (
              <div
                key={slide.number}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => {
                    if (expandAll) {
                      setExpandAll(false);
                      setExpandedSlide(slide.number);
                    } else {
                      setExpandedSlide(isOpen ? null : slide.number);
                    }
                  }}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left hover:bg-slate-50/80 transition-colors cursor-pointer"
                >
                  <div className="flex items-baseline gap-3 min-w-0">
                    <span className="font-mono text-xs font-semibold text-blue-700 tabular-nums shrink-0">
                      Slide {String(slide.number).padStart(2, '0')}
                    </span>
                    <span className="font-display text-base font-semibold text-slate-900 truncate">
                      {slide.title}
                    </span>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
                  )}
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 pt-2 border-t border-slate-100 grid grid-cols-1 lg:grid-cols-12 gap-5">
                    <div className="lg:col-span-6 space-y-2">
                      <div className="text-xs font-semibold text-slate-500">Slide Bullet Points</div>
                      <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-800 leading-relaxed">
                        {slide.bullets.map((b, i) => (
                          <li key={i}>{b}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="lg:col-span-6 space-y-4">
                      <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5 space-y-1.5">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                          <Mic className="w-3.5 h-3.5 text-blue-700" />
                          Speaker Notes (Viva Script)
                        </div>
                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                          {slide.speakerNotes}
                        </p>
                      </div>

                      <div className="rounded-lg bg-blue-50/50 border border-blue-100 p-3.5 space-y-1.5">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-900">
                          <Shapes className="w-3.5 h-3.5 text-blue-700" />
                          Suggested Visual / Flowchart
                        </div>
                        <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                          {slide.diagramSuggestion}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
