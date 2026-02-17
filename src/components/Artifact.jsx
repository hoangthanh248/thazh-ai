import React, { useState } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import ReactMarkdown from 'react-markdown';
import { Copy, Check, Download, Maximize2, Minimize2, Play } from 'lucide-react';
import { copyToClipboard, downloadText, detectLanguage } from '../utils/helpers';
import '../styles/Artifact.css';

export default function Artifact({ content, type = 'code', title = 'Code' }) {
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [output, setOutput] = useState('');

  const language = type === 'code' ? detectLanguage(content) : 'markdown';

  const handleCopy = async () => {
    const success = await copyToClipboard(content);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownload = () => {
    const ext = type === 'markdown' ? 'md' : (language === 'text' ? 'txt' : language);
    downloadText(content, `${title.replace(/\s+/g, '-')}.${ext}`);
  };

  const handleRun = async () => {
    if (language === 'javascript') {
      try {
        // Simple eval for demo - in production, use sandboxed environment
        const result = eval(content);
        setOutput(String(result));
      } catch (error) {
        setOutput(`Error: ${error.message}`);
      }
    } else if (language === 'python') {
      setOutput('Python execution requires backend server');
    }
  };

  const canRun = ['javascript', 'python'].includes(language);

  return (
    <div className={`artifact ${expanded ? 'expanded' : ''}`}>
      <div className="artifact-header">
        <div className="artifact-title">
          <span className="artifact-icon">
            {type === 'markdown' ? '📄' : '💻'}
          </span>
          <span>{title}</span>
          <span className="artifact-badge">{language}</span>
        </div>
        <div className="artifact-actions">
          {canRun && (
            <button 
              className="artifact-button"
              onClick={handleRun}
              title="Run code"
            >
              <Play size={14} />
            </button>
          )}
          <button 
            className="artifact-button"
            onClick={handleCopy}
            title="Copy"
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
          </button>
          <button 
            className="artifact-button"
            onClick={handleDownload}
            title="Download"
          >
            <Download size={14} />
          </button>
          <button 
            className="artifact-button"
            onClick={() => setExpanded(!expanded)}
            title={expanded ? 'Minimize' : 'Maximize'}
          >
            {expanded ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          </button>
        </div>
      </div>
      
      <div className="artifact-content">
        {type === 'markdown' ? (
          <div className="artifact-markdown markdown-content">
            <ReactMarkdown>{content}</ReactMarkdown>
          </div>
        ) : (
          <SyntaxHighlighter
            language={language}
            style={vscDarkPlus}
            showLineNumbers
            wrapLines
            customStyle={{
              margin: 0,
              borderRadius: 0,
              maxHeight: expanded ? 'none' : '400px'
            }}
          >
            {content}
          </SyntaxHighlighter>
        )}
      </div>

      {output && (
        <div className="artifact-output">
          <div className="output-label">Output:</div>
          <pre>{output}</pre>
        </div>
      )}
    </div>
  );
}
