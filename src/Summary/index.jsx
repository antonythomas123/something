import { useStore } from '../providers/StateContext'
import AccordionGroup from '../components/AccordionGroup'
import { getMappings } from './getMappings'

const Summary = () => {
    const store = useStore()
    const state = store?.state ?? store
    const guardianDetails = state?.summaryDetails?.guardian

    const { personalInformation, crsDetails } = getMappings(guardianDetails, state)

    const sections = [
        {
            title: 'Personal Information',
            subtitle: 'View and Edit details',
            details: personalInformation,
            isVisible: true,
            step: 'PERSONAL_INFORMATION',
        },
        {
            title: 'CRS Details',
            subtitle: 'View and Edit details',
            details: crsDetails,
            isVisible: crsDetails.some((detail) => detail.isVisible),
            step: 'CRS_DETAILS',
        },
    ]

    return (
        <div>
            {guardianDetails &&
                <AccordionGroup
                    items={sections}
                    editText="Edit"
                />
            }
        </div>
    )
}

export default Summary
