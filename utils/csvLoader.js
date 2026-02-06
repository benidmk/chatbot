/**
 * CSV Loader Utility
 * Loads data from CSV files and converts to JavaScript objects
 */

const fs = require('fs');
const path = require('path');

/**
 * Parse CSV file to array of objects
 * @param {string} filePath - Path to CSV file
 * @returns {Array} Array of objects with CSV data
 */
function loadCSV(filePath) {
  try {
    const fileContent = fs.readFileSync(filePath, 'utf-8');
    const lines = fileContent.split('\n').filter(line => line.trim());
    
    if (lines.length === 0) {
      return [];
    }
    
    // First line is header
    const headers = lines[0].split(',').map(h => h.trim());
    
    // Parse remaining lines
    const data = [];
    for (let i = 1; i < lines.length; i++) {
      const values = parseCSVLine(lines[i]);
      
      // Pad missing values with empty strings instead of skipping
      if (values.length !== headers.length) {
        console.warn(`Warning: Line ${i + 1} has ${values.length} values but expected ${headers.length}. Padding with empty values.`);
        
        // Pad with empty strings to match header length
        while (values.length < headers.length) {
          values.push('');
        }
        
        // Truncate if too many values
        if (values.length > headers.length) {
          values.length = headers.length;
        }
      }
      
      const obj = {};
      headers.forEach((header, index) => {
        obj[header] = values[index];
      });
      
      data.push(obj);
    }
    
    return data;
  } catch (error) {
    console.error(`Error loading CSV from ${filePath}:`, error.message);
    return [];
  }
}

/**
 * Parse a single CSV line handling quoted values
 * @param {string} line - CSV line to parse
 * @returns {Array} Array of values
 */
function parseCSVLine(line) {
  const values = [];
  let currentValue = '';
  let insideQuotes = false;
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    
    if (char === '"') {
      insideQuotes = !insideQuotes;
    } else if (char === ',' && !insideQuotes) {
      values.push(currentValue.trim());
      currentValue = '';
    } else {
      currentValue += char;
    }
  }
  
  // Push the last value
  values.push(currentValue.trim());
  
  return values;
}

/**
 * Convert product CSV data to inventory format
 * @param {Array} csvData - Array of product objects from CSV
 * @returns {Object} Inventory object keyed by product_id
 */
function convertProductsToInventory(csvData) {
  const inventory = {};
  
  csvData.forEach(product => {
    const id = product.product_id;
    
    // Build specs object (only include non-empty values)
    const specs = {};
    if (product.processor) specs.processor = product.processor;
    if (product.ram) specs.ram = product.ram;
    if (product.storage) specs.storage = product.storage;
    if (product.gpu) specs.gpu = product.gpu;
    if (product.display) specs.display = product.display;
    if (product.battery) specs.battery = product.battery;
    if (product.camera) specs.camera = product.camera;
    if (product.weight) specs.weight = product.weight;
    
    inventory[id] = {
      id: id,
      name: product.name,
      category: product.category,
      brand: product.brand,
      stock: parseInt(product.stock) || 0,
      price: parseInt(product.price) || 0,
      specs: Object.keys(specs).length > 0 ? specs : null,
      warrantyMonths: parseInt(product.warranty_months) || 12
    };
  });
  
  return inventory;
}

/**
 * Convert order CSV data to orders format
 * @param {Array} csvData - Array of order objects from CSV
 * @returns {Object} Orders object keyed by order_id
 */
function convertCSVToOrders(csvData) {
  const orders = {};
  
  csvData.forEach(order => {
    const timeline = [];
    
    // Build timeline based on status
    if (order.order_date) {
      timeline.push({ date: order.order_date, status: 'Order confirmed', location: 'System' });
    }
    
    if (order.status === 'in_transit' || order.status === 'delivered') {
      // Add picked up event (1 day after order)
      const pickupDate = addDays(order.order_date, 1);
      timeline.push({ date: pickupDate, status: 'Picked up', location: order.courier });
      
      // Add in transit event (2 days after order)
      const transitDate = addDays(order.order_date, 2);
      timeline.push({ date: transitDate, status: 'In transit', location: 'Distribution Center' });
    }
    
    if (order.status === 'delivered' && order.delivered_date) {
      timeline.push({ date: order.delivered_date, status: 'Delivered', location: 'Customer' });
    }
    
    orders[order.order_id] = {
      id: order.order_id,
      productId: order.product_id,
      productName: order.product_name,
      customerName: order.customer_name,
      customerEmail: order.customer_email,
      orderDate: order.order_date,
      status: order.status,
      trackingNumber: order.tracking_number,
      courier: order.courier,
      estimatedDelivery: order.estimated_delivery,
      deliveredDate: order.delivered_date || null,
      totalAmount: parseInt(order.total_amount) || 0,
      paymentMethod: order.payment_method,
      shippingAddress: order.shipping_address,
      timeline: timeline
    };
  });
  
  return orders;
}

/**
 * Convert warranty CSV data to warranties format
 * @param {Array} csvData - Array of warranty objects from CSV
 * @returns {Object} Warranties object keyed by serial_number
 */
function convertCSVToWarranties(csvData) {
  const warranties = {};
  
  csvData.forEach(warranty => {
    warranties[warranty.serial_number] = {
      serialNumber: warranty.serial_number,
      productId: warranty.product_id,
      productName: warranty.product_name,
      customerName: warranty.customer_name,
      purchaseDate: warranty.purchase_date,
      warrantyPeriod: `${warranty.warranty_period_months} months`,
      expiryDate: warranty.expiry_date,
      status: warranty.status,
      remainingDays: parseInt(warranty.remaining_days) || 0,
      serviceCenter: {
        name: warranty.service_center,
        phone: warranty.service_phone,
        address: warranty.service_address
      },
      notes: warranty.notes || ''
    };
  });
  
  return warranties;
}

/**
 * Helper: Add days to a date string (YYYY-MM-DD format)
 */
function addDays(dateString, days) {
  const date = new Date(dateString);
  date.setDate(date.getDate() + days);
  return date.toISOString().split('T')[0];
}

/**
 * Load all data from CSV files
 * @param {string} dataDir - Path to data directory
 * @returns {Object} Object containing inventory, orders, and warranties
 */
function loadAllData(dataDir) {
  const productsPath = path.join(dataDir, 'products.csv');
  const ordersPath = path.join(dataDir, 'orders.csv');
  const warrantiesPath = path.join(dataDir, 'warranties.csv');
  
  console.log('📂 Loading data from CSV files...');
  
  const productsCSV = loadCSV(productsPath);
  const ordersCSV = loadCSV(ordersPath);
  const warrantiesCSV = loadCSV(warrantiesPath);
  
  console.log(`   ✓ Loaded ${productsCSV.length} products`);
  console.log(`   ✓ Loaded ${ordersCSV.length} orders`);
  console.log(`   ✓ Loaded ${warrantiesCSV.length} warranties`);
  console.log(`   📊 Total data entries: ${productsCSV.length + ordersCSV.length + warrantiesCSV.length}`);
  
  return {
    inventory: convertProductsToInventory(productsCSV),
    orders: convertCSVToOrders(ordersCSV),
    warranties: convertCSVToWarranties(warrantiesCSV)
  };
}

module.exports = {
  loadCSV,
  parseCSVLine,
  convertProductsToInventory,
  convertCSVToOrders,
  convertCSVToWarranties,
  loadAllData
};
