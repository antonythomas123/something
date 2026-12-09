import { PHONE_CODE_TO_COUNTRY_CODE } from '../data/phoneCodes.js'

const UAE_COUNTRY_CODE = 'AE'

const getTelephoneCountryCode = (phoneCode) => {
    const normalizedPhoneCode = String(phoneCode ?? '').replace(/^\+/, '').trim()
    const countryCode = PHONE_CODE_TO_COUNTRY_CODE[normalizedPhoneCode]

    return countryCode === UAE_COUNTRY_CODE ? '' : countryCode || ''
}

export const CRS_INDICIA_FIELDS = [
    {
        answerKey: 'personalIndicia',
        countryKey: 'personal',
        fieldLabel: 'Country of Residency in Personal details section',
        reasonKey: 'personalIndiciaReasonForNotAdding',
    },
    {
        answerKey: 'residentialIndicia',
        countryKey: 'residential',
        fieldLabel: 'Country in Residential Address',
        reasonKey: 'residentialIndiciaReasonForNotAdding',
    },
    {
        answerKey: 'employmentIndicia',
        countryKey: 'employment',
        fieldLabel: 'Country in Employment details',
        reasonKey: 'employmentIndiciaReasonForNotAdding',
    },
    {
        answerKey: 'telephone1Indicia',
        countryKey: 'telephone1',
        fieldLabel: 'Telephone number (Mobile code 1)',
        reasonKey: 'telephone1IndiciaReasonForNotAdding',
    },
    {
        answerKey: 'telephone2Indicia',
        countryKey: 'telephone2',
        fieldLabel: 'Telephone number (Mobile code 2)',
        reasonKey: 'telephone2IndiciaReasonForNotAdding',
    },
]

export const getCrsIndiciaCountries = (kycDetails) => {
    const isMinor = Boolean(kycDetails?.applicationDetails?.minorId)

    return {
        personal: kycDetails?.personalInformation?.personalDetails?.countryOfResidency || '',
        residential: isMinor
            ? kycDetails?.guardianResidenceCountry || ''
            : kycDetails?.residenceDetails?.residenceAddress?.country || '',
        employment: isMinor
            ? kycDetails?.guardianEmploymentCountry || ''
            : kycDetails?.employmentDetails?.country || '',
        telephone1: getTelephoneCountryCode(
            isMinor
                ? kycDetails?.guardianMobileCode
                : kycDetails?.residenceDetails?.residenceAddress?.mobileCode1,
        ),
        telephone2: getTelephoneCountryCode(
            isMinor
                ? kycDetails?.guardianMobileCode
                : kycDetails?.residenceDetails?.residenceAddress?.mobileCode2,
        ),
    }
}

export const getMissingIndiciaFields = ({
    countryOfTaxResidence = [],
    indiciaCountries = {},
    indiciaCountriesDetails = {},
}) => {
    const selectedCountryCodes = new Set(
        countryOfTaxResidence
            .map((residency) => residency?.countryOfTaxResidence)
            .filter(Boolean),
    )

    return CRS_INDICIA_FIELDS.filter(({ answerKey, countryKey }) => {
        const countryCode = indiciaCountries?.[countryKey]
        const answer = indiciaCountriesDetails?.[answerKey]

        return Boolean(countryCode)
            && !selectedCountryCodes.has(countryCode)
            && answer !== false
    })
}
