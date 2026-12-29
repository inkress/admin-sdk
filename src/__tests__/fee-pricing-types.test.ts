import { isFullFeePricing, type BuyerFeePricing, type FeePricing } from '../types';

const line = { label: 'Inkress', amount: '107.69', percent: '2.5', flat_amount: '50.00', flat_currency: 'JMD' };
const conditional = { label: 'Foreign card fee', percent: '1.5', conditions: { card_country: 'foreign' as const }, text: 'Foreign card fee: 1.5%' };

const buyer: BuyerFeePricing = {
  mode: 'live',
  customer_total: '2107.69',
  customer_fees: '107.69',
  fees: [line],
  conditional_fees: [conditional],
};

const full: FeePricing = {
  ...buyer,
  merchant_net: '1933.70',
  merchant_fees: '66.30',
  by_party: { inkress: '107.69' },
  fees: [{ ...line, party: 'inkress', payer: 'customer' }],
  conditional_fees: [{ ...conditional, pricing_fee_id: 9, party: 'processor', payer: 'customer' }],
};

describe('isFullFeePricing', () => {
  it('tells the full block from the buyer view', () => {
    expect(isFullFeePricing(full)).toBe(true);
    expect(isFullFeePricing(buyer)).toBe(false);
  });
});
