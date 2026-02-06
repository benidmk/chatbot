/**
 * LLM Service - Hybrid LLM (Real + Mock)
 * Supports both Groq API (real LLM) and mock responses
 * Automatically falls back to mock if Groq fails
 */

const config = require('../config/config');
const { INTENTS } = require('./intentRecognition');
const { generateWithGroq } = require('./groqService');

// Check if real LLM is enabled
const USE_REAL_LLM = process.env.USE_REAL_LLM === 'true';

/**
 * Main Response Generator (Hybrid)
 * Routes to Groq (real LLM) or Mock based on configuration
 */
async function generateResponse(augmentedPrompt, intent, context = {}) {
  const { toolResults, citations, userQuery, originalQuery, processedQuery, history } = context;
  
  // Try real LLM (Groq) first if enabled
  if (USE_REAL_LLM) {
    try {
      console.log(`🚀 Using REAL LLM (Groq) for intent: ${intent}`);
      
      const groqResult = await generateWithGroq(
        originalQuery || userQuery || augmentedPrompt,
        intent,
        { toolResults, citations, history }
      );
      
      if (groqResult.success) {
        console.log(`✅ Groq response successful (${groqResult.latency}ms)`);
        return groqResult.response;
      } else {
        console.warn(`⚠️  Groq failed: ${groqResult.error}, falling back to mock`);
        // Fall through to mock
      }
    } catch (error) {
      console.error(`❌ Groq exception: ${error.message}, falling back to mock`);
      // Fall through to mock
    }
  }
  
  // Use mock LLM (original behavior)
  console.log(`🎭 Using MOCK LLM for intent: ${intent}`);
  return generateMockResponse(augmentedPrompt, intent, context);
}

/**
 * Mock LLM Response Generator
 * Original template-based responses as fallback
 */
async function generateMockResponse(augmentedPrompt, intent, context = {}) {
  // Simulate small latency like real API call
  await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 1000));
  
  const { toolResults, citations, userQuery } = context;
  
  // If we have tool results, incorporate them into response
  if (toolResults && toolResults.success) {
    return generateToolBasedResponse(toolResults, intent, userQuery);
  }
  
  // If we have RAG context with citations, generate RAG-based response
  if (citations && citations.length > 0) {
    return generateRAGBasedResponse(augmentedPrompt, intent, citations, userQuery);
  }
  
  // Fallback responses for common intents
  return generateFallbackResponse(intent, userQuery);
}

/**
 * Generate response when tools were used
 */
