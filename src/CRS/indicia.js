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
]

export const getCrsIndiciaCountries = (kycDetails) => ({
    personal: kycDetails?.personalInformation?.personalDetails?.countryOfResidency || '',
    residential: kycDetails?.residenceDetails?.residenceAddress?.country || '',
    employment: kycDetails?.employmentDetails?.country || '',
})

export const getMissingIndiciaFields = ({
    taxResidencies = [],
    indiciaCountries = {},
    indiciaCountryDetails = {},
}) => {
    const selectedCountryCodes = new Set(
        taxResidencies
            .map((residency) => residency?.countryOfTaxResidence)
            .filter(Boolean),
    )

    return CRS_INDICIA_FIELDS.filter(({ answerKey, countryKey }) => {
        const countryCode = indiciaCountries?.[countryKey]
        const answer = indiciaCountryDetails?.[answerKey]

        return Boolean(countryCode)
            && !selectedCountryCodes.has(countryCode)
            && answer !== false
    })
}
