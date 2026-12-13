export const FATCA_FORM_TYPES = Object.freeze({
  W9: 'w9form',
  W8: 'w8form',
})

export const FATCA_FORM_OPTIONS = Object.freeze([
  { label: 'W-9 Form', labelKey: 'fatca.forms.w9', value: FATCA_FORM_TYPES.W9 },
  { label: 'W-8BEN Form', labelKey: 'fatca.forms.w8ben', value: FATCA_FORM_TYPES.W8 },
])

export const FATCA_FORM_IDS = Object.freeze({
  [FATCA_FORM_TYPES.W9]: 'w9-form',
  [FATCA_FORM_TYPES.W8]: 'w8-form',
})
