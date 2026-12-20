import React, { useEffect } from 'react'

const requiredFieldNames = [
    "buildingNumber",
    "streetName",
    "communityDistrict",
    "emailAddress",
    "country"
]

const ResidencyDetailsEdit = ({ forceUpdate }) => {

    useEffect(() => {
        requiredFieldNames.forEach((field) => {
            validator.current.showMessageFor(field)
        })

        forceUpdate()
    }, [])
    return (
        <div></div>
    )
}

export default ResidencyDetailsEdit