import React from 'react';
import Editor from '@monaco-editor/react';

export const CodeEditor: React.FC<{ code: string; language: string; onChange: (v: any) => void }> = ({ code, language, onChange }) => (
  <div className="rounded-xl overflow-hidden border border-gray-800 h-[500px]">
    <Editor
      height="100%"
      defaultLanguage={language}
      theme="vs-dark"
      value={code}
      onChange={onChange}
      options={{ minimap: { enabled: false }, fontSize: 14 }}
    />
  </div>
);
