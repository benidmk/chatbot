/**
 * Frontend Application - Chat UI Logic
 */

const API_BASE_URL = 'http://localhost:3000/api';

// DOM Elements
const chatForm = document.getElementById('chatForm');
const messageInput = document.getElementById('messageInput');
const sendButton = document.getElementById('sendButton');
const messagesWrapper = document.getElementById('messagesWrapper');
const typingIndicator = document.getElementById('typingIndicator');
const quickReplyButtons = document.querySelectorAll('.quick-reply-btn');

// State
let isProcessing = false;
let sessionId = null;
let messageCount = 0; // Track number of messages in conversation

/**
 * Get or create session ID
 */
function getOrCreateSessionId() {
  if (!sessionId) {
    // Try to get from localStorage
    sessionId = localStorage.getItem('chatbot_session_id');
    
    // If not exists, create new one
    if (!sessionId) {
      sessionId = 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
      localStorage.setItem('chatbot_session_id', sessionId);
      console.log('🆕 New session created:', sessionId);
    } else {
      console.log('♻️ Existing session restored:', sessionId);
    }
    updateSessionIndicator();
  }
  return sessionId;
}

/**
 * Update session indicator in UI
 */
function updateSessionIndicator() {
  const indicator = document.getElementById('sessionIndicator');
  if (indicator) {
    const shortId = sessionId ? sessionId.substring(sessionId.length - 8) : 'none';
    indicator.textContent = `Session: ...${shortId} | Messages: ${messageCount}`;
    indicator.title = `Full session ID: ${sessionId}\nTotal messages in conversation: ${messageCount}`;
  }
}

/**
 * Clear session (for testing)
 */
function clearSession() {
  localStorage.removeItem('chatbot_session_id');
  sessionId = null;
  messageCount = 0;
  messagesWrapper.innerHTML = '';
  console.log('🗑️ Session cleared, chat reset');
  
  // Show notification
  const notification = document.createElement('div');
  notification.style.cssText = 'position: fixed; top: 20px; right: 20px; background: #4CAF50; color: white; padding: 12px 24px; border-radius: 8px; z-index: 9999; box-shadow: 0 4px 12px rgba(0,0,0,0.3);';
  notification.textContent = '✅ Session cleared! Starting fresh conversation.';
  document.body.appendChild(notification);
  
  setTimeout(() => notification.remove(), 3000);
  updateSessionIndicator();
  
  // Restart with new session
  sessionId = getOrCreateSessionId();
}

/**
 * Initialize application
 */
function init() {
  // Initialize session
  getOrCreateSessionId();
  console.log('📝 Session ID:', sessionId);
  
  // Event listeners
  chatForm.addEventListener('submit', handleSubmit);
  
  quickReplyButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const message = btn.getAttribute('data-message');
      messageInput.value = message;
      handleSubmit(new Event('submit'));
    });
  });
  
  // Focus on input
  messageInput.focus();
  
  // Expose clearSession for testing (accessible in console)
  window.clearSession = clearSession;
}

/**
 * Handle form submission
 */
