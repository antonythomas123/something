import { Controller } from 'react-hook-form'
import { Check as CheckIcon } from '@mui/icons-material'

const checkboxStyle = (checked, disabled, error) => ({
    width: "24px",
    height: "24px",
    borderRadius: "4px",
    border: checked ? "none" : `1px solid ${error ? '#D32F2F' : '#02142E'}`,
    boxShadow: checked && error ? '0 0 0 1px #D32F2F' : 'none',
    backgroundColor: checked ? "#1501FF" : "transparent",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: disabled ? "not-allowed" : "pointer",
    flexShrink: 0,
    opacity: disabled ? 0.5 : 1,
    boxSizing: "border-box",
    transition: "background-color 0.15s ease, border-color 0.15s ease",
})

const CustomCheckbox = ({ checked, onChange, disabled = false, onBlur, inputRef, error = false }) => {
    const handleKeyDown = (event) => {
        if (disabled || (event.key !== "Enter" && event.key !== " ")) return

        event.preventDefault()
        onChange?.(!checked)
    }

    return (
        <div
            ref={inputRef}
            role="checkbox"
            tabIndex={disabled ? -1 : 0}
            aria-checked={checked}
            onClick={() => !disabled && onChange?.(!checked)}
            onKeyDown={handleKeyDown}
            onBlur={onBlur}
        >
            <div style={checkboxStyle(checked, disabled, error)}>
                {checked && <CheckIcon sx={{ color: "#fff", fontSize: 18 }} />}
            </div>
        </div>
    )
}

export default CustomCheckbox

export const ControlledCheckbox = ({ name, control, disabled, onChange, error }) => {
    return (
        <Controller
            name={name}
            control={control}
            render={({ field }) => (
                <CustomCheckbox
                    checked={!!field.value}
                    onChange={(nextValue) => {
                        field.onChange(nextValue)
                        onChange?.(nextValue)
                    }}
                    disabled={disabled}
                    error={error}
                    onBlur={field.onBlur}
                    inputRef={field.ref}
                />
            )}
        />
    )
}
