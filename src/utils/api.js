const API_URL = 'https://r1-api.thazh.workers.dev/';

export class APIService {
  static async sendMessage(messages, options = {}) {
    const {
      maxTokens = 2048,
      temperature = 0.7,
      stream = false,
      onChunk = null,
      signal = null
    } = options;

    const requestBody = {
      messages,
      max_tokens: maxTokens,
      temperature,
      stream
    };

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestBody),
        signal
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'Unknown error' }));
        throw new Error(error.error || `HTTP ${response.status}`);
      }

      if (stream) {
        return this.handleStream(response, onChunk);
      } else {
        const data = await response.json();
        return data.response;
      }
    } catch (error) {
      if (error.name === 'AbortError') {
        throw new Error('Request cancelled');
      }
      throw error;
    }
  }

  static async handleStream(response, onChunk) {
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let fullResponse = '';

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6).trim();
            
            if (data === '[DONE]') {
              return fullResponse;
            }

            try {
              const parsed = JSON.parse(data);
              if (parsed.response) {
                fullResponse += parsed.response;
                if (onChunk) {
                  onChunk(parsed.response, fullResponse);
                }
              }
            } catch (e) {
              console.warn('Failed to parse chunk:', data);
            }
          }
        }
      }
    } finally {
      reader.releaseLock();
    }

    return fullResponse;
  }

  // Extract thinking content from <think> tags
  static extractThinking(text) {
    const thinkRegex = /<think>([\s\S]*?)<\/think>/g;
    const matches = [];
    let match;
    
    while ((match = thinkRegex.exec(text)) !== null) {
      matches.push(match[1].trim());
    }
    
    const cleanedText = text.replace(thinkRegex, '').trim();
    
    return {
      thinking: matches,
      content: cleanedText
    };
  }

  // Check if response contains code that should be in artifact
  static shouldCreateArtifact(content) {
    const codeBlockRegex = /```[\s\S]*?```/g;
    const codeBlocks = content.match(codeBlockRegex);
    
    if (!codeBlocks) return null;
    
    // Check for multiple code blocks or long code
    const hasMultipleBlocks = codeBlocks.length > 1;
    const hasLongCode = codeBlocks.some(block => block.split('\n').length > 10);
    
    if (hasMultipleBlocks || hasLongCode) {
      return {
        type: 'code',
        content: codeBlocks.join('\n\n')
      };
    }
    
    return null;
  }
}

export default APIService;
