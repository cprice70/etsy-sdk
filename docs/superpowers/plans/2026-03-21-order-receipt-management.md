# Order/Receipt Management Phase 1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add receipt and shipment management capabilities to @cprice70/etsy-sdk, enabling CLI and MCP server to retrieve orders, manage shipments, and track transactions.

**Architecture:** Receipt/shipment operations are integrated directly into EtsyClient with dedicated validator functions. Receipt types extend base interfaces with specific receipt fields. Validators follow the existing ValidationResult pattern (valid: boolean, error?: string, parsed?: unknown). All methods are GET/POST to Etsy API endpoints under /application/shops/{shopId}/receipts/.

**Tech Stack:** TypeScript, Vitest, EtsyClient, Etsy Open API v3

---

## File Structure

**Creating:**
- `src/validators/receipt.ts` - Receipt/shipment field validators
- `src/types/receipt.ts` - Receipt, Shipment, Transaction, ShipmentTrackingCode interfaces
- `src/__tests__/validators/receipt.test.ts` - Receipt validator tests
- `src/__tests__/client/receipt.test.ts` - EtsyClient receipt method tests

**Modifying:**
- `src/client.ts` - Add receipt/shipment methods to EtsyClient
- `src/index.ts` - Export validators and types
- `src/__tests__/client.test.ts` - Add receipt method tests

---

### Task 1: Create Receipt Validators

**Files:**
- Create: `src/validators/receipt.ts`
- Test: `src/__tests__/validators/receipt.test.ts`
- Modify: `src/index.ts` (export validators at end)

Receipt validators handle common validation scenarios for receipt-related data. These follow the same ValidationResult pattern as existing validators.

- [ ] **Step 1: Write failing tests for receipt validators**

Create `src/__tests__/validators/receipt.test.ts`:

```typescript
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
```

Run: `npm test src/__tests__/validators/receipt.test.ts`
Expected: FAIL - "validateReceiptId is not defined"

- [ ] **Step 2: Implement receipt validators**

Create `src/validators/receipt.ts`:

```typescript
import { ValidationResult } from './types.js';

export function validateReceiptId(value: unknown): ValidationResult {
  const parsed = typeof value === 'string' ? parseInt(value, 10) : value;

  if (!Number.isInteger(parsed) || parsed <= 0) {
    return {
      valid: false,
      error: 'Receipt ID must be a positive integer',
    };
  }

  return {
    valid: true,
    parsed,
  };
}

export function validateShipmentId(value: unknown): ValidationResult {
  const parsed = typeof value === 'string' ? parseInt(value, 10) : value;

  if (!Number.isInteger(parsed) || parsed <= 0) {
    return {
      valid: false,
      error: 'Shipment ID must be a positive integer',
    };
  }

  return {
    valid: true,
    parsed,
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
```

- [ ] **Step 3: Run tests to verify they pass**

Run: `npm test src/__tests__/validators/receipt.test.ts`
Expected: PASS (all tests passing)

- [ ] **Step 4: Commit**

```bash
git add src/validators/receipt.ts src/__tests__/validators/receipt.test.ts
git commit -m "feat: add receipt and shipment validators"
```

---

### Task 2: Create Receipt and Shipment Types

**Files:**
- Create: `src/types/receipt.ts`
- Modify: `src/types.ts` (add re-exports)

Receipt types follow the existing pattern: base interface with flexible [key: string]: unknown for additional Etsy API fields.

- [ ] **Step 1: Create receipt types file**

Create `src/types/receipt.ts`:

```typescript
/**
 * Shipment tracking code for a receipt.
 * Part of a Shipment when tracking is provided.
 */
export interface ShipmentTrackingCode {
  tracking_code?: string;
  tracking_number?: string;
  carrier_name?: string;
  [key: string]: unknown;
}

/**
 * Shipment information for a receipt.
 * Associated with a receipt to track package delivery.
 */
export interface Shipment {
  shipment_id?: number;
  receipt_id?: number;
  tracking_code?: ShipmentTrackingCode;
  created_timestamp?: number;
  updated_timestamp?: number;
  [key: string]: unknown;
}

/**
 * Transaction details within a receipt.
 * Represents a line item in an order.
 */
export interface Transaction {
  transaction_id?: number;
  title?: string;
  description?: string;
  seller_user_id?: number;
  buyer_user_id?: number;
  create_timestamp?: number;
  created_timestamp?: number;
  price?: number;
  currency_code?: string;
  quantity?: number;
  tags?: string[];
  [key: string]: unknown;
}

/**
 * Receipt for an order sold through Etsy.
 * Contains transaction details and shipment tracking.
 */
export interface Receipt {
  receipt_id: number;
  order_id?: number;
  seller_user_id?: number;
  buyer_user_id?: number;
  name?: string;
  first_line?: string;
  second_line?: string;
  city?: string;
  state?: string;
  zip?: string;
  country_id?: number;
  country_iso?: string;
  country_name?: string;
  formatted_address?: string;
  created_timestamp?: number;
  updated_timestamp?: number;
  transactions?: Transaction[];
  shipments?: Shipment[];
  [key: string]: unknown;
}
```

