import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Copy, Check, Download, ChevronDown, ChevronUp, User, Bot } from 'lucide-react';
import { copyToClipboard, downloadText } from '../utils/helpers';
import '../styles/Message.css';

export default function Message({ message, showThinking }) {
  const [copiedCode, setCopiedCode] = useState(null);
  const [thinkingExpanded, setThinkingExpanded] = useState(false);

  const isUser = message.role === 'user';

  const handleCopyCode = async (code, index) => {
    const success = await copyToClipboard(code);
    if (success) {
      setCopiedCode(index);
      setTimeout(() => setCopiedCode(null), 2000);
    }
  };

  const handleDownloadCode = (code, language) => {
    const extensions = {
      javascript: 'js',
      typescript: 'ts',
      python: 'py',
      java: 'java',
      cpp: 'cpp',
      csharp: 'cs',
      go: 'go',
      rust: 'rs',
      html: 'html',
      css: 'css',
      json: 'json',
      sql: 'sql',
    };
    const ext = extensions[language] || 'txt';
    downloadText(code, `code-${Date.now()}.${ext}`);
  };

  const renderThinking = () => {
    if (!message.thinking || message.thinking.length === 0 || !showThinking) {
      return null;
    }

    return (
      <div className="thinking-container">
        {message.thinking.map((think, index) => (
          <div 
            key={index} 
            className={`thinking-box ${thinkingExpanded ? '' : 'collapsed'}`}
            onClick={() => !thinkingExpanded && setThinkingExpanded(true)}
          >
            <div className="thinking-header">
              <span>💭 Quá trình suy luận</span>
              {message.thinking.length > 1 && (
                <span className="thinking-count">({index + 1}/{message.thinking.length})</span>
              )}
              <button
                className="icon-button thinking-toggle"
                onClick={(e) => {
                  e.stopPropagation();
                  setThinkingExpanded(!thinkingExpanded);
                }}
              >
                {thinkingExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
            </div>
            {thinkingExpanded && (
              <div className="thinking-content">
                {think}
              </div>
            )}
          </div>
        ))}
      </div>
    );
  };

  const MarkdownComponents = {
    code({ node, inline, className, children, ...props }) {
      const match = /language-(\w+)/.exec(className || '');
      const language = match ? match[1] : '';
      const code = String(children).replace(/\n$/, '');

      if (!inline && language) {
        const codeIndex = `${message.id}-${language}-${code.length}`;
        
        return (
          <div className="code-block">
            <div className="code-header">
              <span className="code-language">{language}</span>
              <div className="code-actions">
                <button
                  className="code-button"
                  onClick={() => handleCopyCode(code, codeIndex)}
                >
                  {copiedCode === codeIndex ? (
                    <>
                      <Check size={14} />
                      <span>Đã sao chép</span>
                    </>
                  ) : (
                    <>
                      <Copy size={14} />
                      <span>Sao chép</span>
                    </>
                  )}
                </button>
                <button
                  className="code-button"
                  onClick={() => handleDownloadCode(code, language)}
                >
                  <Download size={14} />
                  <span>Tải về</span>
                </button>
              </div>
            </div>
            <SyntaxHighlighter
              style={vscDarkPlus}
              language={language}
              PreTag="div"
              {...props}
            >
              {code}
            </SyntaxHighlighter>
          </div>
        );
      }

      return (
        <code className={className} {...props}>
          {children}
        </code>
      );
    },
    
    a({ node, children, href, ...props }) {
      return (
        <a href={href} target="_blank" rel="noopener noreferrer" {...props}>
          {children}
        </a>
      );
    },

    img({ node, src, alt, ...props }) {
      return (
        <img 
          src={src} 
          alt={alt} 
          loading="lazy"
          {...props}
        />
      );
    }
  };

  return (
    <div className={`message ${isUser ? 'user-message' : 'assistant-message'}`}>
      <div className="message-avatar">
        {isUser ? <User size={20} /> : <Bot size={20} />}
      </div>
      <div className="message-content">
        {!isUser && renderThinking()}
        <div className="message-text markdown-content">
          {isUser ? (
            <p>{message.content}</p>
          ) : (
            <ReactMarkdown components={MarkdownComponents}>
              {message.content}
            </ReactMarkdown>
          )}
        </div>
        {message.timestamp && (
          <div className="message-timestamp">
            {new Date(message.timestamp).toLocaleTimeString('vi-VN', {
              hour: '2-digit',
              minute: '2-digit'
            })}
          </div>
        )}
      </div>
    </div>
  );
}
