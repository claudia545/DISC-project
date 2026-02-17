
import React from 'react';
import { QuestionBlock, Selection } from '../types';
import { QuestionRow } from './QuestionRow';

interface DISCCardProps {
  question: QuestionBlock;
  selection: Selection;
  onUpdate: (selection: Selection) => void;
}

export const DISCCard: React.FC<DISCCardProps> = ({ question, selection, onUpdate }) => {
  const handleMost = (optionId: string) => {
    const newSelection = { ...selection, most: optionId };
    if (selection.least === optionId) {
      newSelection.least = null;
    }
    onUpdate(newSelection);
  };

  const handleLeast = (optionId: string) => {
    const newSelection = { ...selection, least: optionId };
    if (selection.most === optionId) {
      newSelection.most = null;
    }
    onUpdate(newSelection);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-6">
      <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
        <h3 className="text-lg font-bold text-gray-800">Grupo {question.id}</h3>
        <p className="text-sm text-gray-500">Elige la palabra que más te describe y la que menos te describe.</p>
      </div>
      
      <div className="p-4 md:p-6">
        <div className="grid grid-cols-12 gap-4 mb-4 text-xs font-bold text-gray-400 uppercase tracking-wider">
          <div className="col-span-2 text-center text-blue-600">MÁS</div>
          <div className="col-span-2 text-center text-red-600">MENOS</div>
          <div className="col-span-8 pl-3">Selección de Palabras</div>
        </div>

        <div className="space-y-1">
          {question.options.map((option) => (
            <QuestionRow
              key={option.id}
              option={option}
              isMost={selection.most === option.id}
              isLeast={selection.least === option.id}
              onSelectMost={() => handleMost(option.id)}
              onSelectLeast={() => handleLeast(option.id)}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
