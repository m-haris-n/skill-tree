'use client';

import React, { useEffect } from 'react';
import { CustomNodeData } from './CustomNode';

interface NodeInfoPopupProps {
  nodeData: CustomNodeData | null;
  onClose: () => void;
  allSkills?: Map<string, { name: string; id: string }>;
}

export const NodeInfoPopup: React.FC<NodeInfoPopupProps> = ({ nodeData, onClose, allSkills }) => {
  const isOpen = nodeData !== null;

  // Close on Escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  return (
    <>
      {/* Side Panel */}
      <div 
        className={`fixed left-4 top-28 bottom-4 w-96 bg-white dark:bg-gray-800 rounded-lg shadow-2xl z-40 transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-[calc(100%+2rem)]'
        } overflow-hidden flex flex-col max-w-[calc(100vw-2rem)] border border-gray-200 dark:border-gray-700`}
        style={{ maxHeight: 'calc(100vh - 8rem)' }}
      >
        {nodeData && (
          <>
            {/* Header */}
            <div 
              className="px-6 py-4 border-b border-gray-200 rounded-t-lg flex-shrink-0"
              style={{ backgroundColor: nodeData.color }}
            >
              <div className="flex justify-between items-start gap-2">
                <div className="flex-1">
                  <h2 className="text-lg font-bold text-white line-clamp-2">
                    {nodeData.label}
                  </h2>
                  {nodeData.skillId && (
                    <div className="text-xs text-white/80 mt-1 font-mono">
                      {nodeData.skillId}
                    </div>
                  )}
                </div>
                <button
                  onClick={onClose}
                  className="text-white hover:bg-white/20 rounded-lg p-1.5 transition-all flex-shrink-0"
                  aria-label="Close panel"
                  title="Close panel (Slide left)"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7m0 0l7-7m-7 7h16" />
                  </svg>
                </button>
              </div>
            </div>

                        {/* Content */}
            <div className="p-6 space-y-4 overflow-y-auto flex-1 custom-scrollbar">
              {/* Basic Info */}
              <div>
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Basic Information</h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Category:</span>
                <span className="font-medium">{nodeData.category}</span>
              </div>
              {!nodeData.isRoot && (
                <>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Level:</span>
                    <span className="font-medium">Level {nodeData.level}</span>
                  </div>
                  {nodeData.difficulty && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Difficulty:</span>
                      <span className="font-medium">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <span key={i} className={i < nodeData.difficulty! ? 'text-yellow-500' : 'text-gray-300'}>
                            ★
                          </span>
                        ))}
                      </span>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

                            {/* Parent Node */}
              {nodeData.parent && allSkills?.has(nodeData.parent) && (
                <div>
                  <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Parent Skill</h3>
                  <div className="bg-gray-50 dark:bg-gray-700 rounded px-3 py-2">
                    <span className="text-gray-700 dark:text-gray-200">{allSkills.get(nodeData.parent)?.name || nodeData.parent}</span>
                  </div>
                </div>
              )}

              {/* Prerequisites */}
              {nodeData.prerequisites && nodeData.prerequisites.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Prerequisites</h3>
                  <div className="space-y-1">
                    {nodeData.prerequisites.map((prereq, index) => (
                      <div key={index} className="bg-gray-50 dark:bg-gray-700 rounded px-3 py-2 text-sm">
                        <span className="font-mono text-gray-500 dark:text-gray-400">{prereq}</span>
                        {allSkills?.has(prereq) && (
                          <span className="text-gray-700 dark:text-gray-200 ml-2">- {allSkills.get(prereq)?.name}</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Color Legend */}
              <div className="pt-2 border-t border-gray-200 dark:border-gray-600">
                <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                  <span>Skill Category Color</span>
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: nodeData.color }}
                    />
                    <span>{nodeData.category}</span>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}; 