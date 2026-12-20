import { memo } from 'react'
import CustomRadio from './CustomRadio'

const DocumentsList = ({ options = [], hasRejectedDoc = false, handleChange, value, name = 'documents' }) => {
    return (
        <div>
            {options.map((option) => (
                <div key={option?.value}>
                    <div>
                        {hasRejectedDoc ? <div aria-label="Rejected">X</div> : <div />}
                        <span>{option?.name}</span>
                    </div>

                    <CustomRadio
                        isChecked={option?.value === value}
                        name={name}
                        value={option?.value}
                        onChange={handleChange}
                        ariaLabel={option?.name}
                    />
                </div>
            ))}
        </div>
    )
}

export default memo(DocumentsList)
