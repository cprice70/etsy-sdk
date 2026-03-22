export { EtsyClient } from './client.js';
export type { Config, CallOptions } from './client.js';

export {
  validatePrice,
  validateQuantity,
  validateTags,
  validateDescription,
  validateState
} from './validators.js';
export {
  validateReceiptId,
  validateShipmentId,
  validateTrackingNumber,
  validateCarrierName,
  VALID_CARRIERS,
} from './validators/receipt.js';
export type { ValidationResult } from './validators.js';

export type {
  Listing,
  ListingPrice,
  Shop,
  Receipt,
  Shipment,
  Transaction,
  ShipmentTrackingCode
} from './types.js';
