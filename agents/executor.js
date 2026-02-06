/**
 * Tool Executor - Executes AI Agent tool calls
 */

const { inventory, orders, warranties } = require('../database/mockDB');

/**
 * Execute check_stock tool
 */
function executeCheckStock(params) {
  const { product_id } = params;
  
  // Try to find product by exact ID first
  let product = inventory[product_id];
  
  // If not found, try fuzzy search by name
  if (!product) {
    const searchTerm = product_id.toLowerCase();
    const productKey = Object.keys(inventory).find(key => {
      const prod = inventory[key];
      const prodName = prod.name.toLowerCase();
      
      // Check if product name contains the search term
      if (prodName.includes(searchTerm)) {
        return true;
      }
      
      // Check if all words in search term are in product name (partial match)
      const searchWords = searchTerm.split(/\s+/).filter(w => w.length > 2);
      if (searchWords.length > 0) {
        const allWordsMatch = searchWords.every(word => prodName.includes(word));
        if (allWordsMatch) {
          return true;
        }
      }
      
      // Check if product ID matches
      return prod.id.toLowerCase().includes(searchTerm);
    });
    
    if (productKey) {
      product = inventory[productKey];
    }
  }
  
  if (!product) {
    return {
      success: false,
      error: 'Product not found',
      message: `Produk "${product_id}" tidak ditemukan dalam database.`
    };
  }
  
  const stockStatus = product.stock > 0 ? 'Tersedia' : 'Habis';
  const stockInfo = product.stock > 0 ? `Sisa ${product.stock} unit` : 'Stok habis';
  
  return {
    success: true,
    tool: 'check_stock',
    data: {
      product_id: product.id,
      product_name: product.name,
      stock: product.stock,
      status: stockStatus,
      price: product.price,
      specs: product.specs
    },
    message: `✅ ${product.name}: ${stockInfo}. Harga: Rp ${product.price.toLocaleString('id-ID')}`
  };
}

/**
 * Execute track_order tool
 */
function executeTrackOrder(params) {
  const { order_id } = params;
  
  // Find order by ID
  const order = orders[order_id];
  
  if (!order) {
    return {
      success: false,
      error: 'Order not found',
      message: `Pesanan "${order_id}" tidak ditemukan. Pastikan nomor order sudah benar.`
    };
  }
  
  const statusMap = {
    'confirmed': 'Dikonfirmasi',
    'in_transit': 'Dalam Pengiriman',
    'delivered': 'Terkirim',
    'cancelled': 'Dibatalkan'
  };
  
  return {
    success: true,
    tool: 'track_order',
    data: {
      order_id: order.id,
      product_name: order.productName,
      status: statusMap[order.status] || order.status,
      tracking_number: order.trackingNumber,
      courier: order.courier,
      estimated_delivery: order.estimatedDelivery,
      delivered_date: order.deliveredDate,
      timeline: order.timeline
    },
    message: `📦 Order ${order.id} - ${order.productName}\nStatus: ${statusMap[order.status]}\nKurir: ${order.courier} (${order.trackingNumber})\n${order.status === 'delivered' ? `Terkirim: ${order.deliveredDate}` : `Estimasi: ${order.estimatedDelivery}`}`
  };
}

/**
 * Execute check_warranty tool
 */
function executeCheckWarranty(params) {
  const { serial_number } = params;
  
  // Find warranty by serial number
  const warranty = warranties[serial_number];
  
  if (!warranty) {
    return {
      success: false,
      error: 'Serial number not found',
      message: `Serial Number "${serial_number}" tidak ditemukan. Pastikan SN sudah benar atau produk dibeli dari toko kami.`
    };
  }
  
  return {
    success: true,
    tool: 'check_warranty',
    data: {
      serial_number: warranty.serialNumber,
      product_name: warranty.productName,
      purchase_date: warranty.purchaseDate,
      warranty_period: warranty.warrantyPeriod,
      expiry_date: warranty.expiryDate,
      status: warranty.status,
      remaining_days: warranty.remainingDays,
      service_centers: warranty.serviceCenters
    },
    message: `🛡️ Garansi ${warranty.productName}\nSN: ${warranty.serialNumber}\nStatus: ${warranty.status === 'active' ? '✅ Aktif' : '❌ Expired'}\nMasa garansi: ${warranty.warrantyPeriod}\nBerlaku sampai: ${warranty.expiryDate} (${warranty.remainingDays} hari lagi)`
  };
}

/**
 * Execute search_products tool
 */
