const visuallyHidden = {
    position: 'absolute',
    opacity: 0,
    width: 1,
    height: 1,
    margin: -1,
    overflow: 'hidden',
    clip: 'rect(0 0 0 0)',
    whiteSpace: 'nowrap',
}

const CustomRadio = ({
    isChecked,
    onChange,
    name,
    value,
    disabled,
    onBlur,
    ariaLabel,
}) => {
    return (
        <label style={{ cursor: disabled ? 'not-allowed' : 'pointer' }}>
            <input
                type='radio'
                name={name}
                checked={isChecked}
                style={visuallyHidden}
                onChange={onChange}
                value={value}
                disabled={disabled}
                onBlur={onBlur}
                aria-label={ariaLabel}
            />
            <span aria-hidden="true" style={styles.outerCircle}>
                {isChecked && (
                    <span style={styles.innerCircle}></span>
                )}
            </span>
        </label>
    )
}

export default CustomRadio

const styles = {
    outerCircle: {
        border: "1px solid #02142E",
        width: '24px',
        height: "24px",
        borderRadius: "50%",
        position: "relative",
        marginRight: "10px",
        display: "inline-block"
    },
    innerCircle: {
        backgroundColor: "#1501FF",
        width: "16px",
        height: '16px',
        borderRadius: "50%",
        position: 'absolute',
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)"
    }
}
