import { useState, type FormEvent } from 'react';
import { CheckSquare, Square, Trash2 } from 'lucide-react';
import type { ChecklistItem } from '../types/video';

interface ChecklistPanelProps {
  checklist: ChecklistItem[];
  isDark: boolean;
  onToggleItem: (itemId: string) => void;
  onAddItem: (text: string) => void;
  onDeleteItem: (itemId: string) => void;
}

export function ChecklistPanel({
  checklist,
  isDark,
  onToggleItem,
  onAddItem,
  onDeleteItem,
}: ChecklistPanelProps) {
  const [newItemText, setNewItemText] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!newItemText.trim()) return;
    onAddItem(newItemText.trim());
    setNewItemText('');
  };

  return (
    <div className="p-5 sm:p-6 space-y-5">
      <div>
        <h3 className="text-base font-bold mb-1">
          Implementation Action Checklist
        </h3>
        <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
          Track your execution of the actionable advice from this video.
        </p>
      </div>

      {/* Add New Action Item Input */}
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={newItemText}
          onChange={(e) => setNewItemText(e.target.value)}
          placeholder="Add a concrete next step or implementation task..."
          className={`flex-1 px-3.5 py-2 text-sm rounded-xl border outline-none ${
            isDark
              ? 'bg-slate-950 border-slate-800 text-slate-100 focus:border-indigo-500'
              : 'bg-slate-50 border-slate-300 text-slate-900 focus:border-indigo-500'
          }`}
        />
        <button
          type="submit"
          className="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shrink-0"
        >
          + Add Step
        </button>
      </form>

      {/* Checklist Items */}
      <div className="space-y-2.5">
        {checklist.map((item) => (
          <div
            key={item.id}
            className={`flex items-start justify-between gap-3 p-3.5 rounded-xl border transition-all ${
              item.completed
                ? isDark
                  ? 'bg-emerald-950/20 border-emerald-500/20'
                  : 'bg-emerald-50 border-emerald-200'
                : isDark
                ? 'bg-slate-950/70 border-slate-800 hover:border-slate-700'
                : 'bg-slate-50 border-slate-200'
            }`}
          >
            <button
              type="button"
              onClick={() => onToggleItem(item.id)}
              className="flex items-start gap-3 text-left flex-1"
            >
              {item.completed ? (
                <CheckSquare className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <Square className="w-5 h-5 text-slate-400 hover:text-indigo-400 shrink-0 mt-0.5" />
              )}
              <span
                className={`text-sm leading-relaxed ${
                  item.completed
                    ? 'line-through text-slate-500'
                    : isDark
                    ? 'text-slate-200'
                    : 'text-slate-800'
                }`}
              >
                {item.text}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onDeleteItem(item.id)}
              className="text-slate-500 hover:text-rose-400 p-1"
              title="Remove item"
              aria-label="Remove checklist item"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