- [ ] **Step 2: Update types.ts to re-export receipt types**

Modify `src/types.ts` to add these exports:

```typescript
export type { Receipt, Shipment, Transaction, ShipmentTrackingCode } from './receipt.js';
```

(Add to existing re-exports from other type files)

- [ ] **Step 3: Verify exports**

Run: `npx tsc --noEmit`
Expected: PASS with no type errors

- [ ] **Step 4: Commit**

```bash
git add src/types/receipt.ts src/types.ts
git commit -m "feat: add receipt, shipment, and transaction types"
```

---

### Task 3: Add Receipt Retrieval Methods to EtsyClient

**Files:**
- Modify: `src/client.ts` (add methods)
- Test: `src/__tests__/client/receipt.test.ts` (new file)

These methods retrieve receipt and transaction data from the Etsy API using existing HTTP client infrastructure.

- [ ] **Step 1: Write failing tests for receipt retrieval**

Create `src/__tests__/client/receipt.test.ts`:

```typescript
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { EtsyClient } from '../../client.js';

describe('EtsyClient Receipt Methods', () => {
  let client: EtsyClient;
  const mockConfig = {
    clientId: 'test-client',
    apiKey: 'test-key:test-secret',
    accessToken: 'test-token',
  };

  beforeEach(() => {
    client = new EtsyClient(mockConfig);
  });

  describe('getShopReceipts', () => {
    it('retrieves receipts for a shop', async () => {
      const mockReceipts = {
        results: [
          { receipt_id: 1, order_id: 100, created_timestamp: 1000 },
          { receipt_id: 2, order_id: 101, created_timestamp: 2000 },
        ],
      };

      vi.spyOn(client, 'call').mockResolvedValue(mockReceipts);

      const result = await client.getShopReceipts(1);

      expect(result).toEqual(mockReceipts.results);
      expect(client.call).toHaveBeenCalledWith('GET', '/application/shops/1/receipts');
    });

    it('accepts optional pagination options', async () => {
      vi.spyOn(client, 'call').mockResolvedValue({ results: [] });

      await client.getShopReceipts(1, { limit: 25, offset: 50 });

      expect(client.call).toHaveBeenCalledWith('GET', '/application/shops/1/receipts', {
        query: { limit: 25, offset: 50 },
      });
    });

    it('handles empty results', async () => {
      vi.spyOn(client, 'call').mockResolvedValue({ results: [] });

      const result = await client.getShopReceipts(1);

      expect(result).toEqual([]);
    });
  });

  describe('getReceipt', () => {
    it('retrieves a specific receipt', async () => {
      const mockReceipt = {
        receipt_id: 123,
        order_id: 456,
        transactions: [
          { transaction_id: 1, title: 'Item', price: 29.99 },
        ],
      };

      vi.spyOn(client, 'call').mockResolvedValue(mockReceipt);

      const result = await client.getReceipt(1, 123);

      expect(result).toEqual(mockReceipt);
      expect(client.call).toHaveBeenCalledWith('GET', '/application/shops/1/receipts/123');
    });
  });

  describe('getShopReceiptTransactions', () => {
    it('retrieves transactions for a receipt', async () => {
      const mockTransactions = {
        results: [
          { transaction_id: 1, title: 'Widget', price: 19.99 },
        ],
      };

      vi.spyOn(client, 'call').mockResolvedValue(mockTransactions);

      const result = await client.getShopReceiptTransactions(1, 123);

      expect(result).toEqual(mockTransactions.results);
      expect(client.call).toHaveBeenCalledWith('GET', '/application/shops/1/receipts/123/transactions');
    });
  });
});
```

