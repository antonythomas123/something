import * as yup from 'yup'
import { AUTO_TIN_VALIDATIONS } from '../data/autoTinValidations.js'
import { HIGH_RISK_COUNTRIES } from '../constants/constants.js'


export const createCrsSchema = () => {
    const optionalString = () => yup.string().nullable().notRequired()
    const optionalBoolean = () => yup.boolean().nullable().notRequired()

    const taxResidenciesSchema = yup.object({
        countryOfTaxResidence: yup.string().required("Field cannot be empty"),
        tinNotAvailable: optionalBoolean(),
        tin: optionalString().when('tinNotAvailable', {
            is: true,
            otherwise: (schema) => schema
                .required("Field cannot be empty")
                .test('tin-characters', function validateTinCharacters(value) {
                    const rule = AUTO_TIN_VALIDATIONS[this.parent?.countryOfTaxResidence]
                    if (!rule || !value) return true

                    if (rule.acceptSpecialChar) {
                        // English letters, numbers and special characters (printable ASCII)
                        return /^[\x20-\x7E]+$/.test(value) || this.createError({ message: "Invalid TIN" })
                    }
                    if (rule.isAlphaNumeric) {
                        return /^[A-Za-z0-9]+$/.test(value) || this.createError({ message: "Only english letters and numbers are allowed" })
                    }
                    return /^[0-9]+$/.test(value) || this.createError({ message: "It must contain only numbers" })
                })
                .test('tin-length', function validateTinLength(value) {
                    const rule = AUTO_TIN_VALIDATIONS[this.parent?.countryOfTaxResidence]
                    if (!rule || !value) return true
                    if (value.length >= rule.min && value.length <= rule.max) return true

                    const template = rule.min === rule.max
                        ? `It should be exactly ${rule.min} characters`
                        : `It must contain between ${rule.min} and ${rule.max} characters`
                    return this.createError({
                        message: template,
                    })
                }),
        }),
        tinReason: optionalString().when('tinNotAvailable', {
            is: true,
            then: (schema) => schema.required("Field cannot be empty"),
        }),
        reasonBExplanation: optionalString().when('tinReason', {
            is: 'B',
            then: (schema) => schema.required("Field cannot be empty"),
        }),
        investmentSchemeQuestions: yup.object({
            obtainedResidenceRightsByInvestmentScheme: optionalBoolean(),
        }),
    }).test(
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

    return yup.object({
        taxResidencies: yup.array().min(1, "At least one country is required").required("At least one country is required").of(taxResidenciesSchema)
    })
}
