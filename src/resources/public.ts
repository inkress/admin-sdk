import { HttpClient } from '../client';
import {
  Product,
  PublicMerchantFees,
  FeePricing,
  BuyerFeePricing,
  ApiResponse,
  BaseFilterParams,
  PublicMerchant,
} from '../types';

export interface PublicProductFilterParams extends BaseFilterParams {
  // Common filters
  search?: string; // Legacy search field - consider using 'q' instead
  category?: string;
  limit?: number;
  
  // Database field filters - any field from the products table can be filtered
  id?: number;
  title?: string;
  teaser?: string;
  price?: number;
  permalink?: string;
  image?: string;
  public?: boolean;
  unlimited?: boolean;
  units_remaining?: number;
  units_sold?: number;
  rating_sum?: number;
  rating_count?: number;
  tag_ids?: number[];
  uid?: string;
  category_id?: number;
  currency_code?: string;
  user_id?: number;
  inserted_at?: string;
  updated_at?: string;
}

export interface PublicProductListResponse {
  entries: Product[];
  page_info: {
    current_page: number;
    total_pages: number;
    total_entries: number;
    page_size: number;
  };
}

export interface PublicMerchantParams {
  username?: string;
  'domain.cname'?: string;
}

export interface MerchantFeesParams {
  /** Order total amount (required) */
  total: number;

  /** Currency code (required) */
  currency_code: string;

  /** Optional fulfillment/shipping cost */
  fulfillment_total?: number;

  /** Optional payment method ID */
  method_id?: number;

  /** Optional discount code to include in the quote. Invalid codes are ignored here
   * (discount_total stays 0); use getDiscount() to surface a rejection reason. */
  discount_code?: string;

  /** Quote with this billing plan's pricing */
  billing_plan_id?: string;

  /** What is being sold, so pricing rules for that source apply */
  payment_link_id?: string | number;
  booking_id?: string | number;
  cart_id?: string | number;
  kind?: string;
}

export interface DiscountQuoteParams {
  /** The discount code the buyer entered (matched case-insensitively) */
  code: string;
  /** Currency code (required) */
  currency_code: string;
  /** Cart subtotal, in currency units (required) */
  total: number;
  /** Optional shipping cost, in currency units */
  fulfillment_total?: number;
  /** Cart line items. Required to quote a PRODUCT-SCOPED code (`applies_to: products`):
   * eligibility and the scoped amount are computed against these. Omit for order-wide
   * codes; a scoped code quoted without line items returns `not_valid_for_items`. */
  products?: DiscountLineItem[];
}

/** A cart line item, used to quote product-scoped discount codes. */
export interface DiscountLineItem {
  /** Product id (the same id the order line records) */
  id: number;
  /** This line's total cost, in currency units */
  cost: number;
}

/**
 * Result of validating + quoting a discount code
 * (GET /public/m/:username/discount). Always returned with HTTP 200.
 */
export interface DiscountQuoteResult {
  /** Whether the code is valid for this cart */
  valid: boolean;
  /** Echoed code */
  discount_code?: string;
  /** Machine-readable rejection reason when valid=false (not_found | inactive | expired |
   * usage_limit_reached | per_customer_limit_reached | currency_mismatch | min_spend_not_met |
   * not_valid_for_items) */
  reason?: string;
  /** Human-readable message when valid=false */
  message?: string;
  /** Discounted totals when valid=true (fees-shaped subset) */
  discount_total?: number;
  sub_total?: number;
  shipping_total?: number;
  tax_total?: number;
  total?: number;
  currency?: string;
  /** Inkress pricing breakdown; full for the merchant's secret key or user, else the buyer view. */
  pricing?: FeePricing | BuyerFeePricing;
}

export class PublicResource {
  constructor(private client: HttpClient) {}

  /**
   * Get public information about a merchant by username or cname
   */
  async getMerchant(params: PublicMerchantParams): Promise<ApiResponse<PublicMerchant>> {
    return this.client.get<PublicMerchant>(`/public/m`, params);
  }
  
  /**
   * Get merchant fees (public endpoint - no auth required)
   */
  async getMerchantFees(merchantUsername: string, params: MerchantFeesParams): Promise<ApiResponse<PublicMerchantFees>> {
    return this.client.get<PublicMerchantFees>(`/public/m/${merchantUsername}/fees`, params);
  }

  /**
   * Validate + quote a discount code against a cart (public endpoint - no auth required).
   * Returns { valid: true, discount_total, ...totals } or { valid: false, reason, message }.
   */
  async getDiscount(merchantUsername: string, params: DiscountQuoteParams): Promise<ApiResponse<DiscountQuoteResult>> {
    return this.client.get<DiscountQuoteResult>(`/public/m/${merchantUsername}/discount`, params);
  }

  /**
   * Get merchant products (public endpoint - no auth required)
   */
  async getMerchantProducts(
    merchantUsername: string, 
    params?: PublicProductFilterParams
  ): Promise<ApiResponse<PublicProductListResponse>> {
    return this.client.get<PublicProductListResponse>(`/public/m/${merchantUsername}/products`, params);
  }
}
