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
        .map((residency) => {
            const countryCode = residency.countryOfTaxResidence
            const tinNotAvailable = residency.tinNotAvailable
            const investmentSchemeAnswer =
                residency.investmentSchemeQuestions?.obtainedResidenceRightsByInvestmentScheme

            return {
                title: "Country of Tax Residence",
                subtitle: getLookupLabel("countriesLookup", countryCode),
                details: [
                    createLeaf("Tax Identification Number", residency.tin, !tinNotAvailable),
                    createLeaf(
                        "Tax Identification Number not available",
                        getBooleanAnswer(tinNotAvailable),
                        tinNotAvailable !== null && tinNotAvailable !== undefined,
                    ),
                    createLeaf(
                        "Reason for Tax Identification Number not available",
                        getLookupLabel("reasonsForNotFilling", residency.tinReason),
                        Boolean(tinNotAvailable && residency.tinReason),
                    ),
                    createLeaf(
                        "Explanation",
                        residency.reasonBExplanation,
                        Boolean(residency.reasonBExplanation),
                    ),
                    createLeaf(
                        "Obtained residence rights by investment scheme",
                        getBooleanAnswer(investmentSchemeAnswer),
                        investmentSchemeAnswer !== null && investmentSchemeAnswer !== undefined,
                    ),
                ],
                isVisible: Boolean(countryCode),
            }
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
        ["Personal indicia", "personalIndicia", "personalIndiciaReasonForNotAdding"],
        ["Employment indicia", "employmentIndicia", "employmentIndiciaReasonForNotAdding"],
        ["Residential indicia", "residentialIndicia", "residentialIndiciaReasonForNotAdding"],
        ["Telephone 1 indicia", "telephone1Indicia", "telephone1IndiciaReasonForNotAdding"],
        ["Telephone 2 indicia", "telephone2Indicia", "telephone2IndiciaReasonForNotAdding"],
    ]

    const indiciaCountriesDetails = crsSource.indiciaCountriesDetails ?? {}
    const indiciaQuestions = indiciaFields.flatMap(([title, answerKey, reasonKey]) => {
        const answer = indiciaCountriesDetails[answerKey]

        return [
            createLeaf(
                `Add the country from ${title.toLowerCase()} as a country of tax residence`,
                getBooleanAnswer(answer),
                answer !== null && answer !== undefined,
            ),
            createLeaf(
                `Reason for not adding the country from ${title.toLowerCase()}`,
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
            {
                title: "High Risk Questions",
                details: highRiskQuestions,
                isVisible: highRiskQuestions.some((question) => question.isVisible),
            },
            {
                title: "Indicia Questions",
                details: indiciaQuestions,
                isVisible: indiciaQuestions.some((question) => question.isVisible),
            },
        ],
    }
}
