// Reason values only — display labels come from i18n (returns.reasons.*)
// so they follow the active language automatically.
export const RETURN_REASON_VALUES = [
  'damaged',
  'defective',
  'wrong_item',
  'customer_request',
  'expired',
  'quality_issue',
  'other',
] as const

export type ReturnReasonValue = (typeof RETURN_REASON_VALUES)[number]