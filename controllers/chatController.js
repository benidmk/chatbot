/**
 * Chat Controller - Main Orchestration Logic
 * Routes requests through: Guardrails → Intent → RAG/Tools → LLM → Response
 */

const { validateInput, validateOutput } = require('../middleware/guardrails');
const { classifyIntent } = require('../services/intentRecognition');
const { executeRAG } = require('../services/ragPipeline');
const { executeTool, extractToolParameters } = require('../agents/executor');
const { generateResponse } = require('../services/llmService');
const conversationHistory = require('../services/conversationHistory');

/**
 * Main chat endpoint handler
 */
async function handleChat(req, res) {
  const startTime = Date.now();
  
  try {
    const { message, sessionId } = req.body;
    
    if (!message) {
      return res.status(400).json({
        error: 'Message is required'
      });
    }
    
    console.log(`\n📨 Incoming message: "${message}" [Session: ${sessionId || 'none'}]`);
    
    // STEP 0: Retrieve conversation history
    const history = sessionId ? conversationHistory.getHistory(sessionId) : [];
    
    // Merge context from history into current query (for follow-up questions)
    const contextResult = conversationHistory.mergeContextIntoQuery(message, history);
    const processedMessage = contextResult.enhancedQuery;
    
    if (contextResult.contextAdded) {
      console.log(`🔗 Context merged: "${message}" → "${processedMessage}"`);
    }
    
    // STEP 1: Input Guardrails
    const inputValidation = validateInput(message);
    
    if (!inputValidation.isValid) {
      console.log(`❌ Input validation failed:`, inputValidation.errors);
      
      // Handle off-topic queries
      if (inputValidation.isOffTopic) {
        return res.json({
          response: `Maaf Kak, saya adalah asisten untuk toko elektronik 😅\n\nSaya hanya bisa membantu dengan:\n• Produk elektronik (laptop, HP, monitor, dll)\n• Info garansi dan service\n• Lacak pesanan\n• Troubleshooting device\n\nKalau ada pertanyaan seputar elektronik, saya siap bantu! `,
          metadata: {
            intent: 'off_topic',
            latency: Date.now() - startTime
          }
        });
      }
      
      // Handle prompt injection
      if (inputValidation.isInjection) {
        return res.json({
          response: `Maaf Kak, input tidak valid. Silakan tanyakan seputar produk atau layanan kami ya! 😊`,
          metadata: {
            intent: 'blocked',
            latency: Date.now() - startTime
          }
        });
      }
      
      return res.status(400).json({
        error: 'Input validation failed',
        details: inputValidation.errors
      });
    }
    
    console.log(`✅ Input guardrails passed`);
    
    // STEP 2: Intent Recognition (using processed message with context)
    const intentResult = classifyIntent(processedMessage, history);
    console.log(`🎯 Intent detected: ${intentResult.intent} (confidence: ${intentResult.confidence})`);
    
    let ragResult = null;
    let toolResult = null;
    let augmentedPrompt = message;
    let citations = [];
    
    // STEP 3a: RAG Pipeline (if needed)
    if (intentResult.requiresRAG) {
      console.log(`📚 Executing RAG pipeline...`);
      ragResult = await executeRAG(message);
      augmentedPrompt = ragResult.augmentedPrompt;
      citations = ragResult.citations || [];
      console.log(`📚 RAG retrieved ${ragResult.retrievedDocCount} documents`);
    }
    
    // STEP 3b: Tool Execution (if needed)
    if (intentResult.requiresTools) {
      console.log(`🔧 Executing tool...`);
      
      // Determine which tool to use based on intent
      let toolName = null;
      if (intentResult.intent === 'stock_check') toolName = 'check_stock';
      if (intentResult.intent === 'order_tracking') toolName = 'track_order';
      if (intentResult.intent === 'warranty_claim') toolName = 'check_warranty';
      if (intentResult.intent === 'product_search') toolName = 'search_products';
      
      if (toolName) {
        const params = extractToolParameters(processedMessage, toolName, history);
        toolResult = executeTool(toolName, params);
        console.log(`🔧 Tool ${toolName} executed:`, toolResult.success ? 'SUCCESS' : 'FAILED');
      }
    }
    
    // STEP 4: LLM Generation
    console.log(`🤖 Generating response...`);
    let llmResponse = await generateResponse(augmentedPrompt, intentResult.intent, {
      toolResults: toolResult,
      citations: citations,
      userQuery: message,
      originalQuery: message,
      processedQuery: processedMessage,
      history: history
    });
    
    // STEP 5: Output Guardrails
    const outputValidation = validateOutput(llmResponse, { sources: ragResult?.sources });
    llmResponse = outputValidation.response;
    
    if (outputValidation.warnings.length > 0) {
      console.log(`⚠️ Output warnings:`, outputValidation.warnings);
    }
    
    console.log(`✅ Output guardrails passed`);
    
    // STEP 6: Calculate latency and prepare response
    const latency = Date.now() - startTime;
    console.log(`⏱️ Total latency: ${latency}ms`);
    
    // STEP 7: Logging - Save to file for demo documentation
    const conversationLogger = require('../utils/conversationLogger');
    conversationLogger.logConversation({
      userMessage: message,
      intent: intentResult.intent,
      confidence: intentResult.confidence,
      ragUsed: intentResult.requiresRAG,
      toolUsed: toolResult ? toolResult.tool : null,
      retrievedDocs: ragResult?.retrievedDocCount || 0,
      citationCount: citations.length,
      response: llmResponse, // Full response for demo review
      latency: latency,
      success: true
    });
    
    // STEP 8: Save conversation to history
    if (sessionId) {
      conversationHistory.addMessage(sessionId, 'user', message, {
        intent: intentResult.intent,
        processedMessage: processedMessage
      });
      conversationHistory.addMessage(sessionId, 'assistant', llmResponse, {
        citations: citations,
        toolUsed: toolResult?.tool || null
      });
    }
    
    // STEP 9: Send response
    return res.json({
      response: llmResponse,
      metadata: {
        intent: intentResult.intent,
        confidence: intentResult.confidence,
        citations: citations,
        toolUsed: toolResult?.tool || null,
        ragUsed: intentResult.requiresRAG,
        latency: latency,
        contextMerged: contextResult.contextAdded,
        sessionId: sessionId || null
      }
    });
    
  } catch (error) {
    console.error('❌ Chat controller error:', error);
    
    return res.status(500).json({
      error: 'Internal server error',
      message: 'Maaf, terjadi kesalahan. Silakan coba lagi atau hubungi admin.'
    });
  }
}



module.exports = {
  handleChat
};
