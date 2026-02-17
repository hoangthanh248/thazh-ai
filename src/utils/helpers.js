// Generate unique ID
export const generateId = () => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

// Format date
export const formatDate = (date) => {
  const now = new Date();
  const messageDate = new Date(date);
  const diffMs = now - messageDate;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Vừa xong';
  if (diffMins < 60) return `${diffMins} phút trước`;
  if (diffHours < 24) return `${diffHours} giờ trước`;
  if (diffDays < 7) return `${diffDays} ngày trước`;
  
  return messageDate.toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
};

// Format relative date
export const formatRelativeDate = (date) => {
  const messageDate = new Date(date);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (messageDate.toDateString() === today.toDateString()) {
    return 'Hôm nay';
  }
  if (messageDate.toDateString() === yesterday.toDateString()) {
    return 'Hôm qua';
  }
  
  const diffDays = Math.floor((today - messageDate) / 86400000);
  if (diffDays < 7) {
    return `${diffDays} ngày trước`;
  }
  
  return messageDate.toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
};

// Get conversation title from first message
export const getConversationTitle = (messages) => {
  const firstUserMessage = messages.find(m => m.role === 'user');
  if (!firstUserMessage) return 'Cuộc trò chuyện mới';
  
  const content = firstUserMessage.content;
  return content.length > 50 ? content.substring(0, 50) + '...' : content;
};

// Copy to clipboard
export const copyToClipboard = async (text) => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (error) {
    console.error('Failed to copy:', error);
    return false;
  }
};

// Download text as file
export const downloadText = (text, filename) => {
  const blob = new Blob([text], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

// Truncate text
export const truncate = (text, maxLength) => {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};

// Detect language from code
export const detectLanguage = (code) => {
  const patterns = {
    javascript: /\b(const|let|var|function|class|=>|import|export)\b/,
    typescript: /\b(interface|type|enum|namespace)\b/,
    python: /\b(def|class|import|from|if __name__|print)\b/,
    java: /\b(public|private|protected|class|interface|void)\b/,
    cpp: /\b(#include|using namespace|cout|cin)\b/,
    csharp: /\b(namespace|using|public|private|class|void)\b/,
    go: /\b(package|import|func|type|var)\b/,
    rust: /\b(fn|let|mut|impl|trait|use)\b/,
    html: /<[a-z][\s\S]*>/i,
    css: /\{[\s\S]*:[^\}]+\}/,
    json: /^\s*[\[{][\s\S]*[}\]]\s*$/,
    sql: /\b(SELECT|FROM|WHERE|INSERT|UPDATE|DELETE|CREATE|TABLE)\b/i,
  };

  for (const [lang, pattern] of Object.entries(patterns)) {
    if (pattern.test(code)) return lang;
  }

  return 'text';
};

// Parse markdown code blocks
export const parseCodeBlocks = (text) => {
  const codeBlockRegex = /```(\w+)?\n([\s\S]*?)```/g;
  const blocks = [];
  let match;

  while ((match = codeBlockRegex.exec(text)) !== null) {
    blocks.push({
      language: match[1] || 'text',
      code: match[2].trim(),
      fullMatch: match[0]
    });
  }

  return blocks;
};

// Validate message
export const validateMessage = (content) => {
  if (!content || typeof content !== 'string') {
    return { valid: false, error: 'Vui lòng nhập tin nhắn' };
  }
  
  const trimmed = content.trim();
  if (trimmed.length === 0) {
    return { valid: false, error: 'Tin nhắn không được để trống' };
  }
  
  if (trimmed.length > 10000) {
    return { valid: false, error: 'Tin nhắn quá dài (tối đa 10,000 ký tự)' };
  }
  
  return { valid: true, content: trimmed };
};

// Get mode config
export const getModeConfig = (mode) => {
  const configs = {
    chat: {
      title: 'Trò chuyện',
      icon: '💬',
      systemPrompt: 'Bạn là Thazh AI, một trợ lý AI thông minh và hữu ích. Hãy trả lời câu hỏi một cách rõ ràng, chính xác và thân thiện.',
      temperature: 0.7,
      color: '#3b82f6'
    },
    search: {
      title: 'Tìm kiếm',
      icon: '🔍',
      systemPrompt: 'Bạn là Thazh AI, một công cụ tìm kiếm thông minh. Hãy cung cấp thông tin chính xác, có trích dẫn nguồn và tổng hợp từ nhiều góc nhìn.',
      temperature: 0.5,
      color: '#10b981'
    },
    analyze: {
      title: 'Phân tích',
      icon: '📊',
      systemPrompt: 'Bạn là Thazh AI, chuyên gia phân tích dữ liệu. Hãy phân tích thông tin một cách logic, chi tiết và đưa ra kết luận rõ ràng.',
      temperature: 0.3,
      color: '#f59e0b'
    },
    code: {
      title: 'Lập trình',
      icon: '💻',
      systemPrompt: 'Bạn là Thazh AI, chuyên gia lập trình. Hãy viết code sạch, có comment, theo best practices và giải thích rõ ràng.',
      temperature: 0.2,
      color: '#8b5cf6'
    }
  };

  return configs[mode] || configs.chat;
};

export default {
  generateId,
  formatDate,
  formatRelativeDate,
  getConversationTitle,
  copyToClipboard,
  downloadText,
  truncate,
  detectLanguage,
  parseCodeBlocks,
  validateMessage,
  getModeConfig
};
