
import React from 'react';
import { Option } from '../types';

interface QuestionRowProps {
  option: Option;
  isMost: boolean;
  isLeast: boolean;
  onSelectMost: () => void;
  onSelectLeast: () => void;
}

export const QuestionRow: React.FC<QuestionRowProps> = ({
  option,
  isMost,
  isLeast,
  onSelectMost,
  onSelectLeast
}) => {
  return (
    <div className={`grid grid-cols-12 gap-4 items-center p-3 transition-colors rounded-md ${isMost || isLeast ? 'bg-blue-50/50' : 'hover:bg-gray-50'}`}>
      <div className="col-span-2 flex justify-center">
        <label className="relative flex items-center justify-center cursor-pointer group">
          <input
            type="radio"
            checked={isMost}
            onChange={onSelectMost}
            className="w-6 h-6 border-2 border-blue-200 rounded-full text-blue-600 focus:ring-blue-500 cursor-pointer"
          />
        </label>
      </div>
      <div className="col-span-2 flex justify-center">
        <label className="relative flex items-center justify-center cursor-pointer group">
          <input
            type="radio"
            checked={isLeast}
            onChange={onSelectLeast}
            className="w-6 h-6 border-2 border-red-200 rounded-full text-red-600 focus:ring-red-500 cursor-pointer"
          />
        </label>
      </div>
      <div className="col-span-8">
        <span className={`text-base font-medium ${isMost ? 'text-blue-700' : isLeast ? 'text-red-700' : 'text-gray-700'}`}>
          {option.text}
        </span>
      </div>
    </div>
  );
};
