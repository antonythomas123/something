import { memo } from 'react'
import CustomRadio from '../../components/CustomRadio'

const optionStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  padding: '16px',
  border: '1px solid #E6E7E9',
  borderRadius: '4px',
  cursor: 'pointer',
}

const labelStyle = {
  color: '#67707D',
  fontSize: '14px',
  fontWeight: 550,
}

const getTranslatedLabel = (i8n, labelKey, fallbackLabel) => {
  if (typeof i8n === 'function') {
    return i8n(labelKey) || fallbackLabel
  }

  if (typeof i8n?.t === 'function') {
    return i8n.t(labelKey) || fallbackLabel
  }

  return i8n?.[labelKey] || fallbackLabel
}

const FormOption = ({
  label,
  labelKey,
  value,
  name,
  isSelected,
  onChange,
  i8n,
  disabled = false,
}) => {
  const selectOption = () => {
    if (!disabled) {
      onChange(value)
    }
  }

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      selectOption()
    }
  }

  return (
    <div
      aria-checked={isSelected}
      aria-disabled={disabled}
      onClick={selectOption}
      onKeyDown={handleKeyDown}
      role="radio"
      style={{ ...optionStyle, opacity: disabled ? 0.6 : 1 }}
      tabIndex={disabled ? -1 : 0}
    >
      <span style={labelStyle}>{getTranslatedLabel(i8n, labelKey, label)}</span>
      <CustomRadio
        isChecked={isSelected}
        onChange={(event) => {
          event.stopPropagation()
          selectOption()
        }}
        name={name}
        value={value}
        disabled={disabled}
      />
    </div>
  )
}

export default memo(FormOption)
