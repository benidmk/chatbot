/**
 * Tool Definitions for AI Agent
 * Functions that can be called to interact with real-time data
 */

const tools = {
  check_stock: {
    name: 'check_stock',
    description: 'Check product availability and stock levels in inventory',
    parameters: {
      type: 'object',
      properties: {
        product_id: {
          type: 'string',
          description: 'Product ID or product name to check stock for'
        }
      },
      required: ['product_id']
    }
  },
  
  track_order: {
    name: 'track_order',
    description: 'Track order status and shipping information',
    parameters: {
      type: 'object',
      properties: {
        order_id: {
          type: 'string',
          description: 'Order ID (format: ORD-XXXXX) or tracking number'
        }
      },
      required: ['order_id']
    }
  },
  
  check_warranty: {
    name: 'check_warranty',
    description: 'Check warranty status and get service center information',
    parameters: {
      type: 'object',
      properties: {
        serial_number: {
          type: 'string',
          description: 'Product serial number (SN)'
        }
      },
      required: ['serial_number']
    }
  },

  search_products: {
    name: 'search_products',
    description: 'Search for products based on keywords, category, or price range. Use this for recommendations or finding specific products.',
    parameters: {
      type: 'object',
      properties: {
        keyword: {
          type: 'string',
          description: 'Search term for product name (e.g., "ASUS", "iPhone", "Gaming")'
        },
        category: {
          type: 'string',
          description: 'Product category (e.g., "laptop", "smartphone", "monitor", "headphone")'
        },
        min_price: {
          type: 'number',
          description: 'Minimum price filter'
        },
        max_price: {
          type: 'number',
          description: 'Maximum price filter'
        }
      },
      required: []
    }
  }
};

/**
 * Get tool by name
 */
function getTool(toolName) {
  return tools[toolName] || null;
}

/**
 * Get all available tools
 */
function getAllTools() {
  return Object.values(tools);
}

module.exports = {
  tools,
  getTool,
  getAllTools
};
