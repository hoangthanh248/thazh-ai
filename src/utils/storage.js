const STORAGE_KEYS = {
  CONVERSATIONS: 'thazh_conversations',
  CURRENT_CONVERSATION: 'thazh_current_conversation',
  SETTINGS: 'thazh_settings'
};

export class StorageService {
  // Conversations
  static getConversations() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.CONVERSATIONS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Failed to get conversations:', error);
      return [];
    }
  }

  static saveConversation(conversation) {
    try {
      const conversations = this.getConversations();
      const existingIndex = conversations.findIndex(c => c.id === conversation.id);
      
      if (existingIndex >= 0) {
        conversations[existingIndex] = conversation;
      } else {
        conversations.unshift(conversation);
      }
      
      // Keep only last 50 conversations
      if (conversations.length > 50) {
        conversations.splice(50);
      }
      
      localStorage.setItem(STORAGE_KEYS.CONVERSATIONS, JSON.stringify(conversations));
      return true;
    } catch (error) {
      console.error('Failed to save conversation:', error);
      return false;
    }
  }

  static deleteConversation(id) {
    try {
      const conversations = this.getConversations();
      const filtered = conversations.filter(c => c.id !== id);
      localStorage.setItem(STORAGE_KEYS.CONVERSATIONS, JSON.stringify(filtered));
      return true;
    } catch (error) {
      console.error('Failed to delete conversation:', error);
      return false;
    }
  }

  static clearAllConversations() {
    try {
      localStorage.setItem(STORAGE_KEYS.CONVERSATIONS, JSON.stringify([]));
      return true;
    } catch (error) {
      console.error('Failed to clear conversations:', error);
      return false;
    }
  }

  // Current conversation
  static getCurrentConversation() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.CURRENT_CONVERSATION);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Failed to get current conversation:', error);
      return null;
    }
  }

  static setCurrentConversation(conversation) {
    try {
      localStorage.setItem(STORAGE_KEYS.CURRENT_CONVERSATION, JSON.stringify(conversation));
      return true;
    } catch (error) {
      console.error('Failed to set current conversation:', error);
      return false;
    }
  }

  // Settings
  static getSettings() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      return data ? JSON.parse(data) : {
        theme: 'light',
        temperature: 0.7,
        maxTokens: 2048,
        showThinking: true
      };
    } catch (error) {
      console.error('Failed to get settings:', error);
      return {
        theme: 'light',
        temperature: 0.7,
        maxTokens: 2048,
        showThinking: true
      };
    }
  }

  static saveSettings(settings) {
    try {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
      return true;
    } catch (error) {
      console.error('Failed to save settings:', error);
      return false;
    }
  }

  // Export/Import
  static exportData() {
    return {
      conversations: this.getConversations(),
      settings: this.getSettings(),
      exportDate: new Date().toISOString()
    };
  }

  static importData(data) {
    try {
      if (data.conversations) {
        localStorage.setItem(STORAGE_KEYS.CONVERSATIONS, JSON.stringify(data.conversations));
      }
      if (data.settings) {
        localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(data.settings));
      }
      return true;
    } catch (error) {
      console.error('Failed to import data:', error);
      return false;
    }
  }
}

export default StorageService;
