/**
 * Conversation Logger
 * Saves all conversations to file for demo/audit purposes
 */

const fs = require('fs');
const path = require('path');

// Ensure logs directory exists
const logsDir = path.join(__dirname, '..', 'logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

/**
 * Log a conversation entry to file
 * @param {Object} entry - Conversation entry
 */
function logConversation(entry) {
  try {
    // Get today's date for file naming
    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
    const logFile = path.join(logsDir, `conversation-${today}.json`);
    
    // Read existing logs or create new array
    let logs = [];
    if (fs.existsSync(logFile)) {
      const fileContent = fs.readFileSync(logFile, 'utf-8');
      logs = JSON.parse(fileContent);
    }
    
    // Add new entry
    logs.push({
      ...entry,
      timestamp: new Date().toISOString()
    });
    
    // Write back to file (pretty printed for readability)
    fs.writeFileSync(logFile, JSON.stringify(logs, null, 2), 'utf-8');
    
    console.log(`📝 Logged conversation to ${path.basename(logFile)}`);
  } catch (error) {
    console.error('❌ Error logging conversation:', error.message);
  }
}

/**
 * Get conversation logs for a specific date
 * @param {string} date - Date in YYYY-MM-DD format
 * @returns {Array} Array of conversation entries
 */
function getConversationLogs(date) {
  try {
    const logFile = path.join(logsDir, `conversation-${date}.json`);
    
    if (!fs.existsSync(logFile)) {
      return [];
    }
    
    const fileContent = fs.readFileSync(logFile, 'utf-8');
    return JSON.parse(fileContent);
  } catch (error) {
    console.error('❌ Error reading conversation logs:', error.message);
    return [];
  }
}

/**
 * Get all available log dates
 * @returns {Array} Array of dates (YYYY-MM-DD)
 */
function getAvailableLogDates() {
  try {
    const files = fs.readdirSync(logsDir);
    const dates = files
      .filter(file => file.startsWith('conversation-') && file.endsWith('.json'))
      .map(file => file.replace('conversation-', '').replace('.json', ''));
    
    return dates.sort().reverse(); // Most recent first
  } catch (error) {
    console.error('❌ Error listing log dates:', error.message);
    return [];
  }
}

/**
 * Get conversation statistics
 * @returns {Object} Statistics about logged conversations
 */
function getConversationStats() {
  try {
    const dates = getAvailableLogDates();
    let totalConversations = 0;
    const intentCounts = {};
    const toolCounts = {};
    
    dates.forEach(date => {
      const logs = getConversationLogs(date);
      totalConversations += logs.length;
      
      logs.forEach(log => {
        // Count intents
        const intent = log.intent || 'unknown';
        intentCounts[intent] = (intentCounts[intent] || 0) + 1;
        
        // Count tools
        if (log.toolUsed) {
          toolCounts[log.toolUsed] = (toolCounts[log.toolUsed] || 0) + 1;
        }
      });
    });
    
    return {
      totalConversations,
      totalDays: dates.length,
      dates: dates,
      intentCounts,
      toolCounts
    };
  } catch (error) {
    console.error('❌ Error calculating stats:', error.message);
    return { totalConversations: 0, totalDays: 0 };
  }
}

module.exports = {
  logConversation,
  getConversationLogs,
  getAvailableLogDates,
  getConversationStats
};