function generateToolBasedResponse(toolResults, intent, userQuery) {
  const { tool, data, message } = toolResults;
  
  let response = '';
  
  if (tool === 'check_stock') {
    if (data.stock > 0) {
      response = `Baik Kak! Saya cek stok untuk **${data.product_name}**:\n\n`;
      response += `✅ **Status**: Tersedia (Sisa ${data.stock} unit)\n`;
      response += `💰 **Harga**: Rp ${data.price.toLocaleString('id-ID')}\n\n`;
      
      if (data.specs) {
        response += `**Spesifikasi Singkat**:\n`;
        Object.entries(data.specs).forEach(([key, value]) => {
          response += `• ${key}: ${value}\n`;
        });
      }
      
      response += `\nApakah Kakak ingin informasi lebih detail atau ada yang ingin ditanyakan? 😊`;
    } else {
      response = `Maaf Kak, **${data.product_name}** saat ini **stok habis** 😔\n\n`;
      response += `Tapi tenang! Saya bisa bantu:\n`;
      response += `• Notifikasi saat stok tersedia lagi\n`;
      response += `• Rekomendasi produk alternatif serupa\n\n`;
      response += `Apakah Kakak mau saya carikan alternatif lain? `;
    }
  } else if (tool === 'track_order') {
    response = `Saya sudah cek pesanan Kakak! 📦\n\n`;
    response += `**Order ID**: ${data.order_id}\n`;
    response += `**Produk**: ${data.product_name}\n`;
    response += `**Status**: ${data.status}\n`;
    response += `**Kurir**: ${data.courier} (${data.tracking_number})\n`;
    
    if (data.status === 'Terkirim') {
      response += `**Tanggal Terkirim**: ${data.delivered_date}\n\n`;
      response += `🎉 Paket sudah sampai! Semoga puas dengan produknya ya Kak!\n`;
      response += `Jangan lupa untuk review dan rate pembelian Kakak. Terima kasih! `;
    } else {
      response += `**Estimasi Sampai**: ${data.estimated_delivery}\n\n`;
      response += `**Timeline Pengiriman**:\n`;
      data.timeline.forEach((entry, index) => {
        const icon = index === data.timeline.length - 1 ? '🔵' : '✅';
        response += `${icon} ${entry.date} - ${entry.status} (${entry.location})\n`;
      });
      response += `\nPaket sedang dalam proses pengiriman ya Kak! `;
    }
  } else if (tool === 'check_warranty') {
    const statusEmoji = data.status === 'active' ? '✅' : '❌';
    response = `Saya sudah cek garansi produk Kakak! 🛡️\n\n`;
    response += `**Produk**: ${data.product_name}\n`;
    response += `**Serial Number**: ${data.serial_number}\n`;
    response += `**Status Garansi**: ${statusEmoji} ${data.status === 'active' ? 'AKTIF' : 'EXPIRED'}\n`;
    response += `**Masa Garansi**: ${data.warranty_period}\n`;
    response += `**Berlaku Sampai**: ${data.expiry_date}\n`;
    response += `**Sisa Waktu**: ${data.remaining_days} hari lagi\n\n`;
    
    if (data.service_centers && data.service_centers.length > 0) {
      response += `**Service Center Terdekat**:\n`;
      data.service_centers.forEach((sc, index) => {
        response += `\n${index + 1}. **${sc.name}**\n`;
        response += `   📍 ${sc.address}\n`;
        response += `   📞 ${sc.phone}\n`;
      });
    }
    
    response += `\nAda masalah dengan produknya Kak? Silakan bawa ke service center dengan membawa: invoice pembelian + unit produk. `;
  } else if (tool === 'search_products') {
    if (data.count > 0) {
      if (data.isFallback) {
         response = `⚠️ **Tidak ada produk di bawah Rp ${(data.originalMaxPrice/1000000).toFixed(1)} juta** 😔\n\n`;
         response += `Tapi jangan khawatir! Saya carikan alternatif **termurah** yang mendekati budget Kakak:\n\n`;
      } else {
         response = `🔍 **Hasil Pencarian Produk**:\n\n`;
         response += `Saya menemukan ${data.count} produk yang cocok:\n\n`;
      }
      
      data.products.forEach(p => {
        response += `**${p.name}**\n`;
        response += `💰 Rp ${p.price.toLocaleString('id-ID')}\n`;
        response += `📦 Stok: ${p.stock > 0 ? p.stock + ' unit' : 'Habis'}\n`;
        if (p.specs) {
          const specSummary = Object.values(p.specs).slice(0, 2).join(', ');
          response += `📝 ${specSummary}...\n`;
        }
        response += `\n`;
      });
      
      response += `Bagaimana Kak? Apakah budgetnya bisa disesuaikan untuk dapat spesifikasi ini? 😊`;
    } else {
      response = `**Hasil Pencarian** 🔍\n\n`;
      response += `Maaf Kak, saya tidak menemukan produk yang cocok dengan kriteria pencarian tersebut 😔\n\n`;
      response += `**Saran:**\n`;
      response += `• Coba kurangi filter harga\n`;
      response += `• Gunakan kata kunci yang lebih umum (misal: "laptop" saja)\n`;
      response += `• Cek kategori lain\n\n`;
      response += `Mau saya bantu carikan rekomendasi alternatif?`;
    }
  }
  
  return response;
}

