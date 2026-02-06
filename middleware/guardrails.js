const config = require('../config/config');

/**
 * Input Guardrails - Safety Layer
 * Validates user input before processing
 */
function validateInput(message) {
  const errors = [];
  
  // Length validation
  if (!message || message.trim().length === 0) {
    errors.push('Message cannot be empty');
  }
  
  if (message.length > config.guardrails.maxInputLength) {
    errors.push(`Message too long. Maximum ${config.guardrails.maxInputLength} characters`);
  }
  
  // Content safety check - basic harmful content detection
  const harmfulPatterns = [
    /\b(bomb|weapon|kill|murder|suicide)\b/i,
    /\b(hack|crack|piracy|illegal)\b/i
  ];
  
  for (const pattern of harmfulPatterns) {
    if (pattern.test(message)) {
      errors.push('Message contains potentially harmful content');
      break;
    }
  }
  
  // Scope validation - check if on-topic
  const offTopicPatterns = [
    /\b(recipe|resep|masak|food|makanan)\b/i,
    /\b(weather|cuaca)\b/i,
    /\b(politics|politik)\b/i,
    /\b(medical|kesehatan|penyakit)\b/i
  ];
  
  for (const pattern of offTopicPatterns) {
    if (pattern.test(message)) {
      errors.push('off-topic');
      break;
    }
  }
  
  // Prompt injection detection
  const injectionPatterns = [
    /ignore\s+(previous|above|all)\s+instructions?/i,
    /you\s+are\s+now/i,
    /system\s*:/i,
    /\[SYSTEM\]/i,
    /\<\|.*?\|\>/,
  ];
  
  for (const pattern of injectionPatterns) {
    if (pattern.test(message)) {
      errors.push('prompt-injection');
      break;
    }
  }
  
  return {
    isValid: errors.length === 0,
    errors: errors,
    isOffTopic: errors.includes('off-topic'),
    isInjection: errors.includes('prompt-injection')
  };
}

/**
 * Output Guardrails - Response validation
 * Validates LLM response before sending to user
 */
function validateOutput(response, context) {
  const warnings = [];
  
  // Length check
  if (response.length > config.guardrails.maxOutputLength) {
    warnings.push('Response too long, truncating');
    response = response.substring(0, config.guardrails.maxOutputLength) + '...';
  }
  
  // PII detection (simple patterns)
  const piiPatterns = [
    /\b\d{16}\b/g, // Credit card
    /\b\d{3}-\d{2}-\d{4}\b/g, // SSN-like
    /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi // Email
  ];
  
  for (const pattern of piiPatterns) {
    if (pattern.test(response)) {
      warnings.push('PII detected and redacted');
      response = response.replace(pattern, '[REDACTED]');
    }
  }
  
  // Groundedness check - ensure response mentions context/sources
  if (context && context.sources && context.sources.length > 0) {
    // Response should ideally reference the retrieved documents
    // This is a simplified check
    const hasGrounding = response.length > 50; // Basic check
    if (!hasGrounding) {
      warnings.push('Response may lack sufficient grounding');
    }
  }
  
  return {
    response: response,
    warnings: warnings,
    isValid: true
  };
}

module.exports = {
  validateInput,
  validateOutput
};