function executeSearchProducts(params) {
  const { keyword, category, min_price, max_price } = params;
  
  let results = Object.values(inventory);
  
  // Filter by category
  if (category) {
    results = results.filter(p => p.category.toLowerCase().includes(category.toLowerCase()));
  }
  
  // Filter by price range
  if (min_price !== undefined) {
    results = results.filter(p => p.price >= min_price);
  }
  if (max_price !== undefined) {
    results = results.filter(p => p.price <= max_price);
  }
  
  // Filter by keyword (name, brand, or id)
  if (keyword) {
    const term = keyword.toLowerCase();
    results = results.filter(p => 
      p.name.toLowerCase().includes(term) || 
      (p.brand && p.brand.toLowerCase().includes(term)) ||
      (p.specs && JSON.stringify(p.specs).toLowerCase().includes(term))
    );
  }
  
  // Sort by relevance (exact match first) or price
  // For high budgets with no min_price, show expensive products first
  if (max_price !== undefined && min_price === undefined) {
    results.sort((a, b) => b.price - a.price); // Descending - show most expensive
  } else {
    results.sort((a, b) => a.price - b.price); // Ascending - show cheapest
  }
  
  // Limit results
  let limitedResults = results.slice(0, 5);
  
  // --- SMART FALLBACK LOGIC ---
  // If no results specifically due to strict PRICE filter, try relaxing it
  let isFallback = false;
  if (limitedResults.length === 0 && max_price !== undefined) {
    // Relax price by 35%
    const relaxedMax = max_price * 1.35;
    
    let fallbackResults = Object.values(inventory);
    
    // Re-apply other filters
    if (category) {
      fallbackResults = fallbackResults.filter(p => p.category.toLowerCase().includes(category.toLowerCase()));
    }
    
    // Apply relaxed price
    if (min_price !== undefined) {
      fallbackResults = fallbackResults.filter(p => p.price >= min_price);
    }
    fallbackResults = fallbackResults.filter(p => p.price <= relaxedMax);
    
    // Apply keyword
    if (keyword) {
      const term = keyword.toLowerCase();
      fallbackResults = fallbackResults.filter(p => 
        p.name.toLowerCase().includes(term) || 
        (p.brand && p.brand.toLowerCase().includes(term))
      );
    }
    
    if (fallbackResults.length > 0) {
      // Sort by price DESCENDING - show most expensive alternatives for high budgets
      fallbackResults.sort((a, b) => b.price - a.price);
      limitedResults = fallbackResults.slice(0, 3); // Top 3 alternatives
      isFallback = true;
    }
  }
  // -----------------------------
  
  if (limitedResults.length === 0) {
    return {
      success: true,
      tool: 'search_products',
      data: {
        count: 0,
        products: []
      },
      message: 'Maaf, tidak ada produk yang cocok dengan kriteria pencarian Anda.'
    };
  }
  
  const resultList = limitedResults.map(p => 
    `• ${p.name} (Rp ${p.price.toLocaleString('id-ID')}) - Stok: ${p.stock}`
  ).join('\n');
  
  const headerMsg = isFallback 
    ? `⚠️ **Tidak ada yang pas Rp ${(max_price/1000000).toFixed(1)}jt**, tapi ini rekomendasi terdekat:` 
    : `🔍 Menemukan ${results.length} produk${results.length > 5 ? ' (menampilkan 5 terbaik)' : ''}:`;
    
  return {
    success: true,
    tool: 'search_products',
    data: {
      count: limitedResults.length,
      products: limitedResults,
      isFallback: isFallback,
      originalMaxPrice: max_price
    },
    message: `${headerMsg}\n${resultList}\n\nApakah ada yang ingin dicek detail spesifikasinya?`
  };
}

/**
 * Main executor function - routes to appropriate tool
 */
function executeTool(toolName, params) {
  try {
    switch(toolName) {
      case 'check_stock':
        return executeCheckStock(params);
      
      case 'track_order':
        return executeTrackOrder(params);
      
      case 'check_warranty':
        return executeCheckWarranty(params);
        
      case 'search_products':
        return executeSearchProducts(params);
      
      default:
        return {
          success: false,
          error: 'Unknown tool',
          message: `Tool "${toolName}" tidak dikenali.`
        };
    }
  } catch (error) {
    return {
      success: false,
      error: error.message,
      message: `Error executing tool: ${error.message}`
    };
  }
}

