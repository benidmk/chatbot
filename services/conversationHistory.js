/**
 * Conversation History Service
 * Manages conversation sessions and history for context-aware responses
 */

// In-memory storage for conversations
// Key: sessionId, Value: array of messages
const conversationStore = new Map();

const MAX_HISTORY_TURNS = 10; // Keep last 10 user-bot exchanges
const SESSION_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes

/**
 * Add a message to conversation history
 */
function addMessage(sessionId, role, content, metadata = {}) {
  if (!sessionId) {
    console.warn('⚠️ No sessionId provided, skipping history save');
    return;
  }
  
  // Initialize session if doesn't exist
  if (!conversationStore.has(sessionId)) {
    conversationStore.set(sessionId, {
      messages: [],
      createdAt: Date.now(),
      lastAccessedAt: Date.now()
    });
  }
  
  const session = conversationStore.get(sessionId);
  
  // Update last accessed time
  session.lastAccessedAt = Date.now();
  
  // Add message
  session.messages.push({
    role, // 'user' or 'assistant'
    content,
    metadata,
    timestamp: Date.now()
  });
  
  // Prune old messages if exceeds limit
  // Keep last N user+assistant pairs
  const maxMessages = MAX_HISTORY_TURNS * 2; // 10 turns = 20 messages
  if (session.messages.length > maxMessages) {
    session.messages = session.messages.slice(-maxMessages);
  }
  
  console.log(`💾 Saved message to session ${sessionId} (${session.messages.length} messages total)`);
}

/**
 * Get conversation history for a session
 */
function getHistory(sessionId, limit = MAX_HISTORY_TURNS) {
  if (!sessionId || !conversationStore.has(sessionId)) {
    return [];
  }
  
  const session = conversationStore.get(sessionId);
  
  // Update last accessed time
  session.lastAccessedAt = Date.now();
  
  // Return last N messages
  const maxMessages = limit * 2; // limit turns = limit*2 messages
  const messages = session.messages.slice(-maxMessages);
  
  console.log(`📚 Retrieved ${messages.length} messages from session ${sessionId}`);
  return messages;
}

/**
 * Clear a session's history
 */
function clearSession(sessionId) {
  if (conversationStore.has(sessionId)) {
    conversationStore.delete(sessionId);
    console.log(`🗑️ Cleared session ${sessionId}`);
    return true;
  }
  return false;
}

/**
 * Merge context from conversation history into current query
 * This is KEY for handling follow-up questions
 */
function mergeContextIntoQuery(currentQuery, history) {
  if (!history || history.length === 0) {
    return {
      enhancedQuery: currentQuery,
      contextAdded: false
    };
  }
  
  const lowerQuery = currentQuery.toLowerCase();
  
  // Check if query is vague/incomplete (likely a follow-up)
  const isFollowUp = detectFollowUpQuery(lowerQuery);
  
  if (!isFollowUp) {
    // Query is complete, no need to merge
    return {
      enhancedQuery: currentQuery,
      contextAdded: false
    };
  }
  
  console.log(`🔗 Detected follow-up query, merging context...`);
  
  // Extract context from recent user messages
  const recentContext = extractRecentContext(history);
  
  // Merge context with current query
  const enhancedQuery = buildEnhancedQuery(currentQuery, recentContext);
  
  console.log(`🔗 Enhanced query: "${currentQuery}" → "${enhancedQuery}"`);
  
  return {
    enhancedQuery,
    contextAdded: true,
    originalQuery: currentQuery,
    context: recentContext
  };
}

/**
 * Detect if query is a follow-up (incomplete/vague)
 */
function detectFollowUpQuery(lowerQuery) {
  // Follow-up indicators
  const followUpPatterns = [
    /^(yang|yg)\s/, // "yang core i7", "yg murah"
    /^(dengan|dgn)\s/, // "dengan SSD"
    /^(di|dibawah|diatas)\s/, // "dibawah 15 juta"
    /^(lebih|kurang)\s/, // "lebih murah"
    /^(tapi|tp)\s/, // "tapi core i7"
    /^(atau|ato)\s/, // "atau AMD"
    /^(bagaimana|gimana)\s/, // "bagaimana dengan..."
    /^(kalau|kalo)\s/, // "kalau yang..."
  ];
  
  // Check if starts with follow-up pattern
  if (followUpPatterns.some(pattern => pattern.test(lowerQuery))) {
    return true;
  }
  
  // Check if query is very short and lacks product category
  const hasProductCategory = /laptop|monitor|hp|smartphone|pc|mouse|keyboard|headset|speaker/i.test(lowerQuery);
  const isShort = lowerQuery.split(' ').length <= 3;
  
  if (isShort && !hasProductCategory) {
    // Might be follow-up like "core i7?" or "15 juta"
    return true;
  }
  
  // NEW: Check for pattern like "laptop 10 juta core i7?" or "laptop gaming murah?"
  // These queries have category but are still vague/refinement questions
  // Indicators: question mark at end, contains category + specs but no clear context
  if (lowerQuery.endsWith('?')) {
    // Has category + some spec keywords but might be refining a previous search
    const specKeywords = ['core i7', 'core i5', 'ryzen', 'rtx', 'gtx', 'gaming', 'murah', 'mahal', 'ssd', 'oled', 'ips'];
    const hasSpecs = specKeywords.some(spec => lowerQuery.includes(spec));
    
    // If has category + specs but no clear action verb (rekomendasi, cari, ada, etc)
    const hasActionVerb = /\b(rekomendasi|rekomen|cari|carikan|search|find|ada|jual|mau|butuh|perlu)\b/i.test(lowerQuery);
    
    if (hasProductCategory && hasSpecs && !hasActionVerb) {
      // Likely a refinement question like "laptop 10 juta core i7?"
      return true;
    }
  }
  
  return false;
}

