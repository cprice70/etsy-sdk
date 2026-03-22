import { describe, it, expect } from 'vitest';
import {
  validateReceiptId,
  validateShipmentId,
  validateTrackingNumber,
  validateCarrierName,
} from '../../validators/receipt.js';

describe('Receipt Validators', () => {
  describe('validateReceiptId', () => {
    it('accepts positive integers', () => {
      const result = validateReceiptId(12345);
      expect(result.valid).toBe(true);
      expect(result.parsed).toBe(12345);
    });

    it('accepts string numbers', () => {
      const result = validateReceiptId('12345');
      expect(result.valid).toBe(true);
      expect(result.parsed).toBe(12345);
    });

    it('rejects zero', () => {
      const result = validateReceiptId(0);
      expect(result.valid).toBe(false);
      expect(result.error).toContain('must be a positive integer');
    });

    it('rejects negative numbers', () => {
      const result = validateReceiptId(-1);
      expect(result.valid).toBe(false);
      expect(result.error).toContain('must be a positive integer');
    });

    it('rejects non-numeric strings', () => {
      const result = validateReceiptId('abc');
      expect(result.valid).toBe(false);
      expect(result.error).toContain('must be a positive integer');
    });
  });

  describe('validateShipmentId', () => {
    it('accepts positive integers', () => {
      const result = validateShipmentId(67890);
      expect(result.valid).toBe(true);
      expect(result.parsed).toBe(67890);
    });

    it('rejects zero', () => {
      const result = validateShipmentId(0);
      expect(result.valid).toBe(false);
    });
  });

  describe('validateTrackingNumber', () => {
    it('accepts valid tracking numbers', () => {
      const result = validateTrackingNumber('1Z999AA10123456784');
      expect(result.valid).toBe(true);
      expect(result.parsed).toBe('1Z999AA10123456784');
    });

    it('accepts numbers with special chars', () => {
      const result = validateTrackingNumber('9400111899223456789012');
      expect(result.valid).toBe(true);
    });

    it('rejects empty string', () => {
      const result = validateTrackingNumber('');
      expect(result.valid).toBe(false);
      expect(result.error).toContain('required');
    });

    it('rejects whitespace-only', () => {
      const result = validateTrackingNumber('   ');
      expect(result.valid).toBe(false);
    });

    it('trims whitespace', () => {
      const result = validateTrackingNumber('  ABC123  ');
      expect(result.valid).toBe(true);
      expect(result.parsed).toBe('ABC123');
    });
  });

  describe('validateCarrierName', () => {
    it('accepts known carriers', () => {
      const validCarriers = ['USPS', 'UPS', 'FedEx', 'DHL', 'Etsy'];
      validCarriers.forEach(carrier => {
        const result = validateCarrierName(carrier);
        expect(result.valid).toBe(true);
      });
    });

    it('rejects unknown carrier', () => {
      const result = validateCarrierName('UnknownCo');
      expect(result.valid).toBe(false);
      expect(result.error).toContain('must be one of');
    });

    it('rejects empty string', () => {
      const result = validateCarrierName('');
      expect(result.valid).toBe(false);
    });

    it('is case-sensitive', () => {
      const result = validateCarrierName('usps');
      expect(result.valid).toBe(false);
    });
  });
});
