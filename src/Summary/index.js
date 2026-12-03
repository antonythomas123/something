import React from 'react'
import { useStore } from '../providers/StateContext'
import AccordionGroup from '../components/AccordionGroup';

const crsDetails = {
    taxResidencies: {
        countryOfTaxResidence: [{
            countryOfTaxResidence: "AE",
            tin: "43243243",
            tinNotAvailable: false,
            tinReason: '',
            reasonBExplanation: '',
            investmentSchemeQuestions: {
                obtainedResidenceRightsByInvestmentScheme: null,
            }
        }, {
            countryOfTaxResidence: "US",
            tin: "",
            tinNotAvailable: true,
            tinReason: '',
            reasonBExplanation: '',
            investmentSchemeQuestions: {
                obtainedResidenceRightsByInvestmentScheme: null,
            }
        }
        ],
        holdsResidenceRightsInOtherJurisdiction: true,
        otherResidenceRightsCountry: "BH",
        spentMoreThan90DaysInOtherJurisdictionLastYear: true,
        spentMoreThan90DaysCountry: 'JO',
        add90DaysJurisidictionCountryAsCountryOfTaxResidence: false,
        reasonForNotAdding90DaysJurisdictionCountryAsCountryOfTaxResidence: {
            explanationType: 'IA',
            otherExplanation: ''
        },
        jurisdictionFiledIncomeTaxReturnsPreviousYear: 'JO',
        addPreviousPersonalIncomeTaxJurisdictionCountryAsCountryOfTaxResidence: false,
        reasonForNotAddingPreviousPersonalIncomeTaxJurisdictionCountryAsCountryOfTaxResidence: {
            explanationType: 'IA',
            otherExplanation: ''
        },
        indiciaCountriesDetails: {
            personalIndicia: null,
            personalIndiciaReasonForNotAdding: "",
            employmentIndicia: false,
            employmentIndiciaReasonForNotAdding: "ID",
            residentialIndicia: null,
            residentialIndiciaReasonForNotAdding: '',
            telephone1Indicia: null,
            telephone1IndiciaReasonForNotAdding: '',
            telephone2Indicia: null,
            telephone2IndiciaReasonForNotAdding: '',
        }
    }
}
const Summary = () => {
    const store = useStore();

    const guardianDetails = store.state.summaryDetails.guardian;

    const { personalInformation } = getMappings(guardianDetails, store.state);

    const sections = [
        {
            title: "Personal Information",
            subtitle: "View and Edit details",
            details: personalInformation,
            isVisible: true,
            step: "PERSONAL_INFORMATION"
        },
    ]
    return (
        <div>
            {guardianDetails &&
                <AccordionGroup
                    items={sections}
                    onEdit={handleEditGuardian}
                    editText="Edit"
                />
            }
        </div>
    )
}

export default Summary