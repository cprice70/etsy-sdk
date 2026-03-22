import { Receipt, Transaction } from './types/receipt.js';

const BASE_URL = 'https://openapi.etsy.com/v3';
const TOKEN_URL = 'https://api.etsy.com/v3/public/oauth/token';
const REFRESH_THRESHOLD_SECONDS = 60;

export interface Config {
  clientId: string;
  apiKey?: string;
  sharedSecret?: string;
  accessToken?: string;
  refreshToken?: string;
  accessTokenExpiresAt?: number;
}

export interface CallOptions {
  query?: Record<string, string>;
  body?: unknown;
  oauth?: boolean;
}

export class EtsyClient {
  private config: Partial<Config>;

  constructor(config: Partial<Config>) {
    this.config = config;
  }

  async call(method: string, path: string, options: CallOptions = {}): Promise<unknown> {
    if (options.oauth && !this.config.accessToken) {
      throw new Error(
        'This command requires OAuth. Run `etsy auth login` and complete the OAuth step.'
      );
    }

    // Proactive refresh: if expiresAt known and within threshold
    if (
      this.config.accessToken &&
      this.config.accessTokenExpiresAt !== undefined &&
      !process.env.ETSY_ACCESS_TOKEN
    ) {
      const secondsUntilExpiry = this.config.accessTokenExpiresAt - Math.floor(Date.now() / 1000);
      if (secondsUntilExpiry < REFRESH_THRESHOLD_SECONDS) {
        await this.doRefresh();
      }
    }

    const response = await this.makeRequest(method, path, options);

    // Reactive refresh on 401
    if (response.status === 401 && this.config.accessToken && this.config.refreshToken) {
      await this.doRefresh();
      const retryResponse = await this.makeRequest(method, path, options);
      return this.handleResponse(retryResponse);
    }

    return this.handleResponse(response);
  }

  private async makeRequest(method: string, path: string, options: CallOptions): Promise<Response> {
    const url = new URL(`${BASE_URL}${path}`);
    if (options.query) {
      for (const [k, v] of Object.entries(options.query)) {
        url.searchParams.set(k, v);
      }
    }

    const headers: Record<string, string> = {};

    if (this.config.accessToken) {
      headers['Authorization'] = `Bearer ${this.config.accessToken}`;
    }

    if (this.config.apiKey) {
      headers['x-api-key'] = this.config.sharedSecret
        ? `${this.config.apiKey}:${this.config.sharedSecret}`
        : this.config.apiKey;
    }

    const init: RequestInit = { method, headers };

    if (options.body !== undefined) {
      headers['Content-Type'] = 'application/json';
      init.body = JSON.stringify(options.body);
    }

    return fetch(url.toString(), init);
  }

  private async handleResponse(response: Response): Promise<unknown> {
    if (!response.ok) {
      let message = `HTTP ${response.status}`;
      try {
        const body = await response.json() as Record<string, unknown>;
        if (body.error) message += `: ${body.error}`;
        else if (body.message) message += `: ${body.message}`;
      } catch {
        // ignore parse errors
      }
      throw new Error(message);
    }
    // 204 No Content has no body to parse
    if (response.status === 204) {
      return {};
    }
    return response.json();
  }

  private async doRefresh(): Promise<void> {
    if (!this.config.refreshToken || !this.config.clientId) {
      throw new Error('Cannot refresh: missing refresh token or client ID.');
    }

    const body = new URLSearchParams({
      grant_type: 'refresh_token',
      client_id: this.config.clientId,
      refresh_token: this.config.refreshToken,
    });

    const response = await fetch(TOKEN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
    });

    if (!response.ok) {
      throw new Error('Token refresh failed.');
    }

    const tokens = await response.json() as {
      access_token?: unknown;
      refresh_token?: unknown;
      expires_in?: unknown;
    };

    if (typeof tokens.access_token !== 'string' || !tokens.access_token ||
        typeof tokens.refresh_token !== 'string' || !tokens.refresh_token) {
      throw new Error('Token refresh failed: invalid response from server.');
    }

    this.config.accessToken = tokens.access_token;
    this.config.refreshToken = tokens.refresh_token;
    this.config.accessTokenExpiresAt = typeof tokens.expires_in === 'number'
      ? Math.floor(Date.now() / 1000) + tokens.expires_in
      : undefined;
  }

  /**
   * Retrieve all receipts for a shop.
   * @param shopId Shop ID
   * @param options Optional pagination options (limit, offset)
   * @returns {Promise<Receipt[]>} Array of receipts for the shop
   */
  async getShopReceipts(shopId: number, options?: { limit?: number; offset?: number }): Promise<Receipt[]> {
    const query: Record<string, string> = {};
    if (options?.limit !== undefined) query.limit = options.limit.toString();
    if (options?.offset !== undefined) query.offset = options.offset.toString();
    const response = await this.call('GET', `/application/shops/${shopId}/receipts`, {
      query: Object.keys(query).length > 0 ? query : undefined,
    });
    // Return results array or empty array if structure differs from expected.
    // This provides defensive programming against API changes.
    return (response && typeof response === 'object' && 'results' in response && Array.isArray(response.results))
      ? response.results
      : [];
  }

  /**
   * Retrieve a specific receipt for a shop with transaction and shipment details.
   * @param shopId Shop ID
   * @param receiptId Receipt ID
   * @returns {Promise<Receipt>} Receipt object containing transactions and shipments
   */
  async getReceipt(shopId: number, receiptId: number): Promise<Receipt> {
    return this.call('GET', `/application/shops/${shopId}/receipts/${receiptId}`) as Promise<Receipt>;
  }

  /**
   * Retrieve all transactions for a specific receipt.
   * @param shopId Shop ID
   * @param receiptId Receipt ID
   * @returns {Promise<Transaction[]>} Array of transaction line items in the receipt
   */
  async getShopReceiptTransactions(shopId: number, receiptId: number): Promise<Transaction[]> {
    const response = await this.call('GET', `/application/shops/${shopId}/receipts/${receiptId}/transactions`);
    // Return results array or empty array if structure differs from expected.
    // This provides defensive programming against API changes.
    return (response && typeof response === 'object' && 'results' in response && Array.isArray(response.results))
      ? response.results
      : [];
  }

  /**
   * Create a shipment (tracking info) for a receipt.
   * @param shopId Shop ID
   * @param receiptId Receipt ID
   * @param shipmentData Shipment data with tracking info (tracking_code, carrier_name, tracking_number)
   * @returns {Promise<Shipment>} Shipment object with created_timestamp
   */
  async createReceiptShipment(
    shopId: number,
    receiptId: number,
    shipmentData: { tracking_code?: string; carrier_name?: string; tracking_number?: string }
  ): Promise<any> {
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
   * @returns {Promise<Shipment>} Shipment object with tracking information
   */
  async getReceiptShipment(shopId: number, receiptId: number, shipmentId: number): Promise<any> {
    return this.call('GET', `/application/shops/${shopId}/receipts/${receiptId}/shipments/${shipmentId}`);
  }
}
