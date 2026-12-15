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

const getIndiciaCountrySnapshotKey = (answerKey) => `${answerKey}Country`

// An indicia answer belongs to the country that was shown when the question
// was answered. If that source country changes, the old answer and reason are
// no longer applicable.
export const syncIndiciaCountryDetails = (
    indiciaCountriesDetails = {},
    indiciaCountries = {},
) => {
    const syncedDetails = { ...indiciaCountriesDetails }

    CRS_INDICIA_FIELDS.forEach(({ answerKey, countryKey, reasonKey }) => {
        const currentCountry = indiciaCountries?.[countryKey] || ''
        const snapshotKey = getIndiciaCountrySnapshotKey(answerKey)
        const savedCountry = syncedDetails[snapshotKey]

        if (savedCountry && savedCountry !== currentCountry) {
            syncedDetails[answerKey] = null
            syncedDetails[reasonKey] = ''
        }

        // Keep the country associated with the answer in sync. This also
        // initializes the snapshot for older records that do not have one.
        syncedDetails[snapshotKey] = currentCountry
    })

    return syncedDetails
}

// Some existing CRS records contain `false` before the user has answered the
// indicia question. A false answer with a reason is a completed answer; an
// empty reason means the question still needs to be presented.
export const normalizeInitialIndiciaDetails = (indiciaCountriesDetails = {}) => {
    const normalizedDetails = { ...indiciaCountriesDetails }

    CRS_INDICIA_FIELDS.forEach(({ answerKey, reasonKey }) => {
        const answer = normalizedDetails[answerKey]
        const reason = normalizedDetails[reasonKey]
        const hasReason = typeof reason === 'string' ? Boolean(reason.trim()) : Boolean(reason)

        if (answer === false && !hasReason) {
            normalizedDetails[answerKey] = null
        }
    })

    return normalizedDetails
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
        const savedCountry = indiciaCountriesDetails?.[
            getIndiciaCountrySnapshotKey(answerKey)
        ]
        const hasChangedCountry = Boolean(savedCountry) && savedCountry !== countryCode

        return Boolean(countryCode)
            && !selectedCountryCodes.has(countryCode)
            && (answer !== false || hasChangedCountry)
    })
}
