import { ValidationResult } from './types.js';

/**
 * Valid carrier names for shipment tracking.
 * @public
 */
export const VALID_CARRIERS = ['USPS', 'UPS', 'FedEx', 'DHL', 'Etsy'] as const;

/**
 * Helper to validate positive integer values.
 * @internal
 */
function validatePositiveInteger(value: unknown, fieldName: string): ValidationResult {
  const parsed = typeof value === 'string' ? parseInt(value, 10) : value;

  if (!Number.isInteger(parsed) || (parsed as number) <= 0) {
    return {
      valid: false,
      error: `${fieldName} must be a positive integer`,
    };
  }

  return {
    valid: true,
    parsed: parsed as number,
  };
}

export function validateReceiptId(value: unknown): ValidationResult {
  return validatePositiveInteger(value, 'Receipt ID');
}

export function validateShipmentId(value: unknown): ValidationResult {
  return validatePositiveInteger(value, 'Shipment ID');
}

export function validateTrackingNumber(value: unknown): ValidationResult {
  if (typeof value !== 'string') {
    return {
      valid: false,
      error: 'Tracking number is required',
    };
  }

  const trimmed = value.trim();

  if (!trimmed) {
    return {
      valid: false,
      error: 'Tracking number is required',
    };
  }

  return {
    valid: true,
    parsed: trimmed,
  };
}

export function validateCarrierName(value: unknown): ValidationResult {
  if (typeof value !== 'string') {
    return {
      valid: false,
      error: 'Carrier name must be a string',
    };
  }

  if (!VALID_CARRIERS.includes(value as any)) {
    return {
      valid: false,
      error: `Carrier must be one of: ${VALID_CARRIERS.join(', ')}`,
    };
  }

  return {
    valid: true,
    parsed: value,
  };
}
