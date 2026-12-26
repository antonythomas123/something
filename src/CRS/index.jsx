import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import ResidencyRow from './components/ResidencyRow'
import HighRiskQuestions from './components/HighRiskQuestions'
import IndiciaQuestions from './components/IndiciaQuestions'
import { Button } from '@mui/material'
import CustomModal from '../components/CustomModal'
import { yupResolver } from '@hookform/resolvers/yup'
import { useFieldArray, useForm, useWatch } from 'react-hook-form'
import { trackPromise } from 'react-promise-tracker'
import countriesData from '../data/countries.json'
import { HIGH_RISK_COUNTRIES, US_TAX_RESIDENCY_ERROR } from '../constants/constants'
import { createCrsSchema } from './validation'
import { useStore } from '../providers/StateContext'
import {
  CRS_INDICIA_FIELDS,
  getCrsIndiciaCountries,
  getIndiciaCountrySnapshotKey,
  getMissingIndiciaFields,
  normalizeInitialIndiciaDetails,
  syncIndiciaCountryDetails,
} from './indicia'
import { getUnamendedRejectedFields } from './rejectedFields'
import {
  getCrsDetails,
  getCrsDetailsForMinor,
  getCrsForm,
  getCrsFormMinor,
  updateCrs,
  updateCrsForMinor,
  verifyCrs,
  verifyCrsForMinor,
} from '../services/crs.services'
import { getChangedFields } from '../helpers/getChangedFields'

const MAX_COUNTRIES = 5
const UNITED_STATES_COUNTRY_CODE = 'US'
const W9_SIGNED_VALUE = 'YES'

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

const createW9CountryResidence = (socialSecurityNumber = '') => ({
  ...createCountryResidence(UNITED_STATES_COUNTRY_CODE),
  tin: socialSecurityNumber,
})

const getFatcaW9Details = (kycDetails) => {
  const fatcaDetails = kycDetails?.fatcaDetails || {}
  const w9Details = fatcaDetails?.w9Details || fatcaDetails
  const w9Sign = w9Details?.w9Sign ?? fatcaDetails?.w9Sign
  const socialSecurityNumber =
    w9Details?.socialSecurityNumber
    ?? w9Details?.socialSecurityNo
    ?? w9Details?.ssn
    ?? w9Details?.taxIdentificationNumber
    ?? fatcaDetails?.socialSecurityNumber
    ?? fatcaDetails?.socialSecurityNo
    ?? fatcaDetails?.ssn
    ?? fatcaDetails?.taxIdentificationNumber
    ?? kycDetails?.personalInformation?.personalDetails?.socialSecurityNumber
    ?? ''

  return {
    isW9Signed: w9Sign === true || String(w9Sign ?? '').toUpperCase() === W9_SIGNED_VALUE,
    socialSecurityNumber,
  }
}

const applyW9TaxResidency = (taxResidencies, isW9Signed, socialSecurityNumber) => {
  if (!isW9Signed) {
    return taxResidencies
  }

  const usResidencyIndex = taxResidencies.findIndex(
    (residency) => residency?.countryOfTaxResidence === UNITED_STATES_COUNTRY_CODE,
  )

  if (usResidencyIndex === -1) {
    return [...taxResidencies, createW9CountryResidence(socialSecurityNumber)]
  }

  return taxResidencies.map((residency, index) => {
    if (index !== usResidencyIndex) {
      return residency
    }

    return {
      ...residency,
      tin: socialSecurityNumber || residency?.tin || '',
      tinNotAvailable: false,
      tinReason: '',
      reasonBExplanation: '',
    }
  })
}

const getTaxResidencies = (crsDetails) => {
  const details = unwrapCrsDetails(crsDetails)

  return Array.isArray(details?.countryOfTaxResidence)
    ? details.countryOfTaxResidence
    : Array.isArray(details?.taxResidencies)
      ? details.taxResidencies
      : []
}

const shouldAddFallbackCountry = (taxResidencies, fallbackCountryCode) => {
  if (!fallbackCountryCode) {
    return false
  }

  const hasFallbackCountry = taxResidencies.some(
    (residency) => residency?.countryOfTaxResidence === fallbackCountryCode,
  )
  const savedCountryCount = taxResidencies.filter(
    (residency) => Boolean(residency?.countryOfTaxResidence),
  ).length

  return !hasFallbackCountry && savedCountryCount < MAX_COUNTRIES
}

