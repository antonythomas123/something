import * as yup from 'yup'
import { AUTO_TIN_VALIDATIONS, DEFAULT_TIN_MAX_LENGTH } from '../data/autoTinValidations.js'
import { HIGH_RISK_COUNTRIES, US_TAX_RESIDENCY_ERROR } from '../constants/constants.js'
import { CRS_INDICIA_FIELDS, getIndiciaCountrySnapshotKey } from './indicia.js'


export const createCrsSchema = ({ indiciaCountries = {}, w9Signed = false } = {}) => {
    const optionalString = () => yup.string().nullable().notRequired()
    const optionalBoolean = () => yup.boolean().nullable().notRequired()
    const optionalReason = () => yup.object({
        explanationType: optionalString(),
        otherExplanation: optionalString().when('explanationType', {
            is: 'OTHERS',
            then: (schema) => schema.required("Field cannot be empty"),
        }),
    }).nullable().notRequired()

    const taxResidenciesSchema = yup.object({
        countryOfTaxResidence: w9Signed
            ? yup.string().required("Field cannot be empty")
            : yup.string()
                .required("Field cannot be empty")
                .notOneOf(['US'], US_TAX_RESIDENCY_ERROR),
        tinNotAvailable: optionalBoolean(),
        tin: optionalString().when(['countryOfTaxResidence', 'tinNotAvailable'], {
            is: (countryOfTaxResidence, tinNotAvailable) => (
                (
                    countryOfTaxResidence === 'US'
                    && w9Signed
                    && tinNotAvailable !== true
                )
                || (
                    countryOfTaxResidence !== 'US'
                    && (Boolean(AUTO_TIN_VALIDATIONS[countryOfTaxResidence]) || tinNotAvailable !== true)
                )
            ),
            then: (schema) => schema
                .required("Field cannot be empty")
                .test('tin-not-all-zeroes', function validateTinIsNotAllZeroes(value) {
                    if (!value || !/^0+$/.test(value)) return true

                    return this.createError({ message: "Invalid TIN" })
                })
                .test('tin-characters', function validateTinCharacters(value) {
                    if (w9Signed && this.parent?.countryOfTaxResidence === 'US') return true

                    const rule = AUTO_TIN_VALIDATIONS[this.parent?.countryOfTaxResidence]
                    if (!value) return true

                    if (!rule) {
                        return /^[0-9]+$/.test(value) || this.createError({ message: "It must contain only numbers" })
                    }

                    if (rule.isAlphaNumeric) {
                        if (rule.acceptSpecialChar) {
                            // English letters, numbers and special characters (printable ASCII)
                            return /^[\x20-\x7E]+$/.test(value) || this.createError({ message: "Invalid TIN" })
                        }

                        return /^[A-Za-z0-9]+$/.test(value) || this.createError({ message: "Only english letters and numbers are allowed" })
                    }

                    if (rule.acceptSpecialChar) {
                        // Numbers and special characters (printable ASCII), excluding English letters
                        return /^[0-9\x20-\x2F\x3A-\x40\x5B-\x60\x7B-\x7E]+$/.test(value)
                            || this.createError({ message: "Invalid TIN" })
                    }

                    return /^[0-9]+$/.test(value) || this.createError({ message: "It must contain only numbers" })
                })
                .test('tin-length', function validateTinLength(value) {
                    if (w9Signed && this.parent?.countryOfTaxResidence === 'US') return true

                    const rule = AUTO_TIN_VALIDATIONS[this.parent?.countryOfTaxResidence]
                    if (!value) return true

                    if (!rule) {
                        return value.length <= DEFAULT_TIN_MAX_LENGTH || this.createError({
                            message: `It must not exceed ${DEFAULT_TIN_MAX_LENGTH} characters`,
                        })
                    }

                    if (value.length > rule.max) {
                        return this.createError({
                            message: `It must not exceed ${rule.max} characters`,
                        })
                    }

                    if (rule.min === undefined || value.length >= rule.min) return true

                    const template = rule.min === rule.max
                        ? `It should be exactly ${rule.min} characters`
                        : `It must contain between ${rule.min} and ${rule.max} characters`
                    return this.createError({
                        message: template,
                    })
                }),
        }),
        tinReason: optionalString().when(['countryOfTaxResidence', 'tinNotAvailable'], {
            is: (countryOfTaxResidence, tinNotAvailable) => (
                countryOfTaxResidence !== 'US'
                && !AUTO_TIN_VALIDATIONS[countryOfTaxResidence]
                && tinNotAvailable === true
            ),
            then: (schema) => schema.required("Field cannot be empty"),
        }),
        reasonBExplanation: optionalString().when(['countryOfTaxResidence', 'tinReason'], {
            is: (countryOfTaxResidence, tinReason) => (
                countryOfTaxResidence !== 'US'
                && !AUTO_TIN_VALIDATIONS[countryOfTaxResidence]
                && tinReason === 'B'
            ),
            then: (schema) => schema.required("Field cannot be empty").max(180, "Field is too long"),
        }),
        investmentSchemeQuestions: yup.object({
            obtainedResidenceRightsByInvestmentScheme: optionalBoolean(),
        }),
    }).test(
        'tin-not-applicable-only-for-non-auto-tin-countries',
        'TIN is required for this country',
        function validateTinAvailability(value) {
            const isAutoTinCountry = Boolean(AUTO_TIN_VALIDATIONS[value?.countryOfTaxResidence])

            if (!isAutoTinCountry || value?.tinNotAvailable !== true) return true

            return this.createError({
                path: `${this.path}.tinNotAvailable`,
                message: 'TIN is required for this country',
            })
        },
    ).test(
        'tin-reason-only-after-checkbox',
        'Select TIN is not applicable before providing a reason',
        function validateTinReasonAvailability(value) {
            if (!value?.tinReason || value?.tinNotAvailable === true) return true

            return this.createError({
                path: `${this.path}.tinReason`,
                message: 'Select TIN is not applicable before providing a reason',
            })
        },
    ).test(
        'investment-scheme-answer',
        'Field cannot be empty',
        function validateInvestmentSchemeAnswer(value) {
            const isHighRiskCountry = HIGH_RISK_COUNTRIES.includes(value?.countryOfTaxResidence)
            const answer = value?.investmentSchemeQuestions?.obtainedResidenceRightsByInvestmentScheme

            if (!isHighRiskCountry || answer === true || answer === false) return true

            return this.createError({
                path: `${this.path}.investmentSchemeQuestions.obtainedResidenceRightsByInvestmentScheme`,
                message: 'Field cannot be empty',
            })
        },
    )

    const schema = yup.object({
        countryOfTaxResidence: yup.array().min(1, "At least one country is required").required("At least one country is required").of(taxResidenciesSchema),
        holdsResidenceRightsInOtherJurisdiction: optionalBoolean(),
        otherResidenceRightsCountry: optionalString(),
        spentMoreThan90DaysInOtherJurisdictionLastYear: optionalBoolean(),
        spentMoreThan90DaysCountry: optionalString(),
        add90DaysJurisidictionCountryAsCountryOfTaxResidence: optionalBoolean(),
        reasonForNotAdding90DaysJurisdictionCountryAsCountryOfTaxResidence: optionalReason(),
        jurisdictionFiledIncomeTaxReturnsPreviousYear: optionalString(),
        addPreviousPersonalIncomeTaxJurisdictionCountryAsCountryOfTaxResidence: optionalBoolean(),
        reasonForNotAddingPreviousPersonalIncomeTaxJurisdictionCountryAsCountryOfTaxResidence: optionalReason(),
        indiciaCountriesDetails: yup.object({
            personalIndicia: optionalBoolean(),
            personalIndiciaReasonForNotAdding: optionalString(),
            employmentIndicia: optionalBoolean(),
            employmentIndiciaReasonForNotAdding: optionalString(),
            residentialIndicia: optionalBoolean(),
            residentialIndiciaReasonForNotAdding: optionalString(),
            residentialMobileNumberIndicia: optionalBoolean(),
            residentialMobileNumberIndiciaReasonForNotAdding: optionalString(),
        }),
    })

    return schema.test(
        'high-risk-country-questions',
        'Field cannot be empty',
        function validateHighRiskCountryQuestions(value) {
            const countryOfTaxResidence = value?.countryOfTaxResidence || []
            const highRiskResidencies = countryOfTaxResidence.filter((residency) => (
                HIGH_RISK_COUNTRIES.includes(residency?.countryOfTaxResidence)
            ))
            const hasInvestmentSchemeResidence = highRiskResidencies.some(
                (residency) => residency?.investmentSchemeQuestions?.obtainedResidenceRightsByInvestmentScheme === true,
            )

            if (!hasInvestmentSchemeResidence) return true

            const errors = []
            const requireField = (path) => {
                errors.push(this.createError({
                    path,
                    message: 'Field cannot be empty',
                }))
            }

            const selectedCountryCount = countryOfTaxResidence.filter(
                (residency) => Boolean(residency?.countryOfTaxResidence),
            ).length

            if (selectedCountryCount < 2) {
                if (value?.holdsResidenceRightsInOtherJurisdiction !== true
                    && value?.holdsResidenceRightsInOtherJurisdiction !== false) {
                    requireField('holdsResidenceRightsInOtherJurisdiction')
                }

                if (value?.holdsResidenceRightsInOtherJurisdiction === true
                    && !value?.otherResidenceRightsCountry) {
                    requireField('otherResidenceRightsCountry')
                }
            }

            if (value?.spentMoreThan90DaysInOtherJurisdictionLastYear !== true
                && value?.spentMoreThan90DaysInOtherJurisdictionLastYear !== false) {
                requireField('spentMoreThan90DaysInOtherJurisdictionLastYear')
            }

            if (value?.spentMoreThan90DaysInOtherJurisdictionLastYear === true) {
                if (!value?.spentMoreThan90DaysCountry) {
                    requireField('spentMoreThan90DaysCountry')
                } else {
                    const spentCountryIsAdditional = !countryOfTaxResidence.some(
                        (residency) => residency?.countryOfTaxResidence === value.spentMoreThan90DaysCountry,
                    )

                    if (spentCountryIsAdditional
                        && value?.add90DaysJurisidictionCountryAsCountryOfTaxResidence !== true
                        && value?.add90DaysJurisidictionCountryAsCountryOfTaxResidence !== false) {
                        requireField('add90DaysJurisidictionCountryAsCountryOfTaxResidence')
                    }

                    if (spentCountryIsAdditional
                        && value?.add90DaysJurisidictionCountryAsCountryOfTaxResidence === false
                        && !value?.reasonForNotAdding90DaysJurisdictionCountryAsCountryOfTaxResidence?.explanationType) {
                        requireField('reasonForNotAdding90DaysJurisdictionCountryAsCountryOfTaxResidence.explanationType')
                    }
                }

            }

            if (!value?.jurisdictionFiledIncomeTaxReturnsPreviousYear) {
                requireField('jurisdictionFiledIncomeTaxReturnsPreviousYear')
            } else {
                const incomeTaxCountryIsAdditional = !countryOfTaxResidence.some(
                    (residency) => residency?.countryOfTaxResidence === value.jurisdictionFiledIncomeTaxReturnsPreviousYear,
                )

                if (incomeTaxCountryIsAdditional
                    && value?.addPreviousPersonalIncomeTaxJurisdictionCountryAsCountryOfTaxResidence !== true
                    && value?.addPreviousPersonalIncomeTaxJurisdictionCountryAsCountryOfTaxResidence !== false) {
                    requireField('addPreviousPersonalIncomeTaxJurisdictionCountryAsCountryOfTaxResidence')
                }

                if (incomeTaxCountryIsAdditional
                    && value?.addPreviousPersonalIncomeTaxJurisdictionCountryAsCountryOfTaxResidence === false
                    && !value?.reasonForNotAddingPreviousPersonalIncomeTaxJurisdictionCountryAsCountryOfTaxResidence?.explanationType) {
                    requireField('reasonForNotAddingPreviousPersonalIncomeTaxJurisdictionCountryAsCountryOfTaxResidence.explanationType')
                }
            }

            return errors.length > 0 ? new yup.ValidationError(errors) : true
        },
    ).test(
        'crs-indicia-questions',
        "Field cannot be empty",
        function (value) {
            const taxResidenceCodes = new Set(
                (value?.countryOfTaxResidence || [])
                    .map(residency => residency?.countryOfTaxResidence)
                    .filter(Boolean)
            )

            const details = value?.indiciaCountriesDetails || {}
            const errors = []

            for (const field of CRS_INDICIA_FIELDS) {
                const { answerKey, countryKey, reasonKey } = field
                const countryCode = indiciaCountries?.[countryKey]

                if (!countryCode || taxResidenceCodes.has(countryCode)) continue

                const savedCountry = details[getIndiciaCountrySnapshotKey(field)]
                const hasChangedCountry = Boolean(savedCountry) && savedCountry !== countryCode
                const answer = hasChangedCountry ? undefined : details[answerKey]
                const reason = hasChangedCountry ? '' : details[reasonKey]

                if (answer !== true && answer !== false) {
                    errors.push(
                        this.createError({
                            path: `indiciaCountriesDetails.${answerKey}`,
                            message: "Field cannot be empty",
                        })
                    )
                    continue
                }

                if (answer === false && !reason?.trim()) {
                    errors.push(
                        this.createError({
                            path: `indiciaCountriesDetails.${reasonKey}`,
                            message: "Field cannot be empty",
                        })
                    )
                }
            }

            return errors.length
                ? new yup.ValidationError(errors)
                : true
        }
    )
}
