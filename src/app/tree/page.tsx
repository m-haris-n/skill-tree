'use client';

import { RadialDendrogramFlow } from "@/components/RadialDendrogramFlow";
import { ThemeToggle } from "@/components/ThemeToggle";

export default function TreePage() {
  return (
    <div className="w-full h-screen relative bg-gray-50 dark:bg-gray-900">
      {/* Header Bar */}
      <div className="absolute top-0 left-0 right-0 z-20 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 shadow-sm">
        <div className="flex items-center justify-between px-6 py-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
              Software Engineer Skill Tree
            </h1>
            <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
              Interactive radial dendrogram visualization
            </p>
          </div>
          <div className="flex items-center gap-4">
            <ThemeToggle />
          </div>
        </div>
      </div>

      {/* Categories Legend - Top Right */}
      <div className="absolute top-24 right-4 z-10 bg-white dark:bg-gray-800 rounded-lg shadow-lg p-4 max-w-xs border border-gray-200 dark:border-gray-700">
        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">Categories</h3>
        <div className="space-y-1 text-xs text-gray-500 dark:text-gray-400">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-[#8b5cf6]"></div>
            <span>Programming</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-[#ec4899]"></div>
            <span>CS Fundamentals</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-[#ef4444]"></div>
            <span>Systems</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-[#f59e0b]"></div>
            <span>Tooling</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-[#10b981]"></div>
            <span>Web Development</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-[#14b8a6]"></div>
            <span>Databases</span>
          </div>
        </div>
        <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-600">
          <p className="text-xs text-gray-500 dark:text-gray-400">
            • Click node → Opens info panel<br/>
            • Node auto-centers on click<br/>
            • Press ESC to close panel<br/>
            • Scroll to zoom, drag to pan
          </p>
        </div>
      </div>

      {/* Main Visualization */}
      <RadialDendrogramFlow />
    </div>
  );
} 