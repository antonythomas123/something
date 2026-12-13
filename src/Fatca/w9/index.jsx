import { useForm } from 'react-hook-form'
import { ControlledTextField } from '../../components/CustomTextField'
import { ControlledSelect } from '../../components/CustomSelect'
import countries from '../../data/countries.json'
import { FATCA_FORM_IDS, FATCA_FORM_TYPES } from '../constants'

const TEXT_FIELDS = [
    { name: 'firstName', label: 'First Name' },
    { name: 'middleName', label: 'Middle Name' },
    { name: 'lastName', label: 'Last Name' },
    { name: 'taxIdentificationNumber', label: 'Tax Identification Number' },
]

const ADDRESS_TEXT_FIELDS = [
    { name: 'addressDetails.streetNumber', label: 'Street Number' },
    { name: 'addressDetails.streetName', label: 'Street Name' },
    { name: 'addressDetails.apartmentNumber', label: 'Apartment Number' },
    { name: 'addressDetails.city', label: 'City' },
    { name: 'addressDetails.zipCode', label: 'Zip Code' },
]

const DEFAULT_VALUES = {
    firstName: '',
    middleName: '',
    lastName: '',
    taxIdentificationNumber: '',
    addressDetails: {
        streetNumber: '',
        streetName: '',
        apartmentNumber: '',
        city: '',
        zipCode: '',
        country: '',
    },
}

const getErrorMessage = (errors, fieldName) => (
    fieldName.split('.').reduce((value, key) => value?.[key], errors)?.message
)

const W9 = () => {
    const {
        control,
        handleSubmit,
        formState: { errors },
    } = useForm({ defaultValues: DEFAULT_VALUES })

    const onSubmit = () => {
        // Submission handling will be connected to the FATCA service when available.
    }

    return (
        <form id={FATCA_FORM_IDS[FATCA_FORM_TYPES.W9]} onSubmit={handleSubmit(onSubmit)}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {TEXT_FIELDS.map((field) => (
                    <ControlledTextField
                        key={field.name}
                        name={field.name}
                        control={control}
                        label={field.label}
                        error={getErrorMessage(errors, field.name)}
                    />
                ))}
            </div>

            <div style={{ marginTop: '32px', display: 'flex', gap: '16px', flexDirection: 'column' }}>
                <span>Address details</span>

                {ADDRESS_TEXT_FIELDS.map((field) => (
                    <ControlledTextField
                        key={field.name}
                        name={field.name}
                        control={control}
                        label={field.label}
                        error={getErrorMessage(errors, field.name)}
                    />
                ))}

                <ControlledSelect
                    name="addressDetails.country"
                    control={control}
                    label="Country"
                    error={getErrorMessage(errors, 'addressDetails.country')}
                    options={countries}
                />
            </div>
        </form>
    )
}

export default W9
