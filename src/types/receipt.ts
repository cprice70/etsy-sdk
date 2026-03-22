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
