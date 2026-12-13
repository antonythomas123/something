import { useCallback, useState } from 'react'
import { Button } from '@mui/material'
import W8 from './w8'
import W9 from './w9'
import FormSelector from './components/FormSelector'
import { FATCA_FORM_IDS, FATCA_FORM_TYPES } from './constants'

const FORM_COMPONENTS = {
  [FATCA_FORM_TYPES.W9]: W9,
  [FATCA_FORM_TYPES.W8]: W8,
}

const containerStyle = {
  padding: '24px 16px',
  display: 'flex',
  flexDirection: 'column',
  gap: '16px',
}

const Fatca = ({ i8n }) => {
  const [selectedForm, setSelectedForm] = useState(null)
  const SelectedForm = selectedForm ? FORM_COMPONENTS[selectedForm] : null
  const selectedFormId = selectedForm ? FATCA_FORM_IDS[selectedForm] : undefined

  const handleFormChange = useCallback((formType) => {
    setSelectedForm(formType)
  }, [])

  return (
    <main style={containerStyle}>
      <FormSelector selectedForm={selectedForm} onChange={handleFormChange} i8n={i8n} />

      {SelectedForm && <SelectedForm />}

      <Button
        disabled={!selectedForm}
        form={selectedFormId}
        type="submit"
        variant="contained"
      >
        Continue
      </Button>
    </main>
  )
}

export default Fatca