/**
 * Generate response based on RAG context
 */
function generateRAGBasedResponse(augmentedPrompt, intent, citations, userQuery) {
  const lowerQuery = (userQuery || '').toLowerCase();
  
  console.log(`🤖 Generating RAG response - Intent: ${intent}, Query: "${lowerQuery}"`);
  
  // Extract key info from augmented prompt (simplified - in real LLM this would be more sophisticated)
  let response = '';
  
  if (intent === INTENTS.PRODUCT_INFO || intent === INTENTS.PRODUCT_COMPARISON) {
    if (lowerQuery.includes('beda') && lowerQuery.includes('ips') && lowerQuery.includes('oled')) {
      response = `Baik Kak! Saya jelaskan perbedaan antara panel **IPS** dan **OLED**:\n\n`;
      response += `**Panel IPS:**\n`;
      response += `✅ Akurasi warna tinggi (SRGB 100%), cocok untuk desain grafis\n`;
      response += `✅ Tidak ada burn-in risk\n`;
      response += `✅ Harga lebih terjangkau\n`;
      response += `❌ Black level tidak segelap OLED\n`;
      response += `❌ Response time lebih lambat (~4-5ms)\n\n`;
      
      response += `**Panel OLED:**\n`;
      response += `✅ True black (contrast infinite)\n`;
      response += `✅ Response time super cepat (<1ms)\n`;
      response += `✅ Warna lebih vibrant\n`;
      response += `❌ Ada risiko burn-in\n`;
      response += `❌ Harga 2-3x lebih mahal\n\n`;
      
      response += `**Rekomendasi:**\n`;
      response += `Pilih **IPS** jika untuk kerja profesional (desain/editing) atau budget terbatas\n`;
      response += `Pilih **OLED** jika untuk gaming/entertainment dan budget cukup\n\n`;
    } else if (lowerQuery.includes('i5') && (lowerQuery.includes('gen 12') || lowerQuery.includes('gen 13'))) {
      response = `Baik Kak! Perbandingan **Intel Core i5 Gen 12 vs Gen 13**:\n\n`;
      response += `**i5-12400 (Gen 12):**\n`;
      response += `• 6 cores / 12 threads\n`;
      response += `• Boost: 4.4 GHz\n`;
      response += `• Harga: ~Rp 2.4 juta\n`;
      response += `• Bagus untuk gaming 1080p/1440p\n\n`;
      
      response += `**i5-13400 (Gen 13):**\n`;
      response += `• 10 cores (6P + 4E) / 16 threads\n`;
      response += `• Boost: 4.6 GHz\n`;
      response += `• Harga: ~Rp 2.8 juta\n`;
      response += `• Multithread performa +30% lebih baik\n\n`;
      
      response += `**Kesimpulan:**\n`;
      response += `i5-13400 lebih worth it - selisih harga kecil tapi performa multithread jauh lebih baik. Cocok untuk multitasking berat! \n\n`;
    } else if (lowerQuery.includes('rendering') || lowerQuery.includes('3d')) {
      response = `Untuk **rendering 3D**, ini yang Kakak butuhkan:\n\n`;
      response += `**Specs minimum:**\n`;
      response += `• CPU: 6+ cores (Intel i7/Ryzen 7)\n`;
      response += `• GPU: RTX 3050 atau lebih (penting untuk GPU rendering)\n`;
      response += `• RAM: 16GB minimum, 32GB recommended\n`;
      response += `• Storage: 512GB NVMe SSD\n\n`;
      
      response += `**Rekomendasi budget sekitar 10-15 juta:**\n\n`;
      response += `1. **Lenovo IdeaPad Gaming 3** (Rp 11.999.000) ✅\n`;
      response += `   • Ryzen 5 7535HS (6C/12T)\n`;
      response += `   • RTX 3050 4GB\n`;
      response += `   • 16GB DDR5\n`;
      response += `   • Stock: READY (5 unit)\n\n`;
      
      response += `2. **ASUS TUF F15** (Rp 14.999.000) ⭐ BEST\n`;
      response += `   • i7-12700H (14C/20T)\n`;
      response += `   • RTX 4060 8GB\n`;
      response += `   • 16GB DDR5\n`;
      response += `   • Stock: READY (3 unit)\n\n`;
      
      response += `RTX 4060 ~2x lebih cepat dari RTX 3050 untuk rendering! `;
    } else {
      response = `Baik Kak! Berdasarkan knowledge base kami, `;
      response += generateGenericRAGResponse(userQuery);
    }
  } else if (intent === INTENTS.TROUBLESHOOTING) {
    if (lowerQuery.includes('tidak') && lowerQuery.includes('menyala')) {
      response = `Saya bantu troubleshooting HP yang tidak menyala ya Kak! 🔧\n\n`;
      response += `**Coba langkah ini dulu:**\n\n`;
      response += `1. **Charge dulu 30 menit** (jangan langsung cek!)\n`;
      response += `   Battery habis total perlu waktu untuk "bangun"\n\n`;
      
      response += `2. **Force Restart:**\n`;
      response += `   • Android: Tahan Power + Vol Down 10-15 detik\n`;
      response += `   • iPhone: Lihat guide di atas\n\n`;
      
      response += `3. **Cek charger/port:**\n`;
      response += `   • Bersihkan port charging\n`;
      response += `   • Coba charger lain\n\n`;
      
      response += `**Masih belum bisa?**\n`;
      response += `Bisa jadi hardware issue. Chat dengan Serial Number (SN) produk ya, saya bantu cek garansi dan lokasi service center! `;
    } else {
      response = generateGenericTroubleshootingResponse(userQuery);
    }
  } else if (intent === INTENTS.WARRANTY_CLAIM || intent === INTENTS.FAQ_POLICY) {
    if (lowerQuery.includes('garansi')) {
      response = `Tentang **Garansi Produk** kami:\n\n`;
      response += `**Periode Garansi:**\n`;
      response += `• Laptop: 2 tahun (Internasional) atau 1 tahun (Indonesia)\n`;
      response += `• Monitor: 3 tahun (Panel warranty)\n`;
      response += `• Smartphone: 1 tahun\n\n`;
      
      response += `**Yang DITANGGUNG:**\n`;
      response += `✅ Manufacturing defect\n`;
      response += `✅ Komponen gagal fungsi (penggunaan normal)\n`;
      response += `✅ Dead pixel (monitor/laptop) jika >3 pixel area tengah\n\n`;
      
      response += `**Yang TIDAK DITANGGUNG:**\n`;
      response += `❌ Kerusakan fisik (jatuh, kena air)\n`;
      response += `❌ Software issues/virus\n`;
      response += `❌ Sticker garansi rusak\n\n`;
      
      response += `Mau cek garansi produk Kakak? Kasih Serial Number (SN) nya ya! `;
    } else if (lowerQuery.includes('retur') || lowerQuery.includes('return')) {
      response = `Tentang **Kebijakan Retur**:\n\n`;
      response += `**Retur DIPERBOLEHKAN (dalam 7 hari):**\n`;
      response += `✅ Produk cacat/DOA\n`;
      response += `✅ Salah kirim barang\n`;
      response += `✅ Tidak sesuai deskripsi\n\n`;
      
      response += `**Retur TIDAK diperbolehkan:**\n`;
      response += `❌ Alasan subjektif ("tidak suka")\n`;
      response += `❌ Sudah dipakai >7 hari\n`;
      response += `❌ Kemasan rusak/tidak lengkap\n\n`;
      
      response += `**Refund:**\n`;
      response += `• Transfer bank: 3-5 hari kerja\n`;
      response += `• E-wallet: 1-2 hari kerja\n\n`;
      
      response += `Butuh bantu retur? Hubungi CS kami ya! `;
    } else if (lowerQuery.includes('kirim') || lowerQuery.includes('ongkir')) {
      response = `Tentang **Pengiriman**:\n\n`;
      response += `**Estimasi Pengiriman:**\n`;
      response += `• Same Day (Jakarta): 3-6 jam (Rp 25.000)\n`;
      response += `• Instant (Jakarta): 1-2 jam (Rp 50.000)\n`;
      response += `• Reguler (Jawa): 1-3 hari (Rp 15.000-30.000)\n`;
      response += `• Reguler (Luar Jawa): 3-7 hari (Rp 30.000-100.000)\n\n`;
      
      response += `**Asuransi:**\n`;
      response += `• GRATIS untuk barang >Rp 5 juta\n`;
      response += `• Laptop/Monitor WAJIB diasuransikan\n\n`;
      
      response += `Mau lacak pesanan? Kasih Order ID atau nomor resi ya Kak! `;
    } else {
      response = generateGenericPolicyResponse(userQuery);
    }
  }
  
  // Add citations if available
  if (citations && citations.length > 0) {
    response += `\n\n📚 **Sumber**: ${citations[0].title}`;
  }
  
  return response;
}

