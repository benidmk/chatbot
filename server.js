const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const config = require('./config/config');
const chatController = require('./controllers/chatController');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Rate limiting
const limiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max,
  message: 'Too many requests from this IP, please try again later.'
});
app.use('/api/', limiter);

// Routes
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    provider: config.llmProvider
  });
});

app.post('/api/chat', chatController.handleChat);

// Conversation logs endpoints (for demo/review)
const conversationLogger = require('./utils/conversationLogger');

app.get('/api/logs/stats', (req, res) => {
  const stats = conversationLogger.getConversationStats();
  res.json(stats);
});

app.get('/api/logs/:date', (req, res) => {
  const { date } = req.params;
  const logs = conversationLogger.getConversationLogs(date);
  res.json({ date, count: logs.length, logs });
});

app.get('/api/logs', (req, res) => {
  const dates = conversationLogger.getAvailableLogDates();
  res.json({ dates });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({ 
    error: 'Internal server error',
    message: err.message 
  });
});

// Start server
const PORT = config.port;

// Initialize vector store before starting server
const path = require('path');
const vectorStore = require('./services/vectorStore');
const knowledgeBasePath = path.join(__dirname, 'knowledge_base');

console.log('🔄 Initializing Vector Store...');
vectorStore.loadKnowledgeBase(knowledgeBasePath)
  .then(() => {
    console.log(`✅ Vector Store loaded with ${vectorStore.getDocumentCount()} document chunks\n`);
    
    // Start server after vector store is ready
    app.listen(PORT, () => {
      console.log(`🚀 AI Electronics Store Assistant running on http://localhost:${PORT}`);
      console.log(`📊 Environment: ${config.nodeEnv}`);
      console.log(`🤖 LLM Provider: ${config.llmProvider}`);
      console.log(`\n📱 Open http://localhost:${PORT} in your browser to start chatting!`);
    });
  })
  .catch(error => {
    console.error('❌ Failed to initialize vector store:', error);
    process.exit(1);
  });

module.exports = app;