const shouldReplaceLastCountry = (taxResidencies, fallbackCountryCode) => {
  if (!fallbackCountryCode) {
    return false
  }

  const hasFallbackCountry = taxResidencies.some(
    (residency) => residency?.countryOfTaxResidence === fallbackCountryCode,
  )
  const savedCountryCount = taxResidencies.filter(
    (residency) => Boolean(residency?.countryOfTaxResidence),
  ).length

  return !hasFallbackCountry
    && savedCountryCount >= MAX_COUNTRIES
    && taxResidencies.length >= MAX_COUNTRIES
}

const putFallbackCountryFirst = (taxResidencies, fallbackCountryCode) => {
  if (!fallbackCountryCode) {
    return taxResidencies
  }

  const fallbackCountryIndex = taxResidencies.findIndex(
    (residency) => residency?.countryOfTaxResidence === fallbackCountryCode,
  )

  if (fallbackCountryIndex <= 0) {
    return taxResidencies
  }

  return [
    taxResidencies[fallbackCountryIndex],
    ...taxResidencies.slice(0, fallbackCountryIndex),
    ...taxResidencies.slice(fallbackCountryIndex + 1),
  ]
}

const deriveCountryResidenceAnswer = (countryCode, countryOfTaxResidence) => {
  if (!countryCode) {
    return null
  }

  return countryOfTaxResidence.some(
    (residency) => residency?.countryOfTaxResidence === countryCode,
  )
}

const unwrapCrsDetails = (crsDetails) => {
  if (crsDetails?.taxResidency) {
    return crsDetails.taxResidency
  }

  if (crsDetails?.taxResidencies && !Array.isArray(crsDetails.taxResidencies)) {
    return crsDetails.taxResidencies
  }

  return crsDetails ?? {}
}

const getRejectedFields = (crsDetails) => {
  const details = unwrapCrsDetails(crsDetails)

  return Array.isArray(crsDetails?.rejectedFields)
    ? crsDetails.rejectedFields
    : Array.isArray(details?.rejectedFields)
      ? details.rejectedFields
      : []
}