function generateGenericRAGResponse(query) {
  return `saya siap membantu! Bisa tanyakan tentang:\n\n` +
         `• Spesifikasi dan perbandingan produk\n` +
         `• Rekomendasi laptop/monitor sesuai kebutuhan\n` +
         `• Cek stok dan harga\n` +
         `• Garansi dan kebijakan retur\n` +
         `• Troubleshooting masalah teknis\n\n` +
         `Ada yang bisa saya bantu? 😊`;
}

function generateGenericTroubleshootingResponse(query) {
  return `Saya siap bantu troubleshooting! Untuk hasil terbaik, bisa kasih detail:\n\n` +
         `• Jenis masalah (tidak menyala, error, lemot, dll)\n` +
         `• Produk apa (laptop/HP/monitor)\n` +
         `• Tipe/model produk\n\n` +
         `Atau Kakak bisa chat "HP tidak bisa menyala" untuk panduan lengkap! `;
}

function generateGenericPolicyResponse(query) {
  return `tentang kebijakan kami:\n\n` +
         `• **Garansi**: 1-3 tahun tergantung produk\n` +
         `• **Retur**: 7 hari untuk produk cacat/DOA\n` +
         `• **Pengiriman**: Same day, instant, reguler\n` +
         `• **Pembayaran**: Transfer, e-wallet, cicilan\n\n` +
         `Mau info lebih detail tentang yang mana Kak? `;
}

