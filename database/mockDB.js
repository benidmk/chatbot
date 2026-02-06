/**
 * Mock Database for Inventory, Orders, and Warranty
 * Now loads from CSV files (500+ entries) with fallback to hardcoded data
 */

const path = require('path');
const csvLoader = require('../utils/csvLoader');

// Attempt to load data from CSV files
const dataDir = path.join(__dirname, '..', 'data');
let csvData = null;

try {
  csvData = csvLoader.loadAllData(dataDir);
  console.log('✅ Successfully loaded CSV data');
} catch (error) {
  console.warn('⚠️  Could not load CSV files, using fallback hardcoded data');
  console.warn('   Error:', error.message);
}

// Fallback hardcoded data (for development/testing)

// Product inventory with stock levels
const inventory = {
  'laptop-asus-tuf-f15': {
    id: 'laptop-asus-tuf-f15',
    name: 'ASUS TUF Gaming F15',
    category: 'laptop',
    stock: 3,
    price: 14999000,
    specs: {
      processor: 'Intel Core i7-12700H',
      ram: '16GB DDR5',
      storage: '512GB NVMe SSD',
      gpu: 'NVIDIA RTX 4060 8GB',
      display: '15.6" FHD 144Hz'
    }
  },
  'laptop-acer-predator': {
    id: 'laptop-acer-predator',
    name: 'Acer Predator Helios 300',
    category: 'laptop',
    stock: 0,
    price: 18999000,
    specs: {
      processor: 'Intel Core i7-13700H',
      ram: '16GB DDR5',
      storage: '1TB NVMe SSD',
      gpu: 'NVIDIA RTX 4070 8GB',
      display: '15.6" QHD 165Hz'
    }
  },
  'monitor-lg-27': {
    id: 'monitor-lg-27',
    name: 'LG 27" UltraGear Gaming Monitor',
    category: 'monitor',
    stock: 7,
    price: 4599000,
    specs: {
      size: '27 inch',
      resolution: '2560x1440 (QHD)',
      refreshRate: '165Hz',
      panel: 'IPS',
      responseTime: '1ms'
    }
  },
  'laptop-lenovo-ideapad': {
    id: 'laptop-lenovo-ideapad',
    name: 'Lenovo IdeaPad Gaming 3',
    category: 'laptop',
    stock: 5,
    price: 11999000,
    specs: {
      processor: 'AMD Ryzen 5 7535HS',
      ram: '16GB DDR5',
      storage: '512GB SSD',
      gpu: 'NVIDIA RTX 3050 4GB',
      display: '15.6" FHD 120Hz'
    }
  }
};

// Order tracking database
const orders = {
  'ORD-12345': {
    id: 'ORD-12345',
    productId: 'laptop-asus-tuf-f15',
    productName: 'ASUS TUF Gaming F15',
    status: 'in_transit',
    trackingNumber: 'JNT1234567890',
    courier: 'J&T Express',
    estimatedDelivery: '2026-01-30',
    timeline: [
      { date: '2026-01-25', status: 'Order confirmed', location: 'Jakarta' },
      { date: '2026-01-26', status: 'Picked up by courier', location: 'Jakarta' },
      { date: '2026-01-27', status: 'In transit', location: 'Bandung' },
      { date: '2026-01-28', status: 'Out for delivery', location: 'Bandung' }
    ]
  },
  'ORD-67890': {
    id: 'ORD-67890',
    productId: 'monitor-lg-27',
    productName: 'LG 27" UltraGear',
    status: 'delivered',
    trackingNumber: 'JNE9876543210',
    courier: 'JNE',
    estimatedDelivery: '2026-01-26',
    deliveredDate: '2026-01-26',
    timeline: [
      { date: '2026-01-23', status: 'Order confirmed', location: 'Jakarta' },
      { date: '2026-01-24', status: 'Picked up by courier', location: 'Jakarta' },
      { date: '2026-01-25', status: 'In transit', location: 'Surabaya' },
      { date: '2026-01-26', status: 'Delivered', location: 'Surabaya' }
    ]
  }
};

// Warranty database
const warranties = {
  'ABC123XYZ': {
    serialNumber: 'ABC123XYZ',
    productId: 'laptop-asus-tuf-f15',
    productName: 'ASUS TUF Gaming F15',
    purchaseDate: '2025-06-15',
    warrantyPeriod: '2 years',
    expiryDate: '2027-06-15',
    status: 'active',
    remainingDays: 504,
    serviceCenters: [
      { name: 'ASUS Service Center Jakarta', address: 'Jl. Sudirman No. 123, Jakarta', phone: '021-1234567' },
      { name: 'ASUS Service Center Bandung', address: 'Jl. Asia Afrika No. 45, Bandung', phone: '022-7654321' }
    ]
  },
  'XYZ789ABC': {
    serialNumber: 'XYZ789ABC',
    productId: 'monitor-lg-27',
    productName: 'LG 27" UltraGear',
    purchaseDate: '2024-03-10',
    warrantyPeriod: '3 years',
    expiryDate: '2027-03-10',
    status: 'active',
    remainingDays: 406,
    serviceCenters: [
      { name: 'LG Service Center Jakarta', address: 'Jl. Gatot Subroto No. 88, Jakarta', phone: '021-9876543' }
    ]
  }
};

// Export data (use CSV data if available, otherwise use fallback)
module.exports = {
  inventory: csvData ? csvData.inventory : inventory,
  orders: csvData ? csvData.orders : orders,
  warranties: csvData ? csvData.warranties : warranties,
  
  /**
   * Get data statistics
   */
  getStats: function() {
    const inv = csvData ? csvData.inventory : inventory;
    const ord = csvData ? csvData.orders : orders;
    const war = csvData ? csvData.warranties : warranties;
    
    return {
      totalProducts: Object.keys(inv).length,
      totalOrders: Object.keys(ord).length,
      totalWarranties: Object.keys(war).length,
      total: Object.keys(inv).length + Object.keys(ord).length + Object.keys(war).length,
      dataSource: csvData ? 'CSV' : 'Hardcoded'
    };
  }
};
