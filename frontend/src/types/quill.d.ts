declare module 'react-quill-new' {
  import React from 'react';

  export interface QuillOptions {
    theme?: string;
    modules?: any;
    placeholder?: string;
    readOnly?: boolean;
    value?: string;
    defaultValue?: string;
    onChange?: (content: string, delta: any, source: string, editor: any) => void;
    className?: string;
  }

  const ReactQuill: React.FC<QuillOptions & { children?: React.ReactNode }>;
  export default ReactQuill;
}
