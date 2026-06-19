import { useState } from 'react';
import type { ApprovedBlock } from '../../types';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

interface Step3BlocksProps {
  availableBlocks: ApprovedBlock[];
  selectedBlockIds: string[];
  onToggle: (id: string) => void;
  onMove: (id: string, direction: 'up' | 'down') => void;
  onReorder: (fromIndex: number, toIndex: number) => void;
}

export function Step3Blocks({ availableBlocks, selectedBlockIds, onToggle, onMove, onReorder }: Step3BlocksProps) {
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);

  const selectedBlocks = selectedBlockIds
    .map(id => availableBlocks.find(b => b.id === id))
    .filter((b): b is ApprovedBlock => b !== undefined);

  const handleDrop = (toIndex: number) => {
    if (dragIndex !== null && dragIndex !== toIndex) {
      onReorder(dragIndex, toIndex);
    }
    setDragIndex(null);
    setOverIndex(null);
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-1">Select blocks</h2>
      <p className="text-gray-500 mb-6">
        Choose the approved blocks to include on this page. Only blocks approved for your selected theme and page type are shown.
      </p>

      {availableBlocks.length === 0 ? (
        <div className="rounded-lg border-2 border-dashed border-gray-200 p-10 text-center">
          <p className="text-gray-500 font-medium">No approved blocks found for this theme and page type combination.</p>
          <p className="text-gray-400 text-sm mt-1">Go back and adjust your selections.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          {availableBlocks.map(block => {
            const isSelected = selectedBlockIds.includes(block.id);
            return (
              <Card
                key={block.id}
                as="button"
                selected={isSelected}
                onClick={() => onToggle(block.id)}
              >
                <div className="flex items-start justify-between gap-2 text-left">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge>{block.category}</Badge>
                    </div>
                    <p className="font-semibold text-gray-900 text-sm">{block.label}</p>
                    <p className="text-gray-500 text-xs mt-1 leading-relaxed">{block.description}</p>
                  </div>
                  <div className={`mt-0.5 w-5 h-5 rounded border-2 flex-shrink-0 flex items-center justify-center
                    ${isSelected ? 'bg-indigo-600 border-indigo-600' : 'border-gray-300'}
                  `}>
                    {isSelected && (
                      <svg className="w-3 h-3 text-white" viewBox="0 0 12 12" fill="currentColor">
                        <path fillRule="evenodd" d="M10.293 2.293a1 1 0 011.414 1.414L5 11.414 1.293 7.707A1 1 0 012.707 6.293L5 8.586l5.293-5.293z" clipRule="evenodd" />
                      </svg>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {selectedBlocks.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wider mb-1">
            Page order ({selectedBlocks.length} block{selectedBlocks.length !== 1 ? 's' : ''})
          </h3>
          <p className="text-gray-400 text-xs mb-3">Drag the handle to reorder, or use the arrow buttons.</p>
          <ol className="space-y-2">
            {selectedBlocks.map((block, idx) => (
              <li
                key={block.id}
                draggable
                onDragStart={() => setDragIndex(idx)}
                onDragOver={e => {
                  e.preventDefault();
                  if (overIndex !== idx) setOverIndex(idx);
                }}
                onDrop={() => handleDrop(idx)}
                onDragEnd={() => {
                  setDragIndex(null);
                  setOverIndex(null);
                }}
                className={`flex items-center gap-3 bg-gray-50 border rounded-lg px-4 py-3 transition-colors
                  ${dragIndex === idx ? 'opacity-50' : ''}
                  ${overIndex === idx && dragIndex !== null && dragIndex !== idx ? 'border-indigo-400 bg-indigo-50' : 'border-gray-200'}
                `}
              >
                <span
                  className="cursor-grab active:cursor-grabbing text-gray-400 hover:text-gray-600 select-none flex-shrink-0"
                  aria-hidden="true"
                  title="Drag to reorder"
                >
                  ⠿
                </span>
                <span className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold flex items-center justify-center flex-shrink-0">
                  {idx + 1}
                </span>
                <span className="flex-1 text-sm font-medium text-gray-800">{block.label}</span>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onMove(block.id, 'up')}
                    disabled={idx === 0}
                    aria-label={`Move ${block.label} up`}
                  >
                    ↑
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onMove(block.id, 'down')}
                    disabled={idx === selectedBlocks.length - 1}
                    aria-label={`Move ${block.label} down`}
                  >
                    ↓
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onToggle(block.id)}
                    aria-label={`Remove ${block.label}`}
                    className="text-red-500 hover:text-red-700 hover:bg-red-50"
                  >
                    ✕
                  </Button>
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