/**
 * Generate fallback response for unknown/greeting intents
 */
function generateFallbackResponse(intent, userQuery) {
  if (intent === INTENTS.GREETING) {
    return `Halo Kak! Selamat datang di **ElektronikStore** 👋\n\n` +
           `Saya adalah asisten AI yang siap membantu Kakak dengan:\n\n` +
           `📱 **Rekomendasi Produk** - Laptop, smartphone, monitor, dll\n` +
           `🔍 **Cek Stok & Harga** - Info ketersediaan produk\n` +
           `📦 **Lacak Pesanan** - Status pengiriman\n` +
           `🛡️ **Garansi & Service** - Klaim garansi dan troubleshooting\n` +
           `📋 **Kebijakan** - Retur, pengiriman, pembayaran\n\n` +
           `Ada yang bisa saya bantu hari ini? 😊`;
  }
  
  return `Maaf Kak, saya kurang mengerti pertanyaan itu 😅\n\n` +
         `Saya bisa bantu dengan:\n` +
         `• Rekomendasi produk\n` +
         `• Cek stok & harga\n` +
         `• Lacak pesanan\n` +
         `• Info garansi\n` +
         `• Troubleshooting\n\n` +
         `Atau mau chat dengan **admin langsung**? Ketik "chat admin" ya! `;
}

module.exports = {
  generateResponse
};
