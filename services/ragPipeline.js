/**
 * RAG Pipeline Service
 * Handles retrieval, augmentation, and context generation
 */

const vectorStore = require('./vectorStore');
const config = require('../config/config');

/**
 * Retrieve relevant documents from vector store
 */
function retrieveDocuments(query) {
  const results = vectorStore.search(
    query,
    config.rag.topK,
    config.rag.similarityThreshold
  );
  
  return results.map(result => ({
    content: result.content,
    source: result.id,
    similarity: result.similarity,
    metadata: result.metadata
  }));
}

/**
 * Augment user query with retrieved context
 */
function augmentContext(query, retrievedDocs) {
  if (retrievedDocs.length === 0) {
    return {
      augmentedPrompt: query,
      context: null,
      sources: []
    };
  }
  
  // Build context from retrieved documents
  const contextParts = retrievedDocs.map((doc, index) => {
    return `[Document ${index + 1}]:\n${doc.content}`;
  });
  
  const context = contextParts.join('\n\n---\n\n');
  
  // Create augmented prompt for LLM
  const augmentedPrompt = `
Berdasarkan konteks dokumen berikut, jawab pertanyaan pengguna dengan akurat.

KONTEKS:
${context}

PERTANYAAN PENGGUNA:
${query}

INSTRUKSI:
- Jawab HANYA berdasarkan informasi di konteks di atas
- Jika informasi tidak tersedia di konteks, katakan "Maaf, saya tidak memiliki informasi tentang itu"
- Sertakan referensi sumber jika relevan
- Gunakan bahasa Indonesia yang ramah dan profesional
- Jangan membuat informasi (halusinasi)
`.trim();
  
  return {
    augmentedPrompt,
    context: context,
    sources: retrievedDocs.map(doc => ({
      id: doc.source,
      similarity: doc.similarity,
      category: doc.metadata.category,
      filename: doc.metadata.filename
    }))
  };
}

/**
 * Extract citations from sources
 */
function extractCitations(sources) {
  if (!sources || sources.length === 0) {
    return [];
  }
  
  return sources.map(source => {
    const categoryNames = {
      'product_manuals': 'Product Knowledge',
      'policies': 'Policy Document',
      'troubleshooting': 'Troubleshooting Guide'
    };
    
    return {
      title: source.filename ? source.filename.replace(/-/g, ' ').replace('.md', '') : 'Unknown',
      category: categoryNames[source.category] || source.category,
      relevance: Math.round(source.similarity * 100)
    };
  });
}

/**
 * Main RAG pipeline execution
 */
async function executeRAG(query) {
  try {
    // Step 1: Retrieve relevant documents
    const retrievedDocs = retrieveDocuments(query);
    
    console.log(`📚 Retrieved ${retrievedDocs.length} documents for query: "${query.substring(0, 50)}..."`);
    
    // Step 2: Augment context
    const { augmentedPrompt, context, sources } = augmentContext(query, retrievedDocs);
    
    // Step 3: Extract citations
    const citations = extractCitations(sources);
    
    return {
      success: true,
      augmentedPrompt,
      context,
      sources,
      citations,
      retrievedDocCount: retrievedDocs.length
    };
    
  } catch (error) {
    console.error('RAG Pipeline error:', error);
    return {
      success: false,
      error: error.message,
      augmentedPrompt: query,
      context: null,
      sources: [],
      citations: []
    };
  }
}

module.exports = {
  executeRAG,
  retrieveDocuments,
  augmentContext,
  extractCitations
};
