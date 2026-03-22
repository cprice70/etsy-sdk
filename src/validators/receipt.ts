import { ValidationResult } from './types.js';

export function validateReceiptId(value: unknown): ValidationResult {
  const parsed = typeof value === 'string' ? parseInt(value, 10) : value;

  if (!Number.isInteger(parsed) || (parsed as number) <= 0) {
    return {
      valid: false,
      error: 'Receipt ID must be a positive integer',
    };
  }

  return {
    valid: true,
    parsed: parsed as number,
  };
}

export function validateShipmentId(value: unknown): ValidationResult {
  const parsed = typeof value === 'string' ? parseInt(value, 10) : value;

  if (!Number.isInteger(parsed) || (parsed as number) <= 0) {
    return {
      valid: false,
      error: 'Shipment ID must be a positive integer',
    };
  }

  return {
    valid: true,
    parsed: parsed as number,
  };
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
  const validCarriers = ['USPS', 'UPS', 'FedEx', 'DHL', 'Etsy'];

  if (typeof value !== 'string') {
    return {
      valid: false,
      error: 'Carrier name must be a string',
    };
  }

  if (!validCarriers.includes(value)) {
    return {
      valid: false,
      error: `Carrier must be one of: ${validCarriers.join(', ')}`,
    };
  }

  return {
    valid: true,
    parsed: value,
  };
}
