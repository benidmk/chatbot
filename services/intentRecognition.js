/**
 * Intent Recognition Service
 * Classifies user queries to route to appropriate pipeline (RAG vs Tools)
 */

const INTENTS = {
  PRODUCT_INFO: 'product_info',
  PRODUCT_SEARCH: 'product_search',
  PRODUCT_COMPARISON: 'product_comparison',
  STOCK_CHECK: 'stock_check',
  ORDER_TRACKING: 'order_tracking',
  WARRANTY_CLAIM: 'warranty_claim',
  TROUBLESHOOTING: 'troubleshooting',
  FAQ_POLICY: 'faq_policy',
  GREETING: 'greeting',
  UNKNOWN: 'unknown'
};

// Intent patterns with keywords
const intentPatterns = {
  [INTENTS.GREETING]: [
    /^(hai|halo|hello|hi|selamat)/i,
    /^(mau|butuh|perlu)\s+(bantuan|help)/i
  ],
  
  // Specific searches for products in database
  [INTENTS.PRODUCT_SEARCH]: [
    /\b(cari|carikan|search|find)\b.*\b(laptop|hp|smartphone|monitor|kamera)\b/i,
    /\b(rekomendasi|recommend|saran)\b/i,
    /\b(budget|harga|price)\b.*\b(juta|ribu|rp)/i,
    /\b(laptop|hp|smartphone|monitor|kamera|tablet)\b.*\b\d+\s*(juta|ribu)\b/i, // Direct budget query
    /\b(murah|mahal|terbaik|best)\b/i,
    /\b(ada|jual)\b.*\b(laptop|hp|smartphone)\b.*\b(gak|tidak)\b/i
  ],

  [INTENTS.PRODUCT_INFO]: [
    /\b(spesifikasi|spec|specs|fitur|feature)\b/i,
    /\b(processor|ram|storage|layar|screen|battery|baterai)\b/i,
    /\b(beda|bedanya|perbedaan|vs|versus)\b.*\b(panel|ips|oled|amoled)\b/i,
    /untuk\s+(gaming|editing|render|desain|office)/i,
    /\b(kelebihan|kekurangan|keunggulan|advantage|disadvantage)\b/i,
    /\b(kenapa|mengapa|why)\b.*\b(harus|pilih)\b/i,
    /\b(apa\s+(itu|kelebihan|kekurangan))\b.*\b(ASUS|Acer|Lenovo|HP|Dell|MSI|Samsung|Apple)\b/i,
    /\b(bagus|recommend|rekomen)\b.*\b(brand|merk|merek)\b/i,
    /\b(merk|brand|merek)\b.*\b(terbaik|bagus|recommend)\b/i
  ],
  
  [INTENTS.PRODUCT_COMPARISON]: [
    /\b(banding|bandingkan|compare|vs|versus)\b/i,
    /\b(mana\s+yang\s+(lebih\s+)?bagus)\b/i,
    /\b(beda|bedanya|difference)\b.*\b(iphone|samsung|asus|acer|lenovo)\b/i
  ],
  
  [INTENTS.STOCK_CHECK]: [
    /\b(cek|check)\b.*\b(stok|stock)\b/i,
    /\b(stok|stock|ready|tersedia|available)\b/i,
    /\b(ada|masih\s+ada)\b.*\b(barang|produk|unit)\b/i,
    /\bready\s+stock\b/i
  ],
  
  [INTENTS.ORDER_TRACKING]: [
    /\b(lacak|track|cek|check)\b.*\b(pesanan|order|paket|resi)\b/i,
    /\b(status|dimana)\b.*\b(pesanan|order|barang)\b/i,
    /\b(ORD-|JNT|JNE|SICEPAT)\w+/i // Order ID or tracking number patterns
  ],
  
  [INTENTS.WARRANTY_CLAIM]: [
    /\b(garansi|warranty|klaim)\b/i,
    /\b(rusak|error|bermasalah|tidak\s+berfungsi)\b/i,
    /\b(service\s+center|repair)\b/i,
    /\bSN[-:]?\s*\w+/i // Serial number pattern
  ],
  
  [INTENTS.TROUBLESHOOTING]: [
    /\b(tidak\s+bisa|can't|cannot|gagal)\b.*\b(nyala|hidup|charging|charge)\b/i,
    /\b(masalah|problem|issue)\b/i,
    /\b(error|hang|freeze|lemot|lambat)\b/i,
    /\b(putus|disconnect|terputus)\b/i
  ],
  
  [INTENTS.FAQ_POLICY]: [
    /\b(kebijakan|policy|syarat|ketentuan)\b/i,
    /\b(retur|return|refund|pengembalian)\b/i,
    /\b(pembayaran|payment|bayar|cicilan)\b/i,
    /\b(pengiriman|shipping|ongkir|delivery)\b/i
  ]
};

/**
 * Classify user message into intent category
 * @param {string} message - User message (already context-enhanced if follow-up)
 * @param {array} history - Optional conversation history
 */
function classifyIntent(message, history = []) {
  const lowerMessage = message.toLowerCase().trim();
  
  // Check each intent pattern
  for (const [intent, patterns] of Object.entries(intentPatterns)) {
    for (const pattern of patterns) {
      if (pattern.test(message)) {
        return {
          intent: intent,
          confidence: 0.9,
          requiresRAG: shouldUseRAG(intent),
          requiresTools: shouldUseTools(intent)
        };
      }
    }
  }
  
  // Default to unknown
  const result = {
    intent: INTENTS.UNKNOWN,
    confidence: 0.5,
    requiresRAG: true,
    requiresTools: false
  };
  
  console.log(`⚠️  No intent matched for: "${message}"`);
  return result;
}

/**
 * Determine if intent requires RAG pipeline
 */
function shouldUseRAG(intent) {
  const ragIntents = [
    INTENTS.PRODUCT_INFO,
    INTENTS.PRODUCT_COMPARISON,
    INTENTS.TROUBLESHOOTING,
    INTENTS.FAQ_POLICY,
    INTENTS.WARRANTY_CLAIM,
    INTENTS.GREETING,
    INTENTS.UNKNOWN
  ];
  
  return ragIntents.includes(intent);
}

/**
 * Determine if intent requires tool execution
 */
function shouldUseTools(intent) {
  const toolIntents = [
    INTENTS.STOCK_CHECK,
    INTENTS.ORDER_TRACKING,
    INTENTS.WARRANTY_CLAIM,
    INTENTS.PRODUCT_SEARCH
  ];
  
  return toolIntents.includes(intent);
}

module.exports = {
  INTENTS,
  classifyIntent
};
