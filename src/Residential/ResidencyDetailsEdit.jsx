import { memo, useCallback } from 'react'
import CustomSelect from '../components/CustomSelect'
import CustomTextField from '../components/CustomTextField'

const TEXT_FIELDS = [
  { name: 'buildingNumber', label: 'Building number' },
  { name: 'streetName', label: 'Street name', legacyName: 'steetName' },
  { name: 'cityTown', label: 'City/Town' },
]

const getAddressValue = (address, field) => (
  address?.[field.name] ?? address?.[field.legacyName] ?? ''
)

const ResidencyDetailsEdit = ({ address = {}, countries = [], onChange }) => {
  const handleChange = useCallback((event) => {
    const { name, value } = event.target

    onChange?.((previousAddress) => ({
      ...previousAddress,
      [name]: value,
      ...(name === 'streetName' && previousAddress?.steetName !== undefined
        ? { steetName: value }
        : {}),
    }))
  }, [onChange])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', padding: '16px' }}>
      {TEXT_FIELDS.map((field) => (
        <CustomTextField
          key={field.name}
          name={field.name}
          label={field.label}
          value={getAddressValue(address, field)}
          onChange={handleChange}
          isEditMode
        />
      ))}

      <CustomSelect
        name="country"
        label="Country"
        value={address?.country ?? ''}
        options={countries}
        onChange={handleChange}
        isEditMode
        isCountry
        isSearchEnabled
      />
    </div>
  )
}

export default memo(ResidencyDetailsEdit)
