import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import remarkGfm from 'remark-gfm';
import rehypeKatex from 'rehype-katex';

interface MarkdownMathProps {
  content: string;
  className?: string;
}

export const MarkdownMath: React.FC<MarkdownMathProps> = ({ content, className = '' }) => {
  return (
    <div className={`academic-prose ${className}`}>
      <ReactMarkdown remarkPlugins={[remarkMath, remarkGfm]} rehypePlugins={[rehypeKatex]}>
        {content}
      </ReactMarkdown>
    </div>
  );
};
