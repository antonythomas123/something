import { useCallback, useState } from 'react'
import { Button, IconButton } from '@mui/material'
import CloseIcon from '@mui/icons-material/Close'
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

const formHeaderStyle = {
  display: 'flex',
  justifyContent: 'flex-end',
}

const Fatca = ({ i8n }) => {
  const [selectedForm, setSelectedForm] = useState(null)
  const SelectedForm = selectedForm ? FORM_COMPONENTS[selectedForm] : null
  const selectedFormId = selectedForm ? FATCA_FORM_IDS[selectedForm] : undefined
  const shouldShowSelector = !selectedForm || selectedForm === FATCA_FORM_TYPES.W8

  const handleFormChange = useCallback((formType) => {
    setSelectedForm(formType)
  }, [])

  const navigateHome = useCallback(() => {
    window.location.assign('/home')
  }, [])

  const handleFormClose = useCallback(() => {
    if (selectedForm === FATCA_FORM_TYPES.W9) {
      setSelectedForm(null)
      return
    }

    navigateHome()
  }, [navigateHome, selectedForm])

  const closeButtonLabel = selectedForm === FATCA_FORM_TYPES.W9
    ? 'Back to form selection'
    : 'Back to home'

  return (
    <main style={containerStyle}>
      <div style={formHeaderStyle}>
        <IconButton
          aria-label={closeButtonLabel}
          onClick={handleFormClose}
          type="button"
        >
          <CloseIcon />
        </IconButton>
      </div>

      {shouldShowSelector && (
        <FormSelector selectedForm={selectedForm} onChange={handleFormChange} i8n={i8n} />
      )}

      {selectedForm && <SelectedForm />}

      <Button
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
