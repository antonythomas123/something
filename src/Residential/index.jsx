import { useCallback, useReducer, useRef, useState } from 'react'
import { Button } from '@mui/material'
import ChooseDocMethods from '../components/ChooseDocMethods'
import Header from '../components/Header'
import Scaffold from '../components/Scaffold'
import { useStore } from '../providers/StateContext'
import ProofOfAddress from './ProofOfAddress'
import ResidencyDetailsEdit from './ResidencyDetailsEdit'

const STEPS = {
  RESIDENCY_DETAILS: 'residencyDetailsEdit',
  PROOF_OF_ADDRESS: 'proofOfAddress',
  MAP_VIEW: 'MapView',
}

const ADDRESS_FIELDS = ['buildingNumber', 'streetName', 'cityTown', 'country']

const getResidentialAddress = (kycDetails) => {
  const address = kycDetails?.residenceDetails?.residenceAddress || {}

  return {
    ...address,
    rejectedFields: Array.isArray(address.rejectedFields) ? address.rejectedFields : [],
  }
}

const getAddressFieldValue = (address, field) => address?.[field]

const hasAddressChanged = (previousAddress, nextAddress) => ADDRESS_FIELDS.some(
  (field) => getAddressFieldValue(previousAddress, field) !== getAddressFieldValue(nextAddress, field),
)

const Residential = ({ validator }) => {
  const { kycDetails } = useStore()

  const initialAllValuesEmpty = useRef(allValuesEmpty)

  let allowedAppStatus = kycDetails?.applicationDetails?.status == "INITIATED";

  const [_forceUpdate, forceUpdate] = useState(0)
  const [residentialAddress, setResidentialAddress] = useState(() => getResidentialAddress(kycDetails))
  const [currentStep, setCurrentStep] = useState(STEPS.RESIDENCY_DETAILS)
  const [selectedAddressOption, setSelectedAddressOption] = useState('')
  const [showDocUploadOptions, setShowDocUploadOptions] = useState(false)
  const [, forceValidationRender] = useReducer((value) => value + 1, 0)

  const scrollToFirstError = useCallback(() => {
    document.querySelector('[aria-invalid="true"]')?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    })
  }, [])

  const handleClearChanges = () => {
    validator.current.purgeFields();
    validator.current.hideMessages();
    forceUpdate(_forceUpdate + 1)

    if(initialAllValuesEmpty.current === true && allowedAppStatus) {
      //navigate
    }
  }

  const handleBack = (type) => {
    validator.current.purgeFields();
    validator.current.hideMessages();

    forceUpdate(_forceUpdate + 1)

    if (allValuesEmpty && allowedAppStatus) {
      //navigation
    } else {
      
      if(type === "close") {
        handleClearChanges()
      } else if(type === "discardClose") {
        if(currentStep === STEPS.MAP_VIEW) {
          setCurrentStep(STEPS.RESIDENCY_DETAILS)
          return
        }
      }
    }

  }

  const handleSave = useCallback(() => {
    const savedAddress = getResidentialAddress(kycDetails)

    if (hasAddressChanged(savedAddress, residentialAddress)) {
      setCurrentStep(STEPS.PROOF_OF_ADDRESS)
    }
  }, [kycDetails, residentialAddress])

  const handleContinue = () => {
    if (currentStep === STEPS.RESIDENCY_DETAILS) {
      const isValid = validator?.current?.allValid?.() ?? true

      if (isValid) {
        handleSave()
        return
      }

      validator?.current?.showMessages?.()
      scrollToFirstError()
      forceValidationRender()
      return
    }

    if (currentStep === STEPS.PROOF_OF_ADDRESS) {
      setShowDocUploadOptions(true)
      return
    }

    if (currentStep === STEPS.MAP_VIEW) {
      setCurrentStep(STEPS.RESIDENCY_DETAILS)
    }
  }

  let allValuesEmpty =
    !residentialAddress?.buildingNumber &&
    !residentialAddress?.streetName &&
    !residentialAddress?.communityDistrict &&
    !residentialAddress?.cityTown &&
    !residentialAddress?.country

  return (
    <Scaffold
      headerHeight={10}
      footerHeight={200}
      Header={
        <Header
          icon={currentStep === STEPS.RESIDENCY_DETAILS || currentStep === STEPS.PROOF_OF_ADDRESS ? 'close' : 'back'}
          onClick={() => handleBack(editMode ? "discardClose" : "back")}
        />
      }
      Footer={
        <Button
          disabled={currentStep === STEPS.PROOF_OF_ADDRESS && selectedAddressOption === ''}
          onClick={handleContinue}
        >
          Continue
        </Button>
      }
    >
      {currentStep === STEPS.RESIDENCY_DETAILS && (
        <ResidencyDetailsEdit
          forceUpdate={forceUpdate}
        />
      )}

      {currentStep === STEPS.PROOF_OF_ADDRESS && (
        <ProofOfAddress
          selectedAddressOption={selectedAddressOption}
          setSelectedAddressOption={setSelectedAddressOption}
        />
      )}

      <ChooseDocMethods
        open={showDocUploadOptions}
        onClose={() => setShowDocUploadOptions(false)}
      />
    </Scaffold>
  )
}

export default Residential