/**
 * Extract relevant context from conversation history
 */
function extractRecentContext(history) {
  const context = {
    category: null,
    priceMin: null,
    priceMax: null,
    keywords: []
  };
  
  // Look at last 3 user messages (most recent context)
  const recentUserMessages = history
    .filter(msg => msg.role === 'user')
    .slice(-3)
    .map(msg => msg.content.toLowerCase());
  
  for (const msg of recentUserMessages) {
    // Extract category
    if (!context.category) {
      if (msg.includes('laptop')) context.category = 'laptop';
      else if (msg.includes('monitor')) context.category = 'monitor';
      else if (msg.includes('hp') || msg.includes('smartphone')) context.category = 'smartphone';
      else if (msg.includes('pc') || msg.includes('komputer')) context.category = 'pc';
    }
    
    // Extract price constraints
    const priceMatch = msg.match(/(\d+)\s*(juta|jt|million)/);
    if (priceMatch && !context.priceMax) {
      const price = parseInt(priceMatch[1]) * 1000000;
      
      // Determine if min or max
      if (msg.includes('diatas') || msg.includes('lebih dari')) {
        context.priceMin = price;
      } else {
        context.priceMax = price;
      }
    }
    
    // Extract keywords (specs, brands, etc)
    const specKeywords = [
      'gaming', 'core i7', 'core i5', 'ryzen', 'rtx', 'gtx',
      'ssd', 'hdd', '16gb', '8gb', '32gb',
      'asus', 'lenovo', 'acer', 'hp', 'dell', 'msi',
      'oled', 'ips', '144hz', '4k'
    ];
    
    for (const keyword of specKeywords) {
      if (msg.includes(keyword) && !context.keywords.includes(keyword)) {
        context.keywords.push(keyword);
      }
    }
  }
  
  return context;
}

/**
 * Build enhanced query by merging current query with context
 */
function buildEnhancedQuery(currentQuery, context) {
  const parts = [];
  
  // Add category if available
  if (context.category) {
    parts.push(context.category);
  }
  
  // Add price constraint
  if (context.priceMax) {
    parts.push(`${context.priceMax / 1000000} juta`);
  } else if (context.priceMin) {
    parts.push(`diatas ${context.priceMin / 1000000} juta`);
  }
  
  // Add existing keywords from context (but not duplicates)
  const currentLower = currentQuery.toLowerCase();
  for (const keyword of context.keywords) {
    if (!currentLower.includes(keyword)) {
      parts.push(keyword);
    }
  }
  
  // Add current query (strip follow-up indicators)
  let cleanedQuery = currentQuery
    .replace(/^(yang|yg|dengan|dgn|di|dibawah|diatas|lebih|kurang|tapi|tp|atau|ato|bagaimana|gimana|kalau|kalo)\s+/i, '')
    .trim();
  
  if (cleanedQuery) {
    parts.push(cleanedQuery);
  }
  
  return parts.join(' ');
}

/**
 * Clean up expired sessions (call periodically)
 */
function cleanupExpiredSessions() {
  const now = Date.now();
  let cleaned = 0;
  
  for (const [sessionId, session] of conversationStore.entries()) {
    if (now - session.lastAccessedAt > SESSION_TIMEOUT_MS) {
      conversationStore.delete(sessionId);
      cleaned++;
    }
  }
  
  if (cleaned > 0) {
    console.log(`🧹 Cleaned up ${cleaned} expired sessions`);
  }
}

// Run cleanup every 10 minutes
setInterval(cleanupExpiredSessions, 10 * 60 * 1000);

module.exports = {
  addMessage,
  getHistory,
  clearSession,
  mergeContextIntoQuery
};
