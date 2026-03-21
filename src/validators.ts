export interface ValidationResult {
  valid: boolean;
  error?: string;
  parsed?: unknown;
}

export function validatePrice(price: string): ValidationResult {
  const num = parseFloat(price);
  if (isNaN(num) || num <= 0) {
    return {
      valid: false,
      error: 'Invalid price: must be a positive number (e.g. 19.99)'
    };
  }
  return { valid: true };
}

export function validateQuantity(quantity: string): ValidationResult {
  const num = parseInt(quantity, 10);
  if (isNaN(num) || num < 0) {
    return {
      valid: false,
      error: 'Invalid quantity: must be a non-negative integer'
    };
  }
  return { valid: true };
}

export function validateTags(tags: string): ValidationResult & { parsed?: string[] } {
  const tagArray = tags
    .split(',')
    .map(tag => tag.trim())
    .filter(tag => tag.length > 0);

  if (tagArray.length === 0) {
    return {
      valid: false,
      error: 'Invalid tags: cannot be empty'
    };
  }

  if (tagArray.length > 13) {
    return {
      valid: false,
      error: 'Invalid tags: maximum 13 tags allowed'
    };
  }

  const uniqueTags = new Set(tagArray);
  if (uniqueTags.size !== tagArray.length) {
    return {
      valid: false,
      error: 'Invalid tags: duplicate tags found'
    };
  }

  return { valid: true, parsed: tagArray };
}

export function validateDescription(description: string): ValidationResult {
  const trimmed = description.trim();
  if (!trimmed) {
    return {
      valid: false,
      error: 'Invalid description: cannot be empty or whitespace-only'
    };
  }
  return { valid: true };
}

export function validateState(state: string): ValidationResult {
  const validStates = ['active', 'inactive', 'draft'];
  if (!validStates.includes(state)) {
    return {
      valid: false,
      error: 'Invalid state: must be active, inactive, or draft'
    };
  }
  return { valid: true };
}
