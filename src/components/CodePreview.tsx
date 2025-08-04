import React from 'react';
import { Download, Copy, Code } from 'lucide-react';

interface CodePreviewProps {
  code: string;
  onDownload: () => void;
}

export default function CodePreview({ code, onDownload }: CodePreviewProps) {
  const copyToClipboard = () => {
    navigator.clipboard.writeText(code);
  };

  return (
    <div className="w-96 h-full bg-white border-l border-gray-200 flex flex-col">
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Code className="w-5 h-5 text-gray-600" />
            <h2 className="text-lg font-semibold text-gray-900">Generated Code</h2>
          </div>
          <div className="flex space-x-2">
            <button
              onClick={copyToClipboard}
              className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
              title="Copy to clipboard"
            >
              <Copy className="w-4 h-4" />
            </button>
            <button
              onClick={onDownload}
              className="flex items-center space-x-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span className="text-sm">Download</span>
            </button>
          </div>
        </div>
        <p className="text-sm text-gray-600 mt-1">Celery canvas workflow</p>
      </div>
      
      <div className="flex-1 overflow-auto">
        <pre className="p-4 text-sm font-mono text-gray-800 leading-relaxed whitespace-pre-wrap">
          {code || '# Add tasks to the canvas to generate code'}
        </pre>
      </div>
    </div>
  );
}