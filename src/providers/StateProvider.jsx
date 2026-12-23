import { useState } from "react";
import { StateContext } from './StateContext'
import countriesData from '../data/countries.json';

const StateProvider = ({ children }) => {
    const [kycDetails, setKycDetails] = useState({
        applicationDetails: {
            appId: "",
            minorId: ""
        },
        guardianResidenceCountry: "",
        guardianEmploymentCountry: "",
        guardianMobileCode: "",
        countriesLookup: countriesData,
        personalInformation: {
            personalDetails: {
                countryOfResidency: "AE",
                nationality: "AE"
            }
        },
        employmentDetails: {
            country: "IN",
            workTelephoneCode: "971"
        },
        residenceDetails: {
            residenceAddress: {
                country: "SL",
                mobileCode1: "971",
                mobileCode2: "971"
            }
        },
        fatcaDetails: {
            w9Sign: "Yes"
        }
    })
    return (
        <StateContext.Provider value={{ kycDetails, setKycDetails }}>
            {children}
        </StateContext.Provider>
    )
}

export default StateProvider
