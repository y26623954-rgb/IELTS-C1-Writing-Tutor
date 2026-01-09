import React, { useState, useEffect } from 'react';

interface Props {
  prompt: string;
  onSubmit: (text: string) => void;
  isSubmitting: boolean;
  initialText?: string;
}

const WritingEditor: React.FC<Props> = ({ prompt, onSubmit, isSubmitting, initialText = '' }) => {
  const [text, setText] = useState(initialText);
  const [wordCount, setWordCount] = useState(0);

  useEffect(() => {
    const words = text.trim().split(/\s+/);
    setWordCount(text.trim() === '' ? 0 : words.length);
  }, [text]);

  return (
    <div className="flex flex-col h-full space-y-4">
      <div className="bg-indigo-50 p-6 rounded-xl border border-indigo-100 shadow-sm">
        <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-500 mb-2">Writing Task 2 Prompt</h3>
        <p className="serif-text text-slate-800 text-lg leading-relaxed">{prompt}</p>
      </div>

      <div className="flex-1 flex flex-col relative">
        <textarea
          className="flex-1 w-full p-6 text-lg text-slate-700 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all resize-none shadow-sm serif-text leading-loose"
          placeholder="Start writing your essay here..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={isSubmitting}
        />
        <div className="absolute bottom-4 right-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-xs font-medium text-slate-500 border border-slate-200">
          {wordCount} words
        </div>
      </div>

      <div className="flex justify-between items-center bg-slate-50 p-4 rounded-xl border border-slate-200">
        <div className="text-sm text-slate-500">
          Target: 250+ words
        </div>
        <button
          onClick={() => onSubmit(text)}
          disabled={isSubmitting || wordCount < 50}
          className={`px-8 py-3 rounded-lg font-semibold text-white shadow-lg transition-all transform active:scale-95 ${
            isSubmitting || wordCount < 50
              ? 'bg-slate-400 cursor-not-allowed'
              : 'bg-indigo-600 hover:bg-indigo-700 hover:shadow-indigo-200'
          }`}
        >
          {isSubmitting ? (
            <span className="flex items-center gap-2">
              <i className="fas fa-circle-notch fa-spin"></i> Analyzing...
            </span>
          ) : (
            'Submit Essay'
          )}
        </button>
      </div>
    </div>
  );
};

export default WritingEditor;