import React, { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  Menu, X, Plus, MessageSquare, History, Settings, 
  Moon, Sun, Download, Upload, Trash2, LogOut
} from 'lucide-react';
import { StorageService } from '../utils/storage';
import { formatRelativeDate, getConversationTitle } from '../utils/helpers';
import '../styles/Layout.css';

export default function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [conversations, setConversations] = useState(StorageService.getConversations());
  const [settings, setSettings] = useState(StorageService.getSettings());
  const [showSettings, setShowSettings] = useState(false);

  const currentPath = location.pathname;

  const handleNewChat = () => {
    navigate('/');
    setSidebarOpen(false);
  };

  const handleConversationClick = (conversation) => {
    navigate(`/chat/${conversation.id}`);
    setSidebarOpen(false);
  };

  const handleDeleteConversation = (e, id) => {
    e.stopPropagation();
    if (confirm('Bạn có chắc muốn xóa cuộc trò chuyện này?')) {
      StorageService.deleteConversation(id);
      setConversations(StorageService.getConversations());
      if (currentPath.includes(id)) {
        navigate('/');
      }
    }
  };

  const handleClearAll = () => {
    if (confirm('Bạn có chắc muốn xóa tất cả lịch sử trò chuyện?')) {
      StorageService.clearAllConversations();
      setConversations([]);
      navigate('/');
    }
  };

  const toggleTheme = () => {
    const newTheme = settings.theme === 'light' ? 'dark' : 'light';
    const newSettings = { ...settings, theme: newTheme };
    setSettings(newSettings);
    StorageService.saveSettings(newSettings);
    document.documentElement.setAttribute('data-theme', newTheme);
  };

  const handleExport = () => {
    const data = StorageService.exportData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `thazh-ai-backup-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target.result);
        StorageService.importData(data);
        setConversations(StorageService.getConversations());
        alert('Import thành công!');
      } catch (error) {
        alert('Import thất bại: ' + error.message);
      }
    };
    reader.readAsText(file);
  };

  React.useEffect(() => {
    document.documentElement.setAttribute('data-theme', settings.theme);
  }, []);

  return (
    <div className="layout">
      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <span className="logo-icon">🤖</span>
            <h1>Thazh AI</h1>
          </div>
          <button 
            className="icon-button sidebar-close"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-content">
          <button className="new-chat-button" onClick={handleNewChat}>
            <Plus size={20} />
            <span>Cuộc trò chuyện mới</span>
          </button>

          <nav className="sidebar-nav">
            <div className="nav-section">
              <h3>Lịch sử</h3>
              <div className="conversations-list">
                {conversations.length === 0 ? (
                  <div className="empty-state">
                    <MessageSquare size={32} />
                    <p>Chưa có cuộc trò chuyện nào</p>
                  </div>
                ) : (
                  conversations.map(conv => (
                    <div
                      key={conv.id}
                      className={`conversation-item ${currentPath.includes(conv.id) ? 'active' : ''}`}
                      onClick={() => handleConversationClick(conv)}
                    >
                      <div className="conversation-info">
                        <div className="conversation-title">
                          {getConversationTitle(conv.messages)}
                        </div>
                        <div className="conversation-meta">
                          <span className="conversation-mode">{conv.mode}</span>
                          <span className="conversation-date">
                            {formatRelativeDate(conv.updatedAt)}
                          </span>
                        </div>
                      </div>
                      <button
                        className="icon-button delete-button"
                        onClick={(e) => handleDeleteConversation(e, conv.id)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </nav>
        </div>

        <div className="sidebar-footer">
          <button 
            className="footer-button"
            onClick={() => setShowSettings(!showSettings)}
          >
            <Settings size={20} />
            <span>Cài đặt</span>
          </button>
          <button className="footer-button" onClick={toggleTheme}>
            {settings.theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
            <span>{settings.theme === 'light' ? 'Tối' : 'Sáng'}</span>
          </button>
          {conversations.length > 0 && (
            <button className="footer-button" onClick={handleClearAll}>
              <Trash2 size={20} />
              <span>Xóa tất cả</span>
            </button>
          )}
        </div>
      </aside>

      {/* Main content */}
      <main className="main-content">
        <header className="header">
          <button 
            className="icon-button menu-button"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            <Menu size={24} />
          </button>
          <div className="header-title">Thazh AI</div>
          <div className="header-actions">
            <button className="icon-button" onClick={handleExport}>
              <Download size={20} />
            </button>
            <label className="icon-button">
              <Upload size={20} />
              <input 
                type="file" 
                accept=".json"
                style={{ display: 'none' }}
                onChange={handleImport}
              />
            </label>
          </div>
        </header>

        <div className="content">
          <Outlet />
        </div>
      </main>

      {/* Settings modal */}
      {showSettings && (
        <div className="modal-overlay" onClick={() => setShowSettings(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Cài đặt</h2>
              <button 
                className="icon-button"
                onClick={() => setShowSettings(false)}
              >
                <X size={20} />
              </button>
            </div>
            <div className="modal-content">
              <div className="setting-group">
                <label>Nhiệt độ (Temperature)</label>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={settings.temperature}
                  onChange={(e) => {
                    const newSettings = { ...settings, temperature: parseFloat(e.target.value) };
                    setSettings(newSettings);
                    StorageService.saveSettings(newSettings);
                  }}
                />
                <span>{settings.temperature}</span>
              </div>
              <div className="setting-group">
                <label>Số token tối đa</label>
                <input
                  type="number"
                  min="512"
                  max="4096"
                  step="256"
                  value={settings.maxTokens}
                  onChange={(e) => {
                    const newSettings = { ...settings, maxTokens: parseInt(e.target.value) };
                    setSettings(newSettings);
                    StorageService.saveSettings(newSettings);
                  }}
                />
              </div>
              <div className="setting-group">
                <label>
                  <input
                    type="checkbox"
                    checked={settings.showThinking}
                    onChange={(e) => {
                      const newSettings = { ...settings, showThinking: e.target.checked };
                      setSettings(newSettings);
                      StorageService.saveSettings(newSettings);
                    }}
                  />
                  Hiển thị quá trình suy luận
                </label>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sidebar overlay for mobile */}
      {sidebarOpen && (
        <div 
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}
