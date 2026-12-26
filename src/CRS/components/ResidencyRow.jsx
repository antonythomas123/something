import { useEffect, useMemo } from 'react'
import { useFormState, useWatch } from 'react-hook-form'
import { HIGH_RISK_COUNTRIES } from '../../constants/constants'
import { ControlledSelect } from '../../components/CustomSelect'
import { ControlledTextField } from '../../components/CustomTextField'
import { ControlledCheckbox } from '../../components/CustomCheckbox'
import { ControlledRadioGroup } from '../../components/CustomRadioGroup'
import { Collapse } from '@mui/material'
import reasonForNotFillingData from '../../data/reasonsForNotFilling.json'
import { AUTO_TIN_VALIDATIONS, DEFAULT_TIN_MAX_LENGTH } from '../../data/autoTinValidations'
import { COUNTRIES_WITHOUT_TIN, DEFAULT_REASON_FOR_NO_TIN } from '../../data/countriesWithoutTin'
import { getFieldError } from '../rejectedFields'
import { US_TAX_RESIDENCY_ERROR } from '../../constants/constants'

const ResidencyRow = ({
    index,
    control,
    setValue,
    trigger,
    canRemove,
    onRemove,
    countries,
    selectedCountryCodes,
    initialCountryOfTaxResidence,
    isCountryLocked = false,
    isW9TaxResidency = false,
    onInvestmentSchemeChange,
    onUnitedStatesSelected,
    rejectedFields = [],
}) => {
    const UNITED_STATES_COUNTRY_CODE = 'US'
    const base = `countryOfTaxResidence.${index}`
    const { errors, dirtyFields } = useFormState({ control, name: base })
    const rowErrors = errors?.countryOfTaxResidence?.[index]

    const notApplicableTIN = useWatch({ control, name: `${base}.tinNotAvailable` })
    const watchedCountryOfTaxResidenceCode = useWatch({ control, name: `${base}.countryOfTaxResidence` })
    const countryOfTaxResidenceCode = watchedCountryOfTaxResidenceCode || initialCountryOfTaxResidence
    const reason = useWatch({ control, name: `${base}.tinReason` })
    const getError = (fieldName, validationError) => getFieldError(
        `${base}.${fieldName}`,
        rejectedFields,
        validationError,
        dirtyFields,
    )

    const isUnitedStates = countryOfTaxResidenceCode === UNITED_STATES_COUNTRY_CODE
    const isW9UsTaxResidency = isW9TaxResidency && isUnitedStates
    const isHighRiskCountry = HIGH_RISK_COUNTRIES.includes(countryOfTaxResidenceCode)
    const isAutoTinCountry = Boolean(AUTO_TIN_VALIDATIONS[countryOfTaxResidenceCode])
    const isCountryWithoutTin = COUNTRIES_WITHOUT_TIN.includes(countryOfTaxResidenceCode)


    const residenceCountry = useMemo(
        () => countries?.find((country) => country?.value === countryOfTaxResidenceCode)?.name,
        [countries, countryOfTaxResidenceCode],
    )

    const availableCountries = useMemo(
        () => countries?.filter((country) => (
            country?.value === countryOfTaxResidenceCode || !selectedCountryCodes?.includes(country?.value)
        )) || [],
        [countries, countryOfTaxResidenceCode, selectedCountryCodes],
    )

    useEffect(() => {
        if (notApplicableTIN && isCountryWithoutTin && !reason) {
            setValue(`${base}.tinReason`, DEFAULT_REASON_FOR_NO_TIN)
        }
    }, [base, isCountryWithoutTin, notApplicableTIN, reason, setValue])

    useEffect(() => {
        if (!isAutoTinCountry) return

        if (notApplicableTIN) {
            setValue(`${base}.tinNotAvailable`, false)
        }

        if (reason) {
            setValue(`${base}.tinReason`, '')
        }

        setValue(`${base}.reasonBExplanation`, '')
    }, [base, isAutoTinCountry, notApplicableTIN, reason, setValue])

    useEffect(() => {
        if (notApplicableTIN === true) return

        if (reason) {
            setValue(`${base}.tinReason`, '')
        }

        setValue(`${base}.reasonBExplanation`, '')
    }, [base, notApplicableTIN, reason, setValue])

    const handleNotApplicableTINChange = (isNotApplicable) => {
        if (isNotApplicable) {
            setValue(`${base}.tin`, '')

            if (isCountryWithoutTin) {
                setValue(`${base}.tinReason`, DEFAULT_REASON_FOR_NO_TIN)
            }
        } else {
            setValue(`${base}.tinReason`, '')
            setValue(`${base}.reasonBExplanation`, '')
        }
        trigger(`${base}.tin`)
    }

    const handleCountryChange = (nextCountryCode) => {
        if (nextCountryCode === countryOfTaxResidenceCode) {
            return
        }

        setValue(`${base}.tin`, '')
        setValue(`${base}.tinNotAvailable`, false)
        setValue(`${base}.tinReason`, '')
        setValue(`${base}.reasonBExplanation`, '')
        setValue(`${base}.investmentSchemeQuestions.obtainedResidenceRightsByInvestmentScheme`, null)
        onInvestmentSchemeChange?.(null)
    }

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: "center" }}>
                <span>Country {index + 1}</span>
                {canRemove && (
                    <button type="button" onClick={() => onRemove(index)}>
                        Delete
                    </button>
                )}
            </div>

            <ControlledSelect
                name={`${base}.countryOfTaxResidence`}
                control={control}
                options={availableCountries}
                label="Country"
                disabled={isCountryLocked}
                error={getError(
                    'countryOfTaxResidence',
                    rowErrors?.countryOfTaxResidence?.message
                    || (isUnitedStates && !isW9UsTaxResidency ? US_TAX_RESIDENCY_ERROR : ''),
                )}
                isCountry={true}
                isEditMode={true}
                restrictedCountry={UNITED_STATES_COUNTRY_CODE}
                onRestrictedOptionClick={onUnitedStatesSelected}
                onChange={handleCountryChange}
            />

            {!notApplicableTIN && (
                <ControlledTextField
                    name={`${base}.tin`}
                    control={control}
                    label="Tax Identification number"
                    isEditMode={true}
                    disabled={isUnitedStates}
                    maxLength={isAutoTinCountry ? undefined : DEFAULT_TIN_MAX_LENGTH}
                    error={getError('tin', rowErrors?.tin?.message)}
                />
            )}

            {!isAutoTinCountry && !isW9UsTaxResidency && (
                <>
                    <div style={{ display: 'flex', gap: '8px' }}>
                        <ControlledCheckbox
                            name={`${base}.tinNotAvailable`}
                            control={control}
                            onChange={handleNotApplicableTINChange}
                            error={getError('tinNotAvailable')}
                        />
                        <span style={{ color: getError('tinNotAvailable') ? '#D32F2F' : undefined }}>
                            TIN is not applicable
                        </span>

                    </div>

                    <Collapse in={notApplicableTIN} timeout={250} mountOnEnter unmountOnExit>
                        <ControlledSelect
                            name={`${base}.tinReason`}
                            control={control}
                            isEditMode={true}
                            options={reasonForNotFillingData}
                            label="Reason for not filling TIN number"
                            error={getError('tinReason', rowErrors?.tinReason?.message)}
                        />
                    </Collapse>

                    <Collapse in={reason === "B"} timeout={250} mountOnEnter unmountOnExit>
                        <ControlledTextField
                            name={`${base}.reasonBExplanation`}
                            control={control}
                            isEditMode={true}
                            label="Explanation for reason B"
                            error={getError('reasonBExplanation', rowErrors?.reasonBExplanation?.message)}
                        />
                    </Collapse>
                </>
            )}


            <Collapse in={isHighRiskCountry} timeout={300} mountOnEnter unmountOnExit>
                <ControlledRadioGroup
                    name={`${base}.investmentSchemeQuestions.obtainedResidenceRightsByInvestmentScheme`}
                    control={control}
                    option1={"Yes"}
                    option2={"No"}
                    error={getError(
                        'investmentSchemeQuestions.obtainedResidenceRightsByInvestmentScheme',
                        rowErrors?.investmentSchemeQuestions?.obtainedResidenceRightsByInvestmentScheme?.message,
                    )}
                    label={`Did you obtain residence rights in ${residenceCountry} under an investment/Residency by Investment scheme?`}
                    onChange={onInvestmentSchemeChange}
                />
            </Collapse>
        </div>
    )
}

export default ResidencyRow