Run: `npm test src/__tests__/client/receipt.test.ts`
Expected: FAIL - "getShopReceipts is not a function"

- [ ] **Step 2: Add receipt retrieval methods to EtsyClient**

Modify `src/client.ts` to add these methods to the EtsyClient class:

```typescript
/**
 * Retrieve all receipts for a shop.
 * @param shopId Shop ID
 * @param options Optional pagination options (limit, offset)
 * @returns Array of receipts
 */
async getShopReceipts(shopId: number, options?: { limit?: number; offset?: number }) {
  const response = await this.call('GET', `/application/shops/${shopId}/receipts`, {
    query: options,
  });
  return response.results || [];
}

/**
 * Retrieve a specific receipt for a shop.
 * @param shopId Shop ID
 * @param receiptId Receipt ID
 * @returns Receipt object with transactions and shipments
 */
async getReceipt(shopId: number, receiptId: number) {
  return this.call('GET', `/application/shops/${shopId}/receipts/${receiptId}`);
}

/**
 * Retrieve transactions for a specific receipt.
 * @param shopId Shop ID
 * @param receiptId Receipt ID
 * @returns Array of transaction objects
 */
async getShopReceiptTransactions(shopId: number, receiptId: number) {
  const response = await this.call('GET', `/application/shops/${shopId}/receipts/${receiptId}/transactions`);
  return response.results || [];
}
```

- [ ] **Step 3: Run tests to verify they pass**

Run: `npm test src/__tests__/client/receipt.test.ts`
Expected: PASS (all tests passing)

- [ ] **Step 4: Commit**

```bash
git add src/client.ts src/__tests__/client/receipt.test.ts
git commit -m "feat: add receipt retrieval methods to EtsyClient"
```

---

### Task 4: Add Shipment Management Methods to EtsyClient

**Files:**
- Modify: `src/client.ts` (add shipment methods)
- Modify: `src/__tests__/client/receipt.test.ts` (add shipment tests)

Shipment methods handle creation and retrieval of tracking information for shipped orders.

- [ ] **Step 1: Add shipment tests to receipt.test.ts**

Append these tests to `src/__tests__/client/receipt.test.ts`:

```typescript
  describe('createReceiptShipment', () => {
    it('creates a shipment for a receipt', async () => {
      const shipmentData = {
        tracking_code: 'ABC123',
        carrier_name: 'USPS',
      };

      const mockResponse = {
        shipment_id: 789,
        receipt_id: 123,
        tracking_code: { tracking_code: 'ABC123', carrier_name: 'USPS' },
      };

      vi.spyOn(client, 'call').mockResolvedValue(mockResponse);

      const result = await client.createReceiptShipment(1, 123, shipmentData);

      expect(result).toEqual(mockResponse);
      expect(client.call).toHaveBeenCalledWith(
        'POST',
        '/application/shops/1/receipts/123/shipments',
        { body: shipmentData }
      );
    });
  });

  describe('getReceiptShipment', () => {
    it('retrieves a specific shipment for a receipt', async () => {
      const mockShipment = {
        shipment_id: 789,
        receipt_id: 123,
        tracking_code: { tracking_code: 'ABC123', carrier_name: 'USPS' },
        created_timestamp: 1000,
      };

      vi.spyOn(client, 'call').mockResolvedValue(mockShipment);

      const result = await client.getReceiptShipment(1, 123, 789);

      expect(result).toEqual(mockShipment);
      expect(client.call).toHaveBeenCalledWith(
        'GET',
        '/application/shops/1/receipts/123/shipments/789'
      );
    });
  });
```

Run: `npm test src/__tests__/client/receipt.test.ts`
Expected: FAIL - "createReceiptShipment is not a function"

- [ ] **Step 2: Add shipment management methods to EtsyClient**

Modify `src/client.ts` to add these methods:

