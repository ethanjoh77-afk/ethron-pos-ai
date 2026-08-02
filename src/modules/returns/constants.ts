export const RETURN_REASONS = [
  { value: 'damaged', label: 'Bidhaa Imeharibika' },
  { value: 'defective', label: 'Kasoro ya Kiwandani' },
  { value: 'wrong_item', label: 'Bidhaa Isiyo Sahihi' },
  { value: 'customer_request', label: 'Ombi la Mteja' },
  { value: 'expired', label: 'Imeisha Muda (Expired)' },
  { value: 'quality_issue', label: 'Suala la Ubora' },
  { value: 'other', label: 'Nyingine' },
] as const

export const RETURN_REASON_LABELS: Record<string, string> = Object.fromEntries(
  RETURN_REASONS.map((r) => [r.value, r.label])
)