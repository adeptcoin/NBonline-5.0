import React, { useState } from 'react';
import { Trophy, Code2 } from 'lucide-react';
import { CODING_CHALLENGES } from '../lib/challengeStore';
import { ChallengeProblem } from '../types';

interface ChallengePanelProps {
  onLoadProblemToEditor: (problem: ChallengeProblem) => void;
}

export const ChallengePanel: React.FC<ChallengePanelProps> = ({ onLoadProblemToEditor }) => {
  const [selectedProblem, setSelectedProblem] = useState<ChallengeProblem>(CODING_CHALLENGES[0]);

  return (
    <div className="flex-1 flex flex-col h-full bg-[#1e1e1e] text-[#cccccc] font-sans text-xs select-none overflow-hidden">
      {/* Header */}
      <div className="p-3 bg-[#252526] border-b border-[#2b2b2b] flex items-center justify-between">
        <div className="flex items-center gap-1.5 font-semibold text-white">
          <Trophy className="w-4 h-4 text-[#fbbf24]" />
          <span>LeetCode & Algorithm Arena</span>
        </div>
        <span className="text-[10px] text-[#858585] font-mono">
          {CODING_CHALLENGES.length} Problems
        </span>
      </div>

      {/* Problem Selector Dropdown */}
      <div className="p-2.5 bg-[#252526] border-b border-[#2b2b2b]">
        <label className="text-[10px] uppercase font-bold text-[#888888] block mb-1">Select Challenge</label>
        <select
          value={selectedProblem.id}
          onChange={(e) => {
            const prob = CODING_CHALLENGES.find((p) => p.id === e.target.value);
            if (prob) setSelectedProblem(prob);
          }}
          className="w-full p-1.5 bg-[#1e1e1e] border border-[#3c3c3c] rounded text-white text-[11px] focus:outline-none focus:border-[#007acc] cursor-pointer font-medium"
        >
          {CODING_CHALLENGES.map((prob) => (
            <option key={prob.id} value={prob.id}>
              {prob.title} ({prob.difficulty})
            </option>
          ))}
        </select>
      </div>

      {/* Problem Details */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar text-[#cccccc]">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-white">{selectedProblem.title}</h2>
          <span
            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
              selectedProblem.difficulty === 'Easy'
                ? 'bg-[#10b981]/20 text-[#34d399]'
                : selectedProblem.difficulty === 'Medium'
                ? 'bg-[#f59e0b]/20 text-[#fbbf24]'
                : 'bg-[#ef4444]/20 text-[#f87171]'
            }`}
          >
            {selectedProblem.difficulty}
          </span>
        </div>

        <div className="text-[10px] text-[#888888] flex items-center gap-2">
          <span>Category: <strong className="text-white">{selectedProblem.category}</strong></span>
          <span>•</span>
          <span>{selectedProblem.testCases.length} Test Cases</span>
        </div>

        <div className="bg-[#252526] p-3 rounded border border-[#333333] whitespace-pre-wrap leading-relaxed font-sans text-[11px]">
          {selectedProblem.description}
        </div>

        {/* Test Cases */}
        <div className="space-y-2">
          <div className="font-semibold text-white text-[11px]">Sample Test Cases</div>
          {selectedProblem.testCases.map((tc, idx) => (
            <div key={idx} className="p-2 bg-[#181818] border border-[#2d2d2d] rounded font-mono text-[10px] space-y-1">
              <div className="text-[#38bdf8]">Input: {tc.input}</div>
              <div className="text-[#34d399]">Expected: {tc.expected}</div>
            </div>
          ))}
        </div>

        {/* Load into Editor Button */}
        <button
          onClick={() => onLoadProblemToEditor(selectedProblem)}
          className="w-full py-2 bg-[#0e639c] hover:bg-[#1177bb] text-white font-semibold rounded text-[11px] flex items-center justify-center gap-2 cursor-pointer shadow-xs transition-colors"
        >
          <Code2 className="w-4 h-4" />
          Load Problem Code Into Editor
        </button>
      </div>
    </div>
  );
};
