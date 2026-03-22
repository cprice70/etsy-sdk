/**
 * Shipment tracking code for a receipt.
 * Contains tracking information for a shipped package.
 * Supports additional Etsy API fields via the [key: string] escape hatch for forward compatibility.
 */
export interface ShipmentTrackingCode {
  tracking_code?: string;
  tracking_number?: string;
  carrier_name?: string;
  [key: string]: unknown;
}

/**
 * Shipment information for a receipt.
 * Represents package delivery tracking details associated with an order.
 * Supports additional Etsy API fields via the [key: string] escape hatch for forward compatibility.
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
 * Represents a single line item (product) within an order.
 * Supports additional Etsy API fields via the [key: string] escape hatch for forward compatibility.
 */
export interface Transaction {
  transaction_id?: number;
  title?: string;
  description?: string;
  seller_user_id?: number;
  buyer_user_id?: number;
  created_timestamp?: number;
  price?: number;
  currency_code?: string;
  quantity?: number;
  tags?: string[];
  [key: string]: unknown;
}

/**
 * Receipt for an order sold through Etsy.
 * Contains the buyer's shipping address, payment details, and all transaction line items.
 * receipt_id is the unique identifier and must always be present in valid Receipt objects.
 * Supports additional Etsy API fields via the [key: string] escape hatch for forward compatibility.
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
