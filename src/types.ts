// Re-export Config from client (single source of truth)
export type { Config, CallOptions } from './client.js';
export type { ValidationResult } from './validators.js';

// Receipt, Shipment, Transaction, and Shipment Tracking types
export type { Receipt, Shipment, Transaction, ShipmentTrackingCode } from './types/receipt.js';

// Etsy API response types
export interface Listing {
  listing_id?: number;
  title?: string;
  description?: string;
  price?: ListingPrice;
  quantity?: number;
  state?: string;
  tags?: string[] | string;
  [key: string]: unknown;
}

export interface ListingPrice {
  amount: number;
  divisor: number;
  currency_code?: string;
}

export interface Shop {
  shop_id?: number;
  shop_name?: string;
  user_id?: number;
  [key: string]: unknown;
}
