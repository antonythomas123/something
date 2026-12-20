import { useEffect, useMemo, useRef } from 'react'
import { Collapse } from '@mui/material'
import { useFormState, useWatch } from 'react-hook-form'
import { ControlledRadioGroup } from '../../components/CustomRadioGroup'
import { ControlledSelect } from '../../components/CustomSelect'
import { ControlledTextField } from '../../components/CustomTextField'
import reasonableExplanationsData from '../../data/reasonableExplanations.json'
import { getFieldError } from '../rejectedFields'

const REASON_OPTIONS = [
    ...reasonableExplanationsData,
    { name: 'Others', value: 'OTHERS' },
]

const EMPTY_REASON = {
    explanationType: '',
    otherExplanation: '',
}

const HighRiskQuestions = ({
    control,
    setValue,
    countries,
    selectedCountryCodes,
    onAddCountry,
    hasInvestmentSchemeResidence,
    rejectedFields = [],
}) => {
    const { errors, dirtyFields } = useFormState({ control })
    const holdsResidenceRights = useWatch({ control, name: 'holdsResidenceRightsInOtherJurisdiction' })
    const otherResidenceRightsCountry = useWatch({ control, name: 'otherResidenceRightsCountry' })
    const spentMoreThan90Days = useWatch({ control, name: 'spentMoreThan90DaysInOtherJurisdictionLastYear' })
    const spentMoreThan90DaysCountry = useWatch({ control, name: 'spentMoreThan90DaysCountry' })
    const add90DaysCountry = useWatch({
        control,
        name: 'add90DaysJurisidictionCountryAsCountryOfTaxResidence',
    })
    const jurisdictionFiledIncomeTaxReturns = useWatch({
        control,
        name: 'jurisdictionFiledIncomeTaxReturnsPreviousYear',
    })
    const addIncomeTaxCountry = useWatch({
        control,
        name: 'addPreviousPersonalIncomeTaxJurisdictionCountryAsCountryOfTaxResidence',
    })
    const reasonForNotAdding90Days = useWatch({
        control,
        name: 'reasonForNotAdding90DaysJurisdictionCountryAsCountryOfTaxResidence',
    })
    const reasonForNotAddingPreviousPersonalIncomeTax = useWatch({
        control,
        name: 'reasonForNotAddingPreviousPersonalIncomeTaxJurisdictionCountryAsCountryOfTaxResidence',
    })
    const previousSelectedCountryCodes = useRef(selectedCountryCodes)
    const previousHasInvestmentSchemeResidence = useRef(hasInvestmentSchemeResidence)
    const selectedCountryCount = selectedCountryCodes?.length || 0
    const getError = (fieldPath, validationError) => getFieldError(
        fieldPath,
        rejectedFields,
        validationError,
        dirtyFields,
    )

    const otherResidenceCountryOptions = useMemo(
        () => countries || [],
        [countries],
    )

    const spentMoreThan90DaysCountryOptions = useMemo(
        () => countries || [],
        [countries],
    )

    const incomeTaxCountryOptions = useMemo(
        () => countries || [],
        [countries],
    )

    const spentMoreThan90DaysCountryName = countries?.find((country) => country?.value === spentMoreThan90DaysCountry)?.name
    const incomeTaxCountryName = countries?.find((country) => country?.value === jurisdictionFiledIncomeTaxReturns)?.name

    const isAdditionalCountry = (countryCode) => (
        Boolean(countryCode) && !selectedCountryCodes?.includes(countryCode)
    )

    const handleOtherResidenceCountryChange = (countryCode) => {
        const wasAdded = onAddCountry(countryCode)

        if (wasAdded === false) {
            setValue('otherResidenceRightsCountry', '')
        }
    }

    const handleSpentMoreThan90DaysCountryChange = () => {
        setValue('add90DaysJurisidictionCountryAsCountryOfTaxResidence', null)
        setValue('reasonForNotAdding90DaysJurisdictionCountryAsCountryOfTaxResidence', { ...EMPTY_REASON })
    }

    const handleAddSpentMoreThan90DaysCountryChange = (answer) => {
        if (answer === true) {
            const wasAdded = onAddCountry(spentMoreThan90DaysCountry)

            if (wasAdded === false) {
                setValue('spentMoreThan90DaysCountry', '')
                setValue('add90DaysJurisidictionCountryAsCountryOfTaxResidence', null)
                setValue('reasonForNotAdding90DaysJurisdictionCountryAsCountryOfTaxResidence', { ...EMPTY_REASON })
                return
            }

            setValue('reasonForNotAdding90DaysJurisdictionCountryAsCountryOfTaxResidence', { ...EMPTY_REASON })
        }
    }

    const handleIncomeTaxCountryChange = () => {
        setValue('addPreviousPersonalIncomeTaxJurisdictionCountryAsCountryOfTaxResidence', null)
        setValue('reasonForNotAddingPreviousPersonalIncomeTaxJurisdictionCountryAsCountryOfTaxResidence', { ...EMPTY_REASON })
    }

    const handleAddIncomeTaxCountryChange = (answer) => {
        if (answer === true) {
            const wasAdded = onAddCountry(jurisdictionFiledIncomeTaxReturns)

            if (wasAdded === false) {
                setValue('jurisdictionFiledIncomeTaxReturnsPreviousYear', '')
                setValue('addPreviousPersonalIncomeTaxJurisdictionCountryAsCountryOfTaxResidence', null)
                setValue('reasonForNotAddingPreviousPersonalIncomeTaxJurisdictionCountryAsCountryOfTaxResidence', { ...EMPTY_REASON })
                return
            }

            setValue('reasonForNotAddingPreviousPersonalIncomeTaxJurisdictionCountryAsCountryOfTaxResidence', { ...EMPTY_REASON })
        }
    }

    useEffect(() => {
        const wasInvestmentSchemeResidence = previousHasInvestmentSchemeResidence.current
        previousHasInvestmentSchemeResidence.current = hasInvestmentSchemeResidence

        if (!wasInvestmentSchemeResidence || hasInvestmentSchemeResidence) {
            return
        }

        setValue('holdsResidenceRightsInOtherJurisdiction', null)
        setValue('otherResidenceRightsCountry', '')
        setValue('spentMoreThan90DaysInOtherJurisdictionLastYear', null)
        setValue('spentMoreThan90DaysCountry', '')
        setValue('add90DaysJurisidictionCountryAsCountryOfTaxResidence', null)
        setValue('reasonForNotAdding90DaysJurisdictionCountryAsCountryOfTaxResidence', { ...EMPTY_REASON })
        setValue('jurisdictionFiledIncomeTaxReturnsPreviousYear', '')
        setValue('addPreviousPersonalIncomeTaxJurisdictionCountryAsCountryOfTaxResidence', null)
        setValue('reasonForNotAddingPreviousPersonalIncomeTaxJurisdictionCountryAsCountryOfTaxResidence', { ...EMPTY_REASON })
    }, [hasInvestmentSchemeResidence, setValue])

    useEffect(() => {
        if (selectedCountryCount < 2) return

        setValue('holdsResidenceRightsInOtherJurisdiction', null)
        setValue('otherResidenceRightsCountry', '')
    }, [selectedCountryCount, setValue])

    useEffect(() => {
        const removedCountryCodes = (previousSelectedCountryCodes.current || []).filter(
            (countryCode) => !selectedCountryCodes?.includes(countryCode),
        )

        previousSelectedCountryCodes.current = selectedCountryCodes

        if (removedCountryCodes.length === 0) {
            return
        }

        if (
            otherResidenceRightsCountry
            && removedCountryCodes.includes(otherResidenceRightsCountry)
        ) {
            setValue('otherResidenceRightsCountry', '')
        }

        if (
            spentMoreThan90DaysCountry
            && add90DaysCountry === true
            && removedCountryCodes.includes(spentMoreThan90DaysCountry)
        ) {
            setValue('spentMoreThan90DaysCountry', '')
            setValue('add90DaysJurisidictionCountryAsCountryOfTaxResidence', null)
            setValue('reasonForNotAdding90DaysJurisdictionCountryAsCountryOfTaxResidence', { ...EMPTY_REASON })
        }

        if (
            jurisdictionFiledIncomeTaxReturns
            && addIncomeTaxCountry === true
            && removedCountryCodes.includes(jurisdictionFiledIncomeTaxReturns)
        ) {
            setValue('jurisdictionFiledIncomeTaxReturnsPreviousYear', '')
            setValue('addPreviousPersonalIncomeTaxJurisdictionCountryAsCountryOfTaxResidence', null)
            setValue('reasonForNotAddingPreviousPersonalIncomeTaxJurisdictionCountryAsCountryOfTaxResidence', { ...EMPTY_REASON })
        }
    }, [
        add90DaysCountry,
        addIncomeTaxCountry,
        jurisdictionFiledIncomeTaxReturns,
        otherResidenceRightsCountry,
        selectedCountryCodes,
        setValue,
        spentMoreThan90DaysCountry,
    ])

    if (!hasInvestmentSchemeResidence) {
        return null
    }

    const showAdditionalCountryQuestion = selectedCountryCount < 2
    const spentMoreThan90DaysCountryIsAdditional = isAdditionalCountry(spentMoreThan90DaysCountry)
    const incomeTaxCountryIsAdditional = isAdditionalCountry(jurisdictionFiledIncomeTaxReturns)

    return (
        <Collapse in={hasInvestmentSchemeResidence} timeout={300} mountOnEnter unmountOnExit>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <Collapse in={showAdditionalCountryQuestion} timeout={250} mountOnEnter unmountOnExit>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <ControlledRadioGroup
                            name="holdsResidenceRightsInOtherJurisdiction"
                            control={control}
                            option1="Yes"
                            option2="No"
                            label="Do you hold residence rights in any other jurisdiction(s)?"
                            error={getError(
                                'holdsResidenceRightsInOtherJurisdiction',
                                errors?.holdsResidenceRightsInOtherJurisdiction?.message,
                            )}
                        />

                        <Collapse in={holdsResidenceRights === true} timeout={250} mountOnEnter unmountOnExit>
                            <ControlledSelect
                                name="otherResidenceRightsCountry"
                                control={control}
                                options={otherResidenceCountryOptions}
                                label="Please specify the country"
                                isCountry={true}
                                isEditMode={true}
                                onChange={handleOtherResidenceCountryChange}
                                error={getError(
                                    'otherResidenceRightsCountry',
                                    errors?.otherResidenceRightsCountry?.message,
                                )}
                            />
                        </Collapse>
                    </div>
                </Collapse>

                <ControlledRadioGroup
                    name="spentMoreThan90DaysInOtherJurisdictionLastYear"
                    control={control}
                    option1="Yes"
                    option2="No"
                    label="Have you spent more than 90 days in any other jurisdiction(s) during the previous year?"
                    error={getError(
                        'spentMoreThan90DaysInOtherJurisdictionLastYear',
                        errors?.spentMoreThan90DaysInOtherJurisdictionLastYear?.message,
                    )}
                />

                <Collapse in={spentMoreThan90Days === true} timeout={250} mountOnEnter unmountOnExit>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <ControlledSelect
                            name="spentMoreThan90DaysCountry"
                            control={control}
                            options={spentMoreThan90DaysCountryOptions}
                            label="Please specify the country"
                            isCountry={true}
                            isEditMode={true}
                            onChange={handleSpentMoreThan90DaysCountryChange}
                            error={getError(
                                'spentMoreThan90DaysCountry',
                                errors?.spentMoreThan90DaysCountry?.message,
                            )}
                        />

                        <Collapse
                            in={spentMoreThan90DaysCountryIsAdditional}
                            timeout={250}
                            mountOnEnter
                            unmountOnExit
                        >
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                <ControlledRadioGroup
                                    name="add90DaysJurisidictionCountryAsCountryOfTaxResidence"
                                    control={control}
                                    option1="Yes"
                                    option2="No"
                                    label={`Do you want to add ${spentMoreThan90DaysCountryName || 'this country'} as country of tax residence?`}
                                    error={getError(
                                        'add90DaysJurisidictionCountryAsCountryOfTaxResidence',
                                        errors?.add90DaysJurisidictionCountryAsCountryOfTaxResidence?.message,
                                    )}
                                    onChange={handleAddSpentMoreThan90DaysCountryChange}
                                />

                                <Collapse
                                    in={add90DaysCountry === false}
                                    timeout={250}
                                    mountOnEnter
                                    unmountOnExit
                                >
                                    <ControlledSelect
                                        name="reasonForNotAdding90DaysJurisdictionCountryAsCountryOfTaxResidence.explanationType"
                                        control={control}
                                        options={REASON_OPTIONS}
                                        label="Account Holder Reasonable Explanation related to the country(ies) of Tax Residence"
                                        isEditMode={true}
                                        error={getError(
                                            'reasonForNotAdding90DaysJurisdictionCountryAsCountryOfTaxResidence.explanationType',
                                            errors?.reasonForNotAdding90DaysJurisdictionCountryAsCountryOfTaxResidence?.explanationType?.message,
                                        )}
                                    />
                                    <Collapse
                                        in={reasonForNotAdding90Days?.explanationType === 'OTHERS'}
                                        timeout={250}
                                        mountOnEnter
                                        unmountOnExit
                                    >
                                        <ControlledTextField
                                            name="reasonForNotAdding90DaysJurisdictionCountryAsCountryOfTaxResidence.otherExplanation"
                                            control={control}
                                            label="Other Explanation"
                                            isEditMode={true}
                                            error={getError(
                                                'reasonForNotAdding90DaysJurisdictionCountryAsCountryOfTaxResidence.otherExplanation',
                                                errors?.reasonForNotAdding90DaysJurisdictionCountryAsCountryOfTaxResidence?.otherExplanation?.message,
                                            )}
                                        />
                                    </Collapse>
                                </Collapse>
                            </div>
                        </Collapse>
                    </div>
                </Collapse>

                <ControlledSelect
                    name="jurisdictionFiledIncomeTaxReturnsPreviousYear"
                    control={control}
                    options={incomeTaxCountryOptions}
                    label="In which jurisdiction(s) have you filed personal income tax returns during the previous year?"
                    isCountry={true}
                    isEditMode={true}
                    onChange={handleIncomeTaxCountryChange}
                    error={getError(
                        'jurisdictionFiledIncomeTaxReturnsPreviousYear',
                        errors?.jurisdictionFiledIncomeTaxReturnsPreviousYear?.message,
                    )}
                />

                <Collapse in={incomeTaxCountryIsAdditional} timeout={250} mountOnEnter unmountOnExit>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <ControlledRadioGroup
                            name="addPreviousPersonalIncomeTaxJurisdictionCountryAsCountryOfTaxResidence"
                            control={control}
                            option1="Yes"
                            option2="No"
                            label={`Do you want to add ${incomeTaxCountryName || 'this country'} as country of tax residence?`}
                            error={getError(
                                'addPreviousPersonalIncomeTaxJurisdictionCountryAsCountryOfTaxResidence',
                                errors?.addPreviousPersonalIncomeTaxJurisdictionCountryAsCountryOfTaxResidence?.message,
                            )}
                            onChange={handleAddIncomeTaxCountryChange}
                        />

                        <Collapse
                            in={addIncomeTaxCountry === false}
                            timeout={250}
                            mountOnEnter
                            unmountOnExit
                        >
                                    <ControlledSelect
                                        name="reasonForNotAddingPreviousPersonalIncomeTaxJurisdictionCountryAsCountryOfTaxResidence.explanationType"
                                        control={control}
                                        options={REASON_OPTIONS}
                                        label="Account Holder Reasonable Explanation related to the country(ies) of Tax Residence"
                                        isEditMode={true}
                                        error={getError(
                                            'reasonForNotAddingPreviousPersonalIncomeTaxJurisdictionCountryAsCountryOfTaxResidence.explanationType',
                                            errors?.reasonForNotAddingPreviousPersonalIncomeTaxJurisdictionCountryAsCountryOfTaxResidence?.explanationType?.message,
                                        )}
                                    />
                                    <Collapse
                                        in={reasonForNotAddingPreviousPersonalIncomeTax?.explanationType === 'OTHERS'}
                                        timeout={250}
                                        mountOnEnter
                                        unmountOnExit
                                    >
                                        <ControlledTextField
                                            name="reasonForNotAddingPreviousPersonalIncomeTaxJurisdictionCountryAsCountryOfTaxResidence.otherExplanation"
                                            control={control}
                                            label="Other Explanation"
                                            isEditMode={true}
                                            error={getError(
                                                'reasonForNotAddingPreviousPersonalIncomeTaxJurisdictionCountryAsCountryOfTaxResidence.otherExplanation',
                                                errors?.reasonForNotAddingPreviousPersonalIncomeTaxJurisdictionCountryAsCountryOfTaxResidence?.otherExplanation?.message,
                                            )}
                                        />
                                    </Collapse>
                        </Collapse>
                    </div>
                </Collapse>
            </div>
        </Collapse>
    )
}

export default HighRiskQuestions