/**
 * Extract tool parameters from user message
 * This is a simplified version - in production would use NLP/LLM
 * @param {string} message - User message (already context-enhanced)
 * @param {string} toolName - Name of the tool
 * @param {array} history - Optional conversation history
 */
function extractToolParameters(message, toolName, history = []) {
  const lowerMessage = message.toLowerCase();
  
  if (toolName === 'search_products') {
    const params = {};
    
    // Extract price budget (e.g. "budget 3 juta", "under 5000000")
    // Simple regex for "juta"
    const jutaMatch = lowerMessage.match(/(\d+)\s*juta/);
    if (jutaMatch) {
      const amount = parseInt(jutaMatch[1]) * 1000000;
      if (lowerMessage.includes('atas') || lowerMessage.includes('min') || lowerMessage.includes('lebih')) {
        params.min_price = amount;
      } else {
        params.max_price = amount;
      }
    }
    
    // Extract category
    const categories = ['laptop', 'smartphone', 'hp', 'monitor', 'tablet', 'kamera', 'camera', 'keyboard', 'mouse', 'headphone', 'tws', 'watch', 'router'];
    for (const cat of categories) {
      if (lowerMessage.includes(cat)) {
        params.category = cat === 'hp' ? 'smartphone' : cat;
        break;
      }
    }
    
    // Extract keywords (processor, brand, specs)
    const processorMatch = lowerMessage.match(/\b(core\s*i[3579]|ryzen\s*[3579]|m[123]|intel|amd)\b/i);
    if (processorMatch) {
      params.keyword = (params.keyword || '') + ' ' + processorMatch[0];
    }
    
    // Use the whole message as keyword if no specific category/price found,
    // or just use common brand names as keywords
    const brands = ['asus', 'acer', 'lenovo', 'hp', 'dell', 'msi', 'apple', 'samsung', 'xiaomi', 'oppo', 'vivo', 'sony', 'canon', 'nikon', 'fujifilm'];
    for (const brand of brands) {
      if (lowerMessage.includes(brand)) {
        params.keyword = (params.keyword || '') + ' ' + brand;
        break;
      }
    }
    
    // Trim keyword
    if (params.keyword) {
      params.keyword = params.keyword.trim();
    }
    
    console.log('🔍 Search params extracted:', params);
    return params;
  }
  
  if (toolName === 'check_stock') {
    // Extract product name from message by removing common keywords
    let productQuery = lowerMessage
      .replace(/\b(cek|check|stok|stock|ada|masih|ready|tersedia|available|gak|tidak)\b/gi, '')
      .trim();
    
    // If query is too generic, try to extract brand + model
    const brands = ['asus', 'acer', 'lenovo', 'hp', 'dell', 'msi', 'apple', 'samsung', 'xiaomi', 'oppo', 'lg', 'sony'];
    let extractedProduct = null;
    
    // Try to find brand in the message
    for (const brand of brands) {
      if (productQuery.includes(brand)) {
        // Extract brand and surrounding words
        const brandIndex = productQuery.indexOf(brand);
        const wordsAfterBrand = productQuery.substring(brandIndex).split(' ').slice(0, 4).join(' ');
        extractedProduct = wordsAfterBrand;
        break;
      }
    }
    
    // Use extracted product or fallback to cleaned query
    const result = { product_id: extractedProduct || productQuery || message };
    console.log('🔍 Stock check params extracted:', result);
    return result;
  }
  
  if (toolName === 'track_order') {
    // Extract order ID (ORD-XXXXX pattern) or tracking number
    const orderMatch = message.match(/ORD-\d+/i);
    if (orderMatch) {
      return { order_id: orderMatch[0].toUpperCase() };
    }
    
    const trackingMatch = message.match(/(JNT|JNE|SICEPAT)\w+/i);
    if (trackingMatch) {
      // Find order by tracking number
      const trackingNum = trackingMatch[0];
      const order = Object.values(orders).find(o => o.trackingNumber === trackingNum);
      if (order) {
        return { order_id: order.id };
      }
    }
    
    return { order_id: 'unknown' };
  }
  
  if (toolName === 'check_warranty') {
    // Extract serial number pattern
    const snMatch = message.match(/SN[-:]?\s*(\w+)/i) || message.match(/\b([A-Z]{3}\d{3}[A-Z]{3})\b/);
    if (snMatch) {
      return { serial_number: snMatch[1] };
    }
    
    return { serial_number: 'unknown' };
  }
  
  return {};
}

module.exports = {
  executeTool,
  extractToolParameters
};
