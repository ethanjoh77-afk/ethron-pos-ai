export const RETURN_REASONS = [
  { value: 'damaged', label: 'Bidhaa iliyoharibika' },
  { value: 'defective', label: 'Hatari / Kasoro' },
  { value: 'wrong_item', label: 'Bidhaa isiyo sahihi' },
  { value: 'customer_request', label: 'Ombi la mteja' },
  { value: 'expired', label: 'Imemkimkia' },
  { value: 'quality_issue', label: 'Suala la ubora' },
  { value: 'other', label: 'Nyingine' },
]

export const RETURN_REASON_LABELS: Record<string, string> = {
  damaged: 'Bidhaa iliyoharibika',
  defective: 'Hatari / Kasoro',
  wrong_item: 'Bidhaa isiyo sahihi',
  customer_request: 'Ombi la mteja',
  expired: 'Imemkimkia',
  quality_issue: 'Suala la ubora',
  other: 'Nyingine',
}

export const ENGLISH_RETURN_REASON_LABELS: Record<string, string> = {
  damaged: 'Damaged Item',
  defective: 'Defective / Faulty',
  wrong_item: 'Wrong Item',
  customer_request: 'Customer Request',
  expired: 'Expired',
  quality_issue: 'Quality Issue',
  other: 'Other',
}
