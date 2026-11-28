import { useCallback, useMemo, useState } from 'react'
import ResidencyRow from './components/ResidencyRow'
import HighRiskQuestions from './components/HighRiskQuestions'
import { Button } from '@mui/material'
import { yupResolver } from '@hookform/resolvers/yup'
import { useFieldArray, useForm, useWatch } from 'react-hook-form'
import countriesData from '../data/countries.json'
import { createCrsSchema } from './validation'

const MAX_COUNTRIES = 5

const initialCountryResidence = {
  countryOfTaxResidence: "",
  tin: "",
  tinNotAvailable: false,
  tinReason: '',
  reasonBExplanation: '',
  investmentSchemeQuestions: {
    obtainedResidenceRightsByInvestmentScheme: null,
  }
}

const createCountryResidence = (countryCode = '') => ({
  ...initialCountryResidence,
  investmentSchemeQuestions: {
    ...initialCountryResidence.investmentSchemeQuestions,
  },
  countryOfTaxResidence: countryCode,
})


const CRS = () => {
  const crsSchema = useMemo(() => createCrsSchema(), [])

  const resolver = useMemo(() => yupResolver(crsSchema), [crsSchema])


  const defaultValues = useMemo(() => ({
    taxResidencies: [createCountryResidence()],
    holdsResidenceRightsInOtherJurisdiction: null,
    otherResidenceRightsCountry: "",
    spentMoreThan90DaysInOtherJurisdictionLastYear: null,
    spentMoreThan90DaysCountry: '',
    add90DaysJurisidictionCountryAsCountryOfTaxResidence: null,
    reasonForNotAdding90DaysJurisidictionCountryAsCountryOfTaxResidence: '',
    jurisdictionFiledIncomeTaxReturnsPreviousYear: '',
    addPreviousPersonalIncomeTaxJurisdictionCountryAsCountryOfTaxResidence: null,
    reasonForNotAddingPreviousPersonalIncomeTaxJurisdictionCountryAsCountryOfTaxResidence: '',
    indiciaCountryDetails: {
      personalIndicia: null,
      personalIndiciaReasonForNotAdding: "",
      employmentIndicia: null,
      employmentIndiciaReasonForNotAdding: "",
      residentialIndicia: null,
      residentialIndiciaReasonForNotAdding: ''
    }
  }), [])

  const { control, handleSubmit, setValue, trigger } = useForm({
    defaultValues,
    shouldUnregister: true,
    mode: "onChange",
    reValidateMode: "onChange",
    resolver,
  })

  const { fields, append, remove, } = useFieldArray({
    control,
    name: "taxResidencies"
  })

  const countries = countriesData

  const [showMaxCountriesMessage, setShowMaxCountriesMessage] = useState(false)


  const countryOfTaxResidence = useWatch({ control, name: 'taxResidencies' }) || []


  const taxResidenceCodeKey = countryOfTaxResidence
    .map((field) => field?.countryOfTaxResidence)
    .filter(Boolean)
    .join('|')
  const taxResidenceCodes = useMemo(
    () => (taxResidenceCodeKey ? taxResidenceCodeKey.split('|') : []),
    [taxResidenceCodeKey],
  )

  const appendEmptyCountry = useCallback(() => {
    if (fields.length >= MAX_COUNTRIES) {
      return
    }

    append(createCountryResidence())
  }, [append, fields.length])

  const appendCountryIfMissing = useCallback((countryCode) => {
    if (!countryCode || taxResidenceCodes.includes(countryCode)) {
      return true
    }

    if (fields.length >= MAX_COUNTRIES) {
      setShowMaxCountriesMessage(true)
      return false
    }

    setShowMaxCountriesMessage(false)
    append(createCountryResidence(countryCode))
    return true
  }, [append, fields.length, taxResidenceCodes])

  const onSubmit = (values) => {
    setShowMaxCountriesMessage(false)
    console.log("submitting...", values)
  }

  return (
    <div
      style={{
        position: 'relative',
        height: '100dvh',
        overflow: 'hidden',
      }}
    >
      <form
        style={{
          height: '100%',
          overflowY: 'auto',
          boxSizing: 'border-box',
          paddingBottom: '200px',
        }}
        onSubmit={handleSubmit(onSubmit)}
        id="crs-self-certification-form"
      >
        <div style={{ display: "flex", flexDirection: 'column', gap: '24px' }}>
          {fields.map((item, index) => (
            <ResidencyRow
              key={item.id}
              index={index}
              control={control}
              setValue={setValue}
              trigger={trigger}
              canRemove={fields.length > 1}
              onRemove={remove}
              countries={countries}
              selectedCountryCodes={taxResidenceCodes}
            />
          ))}

          {fields?.length < MAX_COUNTRIES && (
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: '16px' }}>
              <Button variant='contained' type="button" onClick={appendEmptyCountry}>Add Country</Button>
            </div>
          )}

          <HighRiskQuestions
            control={control}
            setValue={setValue}
            countries={countries}
            selectedCountryCodes={taxResidenceCodes}
            onAddCountry={appendCountryIfMissing}
          />
        </div>


      </form>

      <div
        style={{
          position: 'absolute',
          right: 0,
          bottom: 0,
          left: 0,
          zIndex: 1,
          padding: '16px',
          backgroundColor: '#fff',
          borderTop: '1px solid #eee',
        }}
      >

        {showMaxCountriesMessage && (
          <div style={{ color: 'red', background: '#FF7F7F', borderRadius: '8px', padding: '12px', marginBottom: '24px' }}>
            Only five countries can be added as Country(ies) of Tax Residence
          </div>
        )}

        <Button
          variant="contained"
          type="submit"
          form="crs-self-certification-form"
          fullWidth
        >
          Review CRS Self certification form
        </Button>
      </div>

    </div>
  )
}

export default CRS
