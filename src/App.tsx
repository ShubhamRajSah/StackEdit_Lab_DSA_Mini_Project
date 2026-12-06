import React, { useState } from 'react';
import { Download } from 'lucide-react';
import { StackSimulator } from './components/StackSimulator';
import { CProgramView } from './components/CProgramView';
import { CaseStudyView } from './components/CaseStudyView';
import { PptPromptView } from './components/PptPromptView';
import { C_SOURCE_CODE, C_PROGRAM_FILENAME } from './data/cProgramData';

type ActiveSection = 'simulator' | 'c-code' | 'case-study' | 'ppt-prompt';

const NAV_ITEMS: Array<{ id: ActiveSection; label: string }> = [
  { id: 'simulator', label: 'Simulator' },
  { id: 'c-code', label: 'C Program' },
  { id: 'case-study', label: 'Case Study' },
  { id: 'ppt-prompt', label: 'PPT Prompt' },
];

export default function App() {
  const [activeSection, setActiveSection] = useState<ActiveSection>('simulator');

  const handleDownloadCFile = () => {
    const blob = new Blob([C_SOURCE_CODE], { type: 'text/x-c;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = C_PROGRAM_FILENAME;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      {/* Top Bar: Strict 3-Zone Contract (Brand — 4 Nav Links — 1 Primary Action) */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => setActiveSection('simulator')}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            StackEdit Lab
          </button>

          {/* Zone 2: 4 concise single-line text nav links */}
          <nav
            aria-label="Primary sections"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSection(item.id)}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                    isActive
                      ? 'text-blue-700 border-blue-700'
                      : 'text-slate-600 border-transparent hover:text-slate-900 hover:border-slate-300'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary CTA */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleDownloadCFile}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Download .c File
            </button>
          </div>
        </div>

        {/* Mobile navigation row (only on small screens, well under 15% cap) */}
        <nav
          aria-label="Mobile sections"
          className="md:hidden border-t border-slate-100 px-4 py-2 flex items-center gap-4 overflow-x-auto text-xs font-medium bg-white"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveSection(item.id)}
                className={`py-1 whitespace-nowrap shrink-0 border-b-2 ${
                  isActive
                    ? 'text-blue-700 border-blue-700'
                    : 'text-slate-600 border-transparent'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeSection === 'simulator' && <StackSimulator />}
        {activeSection === 'c-code' && <CProgramView onDownloadC={handleDownloadCFile} />}
        {activeSection === 'case-study' && <CaseStudyView />}
        {activeSection === 'ppt-prompt' && <PptPromptView />}
      </main>

      {/* Quiet Academic Footer */}
      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            StackEdit Lab <span aria-hidden="true">·</span> Undo/Redo Text Editor Simulation Using
            Stacks in C (DSA 3rd-Semester Mini-Project)
          </div>
          <div className="flex items-center gap-5">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveSection(item.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
