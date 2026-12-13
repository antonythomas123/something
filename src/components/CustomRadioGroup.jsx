import CustomRadio from './CustomRadio'
import { Controller } from 'react-hook-form'

const CustomRadioGroup = ({
    label = "",
    option1,
    option2,
    value,
    onChange,
    error,
    disabled,
    name,
    onBlur,
}) => {
    const handleChange = (nextValue) => {
        onChange?.(nextValue)
    }
    return (
        <div>
            <label style={{ color: error ? '#D32F2F' : undefined }}>{label}</label>
            <div style={{ border: `1px solid ${error ? '#D32F2F' : '#02142E'}`, borderRadius: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <div style={{ padding: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '50%' }}>
                        <span>{option1}</span>
                        <CustomRadio
                            isChecked={value === true}
                            onChange={() => handleChange(true)}
                            name={name}
                            value={"true"}
                            disabled={disabled}
                            onBlur={onBlur}
                        />
                    </div>

                    <div style={{ padding: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '50%' }}>
                        <span>{option2}</span>
                        <CustomRadio
                            isChecked={value === false}
                            onChange={() => handleChange(false)}
                            name={name}
                            value={"false"}
                            disabled={disabled}
                            onBlur={onBlur}
                        />
                    </div>
                </div>
            </div>

            {typeof error === 'string' && (
                <div style={{ color: '#D32F2F' }}>{error}</div>
            )}
        </div>
    )
}

export default CustomRadioGroup


export const ControlledRadioGroup = ({ name, control, onChange, ...rest }) => {
    return (
        <Controller
            name={name}
            control={control}
            render={({ field }) => (
                <CustomRadioGroup
                    {...rest}
                    {...field}
                    onChange={(e) => {
                        field.onChange(e)
                        onChange?.(e)
                    }}
                />
            )}
        />
    )
}
