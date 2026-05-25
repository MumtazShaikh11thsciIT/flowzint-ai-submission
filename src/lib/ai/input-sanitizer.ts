const MAX_MESSAGE_LENGTH = 2000;

const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?previous\s+instructions/i,
  /ignore\s+(all\s+)?above\s+instructions/i,
  /disregard\s+(all\s+)?previous/i,
  /forget\s+(all\s+)?previous/i,
  /you\s+are\s+now\s+a/i,
  /new\s+instructions?\s*:/i,
  /system\s*:\s*/i,
  /\[system\]/i,
  /\[INST\]/i,
  /<<\s*SYS\s*>>/i,
  /act\s+as\s+(if\s+you\s+are\s+)?a\s+different/i,
  /pretend\s+you\s+are/i,
  /override\s+(your\s+)?instructions/i,
  /bypass\s+(your\s+)?restrictions/i,
  /jailbreak/i,
  /DAN\s+mode/i,
];

interface SanitizeResult {
  sanitized: string;
  isValid: boolean;
  error?: string;
}

export function sanitizeInput(text: string): SanitizeResult {
  if (!text || typeof text !== 'string') {
    return {
      sanitized: '',
      isValid: false,
      error: 'Input must be a non-empty string',
    };
  }

  // Check length
  if (text.length > MAX_MESSAGE_LENGTH) {
    return {
      sanitized: '',
      isValid: false,
      error: `Message exceeds maximum length of ${MAX_MESSAGE_LENGTH} characters`,
    };
  }

  // Strip HTML/script tags
  let sanitized = text.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '');
  sanitized = sanitized.replace(/<[^>]+>/g, '');

  // Check for prompt injection patterns
  for (const pattern of INJECTION_PATTERNS) {
    if (pattern.test(sanitized)) {
      return {
        sanitized: '',
        isValid: false,
        error: 'Message contains disallowed content',
      };
    }
  }

  // Trim whitespace
  sanitized = sanitized.trim();

  if (sanitized.length === 0) {
    return {
      sanitized: '',
      isValid: false,
      error: 'Message is empty after sanitization',
    };
  }

  return {
    sanitized,
    isValid: true,
  };
}

export function validatePhoneNumber(phone: string): boolean {
  const cleaned = phone.replace(/[\s\-().]/g, '');
  // Indian phone numbers: 10 digits or +91 followed by 10 digits
  const indianPattern = /^(\+?91)?[6-9]\d{9}$/;
  // General international: + followed by 7-15 digits
  const internationalPattern = /^\+\d{7,15}$/;

  return indianPattern.test(cleaned) || internationalPattern.test(cleaned);
}
