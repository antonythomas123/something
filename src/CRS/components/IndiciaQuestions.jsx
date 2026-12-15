import { useMemo } from 'react'
import { Collapse } from '@mui/material'
import { Controller, useFormState, useWatch } from 'react-hook-form'
import { ControlledSelect } from '../../components/CustomSelect'
import CustomModal from '../../components/CustomModal'
import reasonableExplanationsData from '../../data/reasonableExplanations.json'
import { CRS_INDICIA_FIELDS } from '../indicia'
import { getFieldError } from '../rejectedFields'

// "Others" must not be offered
const REASON_OPTIONS = reasonableExplanationsData.filter(
    (option) => option?.name?.trim().toLowerCase() !== 'others',
)

const IndiciaQuestions = ({
    control,
    setValue,
    countries,
    indiciaCountries,
    selectedCountryCodes,
    showQuestions,
    onAddCountry,
    activeAnswerKey,
    onModalClose,
    rejectedFields = [],
}) => {
    const { errors, dirtyFields } = useFormState({ control })
    const watchedIndiciaCountryDetails = useWatch({
        control,
        name: 'indiciaCountriesDetails',
        defaultValue: {},
    })
    const indiciaCountriesDetails = useMemo(
        () => watchedIndiciaCountryDetails || {},
        [watchedIndiciaCountryDetails],
    )

    // Keep every configured question mounted after the section has been shown.
    // The country may become selected when another question is answered, but
    // unmounting this field would unregister its previous answer.
    const indiciaFields = useMemo(
        () => CRS_INDICIA_FIELDS.filter(({ countryKey }) => {
            const countryCode = indiciaCountries?.[countryKey]
            return Boolean(countryCode)
        }),
        [indiciaCountries],
    )

    const handleIndiciaAnswer = (
        { answerKey, countryKey, reasonKey },
        answer,
        onAnswerChange,
    ) => {
        const answerName = `indiciaCountriesDetails.${answerKey}`
        const reasonName = `indiciaCountriesDetails.${reasonKey}`

        if (answer === true) {
            const wasAdded = onAddCountry(indiciaCountries[countryKey])

            if (wasAdded === false) {
                setValue(answerName, null, { shouldDirty: true })
                return
            }
        }

        // Re-apply the answer after adding the country. The country update can
        // cause the field-array/indicia section to render again in the same
        // interaction, so the answer must be written explicitly afterwards.
        onAnswerChange(answer)
        setValue(reasonName, '', { shouldDirty: true })
        onModalClose?.()
    }

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {indiciaFields.map(({ answerKey, countryKey, reasonKey }) => {
                const countryCode = indiciaCountries?.[countryKey]
                const countryName = countries?.find((country) => country?.value === countryCode)?.name
                const answer = indiciaCountriesDetails?.[answerKey]
                const reason = indiciaCountriesDetails?.[reasonKey]
                const field = CRS_INDICIA_FIELDS.find((item) => item.answerKey === answerKey)
                const hasSavedAnswer = answer === true
                    || (answer === false && Boolean(reason?.trim()))
                const isVisible = !selectedCountryCodes?.includes(countryCode)
                    || answer === true

                return (
                    <Collapse
                        key={answerKey}
                        in={(showQuestions || hasSavedAnswer) && isVisible}
                        timeout={250}
                        mountOnEnter
                    >
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            <Controller
                                name={`indiciaCountriesDetails.${answerKey}`}
                                control={control}
                                render={({ field: answerField }) => (
                                    <CustomModal
                                        open={showQuestions && activeAnswerKey === answerKey}
                                        onClose={() => {}}
                                        content={`Do you want to add ${countryName || 'this country'} completed in the ${field?.fieldLabel} field as country of tax residence?`}
                                        cancelButtonText="No"
                                        actionButtonText="Yes"
                                        onCancelClick={() => handleIndiciaAnswer(
                                            { answerKey, countryKey, reasonKey },
                                            false,
                                            answerField.onChange,
                                        )}
                                        onActionClick={() => handleIndiciaAnswer(
                                            { answerKey, countryKey, reasonKey },
                                            true,
                                            answerField.onChange,
                                        )}
                                    />
                                )}
                            />

                            <Collapse
                                in={answer === false}
                                timeout={250}
                                mountOnEnter
                                unmountOnExit
                            >
                                <ControlledSelect
                                    name={`indiciaCountriesDetails.${reasonKey}`}
                                    control={control}
                                    options={REASON_OPTIONS}
                                    label={`Reasonable Explanation related to the country(ies) of Tax Residence${countryName ? ` (${countryName})` : ''}`}
                                    isEditMode={true}
                                    error={getFieldError(
                                        `indiciaCountriesDetails.${reasonKey}`,
                                        rejectedFields,
                                        errors?.indiciaCountriesDetails?.[reasonKey]?.message,
                                        dirtyFields,
                                    )}
                                />
                            </Collapse>
                        </div>
                    </Collapse>
                )
            })}
        </div>
    )
}

export default IndiciaQuestions
