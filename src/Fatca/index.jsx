import { useCallback, useState } from 'react'
import { Button, Collapse, IconButton } from '@mui/material'
import CloseIcon from '@mui/icons-material/Close'
import W8 from './w8'
import W9 from './w9'
import FormSelector from './components/FormSelector'
import { FATCA_FORM_IDS, FATCA_FORM_TYPES } from './constants'

const FORM_SECTIONS = [
  { formType: FATCA_FORM_TYPES.W9, Component: W9 },
  { formType: FATCA_FORM_TYPES.W8, Component: W8 },
]

const COLLAPSE_TIMEOUT = 350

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

      <Collapse
        in={shouldShowSelector}
        mountOnEnter
        unmountOnExit
        timeout={COLLAPSE_TIMEOUT}
      >
        <FormSelector selectedForm={selectedForm} onChange={handleFormChange} i8n={i8n} />
      </Collapse>

      {FORM_SECTIONS.map(({ formType, Component }) => (
        <Collapse
          key={formType}
          in={selectedForm === formType}
          mountOnEnter
          unmountOnExit
          timeout={COLLAPSE_TIMEOUT}
        >
          <Component />
        </Collapse>
      ))}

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
