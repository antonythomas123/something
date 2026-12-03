import { getCrsIndiciaCountries } from "../CRS/indicia.js"

export const getMappings = (details, state) => {
    const getLookupLabel = (lookupKey, value) => {
        if (value === null || value === undefined || value === "") {
            return ""
        }

        const lookup = state?.[lookupKey]
            ?? state?.kycDetails?.[lookupKey]
            ?? []

        return lookup?.find((item) => item.value === value)?.name ?? value
    }

    const getBooleanAnswer = (value) => {
        if (value === true || value === "true") return "Yes"
        if (value === false || value === "false") return "No"

        return ""
    }

    const getFormattedString = (...args) => args
        .filter((value) => value !== null && value !== undefined && value !== "")
        .join(", ")

    const createLeaf = (title, value, isVisible = Boolean(value)) => ({
        title,
        value: value ?? "",
        isVisible,
    })

    const getReasonValue = (reason) => {
        if (!reason) return ""

        if (typeof reason !== "object") {
            return getLookupLabel("reasonableExplanations", reason)
        }

        return getFormattedString(
            getLookupLabel("reasonableExplanations", reason.explanationType),
            reason.otherExplanation,
        )
    }

    const getCrsSource = () => {
        if (details?.crsDetails) return details.crsDetails
        if (details?.taxResidencies) return details

        return details ?? {}
    }

    const crsDetailsSource = getCrsSource()
    const crsSource = crsDetailsSource?.taxResidencies
        && !Array.isArray(crsDetailsSource.taxResidencies)
        ? crsDetailsSource.taxResidencies
        : crsDetailsSource
    const taxResidencies = Array.isArray(crsDetailsSource?.taxResidencies)
        ? crsDetailsSource.taxResidencies
        : crsSource?.countryOfTaxResidence
        ?? []

    const countryDetails = (Array.isArray(taxResidencies) ? taxResidencies : [])
        .filter(Boolean)
        .flatMap((residency, index) => {
            const countryCode = residency.countryOfTaxResidence
            const tinNotAvailable = residency.tinNotAvailable
            const investmentSchemeAnswer =
                residency.investmentSchemeQuestions?.obtainedResidenceRightsByInvestmentScheme
            const hasCountry = Boolean(countryCode)
            const createCountryLeaf = (title, value, isVisible = Boolean(value)) => createLeaf(
                title,
                value,
                hasCountry && isVisible,
            )

            return [
                createCountryLeaf(
                    `Country of Tax Residence ${index + 1}`,
                    getLookupLabel("countriesLookup", countryCode),
                    hasCountry,
                ),
                createCountryLeaf("TIN", residency.tin, !tinNotAvailable),
                createCountryLeaf(
                    "Tax Identification Number not available",
                    getBooleanAnswer(tinNotAvailable),
                    tinNotAvailable !== null && tinNotAvailable !== undefined,
                ),
                createCountryLeaf(
                    "Reason for Tax Identification Number not available",
                    getLookupLabel("reasonsForNotFilling", residency.tinReason),
                    Boolean(tinNotAvailable && residency.tinReason),
                ),
                createCountryLeaf(
                    "Explanation",
                    residency.reasonBExplanation,
                    Boolean(residency.reasonBExplanation),
                ),
                createCountryLeaf(
                    "Obtained residence rights by investment scheme",
                    getBooleanAnswer(investmentSchemeAnswer),
                    investmentSchemeAnswer !== null && investmentSchemeAnswer !== undefined,
                ),
            ]
        })

    const holdsResidenceRights = crsSource.holdsResidenceRightsInOtherJurisdiction
    const spentMoreThan90Days = crsSource.spentMoreThan90DaysInOtherJurisdictionLastYear
    const add90DaysCountry = crsSource.add90DaysJurisidictionCountryAsCountryOfTaxResidence
    const addIncomeTaxCountry =
        crsSource.addPreviousPersonalIncomeTaxJurisdictionCountryAsCountryOfTaxResidence

    const highRiskQuestions = [
        createLeaf(
            "Do you hold residence rights in any other jurisdiction(s)?",
            getBooleanAnswer(holdsResidenceRights),
            holdsResidenceRights !== null && holdsResidenceRights !== undefined,
        ),
        createLeaf(
            "Other residence rights country",
            getLookupLabel("countriesLookup", crsSource.otherResidenceRightsCountry),
            Boolean(holdsResidenceRights && crsSource.otherResidenceRightsCountry),
        ),
        createLeaf(
            "Have you spent more than 90 days in any other jurisdiction(s) during the previous year?",
            getBooleanAnswer(spentMoreThan90Days),
            spentMoreThan90Days !== null && spentMoreThan90Days !== undefined,
        ),
        createLeaf(
            "Country where you spent more than 90 days",
            getLookupLabel("countriesLookup", crsSource.spentMoreThan90DaysCountry),
            Boolean(spentMoreThan90Days && crsSource.spentMoreThan90DaysCountry),
        ),
        createLeaf(
            "Add the 90-day jurisdiction as a country of tax residence",
            getBooleanAnswer(add90DaysCountry),
            add90DaysCountry !== null && add90DaysCountry !== undefined,
        ),
        createLeaf(
            "Reason for not adding the 90-day jurisdiction",
            getReasonValue(
                crsSource.reasonForNotAdding90DaysJurisdictionCountryAsCountryOfTaxResidence,
            ),
            add90DaysCountry === false,
        ),
        createLeaf(
            "Jurisdiction where personal income tax returns were filed during the previous year",
            getLookupLabel(
                "countriesLookup",
                crsSource.jurisdictionFiledIncomeTaxReturnsPreviousYear,
            ),
            Boolean(crsSource.jurisdictionFiledIncomeTaxReturnsPreviousYear),
        ),
        createLeaf(
            "Add the income tax jurisdiction as a country of tax residence",
            getBooleanAnswer(addIncomeTaxCountry),
            addIncomeTaxCountry !== null && addIncomeTaxCountry !== undefined,
        ),
        createLeaf(
            "Reason for not adding the income tax jurisdiction",
            getReasonValue(
                crsSource.reasonForNotAddingPreviousPersonalIncomeTaxJurisdictionCountryAsCountryOfTaxResidence,
            ),
            addIncomeTaxCountry === false,
        ),
    ]

    const indiciaFields = [
        ["Personal indicia", "personal", "personalIndicia", "personalIndiciaReasonForNotAdding"],
        ["Employment indicia", "employment", "employmentIndicia", "employmentIndiciaReasonForNotAdding"],
        ["Residential indicia", "residential", "residentialIndicia", "residentialIndiciaReasonForNotAdding"],
        ["Telephone 1 indicia", "telephone1", "telephone1Indicia", "telephone1IndiciaReasonForNotAdding"],
        ["Telephone 2 indicia", "telephone2", "telephone2Indicia", "telephone2IndiciaReasonForNotAdding"],
    ]

    const indiciaCountries = crsSource.indiciaCountries
        ?? getCrsIndiciaCountries(state?.kycDetails ?? state)
    const indiciaCountriesDetails = crsSource.indiciaCountriesDetails ?? {}
    const indiciaQuestions = indiciaFields.flatMap(([title, countryKey, answerKey, reasonKey]) => {
        const answer = indiciaCountriesDetails[answerKey]
        const countryName = getLookupLabel(
            "countriesLookup",
            indiciaCountries[countryKey],
        )
        const indiciaLabel = countryName ? `${title} (${countryName})` : title

        return [
            createLeaf(
                `Add the country from ${indiciaLabel} as a country of tax residence`,
                getBooleanAnswer(answer),
                answer !== null && answer !== undefined,
            ),
            createLeaf(
                `Reason for not adding the country from ${indiciaLabel}`,
                getReasonValue(indiciaCountriesDetails[reasonKey]),
                answer === false,
            ),
        ]
    })

    const personalInformation = [
        {
            title: "First Name",
            value: details?.personalInformation?.personalDetails?.firstName ?? "",
            isVisible: true,
        }
    ]

    return {
        personalInformation,
        crsDetails: [
            ...countryDetails,
            ...highRiskQuestions,
            ...indiciaQuestions,
        ],
    }
}
