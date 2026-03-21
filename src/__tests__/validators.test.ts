import { describe, it, expect } from 'vitest';
import {
  validatePrice,
  validateQuantity,
  validateTags,
  validateDescription,
  validateState
} from '../validators.js';

describe('Validators', () => {
  describe('validatePrice', () => {
    it('accepts positive numbers', () => {
      const result = validatePrice('19.99');
      expect(result.valid).toBe(true);
    });

    it('rejects zero or negative', () => {
      const result = validatePrice('-5');
      expect(result.valid).toBe(false);
      expect(result.error).toContain('positive');
    });

    it('rejects non-numeric', () => {
      const result = validatePrice('abc');
      expect(result.valid).toBe(false);
    });
  });

  describe('validateQuantity', () => {
    it('accepts non-negative integers', () => {
      const result = validateQuantity('5');
      expect(result.valid).toBe(true);
    });

    it('rejects negative', () => {
      const result = validateQuantity('-1');
      expect(result.valid).toBe(false);
    });
  });

  describe('validateTags', () => {
    it('parses comma-separated tags', () => {
      const result = validateTags('vintage,handmade,art');
      expect(result.valid).toBe(true);
      expect(result.parsed).toEqual(['vintage', 'handmade', 'art']);
    });

    it('rejects more than 13 tags', () => {
      const result = validateTags('a,b,c,d,e,f,g,h,i,j,k,l,m,n');
      expect(result.valid).toBe(false);
    });

    it('rejects duplicates', () => {
      const result = validateTags('art,vintage,art');
      expect(result.valid).toBe(false);
    });
  });

  describe('validateDescription', () => {
    it('accepts non-empty strings', () => {
      const result = validateDescription('A nice listing');
      expect(result.valid).toBe(true);
    });

    it('rejects empty or whitespace-only', () => {
      const result = validateDescription('   ');
      expect(result.valid).toBe(false);
    });
  });

  describe('validateState', () => {
    it('accepts valid states', () => {
      expect(validateState('active').valid).toBe(true);
      expect(validateState('inactive').valid).toBe(true);
      expect(validateState('draft').valid).toBe(true);
    });

    it('rejects invalid states', () => {
      const result = validateState('pending');
      expect(result.valid).toBe(false);
    });
  });
});
