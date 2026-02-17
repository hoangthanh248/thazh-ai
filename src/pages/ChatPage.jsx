import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Send, StopCircle, Loader2 } from 'lucide-react';
import Message from '../components/Message';
import { APIService } from '../utils/api';
import { StorageService } from '../utils/storage';
import { generateId, validateMessage, getModeConfig } from '../utils/helpers';
import '../styles/ChatPage.css';

export default function ChatPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [conversation, setConversation] = useState(null);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [mode, setMode] = useState('chat');
  const [streamingMessage, setStreamingMessage] = useState(null);
  const messagesEndRef = useRef(null);
  const abortControllerRef = useRef(null);
  const textareaRef = useRef(null);

  const settings = StorageService.getSettings();
  const modeConfig = getModeConfig(mode);

  // Load conversation
  useEffect(() => {
    if (id) {
      const conversations = StorageService.getConversations();
      const found = conversations.find(c => c.id === id);
      if (found) {
        setConversation(found);
        setMode(found.mode || 'chat');
      } else {
        navigate('/');
      }
    } else {
      // New conversation
      const newConv = {
        id: generateId(),
        mode: 'chat',
        messages: [],
        createdAt: Date.now(),
        updatedAt: Date.now()
      };
      setConversation(newConv);
    }
  }, [id, navigate]);

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversation?.messages, streamingMessage]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [input]);

  const handleSend = async () => {
    const validation = validateMessage(input);
    if (!validation.valid) {
      setError(validation.error);
      return;
    }

    const userMessage = {
      id: generateId(),
      role: 'user',
      content: validation.content,
      timestamp: Date.now()
    };

    const updatedMessages = [...(conversation.messages || []), userMessage];
    
    const updatedConversation = {
      ...conversation,
      messages: updatedMessages,
      updatedAt: Date.now()
    };

    setConversation(updatedConversation);
    setInput('');
    setError(null);
    setIsLoading(true);

    // Prepare API messages
    const apiMessages = [
      { role: 'system', content: modeConfig.systemPrompt },
      ...updatedMessages.map(m => ({
        role: m.role,
        content: m.content
      }))
    ];

    try {
      abortControllerRef.current = new AbortController();

      const assistantMessageId = generateId();
      let fullResponse = '';
      let thinking = [];

      setStreamingMessage({
        id: assistantMessageId,
        role: 'assistant',
        content: '',
        thinking: [],
        timestamp: Date.now()
      });

      await APIService.sendMessage(apiMessages, {
        temperature: modeConfig.temperature || settings.temperature,
        maxTokens: settings.maxTokens,
        stream: true,
        signal: abortControllerRef.current.signal,
        onChunk: (chunk, accumulated) => {
          fullResponse = accumulated;
          
          // Extract thinking in real-time
          const { thinking: extractedThinking, content: cleanContent } = 
            APIService.extractThinking(accumulated);
          
          thinking = extractedThinking;
          
          setStreamingMessage({
            id: assistantMessageId,
            role: 'assistant',
            content: cleanContent,
            thinking: thinking,
            timestamp: Date.now()
          });
        }
      });

      // Extract final thinking
      const { thinking: finalThinking, content: finalContent } = 
        APIService.extractThinking(fullResponse);

      const assistantMessage = {
        id: assistantMessageId,
        role: 'assistant',
        content: finalContent,
        thinking: finalThinking,
        timestamp: Date.now()
      };

      const finalMessages = [...updatedMessages, assistantMessage];
      const finalConversation = {
        ...conversation,
        messages: finalMessages,
        updatedAt: Date.now()
      };

      setConversation(finalConversation);
      setStreamingMessage(null);
      
      // Save to storage
      StorageService.saveConversation(finalConversation);
      
      // Update URL if new conversation
      if (!id) {
        navigate(`/chat/${finalConversation.id}`, { replace: true });
      }

    } catch (err) {
      if (err.message !== 'Request cancelled') {
        setError('Có lỗi xảy ra: ' + err.message);
        console.error('Chat error:', err);
      }
      setStreamingMessage(null);
    } finally {
      setIsLoading(false);
      abortControllerRef.current = null;
    }
  };

  const handleStop = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setIsLoading(false);
      setStreamingMessage(null);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!isLoading && input.trim()) {
        handleSend();
      }
    }
  };

  const handleModeChange = (newMode) => {
    setMode(newMode);
    if (conversation) {
      const updated = { ...conversation, mode: newMode };
      setConversation(updated);
      if (id) {
        StorageService.saveConversation(updated);
      }
    }
  };

  if (!conversation) {
    return (
      <div className="chat-page loading">
        <Loader2 className="spinning" size={32} />
      </div>
    );
  }

  const allMessages = [
    ...(conversation.messages || []),
    ...(streamingMessage ? [streamingMessage] : [])
  ];

  return (
    <div className="chat-page">
      {/* Messages area */}
      <div className="messages-area">
        {allMessages.length === 0 ? (
          <div className="welcome-screen">
            <div className="welcome-icon">🤖</div>
            <h1>Thazh AI</h1>
            <p>Trợ lý AI thông minh với khả năng suy luận</p>
            
            <div className="mode-selector">
              {['chat', 'search', 'analyze', 'code'].map((m) => {
                const config = getModeConfig(m);
                return (
                  <button
                    key={m}
                    className={`mode-button ${mode === m ? 'active' : ''}`}
                    onClick={() => handleModeChange(m)}
                    style={{ borderColor: mode === m ? config.color : 'var(--border)' }}
                  >
                    <span className="mode-icon">{config.icon}</span>
                    <span className="mode-title">{config.title}</span>
                  </button>
                );
              })}
            </div>

            <div className="example-prompts">
              <h3>Ví dụ</h3>
              <div className="prompts-grid">
                <button 
                  className="prompt-card"
                  onClick={() => setInput('Giải thích về AI là gì?')}
                >
                  <span>💡</span>
                  <span>Giải thích về AI là gì?</span>
                </button>
                <button 
                  className="prompt-card"
                  onClick={() => setInput('Viết code Python tính số Fibonacci')}
                >
                  <span>💻</span>
                  <span>Viết code Python tính Fibonacci</span>
                </button>
                <button 
                  className="prompt-card"
                  onClick={() => setInput('So sánh React và Vue.js')}
                >
                  <span>🔍</span>
                  <span>So sánh React và Vue.js</span>
                </button>
                <button 
                  className="prompt-card"
                  onClick={() => setInput('Phân tích xu hướng công nghệ 2024')}
                >
                  <span>📊</span>
                  <span>Phân tích xu hướng công nghệ</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="messages-list">
            {allMessages.map((message) => (
              <Message 
                key={message.id} 
                message={message}
                showThinking={settings.showThinking}
              />
            ))}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input area */}
      <div className="input-area">
        <div className="input-container">
          {error && (
            <div className="error-message">
              {error}
            </div>
          )}
          
          <div className="input-wrapper">
            <textarea
              ref={textareaRef}
              className="chat-input"
              placeholder={`Nhắn tin với Thazh AI... (${modeConfig.title})`}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isLoading}
              rows={1}
            />
            
            {isLoading ? (
              <button 
                className="send-button stop"
                onClick={handleStop}
              >
                <StopCircle size={20} />
              </button>
            ) : (
              <button 
                className="send-button"
                onClick={handleSend}
                disabled={!input.trim()}
              >
                <Send size={20} />
              </button>
            )}
          </div>

          <div className="input-footer">
            <div className="mode-tabs">
              {['chat', 'search', 'analyze', 'code'].map((m) => {
                const config = getModeConfig(m);
                return (
                  <button
                    key={m}
                    className={`mode-tab ${mode === m ? 'active' : ''}`}
                    onClick={() => handleModeChange(m)}
                    style={{ 
                      color: mode === m ? config.color : 'var(--text-muted)',
                      borderBottomColor: mode === m ? config.color : 'transparent'
                    }}
                  >
                    <span>{config.icon}</span>
                    <span>{config.title}</span>
                  </button>
                );
              })}
            </div>
            <div className="input-hint">
              Enter để gửi, Shift+Enter để xuống dòng
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
