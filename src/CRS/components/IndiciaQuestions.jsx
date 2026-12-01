import { useMemo, useState } from 'react'
import { Collapse } from '@mui/material'
import { useFormState, useWatch } from 'react-hook-form'
import { ControlledSelect } from '../../components/CustomSelect'
import CustomModal from '../../components/CustomModal'
import reasonableExplanationsData from '../../data/reasonableExplanations.json'
import { CRS_INDICIA_FIELDS } from '../indicia'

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
}) => {
    const { errors } = useFormState({ control })
    // undefined means the first pending popup should be opened; null means the
    // current popup was explicitly closed and there is no next popup.
    const [selectedAnswerKey, setSelectedAnswerKey] = useState(undefined)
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

    const pendingIndiciaFields = useMemo(
        () => indiciaFields.filter(({ answerKey, countryKey }) => {
            const countryCode = indiciaCountries?.[countryKey]
            const answer = indiciaCountriesDetails?.[answerKey]

            return Boolean(countryCode)
                && !selectedCountryCodes?.includes(countryCode)
                && answer !== false
        }),
        [indiciaCountries, indiciaCountriesDetails, indiciaFields, selectedCountryCodes],
    )

    // Show one mandatory indicia question at a time. Once it is answered, the
    // next missing indicia country becomes the active popup automatically.
    const activeAnswerKey = useMemo(() => {
        if (!showQuestions || selectedAnswerKey === null) return null

        const selectedQuestionIsPending = pendingIndiciaFields.some(
            ({ answerKey }) => answerKey === selectedAnswerKey,
        )

        return selectedQuestionIsPending
            ? selectedAnswerKey
            : pendingIndiciaFields[0]?.answerKey
    }, [pendingIndiciaFields, selectedAnswerKey, showQuestions])

    const handleIndiciaAnswer = ({ answerKey, countryKey, reasonKey }, answer) => {
        const answerName = `indiciaCountriesDetails.${answerKey}`
        const reasonName = `indiciaCountriesDetails.${reasonKey}`

        if (answer === true) {
            const wasAdded = onAddCountry(indiciaCountries[countryKey])

            if (wasAdded === false) {
                setSelectedAnswerKey(answerKey)
                setValue(answerName, null, { shouldDirty: true })
                return
            }
        }

        const nextPendingField = pendingIndiciaFields.find(
            ({ answerKey: pendingAnswerKey }) => pendingAnswerKey !== answerKey,
        )
        setSelectedAnswerKey(nextPendingField?.answerKey || null)

        // Re-apply the answer after adding the country. The country update can
        // cause the field-array/indicia section to render again in the same
        // interaction, so the answer must be written explicitly afterwards.
        setValue(answerName, answer, { shouldDirty: true, shouldValidate: true })
        setValue(reasonName, '', { shouldDirty: true })
    }

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {indiciaFields.map(({ answerKey, countryKey, reasonKey }) => {
                const countryCode = indiciaCountries?.[countryKey]
                const countryName = countries?.find((country) => country?.value === countryCode)?.name
                const answer = indiciaCountriesDetails?.[answerKey]
                const field = CRS_INDICIA_FIELDS.find((item) => item.answerKey === answerKey)
                const isVisible = !selectedCountryCodes?.includes(countryCode)
                    || answer === true

                return (
                    <Collapse
                        key={answerKey}
                        in={showQuestions && isVisible}
                        timeout={250}
                        mountOnEnter
                    >
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            <CustomModal
                                open={showQuestions && activeAnswerKey === answerKey}
                                onClose={() => {}}
                                content={`Do you want to add ${countryName || 'this country'} completed in the ${field?.fieldLabel} field as country of tax residence?`}
                                cancelButtonText="No"
                                actionButtonText="Yes"
                                onCancelClick={() => handleIndiciaAnswer(
                                    { answerKey, countryKey, reasonKey },
                                    false,
                                )}
                                onActionClick={() => handleIndiciaAnswer(
                                    { answerKey, countryKey, reasonKey },
                                    true,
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
                                    error={errors?.indiciaCountriesDetails?.[reasonKey]?.message}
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
