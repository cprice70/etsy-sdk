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
      expect(client.call).toHaveBeenCalledWith('GET', '/application/shops/1/receipts', {
        query: undefined,
      });
    });

    it('accepts optional pagination options', async () => {
      vi.spyOn(client, 'call').mockResolvedValue({ results: [] });

      await client.getShopReceipts(1, { limit: 25, offset: 50 });

      expect(client.call).toHaveBeenCalledWith('GET', '/application/shops/1/receipts', {
        query: { limit: '25', offset: '50' },
      });
    });

    it('handles empty results', async () => {
      vi.spyOn(client, 'call').mockResolvedValue({ results: [] });

      const result = await client.getShopReceipts(1);

      expect(result).toEqual([]);
    });

    it('handles missing results field gracefully', async () => {
      vi.spyOn(client, 'call').mockResolvedValue({ /* no results field */ });
      const result = await client.getShopReceipts(1);
      expect(result).toEqual([]);
    });

    it('handles null results gracefully', async () => {
      vi.spyOn(client, 'call').mockResolvedValue({ results: null });
      const result = await client.getShopReceipts(1);
      expect(result).toEqual([]);
    });

    it('handles undefined results gracefully', async () => {
      vi.spyOn(client, 'call').mockResolvedValue({ results: undefined });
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
});