```typescript
/**
 * Create a shipment (tracking info) for a receipt.
 * @param shopId Shop ID
 * @param receiptId Receipt ID
 * @param shipmentData Shipment data with tracking info
 * @returns Shipment object with created_timestamp
 */
async createReceiptShipment(
  shopId: number,
  receiptId: number,
  shipmentData: { tracking_code?: string; carrier_name?: string; tracking_number?: string }
) {
  return this.call(
    'POST',
    `/application/shops/${shopId}/receipts/${receiptId}/shipments`,
    { body: shipmentData }
  );
}

/**
 * Retrieve a specific shipment for a receipt.
 * @param shopId Shop ID
 * @param receiptId Receipt ID
 * @param shipmentId Shipment ID
 * @returns Shipment object with tracking information
 */
async getReceiptShipment(shopId: number, receiptId: number, shipmentId: number) {
  return this.call('GET', `/application/shops/${shopId}/receipts/${receiptId}/shipments/${shipmentId}`);
}
```

- [ ] **Step 3: Run tests to verify they pass**

Run: `npm test src/__tests__/client/receipt.test.ts`
Expected: PASS (all tests passing)

- [ ] **Step 4: Run full test suite**

Run: `npm test`
Expected: All existing tests still pass + new tests passing

- [ ] **Step 5: Commit**

```bash
git add src/client.ts src/__tests__/client/receipt.test.ts
git commit -m "feat: add shipment management methods to EtsyClient"
```

---

### Task 5: Export Receipt Validators and Types

**Files:**
- Modify: `src/index.ts` (export validators and types)

All public APIs are exported from the main index file for clean imports.

- [ ] **Step 1: Add exports to src/index.ts**

Add these lines to `src/index.ts`:

```typescript
// Receipt validators
export {
  validateReceiptId,
  validateShipmentId,
  validateTrackingNumber,
  validateCarrierName,
} from './validators/receipt.js';

// Receipt types
export type { Receipt, Shipment, Transaction, ShipmentTrackingCode } from './types.js';
```

- [ ] **Step 2: Verify TypeScript compilation**

Run: `npm run build`
Expected: build/ directory updated with no type errors

- [ ] **Step 3: Run tests to ensure no breakage**

Run: `npm test`
Expected: All tests passing (29+ tests)

- [ ] **Step 4: Commit**

```bash
git add src/index.ts
git commit -m "feat: export receipt validators and types from index"
```

---

### Task 6: Final Integration and Verification

**Files:**
- Verify: All tests passing
- Verify: No type errors
- Verify: Package.json version still 0.0.1 (no version bump yet)

Final check that all components work together correctly.

- [ ] **Step 1: Run full test suite**

Run: `npm test`
Expected: All tests passing, should have 29+ tests total

- [ ] **Step 2: Build and check for type errors**

Run: `npm run build`
Expected: No errors, build/ directory created/updated

- [ ] **Step 3: Verify imports work**

Create a quick test file to verify exports work:

```bash
cd /Users/cprice/Projects/etsy-sdk/.worktrees/order-management
cat > test-imports.ts << 'EOF'
import {
  EtsyClient,
  validateReceiptId,
  validateCarrierName,
  type Receipt,
  type Shipment,
} from './src/index.js';

const client = new EtsyClient({ clientId: 'test' });
const receiptIdValidation = validateReceiptId(123);
const carrierValidation = validateCarrierName('USPS');

console.log('Imports work correctly');
EOF
npx tsc --noEmit test-imports.ts
rm test-imports.ts
```

Expected: No type errors, script exits successfully

- [ ] **Step 4: Final commit**

```bash
git log --oneline -6
```

Expected: Should show 6 commits:
1. export receipt validators and types
2. add shipment management methods
3. add receipt retrieval methods
4. add receipt/shipment validators
5. add receipt, shipment, and transaction types
6. chore: add .worktrees to gitignore

- [ ] **Step 5: Summary**

At completion:
- ✅ 5 new validators exported (validateReceiptId, validateShipmentId, validateTrackingNumber, validateCarrierName, and existing ones)
- ✅ 4 new types exported (Receipt, Shipment, Transaction, ShipmentTrackingCode)
- ✅ 5 new EtsyClient methods (getShopReceipts, getReceipt, getShopReceiptTransactions, createReceiptShipment, getReceiptShipment)
- ✅ Comprehensive test coverage
- ✅ Full TypeScript support
- ✅ All existing tests still passing
- ✅ Ready for npm publish v0.0.2

---

## Success Criteria

- [ ] All tests passing (29+ tests)
- [ ] No TypeScript errors on build
- [ ] All validators exported from src/index.ts
- [ ] All types exported from src/index.ts
- [ ] 5 new EtsyClient methods working correctly
- [ ] 5 commits in feature branch
- [ ] Can import validators, types, and use client methods without errors
