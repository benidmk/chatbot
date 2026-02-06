/**
 * Groq LLM Service
 * Wrapper for Groq API with smart prompt engineering
 */

const Groq = require('groq-sdk');
const { INTENTS } = require('./intentRecognition');

// Initialize Groq client
const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

// Groq model to use
const MODEL = 'llama-3.1-70b-versatile'; // Fast & capable

/**
 * Build system prompt based on intent
 */
function buildSystemPrompt(intent) {
  const basePrompt = `Kamu adalah asisten AI untuk toko elektronik bernama "ElektronikStore". 
Kamu ramah, profesional, dan selalu gunakan emoji yang sesuai.
Gunakan bahasa Indonesia casual tapi tetap sopan.
Panggil user dengan "Kakak" atau "Kak".`;

  const intentPrompts = {
    [INTENTS.PRODUCT_SEARCH]: `${basePrompt}

Tugas: Membantu user memilih produk berdasarkan hasil pencarian.
- Format hasil dengan rapi menggunakan markdown
- Highlight harga, stok, dan spesifikasi penting
- Berikan rekomendasi yang sesuai budget
- Jika ada fallback (produk slightly over budget), explain dengan jelas`,

    [INTENTS.PRODUCT_INFO]: `${basePrompt}

Tugas: Menjelaskan spesifikasi dan detail produk.
- Gunakan informasi dari knowledge base yang diberikan
- Jelaskan dengan cara yang mudah dipahami
- Bandingkan jika diminta
- JANGAN buat-buat informasi, hanya gunakan data yang ada`,

    [INTENTS.PRODUCT_COMPARISON]: `${basePrompt}

Tugas: Membandingkan produk secara objektif.
- Highlight perbedaan utama (processor, RAM, GPU, harga)
- Jelaskan kelebihan/kekurangan masing-masing
- Berikan rekomendasi berdasarkan use case
- Gunakan tabel atau list untuk clarity`,

    [INTENTS.TROUBLESHOOTING]: `${basePrompt}

Tugas: Membantu user menyelesaikan masalah teknis.
- Berikan step-by-step instructions yang jelas
- Gunakan numbering untuk steps
- Proactive mention kapan harus ke service center
- Tetap supportive dan encouraging`,

    [INTENTS.FAQ_POLICY]: `${basePrompt}

Tugas: Menjelaskan kebijakan toko (garansi, retur, pengiriman).
- Jelaskan dengan detail tapi concise
- Highlight yang DITANGGUNG vs TIDAK DITANGGUNG
- Berikan timeline yang spesifik
- Reference knowledge base jika ada`,

    [INTENTS.GREETING]: `${basePrompt}

Tugas: Menyambut user dengan ramah.
- Perkenalkan diri dan layanan yang tersedia
- Ajak user untuk bertanya
- Gunakan emoji yang welcoming
- Brief tapi informatif`,

    [INTENTS.STOCK_CHECK]: `${basePrompt}

Tugas: Menyampaikan info stok produk.
- Jelas mention status (tersedia/habis)
- Berikan alternatif jika habis
- Proactive offer untuk checkout jika ready`,
  };

  return intentPrompts[intent] || basePrompt;
}

/**
 * Build user prompt with context
 */
function buildUserPrompt(userQuery, intent, context = {}) {
  let prompt = `User Query: "${userQuery}"\n\n`;

  // Add tool results (product search, stock check, etc)
  if (context.toolResults && context.toolResults.success) {
    const { tool, data } = context.toolResults;

    if (tool === 'search_products') {
      prompt += `Hasil Pencarian:\n`;
      if (data.products && data.products.length > 0) {
        data.products.forEach((p, idx) => {
          prompt += `${idx + 1}. ${p.name}\n`;
          prompt += `   - Harga: Rp ${p.price.toLocaleString('id-ID')}\n`;
          prompt += `   - Stok: ${p.stock > 0 ? p.stock + ' unit' : 'Habis'}\n`;
          if (p.specs) {
            const specStr = Object.values(p.specs).slice(0, 3).join(', ');
            prompt += `   - Specs: ${specStr}\n`;
          }
        });

        if (data.isFallback) {
          prompt += `\nCATATAN: Tidak ada produk dalam budget exact, ini adalah alternatif terdekat.\n`;
        }
      } else {
        prompt += `Tidak ada produk ditemukan.\n`;
      }
    } else if (tool === 'check_stock') {
      prompt += `Informasi Stok:\n`;
      prompt += `- Produk: ${data.product_name}\n`;
      prompt += `- Status: ${data.stock > 0 ? 'Tersedia' : 'Habis'}\n`;
      prompt += `- Stok: ${data.stock} unit\n`;
      prompt += `- Harga: Rp ${data.price.toLocaleString('id-ID')}\n`;
    }
  }

  // Add RAG context (knowledge base)
  if (context.citations && context.citations.length > 0) {
    prompt += `\nInformasi dari Knowledge Base:\n`;
    context.citations.forEach((citation, idx) => {
      prompt += `\n[Dokumen ${idx + 1}: ${citation.title}]\n`;
      prompt += `${citation.content}\n`;
    });
    prompt += `\nGunakan informasi di atas untuk menjawab pertanyaan user.\n`;
  }

  // Add conversation history context if available
  if (context.history && context.history.length > 0) {
    const recentHistory = context.history.slice(-2); // Last 2 messages
    if (recentHistory.length > 0) {
      prompt += `\nKonteks Percakapan Sebelumnya:\n`;
      recentHistory.forEach(msg => {
        if (msg.role === 'user') {
          prompt += `User: ${msg.content}\n`;
        }
      });
    }
  }

  prompt += `\nTugas: Berikan response yang helpful, natural, dan sesuai dengan tone toko elektronik yang friendly!`;

  return prompt;
}

/**
 * Generate response using Groq API
 */
async function generateWithGroq(userQuery, intent, context = {}) {
  try {
    const systemPrompt = buildSystemPrompt(intent);
    const userPrompt = buildUserPrompt(userQuery, intent, context);

    console.log(`🤖 Calling Groq API with intent: ${intent}`);

    const startTime = Date.now();
    const completion = await groq.chat.completions.create({
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      model: MODEL,
      temperature: 0.7, // Balanced creativity
      max_tokens: 800, // Enough for detailed responses
      top_p: 0.9,
    });

    const responseTime = Date.now() - startTime;
    const response = completion.choices[0].message.content;

    console.log(`✅ Groq response received (${responseTime}ms)`);

    return {
      success: true,
      response: response,
      model: MODEL,
      latency: responseTime,
      tokens: completion.usage
    };

  } catch (error) {
    console.error('❌ Groq API error:', error.message);
    
    return {
      success: false,
      error: error.message,
      response: null
    };
  }
}

/**
 * Test Groq connection
 */
async function testGroqConnection() {
  try {
    const result = await generateWithGroq(
      'Halo, test connection',
      INTENTS.GREETING,
      {}
    );
    
    if (result.success) {
      console.log('✅ Groq connection test: SUCCESS');
      console.log(`   Model: ${result.model}`);
      console.log(`   Latency: ${result.latency}ms`);
      return true;
    } else {
      console.error('❌ Groq connection test: FAILED');
      console.error(`   Error: ${result.error}`);
      return false;
    }
  } catch (error) {
    console.error('❌ Groq connection test: EXCEPTION');
    console.error(`   Error: ${error.message}`);
    return false;
  }
}

module.exports = {
  generateWithGroq,
  testGroqConnection,
  MODEL
};