const mapCrsDetailsToFormValues = (
  crsDetails,
  defaultValues,
  fallbackCountryCode = '',
  indiciaCountries = {},
  isW9Signed = false,
  socialSecurityNumber = '',
) => {
  const details = unwrapCrsDetails(crsDetails)
  const taxResidencies = getTaxResidencies(details)
  const hasRetrievedTaxResidencyCountry = taxResidencies.some(
    (residency) => Boolean(residency?.countryOfTaxResidence),
  )
  const mappedTaxResidencies = taxResidencies.map((residency) => ({
    ...createCountryResidence(),
    ...residency,
    investmentSchemeQuestions: {
      ...initialCountryResidence.investmentSchemeQuestions,
      ...residency?.investmentSchemeQuestions,
    },
  }))
  const addFallbackCountry = shouldAddFallbackCountry(taxResidencies, fallbackCountryCode)
  const replaceLastCountry = shouldReplaceLastCountry(taxResidencies, fallbackCountryCode)
  const fallbackResidency = {
    ...createCountryResidence(fallbackCountryCode),
    ...(taxResidencies[0] || {}),
    countryOfTaxResidence: fallbackCountryCode,
    investmentSchemeQuestions: {
      ...initialCountryResidence.investmentSchemeQuestions,
      ...taxResidencies[0]?.investmentSchemeQuestions,
    },
  }
  const orderedTaxResidencies = putFallbackCountryFirst(
    mappedTaxResidencies,
    fallbackCountryCode,
  )
  const storedTaxResidencies = !hasRetrievedTaxResidencyCountry
    ? [fallbackResidency]
    : addFallbackCountry
      ? [createCountryResidence(fallbackCountryCode), ...mappedTaxResidencies]
      : replaceLastCountry
        ? [createCountryResidence(fallbackCountryCode), ...mappedTaxResidencies.slice(0, -1)]
      : orderedTaxResidencies
  const resolvedTaxResidencies = applyW9TaxResidency(
    storedTaxResidencies,
    isW9Signed,
    socialSecurityNumber,
  )

  const spentMoreThan90DaysCountry = details?.spentMoreThan90DaysCountry ?? ''
  const jurisdictionFiledIncomeTaxReturnsPreviousYear =
    details?.jurisdictionFiledIncomeTaxReturnsPreviousYear ?? ''
  const indiciaCountriesDetails = syncIndiciaCountryDetails(
    normalizeInitialIndiciaDetails({
      ...defaultValues.indiciaCountriesDetails,
      ...details?.indiciaCountriesDetails,
    }),
    indiciaCountries,
    resolvedTaxResidencies,
  )

  return {
    ...defaultValues,
    countryOfTaxResidence: resolvedTaxResidencies,
    holdsResidenceRightsInOtherJurisdiction:
      details?.holdsResidenceRightsInOtherJurisdiction
      ?? defaultValues.holdsResidenceRightsInOtherJurisdiction,
    otherResidenceRightsCountry:
      details?.otherResidenceRightsCountry ?? defaultValues.otherResidenceRightsCountry,
    spentMoreThan90DaysInOtherJurisdictionLastYear:
      details?.spentMoreThan90DaysInOtherJurisdictionLastYear
      ?? defaultValues.spentMoreThan90DaysInOtherJurisdictionLastYear,
    spentMoreThan90DaysCountry,
    // These fields are not returned by the API. If the dependent country is
    // already in taxResidencies, it was added; otherwise it was not added.
    add90DaysJurisidictionCountryAsCountryOfTaxResidence:
      deriveCountryResidenceAnswer(spentMoreThan90DaysCountry, resolvedTaxResidencies),
    reasonForNotAdding90DaysJurisdictionCountryAsCountryOfTaxResidence:
      details?.reasonForNotAdding90DaysJurisdictionCountryAsCountryOfTaxResidence
      ?? defaultValues.reasonForNotAdding90DaysJurisdictionCountryAsCountryOfTaxResidence,
    jurisdictionFiledIncomeTaxReturnsPreviousYear,
    addPreviousPersonalIncomeTaxJurisdictionCountryAsCountryOfTaxResidence:
      deriveCountryResidenceAnswer(
        jurisdictionFiledIncomeTaxReturnsPreviousYear,
        resolvedTaxResidencies,
      ),
    reasonForNotAddingPreviousPersonalIncomeTaxJurisdictionCountryAsCountryOfTaxResidence:
      details?.reasonForNotAddingPreviousPersonalIncomeTaxJurisdictionCountryAsCountryOfTaxResidence
      ?? defaultValues.reasonForNotAddingPreviousPersonalIncomeTaxJurisdictionCountryAsCountryOfTaxResidence,
    indiciaCountriesDetails,
  }
}

const mapCrsDetailsToPostPayload = (crsDetails) => {
  const details = unwrapCrsDetails(crsDetails)
  const taxResidencies = details.taxResidencies
  const postPayload = { ...details }

  delete postPayload.taxResidencies
  delete postPayload.rejectedFields

  return {
    ...postPayload,
    countryOfTaxResidence:
      details.countryOfTaxResidence
      ?? taxResidencies
      ?? [],
  }
}

const downloadCrsForm = (blob) => {
  const blobUrl = URL.createObjectURL(blob)
  const downloadLink = document.createElement('a')

  downloadLink.href = blobUrl
  downloadLink.download = 'crs-form.pdf'
  document.body.appendChild(downloadLink)
  downloadLink.click()
  downloadLink.remove()
  URL.revokeObjectURL(blobUrl)
}

const createCrsUpdatePayload = (values) => {
  const crsValues = { ...values }

  delete crsValues.add90DaysJurisidictionCountryAsCountryOfTaxResidence
  delete crsValues.addPreviousPersonalIncomeTaxJurisdictionCountryAsCountryOfTaxResidence

  return crsValues
}


