import { memo, useCallback } from 'react'
import DocumentsList from '../components/DocumentsList'

const DOCUMENT_OPTIONS = [
    { name: 'Contract', value: 'CONTRACT' },
    { name: 'Bill', value: 'BILL' },
]

const ProofOfAddress = ({ selectedAddressOption, setSelectedAddressOption }) => {
    const handleChange = useCallback(
        (event) => setSelectedAddressOption(event.target.value),
        [setSelectedAddressOption],
    )

    return (
        <div>
            <DocumentsList
                options={DOCUMENT_OPTIONS}
                value={selectedAddressOption}
                handleChange={handleChange}
                name="proofOfAddress"
            />
        </div>
    )
}

export default memo(ProofOfAddress)
