import React, { useEffect, useRef } from 'react';
import { Download, Copy, Code } from 'lucide-react';
import Editor from '@monaco-editor/react';

interface CodePreviewProps {
  code: string;
  onDownload: () => void;
}

export default function CodePreview({ code, onDownload }: CodePreviewProps) {
  const editorRef = useRef<any>(null);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(code);
  };

  const handleEditorDidMount = (editor: any) => {
    editorRef.current = editor;
  };

  // Update editor value when code prop changes
  useEffect(() => {
    if (editorRef.current && code !== editorRef.current.getValue()) {
      editorRef.current.setValue(code);
    }
  }, [code]);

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
      
      <div className="flex-1 min-h-0">
        <Editor
          height="100%"
          defaultLanguage="python"
          language="python"
          value={code || '# Add tasks to the canvas to generate code'}
          onMount={handleEditorDidMount}
          theme="vs"
          options={{
            readOnly: true,
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            fontSize: 14,
            lineNumbers: 'on',
            renderLineHighlight: 'none',
            automaticLayout: true,
            wordWrap: 'off',
            wrappingStrategy: 'advanced',
            scrollbar: {
              vertical: 'visible',
              horizontal: 'visible',
              useShadows: false,
              verticalHasArrows: false,
              horizontalHasArrows: false,
              verticalScrollbarSize: 10,
              horizontalScrollbarSize: 10,
            },
            padding: {
              top: 16,
              bottom: 16,
            },
          }}
        />
      </div>
    </div>
  );
}