const CRS = () => {
  const { kycDetails } = useStore()
  const [validateIndicia, setValidateIndicia] = useState(false)
  const [showIndiciaQuestions, setShowIndiciaQuestions] = useState(false)
  const [activeIndiciaAnswerKey, setActiveIndiciaAnswerKey] = useState(null)
  const [investmentSchemeAnswers, setInvestmentSchemeAnswers] = useState({})
  const [initialCrsDetails, setInitialCrsDetails] = useState({})
  const [rejectedFields, setRejectedFields] = useState([])
  const [showUnitedStatesPopup, setShowUnitedStatesPopup] = useState(false)
  const indiciaSectionRef = useRef(null)

  const applicationId = kycDetails?.applicationDetails?.minorId ? kycDetails?.applicationDetails?.minorId : kycDetails?.applicationDetails?.appId
  const isMinorApplication = Boolean(kycDetails?.applicationDetails?.minorId)
  const getCrsDetailsForApplication = isMinorApplication ? getCrsDetailsForMinor : getCrsDetails
  const updateCrsForApplication = isMinorApplication ? updateCrsForMinor : updateCrs
  const verifyCrsForApplication = isMinorApplication ? verifyCrsForMinor : verifyCrs
  const getCrsFormForApplication = isMinorApplication ? getCrsFormMinor : getCrsForm

  const indiciaCountries = useMemo(
    () => getCrsIndiciaCountries(kycDetails),
    [kycDetails],
  )
  const { isW9Signed, socialSecurityNumber } = useMemo(
    () => getFatcaW9Details(kycDetails),
    [kycDetails],
  )
  const indiciaCountriesRef = useRef(indiciaCountries)

  useEffect(() => {
    indiciaCountriesRef.current = indiciaCountries
  }, [indiciaCountries])

  const [fallbackCountryCode, setFallbackCountryCode] = useState(
    indiciaCountries.personal,
  )

  const crsSchema = useMemo(
    () => createCrsSchema({ indiciaCountries, validateIndicia, w9Signed: isW9Signed }),
    [indiciaCountries, isW9Signed, validateIndicia],
  )

  const resolver = useMemo(() => yupResolver(crsSchema), [crsSchema])


  const defaultTaxResidencies = useMemo(() => {
    const personalResidency = createCountryResidence(indiciaCountries.personal)

    if (isW9Signed && indiciaCountries.personal === UNITED_STATES_COUNTRY_CODE) {
      personalResidency.tin = socialSecurityNumber
    }

    if (isW9Signed && indiciaCountries.personal !== UNITED_STATES_COUNTRY_CODE) {
      return [personalResidency, createW9CountryResidence(socialSecurityNumber)]
    }

    return [personalResidency]
  }, [indiciaCountries.personal, isW9Signed, socialSecurityNumber])

  const defaultValues = useMemo(() => ({
    countryOfTaxResidence: defaultTaxResidencies,
    holdsResidenceRightsInOtherJurisdiction: null,
    otherResidenceRightsCountry: "",
    spentMoreThan90DaysInOtherJurisdictionLastYear: null,
    spentMoreThan90DaysCountry: '',
    add90DaysJurisidictionCountryAsCountryOfTaxResidence: null,
    reasonForNotAdding90DaysJurisdictionCountryAsCountryOfTaxResidence: {
      explanationType: '',
      otherExplanation: ''
    },
    jurisdictionFiledIncomeTaxReturnsPreviousYear: '',
    addPreviousPersonalIncomeTaxJurisdictionCountryAsCountryOfTaxResidence: null,
    reasonForNotAddingPreviousPersonalIncomeTaxJurisdictionCountryAsCountryOfTaxResidence: {
      explanationType: '',
      otherExplanation: ''
    },
    indiciaCountriesDetails: {
      personalIndicia: null,
      personalIndiciaReasonForNotAdding: "",
      personalIndiciaCountry: "",

      employmentIndicia: null,
      employmentIndiciaReasonForNotAdding: "",
      employmentIndiciaCountry: "",

      residentialIndicia: null,
      residentialIndiciaReasonForNotAdding: '',
      residentialIndiciaCountry: '',

      residentialMobileNumberIndicia: null,
      residentialMobileNumberIndiciaReasonForNotAdding: '',
      residentialMobileNumberCountry: "",

      telephone2IndiciaReasonForNotAdding: '',
      telephone2IndiciaCountry: '',
    }
  }), [defaultTaxResidencies])

  const {
    control,
    handleSubmit,
    setValue,
    trigger,
    getValues,
    reset,
    formState: { isSubmitting, dirtyFields },
  } = useForm({
    defaultValues,
    // Conditional indicia questions must retain their answers while another
    // question adds a country and causes the list to re-render.
    shouldUnregister: false,
    mode: "onChange",
    reValidateMode: "onChange",
    resolver,
  })

  const { fields, append, remove, } = useFieldArray({
    control,
    name: "countryOfTaxResidence"
  })

  const countries = countriesData

  const [showMaxCountriesMessage, setShowMaxCountriesMessage] = useState(false)


  const watchedTaxResidencies = useWatch({ control, name: 'countryOfTaxResidence' }) || []
  const watchedIndiciaCountriesDetails = useWatch({
    control,
    name: 'indiciaCountriesDetails',
  })
  const unamendedRejectedFields = useMemo(
    () => getUnamendedRejectedFields(rejectedFields, dirtyFields),
    [dirtyFields, rejectedFields],
  )
  const hasUnamendedRejectedFields = unamendedRejectedFields.length > 0

  // A row appended programmatically (e.g. from an indicia "Yes") can be missing its country
  // in the watched value, so fall back to the value the row was created with.
  const countryOfTaxResidence = fields.map((item, index) => ({
    ...watchedTaxResidencies[index],
    countryOfTaxResidence:
      watchedTaxResidencies[index]?.countryOfTaxResidence || item.countryOfTaxResidence,
  }))


  const taxResidenceCodeKey = countryOfTaxResidence
    .map((field) => field?.countryOfTaxResidence)
    .filter(Boolean)
    .join('|')
  const taxResidenceCodes = taxResidenceCodeKey ? taxResidenceCodeKey.split('|') : []

  // A row appended in code (e.g. from an indicia "Yes") shows its country in the select,
  // but the value can be missing from the form state, so validation then says
  // "Field cannot be empty". Write the country the row was created with back into the form.
  const restoreRowCountries = useCallback(() => {
    fields.forEach((item, index) => {
      const path = `countryOfTaxResidence.${index}.countryOfTaxResidence`

      if (item.countryOfTaxResidence && !getValues(path)) {
        setValue(path, item.countryOfTaxResidence)
      }
    })
  }, [fields, getValues, setValue])

  useEffect(() => {
    restoreRowCountries()
  }, [restoreRowCountries])

  // KYC source countries can change while this form is mounted. Clear any
  // answer that belongs to the previous source country so its explanation is
  // hidden and Review treats the new source as unanswered.
  useEffect(() => {
    const currentDetails = watchedIndiciaCountriesDetails || {}
    const syncedDetails = syncIndiciaCountryDetails(
      currentDetails,
      indiciaCountries,
      countryOfTaxResidence,
    )

    CRS_INDICIA_FIELDS.forEach((field) => {
      const { answerKey, reasonKey } = field
      const snapshotKey = getIndiciaCountrySnapshotKey(field)
      const currentAnswer = currentDetails[answerKey]
      const currentReason = currentDetails[reasonKey]
      const currentCountry = currentDetails[snapshotKey]

      if (currentAnswer !== syncedDetails[answerKey]) {
        setValue(
          `indiciaCountriesDetails.${answerKey}`,
          syncedDetails[answerKey],
          { shouldDirty: true, shouldValidate: true },
        )
      }

      if (currentReason !== syncedDetails[reasonKey]) {
        setValue(
          `indiciaCountriesDetails.${reasonKey}`,
          syncedDetails[reasonKey],
          { shouldDirty: true, shouldValidate: true },
        )
      }

      if (currentCountry !== syncedDetails[snapshotKey]) {
        setValue(
          `indiciaCountriesDetails.${snapshotKey}`,
          syncedDetails[snapshotKey],
          { shouldValidate: true },
        )
      }
    })
  }, [countryOfTaxResidence, indiciaCountries, setValue, watchedIndiciaCountriesDetails])

  const handleInvestmentSchemeChange = useCallback((index, answer) => {
    setInvestmentSchemeAnswers((currentAnswers) => ({
      ...currentAnswers,
      [index]: answer,
    }))
  }, [])

  const hasInvestmentSchemeResidence = countryOfTaxResidence.some((residency, index) => (
    HIGH_RISK_COUNTRIES.includes(residency?.countryOfTaxResidence)
    && (
      residency?.investmentSchemeQuestions?.obtainedResidenceRightsByInvestmentScheme === true
      || investmentSchemeAnswers[fields[index]?.id] === true
    )
  ))

  const appendEmptyCountry = useCallback(() => {
    if (fields.length >= MAX_COUNTRIES) {
      return
    }

    append(createCountryResidence())
  }, [append, fields.length])

  const appendCountryIfMissing = useCallback((countryCode) => {
    if (countryCode === UNITED_STATES_COUNTRY_CODE) {
      setShowUnitedStatesPopup(true)
      return false
    }

    if (
      !countryCode
      || countryOfTaxResidence.some((residency) => residency?.countryOfTaxResidence === countryCode)
    ) {
      return true
    }

    // The form starts with one empty residency row. Reuse an empty row for a
    // country added by an indicia/high-risk question instead of leaving that
    // row behind to fail the required country validation on submit.
    const emptyRowIndex = countryOfTaxResidence.findIndex(
      (residency) => !residency?.countryOfTaxResidence,
    )

    if (emptyRowIndex !== -1) {
      setValue(
        `countryOfTaxResidence.${emptyRowIndex}.countryOfTaxResidence`,
        countryCode,
        { shouldDirty: true, shouldValidate: true },
      )
      setShowMaxCountriesMessage(false)
      return true
    }

    if (fields.length >= MAX_COUNTRIES) {
      setShowMaxCountriesMessage(true)
      return false
    }

    setShowMaxCountriesMessage(false)
    const newCountryIndex = fields.length
    append(createCountryResidence(countryCode))
    setValue(
      `countryOfTaxResidence.${newCountryIndex}.countryOfTaxResidence`,
      countryCode,
      { shouldDirty: true, shouldValidate: true },
    )
    return true
  }, [append, countryOfTaxResidence, fields.length, setValue])

  const openMissingIndiciaQuestion = useCallback((formValues = getValues()) => {
    const syncedIndiciaCountriesDetails = syncIndiciaCountryDetails(
      formValues.indiciaCountriesDetails,
      indiciaCountries,
      formValues.countryOfTaxResidence,
    )
    const missingIndiciaFields = getMissingIndiciaFields({
      countryOfTaxResidence: formValues.countryOfTaxResidence,
      indiciaCountries,
      indiciaCountriesDetails: syncedIndiciaCountriesDetails,
    })

    if (missingIndiciaFields.length === 0) {
      return false
    }

    CRS_INDICIA_FIELDS.forEach((field) => {
      const { answerKey, reasonKey } = field
      const snapshotKey = getIndiciaCountrySnapshotKey(field)
      setValue(
        `indiciaCountriesDetails.${answerKey}`,
        syncedIndiciaCountriesDetails[answerKey],
        { shouldDirty: true, shouldValidate: true },
      )
      setValue(
        `indiciaCountriesDetails.${snapshotKey}`,
        syncedIndiciaCountriesDetails[snapshotKey],
        { shouldValidate: true },
      )

      setValue(
        `indiciaCountriesDetails.${reasonKey}`,
        syncedIndiciaCountriesDetails[reasonKey],
        { shouldDirty: true, shouldValidate: true },
      )
    })

    setValidateIndicia(true)
    setShowIndiciaQuestions(true)
    setActiveIndiciaAnswerKey(missingIndiciaFields[0].answerKey)
    // wait for the Collapse to mount, then bring the questions into view
    setTimeout(() => {
      indiciaSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 300)
    return true
  }, [getValues, indiciaCountries, setValue])

  const onSubmit = async (values) => {
    setShowMaxCountriesMessage(false)

    if (hasUnamendedRejectedFields) {
      return
    }

    setValidateIndicia(true)

    const missingIndiciaFields = getMissingIndiciaFields({
      countryOfTaxResidence: values.countryOfTaxResidence,
      indiciaCountries,
      indiciaCountriesDetails: values.indiciaCountriesDetails,
    })

    if (missingIndiciaFields.length > 0) {
      openMissingIndiciaQuestion(values)
      return
    }

    try {
      const crsUpdatePayload = createCrsUpdatePayload(values)
      const changedFields = getChangedFields(initialCrsDetails, crsUpdatePayload)


      await trackPromise((async () => {
        await updateCrsForApplication({ ...crsUpdatePayload, changedFields }, applicationId)
        await verifyCrsForApplication(applicationId)
        const crsFormBlob = await getCrsFormForApplication(applicationId)
        downloadCrsForm(crsFormBlob)
      })())
    } catch (error) {
      console.log(error)
    }
  }

  // Form is invalid (e.g. a TIN is missing): still reveal the indicia questions
  // so the user sees every pending question, and start validating them
  const onInvalid = () => {
    openMissingIndiciaQuestion()
  }

  useEffect(() => {
    let isMounted = true

    const loadCrsDetails = async () => {
      try {
        const response = await trackPromise(getCrsDetailsForApplication(applicationId))
        if (!isMounted) return

        // Support both a direct payload and the common { data: payload } API shape.
        const crsDetails = response?.data ?? response
        const currentIndiciaCountries = indiciaCountriesRef.current
        setRejectedFields(getRejectedFields(crsDetails))
        const personalCountry = currentIndiciaCountries.personal;

        reset(mapCrsDetailsToFormValues(
          crsDetails,
          defaultValues,
          currentIndiciaCountries.personal,
          currentIndiciaCountries,
          isW9Signed,
          socialSecurityNumber,
        ))
        setFallbackCountryCode(personalCountry || "")
        setInitialCrsDetails(mapCrsDetailsToPostPayload(crsDetails))
      } catch (error) {
        console.log(error)
      }
    }

    loadCrsDetails()

    return () => {
      isMounted = false
    }
  }, [
    applicationId,
    defaultValues,
    getCrsDetailsForApplication,
    indiciaCountries.personal,
    isW9Signed,
    reset,
    socialSecurityNumber,
  ])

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
        onSubmit={(event) => {
          restoreRowCountries()
          return handleSubmit(onSubmit, onInvalid)(event)
        }}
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
              canRemove={index > 0 && !(
                isW9Signed
                && item.countryOfTaxResidence === UNITED_STATES_COUNTRY_CODE
              )}
              onRemove={remove}
              countries={countries}
              selectedCountryCodes={taxResidenceCodes}
              initialCountryOfTaxResidence={item.countryOfTaxResidence}
              isCountryLocked={Boolean(fallbackCountryCode && index === 0)}
              isW9TaxResidency={Boolean(
                isW9Signed
                && item.countryOfTaxResidence === UNITED_STATES_COUNTRY_CODE
              )}
              onInvestmentSchemeChange={(answer) => handleInvestmentSchemeChange(item.id, answer)}
              onUnitedStatesSelected={() => setShowUnitedStatesPopup(true)}
              rejectedFields={rejectedFields}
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
            hasInvestmentSchemeResidence={hasInvestmentSchemeResidence}
            rejectedFields={rejectedFields}
          />

          <div ref={indiciaSectionRef}>
            <IndiciaQuestions
              control={control}
              setValue={setValue}
              countries={countries}
              indiciaCountries={indiciaCountries}
              selectedCountryCodes={taxResidenceCodes}
              showQuestions={showIndiciaQuestions}
              onAddCountry={appendCountryIfMissing}
              activeAnswerKey={activeIndiciaAnswerKey}
              onModalClose={() => setActiveIndiciaAnswerKey(null)}
              rejectedFields={rejectedFields}
            />
          </div>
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
          disabled={isSubmitting || hasUnamendedRejectedFields}
          onClick={(event) => {
            if (openMissingIndiciaQuestion()) {
              event.preventDefault()
            }
          }}
        >
          {isSubmitting ? 'Generating CRS form...' : 'Review CRS Self certification form'}
        </Button>
      </div>

      <CustomModal
        open={showUnitedStatesPopup}
        onClose={() => setShowUnitedStatesPopup(false)}
        title="Unable to add country"
        content={US_TAX_RESIDENCY_ERROR}
        actionButtonText="Close"
        onActionClick={() => setShowUnitedStatesPopup(false)}
      />

    </div>
  )
}

export default CRS
