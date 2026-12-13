import { memo } from 'react'
import FormOption from './FormOption'
import { FATCA_FORM_OPTIONS } from '../constants'

const selectorStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '16px',
}

const FormSelector = ({ selectedForm, onChange, i8n }) => (
  <div aria-label="Tax form" role="radiogroup" style={selectorStyle}>
    {FATCA_FORM_OPTIONS.map((option) => (
      <FormOption
        key={option.value}
        label={option.label}
        labelKey={option.labelKey}
        name="taxForm"
        value={option.value}
        isSelected={selectedForm === option.value}
        onChange={onChange}
        i8n={i8n}
      />
    ))}
  </div>
)

export default memo(FormSelector)
