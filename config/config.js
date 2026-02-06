require('dotenv').config();

const config = {
  port: process.env.PORT || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  llmProvider: process.env.LLM_PROVIDER || 'mock',
  logLevel: process.env.LOG_LEVEL || 'info',
  vectorStoreType: process.env.VECTOR_STORE_TYPE || 'memory',
  
  // Rate limiting
  rateLimit: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100 // limit each IP to 100 requests per windowMs
  },
  
  // Guardrails settings
  guardrails: {
    maxInputLength: 1000,
    maxOutputLength: 2000,
    enableInputValidation: true,
    enableOutputValidation: true
  },
  
  // RAG settings
  rag: {
    chunkSize: 500,
    chunkOverlap: 50,
    topK: 3, // number of documents to retrieve
    similarityThreshold: 0.05 // lowered for better retrieval with simple embeddings
  }
};

module.exports = config;