async function handleSubmit(e) {
  e.preventDefault();
  
  const message = messageInput.value.trim();
  
  if (!message || isProcessing) {
    return;
  }
  
  // Disable input
  isProcessing = true;
  sendButton.disabled = true;
  
  // Clear input
  messageInput.value = '';
  
  // Add user message to chat
  addMessage(message, 'user');
  
  // Show typing indicator
  showTypingIndicator();
  
  try {
    // Send message to API with session ID
    const response = await fetch(`${API_BASE_URL}/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ 
        message,
        sessionId: getOrCreateSessionId()
      })
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    
    // Hide typing indicator
    hideTypingIndicator();
    
    // Add assistant response
    addMessage(data.response, 'assistant', data.metadata);
    
  } catch (error) {
    console.error('Error sending message:', error);
    
    hideTypingIndicator();
    
    addMessage(
      'Maaf, terjadi kesalahan saat menghubungi server. Pastikan server sudah running di http://localhost:3000',
      'assistant',
      { error: true }
    );
  }
  
  // Re-enable input
  isProcessing = false;
  sendButton.disabled = false;
  messageInput.focus();
}

/**
 * Add message to chat
 */
function addMessage(text, type = 'user', metadata = {}) {
  // Increment message counter
  messageCount++;
  updateSessionIndicator();
  
  const messageDiv = document.createElement('div');
  messageDiv.className = `message ${type}-message`;
  
  const avatarDiv = document.createElement('div');
  avatarDiv.className = 'message-avatar';
  avatarDiv.textContent = type === 'user' ? 'U' : 'AI';
  
  const contentDiv = document.createElement('div');
  contentDiv.className = 'message-content';
  
  const textDiv = document.createElement('div');
  textDiv.className = 'message-text';
  
  // Format message text (convert line breaks and markdown-like formatting)
  textDiv.innerHTML = formatMessage(text);
  
  const metadataDiv = document.createElement('div');
  metadataDiv.className = 'message-metadata';
  
  const timestamp = document.createElement('span');
  timestamp.className = 'timestamp';
  timestamp.textContent = getCurrentTime();
  
  metadataDiv.appendChild(timestamp);
  
  // Add citations if available
  if (metadata.citations && metadata.citations.length > 0) {
    const citationBadge = document.createElement('span');
    citationBadge.className = 'citation-badge';
    citationBadge.textContent = `📚 ${metadata.citations[0].title}`;
    citationBadge.title = `Relevance: ${metadata.citations[0].relevance}%`;
    metadataDiv.appendChild(citationBadge);
  }
  
  // Add metadata badge for demo
  if (metadata.intent && type === 'assistant') {
    const intentBadge = document.createElement('span');
    intentBadge.className = 'citation-badge';
    const contextIcon = metadata.contextMerged ? '🔗 ' : '';
    intentBadge.textContent = `${contextIcon}🤖 ${metadata.intent}`;
    intentBadge.title = `Pipeline: ${metadata.ragUsed ? 'RAG' : ''} ${metadata.toolUsed ? '+ Tool(' + metadata.toolUsed + ')' : ''} ${metadata.contextMerged ? '| Context merged from history' : ''}`;
    metadataDiv.appendChild(intentBadge);
  }
  
  contentDiv.appendChild(textDiv);
  contentDiv.appendChild(metadataDiv);
  
  messageDiv.appendChild(avatarDiv);
  messageDiv.appendChild(contentDiv);
  
  messagesWrapper.appendChild(messageDiv);
  scrollToBottom();
}

/**
 * Format message text with basic markdown-like formatting
 */
function formatMessage(text) {
  return text
    // Convert line breaks
    .replace(/\n/g, '<br>')
    // Bold text (** or __)
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/__(.*?)__/g, '<strong>$1</strong>')
    // Italic text (* or _)
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/_(.*?)_/g, '<em>$1</em>')
    // Inline code (`)
    .replace(/`(.*?)`/g, '<code style="background: rgba(255,255,255,0.1); padding: 2px 6px; border-radius: 4px; font-family: monospace;">$1</code>');
}

/**
 * Show typing indicator
 */
function showTypingIndicator() {
  typingIndicator.style.display = 'flex';
  scrollToBottom();
}

/**
 * Hide typing indicator
 */
function hideTypingIndicator() {
  typingIndicator.style.display = 'none';
}

/**
 * Scroll chat to bottom
 */
function scrollToBottom() {
  setTimeout(() => {
    messagesWrapper.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, 100);
}

/**
 * Get current time formatted
 */
function getCurrentTime() {
  const now = new Date();
  return now.toLocaleTimeString('id-ID', { 
    hour: '2-digit', 
    minute: '2-digit' 
  });
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
