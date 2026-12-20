import { Collapse, IconButton, InputAdornment, MenuItem, TextField } from '@mui/material';
import { lazy, memo, Suspense, useCallback, useMemo, useState } from 'react'
import { useController } from 'react-hook-form';
import { ArrowDownward } from '@mui/icons-material';
import { useAutoGrowingField } from './useAutoGrowingField'

const CustomDrawer = lazy(() => import('./CustomDrawer'))
const CountryDrawer = lazy(() => import('./CountryDrawer'))

const optionCollator = new Intl.Collator();
const EMPTY_OPTIONS = []

const OPTION_STYLE = {
    border: '1px solid #E6E7E9',
    background: 'transparent',
    borderRadius: '8px',
    padding: '12px 16px 12px 16px',
    display: 'flex',
    gap: '12px',
    alignItems: 'center',
}

const SELECTED_OPTION_STYLE = {
    ...OPTION_STYLE,
    border: '1px solid #1501FF',
    background: "#F4F3FF"
}

const SelectedOption = memo(({ option, selected, onSelect, isAmount, isCountry }) => {
    const handleClick = useCallback(() => onSelect(option?.value), [onSelect, option?.value])

    return (
        <div
            key={option?.value}
            style={selected ? SELECTED_OPTION_STYLE : OPTION_STYLE}
            onClick={handleClick}
        >
            {isCountry && (
                <div>
                    <div className={option?.value} />
                </div>
            )}
            <span style={{ color: '#02142E', fontSize: '14px', fontWeight: 550 }} dir={isAmount ? "ltr" : ""}>{option?.name}</span>
        </div>
    )
})

const CustomSelect = ({
    label = "",
    value = "",
    drawerTitle = "",
    helperText = "",
    error = "",
    onChange = () => { },
    onBlur = () => { },
    open = false,
    disabled = false,
    name = "",
    options = [],
    endIcon = null,
    isEditMode = false,
    isCountry = false,
    countryPlaceholder = "",
    countryButtonText = "",
    isMultiSelect = false,
    restrictedCountry = "",
    onRestrictedOptionClick = () => { },
    isFullScreen = false,
    isSearchEnabled = false,
    searchText = "",
    isAmount = false,
    flagIcon,
    inputRef,
}) => {
    const [isDrawerOpen, setIsDrawerOpen] = useState(open);
    const [selectedCountry, setSelectedCountry] = useState(value);
    const [search, setSearch] = useState(searchText)
    const { fieldRef, labelRef, fieldHeight, labelHeight } = useAutoGrowingField(label)
    const inputPaddingTop = `${Math.max(25, labelHeight + 4)}px`
    const selectFieldHeight = Math.max(fieldHeight, labelHeight + 32)

    const optionNames = useMemo(
        () => new Map(options.map((option) => [option?.value, option?.name])),
        [options]
    )

    const displayValue = useMemo(() => {
        if (isMultiSelect) {
            return (Array.isArray(value) ? value : [])
                .map((optionValue) => optionNames.get(optionValue))
                .filter(Boolean)
                .join(", ")
        }

        return optionNames.get(value) || ""
    }, [isMultiSelect, optionNames, value])

    const normalizedSearch = search.trim().toLowerCase()

    const filteredOptions = useMemo(() => {
        if (isAmount || !normalizedSearch) return options;

        return options?.filter((option) => option?.name?.toLowerCase().includes(normalizedSearch))
    }, [isAmount, normalizedSearch, options])

    const sortedOptions = useMemo(() => {
        if (!isDrawerOpen) return EMPTY_OPTIONS;
        if (isAmount) return filteredOptions;
        return [...filteredOptions].sort((a, b) => optionCollator.compare(a.name, b.name))
    }, [filteredOptions, isAmount, isDrawerOpen])

    const countryDrawer = isCountry || isFullScreen;

    const closeDrawer = useCallback(() => {
        setIsDrawerOpen(false)
        setSearch("")
    }, [])

    const openSelect = useCallback(() => {
        if (disabled) return

        setSelectedCountry(value)
        setIsDrawerOpen(true)
    }, [disabled, value])

    const handleOptionClick = useCallback((optionValue) => {
        if (restrictedCountry && optionValue === restrictedCountry) {
            closeDrawer()
            onRestrictedOptionClick(optionValue)
            return
        }

        if (!isMultiSelect) {
            onChange({ target: { name, value: optionValue } })
            closeDrawer()
            return
        }

        const current = Array.isArray(value) ? value : [];
        const updated = current.includes(optionValue) ? current.filter((item) => item !== optionValue) : [...current, optionValue]
        onChange({ target: { name, value: updated } })
    }, [closeDrawer, isMultiSelect, name, onChange, onRestrictedOptionClick, restrictedCountry, value])

    const handleCountrySelect = useCallback((countryValue) => {
        if (restrictedCountry && countryValue === restrictedCountry) {
            closeDrawer()
            onRestrictedOptionClick(countryValue)
            return
        }

        setSelectedCountry((previous) => {
            if (!isMultiSelect) return countryValue

            const current = Array.isArray(previous) ? previous : [];

            return current.includes(countryValue) ? current.filter((item) => item !== countryValue) : [...current, countryValue]
        })
    }, [closeDrawer, isMultiSelect, onRestrictedOptionClick, restrictedCountry])

    const handleCountryConfirm = useCallback(() => {
        if (restrictedCountry && selectedCountry === restrictedCountry) {
            closeDrawer()
            onRestrictedOptionClick(selectedCountry)
            return
        }

        onChange({ target: { name, value: selectedCountry } })
        closeDrawer()
    }, [closeDrawer, name, onChange, onRestrictedOptionClick, restrictedCountry, selectedCountry])

    const menuItems = useMemo(() => {
        if (isMultiSelect) return options || [];

        const selected = (options || []).find((o) => o?.value === value)
        return selected ? [selected] : []
    }, [isMultiSelect, options, value])

    return isEditMode ? (
        <div style={{ width: "100%" }}>
            <TextField
                ref={fieldRef}
                fullWidth
                select
                label={label}
                disabled={disabled}
                name={name}
                onBlur={onBlur}
                sx={{
                    "& label.Mui-focused": {
                        color: "#5B6677",
                        borderColor: '#1501FF'
                    },
                    "& .Mui-disabled": {
                        backgroundColor: "#FFF !important"
                    },
                    "& .MuiFilledInput-input": {
                        padding: `${inputPaddingTop} 0px 5px 12px`
                    },
                    "& .MuiSelect-select": {
                        paddingInline: flagIcon ? "36px" : ""
                    },
                    "& .MuiSelect-select:focus": {
                        backgroundColor: 'transparent'
                    },
                    "& .MuiFilledInput-root": {
                        overflow: 'hidden !important',
                        width: '100%',
                        borderRadius: 1,
                        backgroundColor: '#FFFFFF',
                        border: '1px solid #E6E7EA',
                        paddingBottom: '0px !important',
                        color: '#02142E',
                        fontSize: '14px',
                        fontWeight: 500,
                        height: 'auto',
                        minHeight: `${selectFieldHeight}px`,
                        paddingInline: flagIcon ? "20px" : "",
                        "&:hover": {
                            backgroundColor: "transparent"
                        },
                        "&.Mui-focused": {
                            backgroundColor: "transparent",
                            borderColor: "#1501FF"
                        },
                        "& .MuiInputAdornment-root": {
                            paddingInline: "0px",
                            marginInline: '-10px'
                        },
                        "&.MuiInputBase-input-MuiFilledInput-input": {
                            paddingBottom: "0px"
                        },
                        "&.Mui-error": {
                            borderColor: "#D32F2F"
                        }
                    },
                    "& .MuiInputLabel-root": {
                        color: "#67707D",
                        fontSize: "14px",
                        fontWeight: 500,
                        width: "calc(100% - 64px)",
                        maxWidth: "calc(100% - 64px)",
                        whiteSpace: "normal",
                        overflow: "visible",
                        textOverflow: "clip",
                        overflowWrap: "anywhere",
                        lineHeight: 1.25,
                        "&.Mui-error": {
                            color: "#D32F2F",
                        }
                    },
                    "& .MuiInputLabel-shrink": {
                        color: "#67707D",
                        fontSize: flagIcon ? "16px" : "12px",
                        fontWeight: 400,
                    },
                    "& .MuiSelect-icon": {
                        display: 'none'
                    },
                    "& . MuiSelect-filled": {
                        marginLeft: flagIcon ? '-18px !important' : null
                    }
                }}
                helperText={typeof error === 'string' ? error : helperText}
                error={!!error}
                value={value ?? ""}
                variant="filled"
                inputRef={inputRef}
                InputLabelProps={{ ref: labelRef }}
                InputProps={{
                    endAdornment: (
                        <InputAdornment position='end'>
                            <IconButton>
                                <div
                                    style={{
                                        transform: `${isDrawerOpen && endIcon ? "rotate(180deg)" : ""}`
                                    }}
                                >
                                    {endIcon ? endIcon : <ArrowDownward />}
                                </div>
                            </IconButton>
                        </InputAdornment>
                    ),
                    disableUnderline: true,
                    readOnly: true,
                    onClick: openSelect
                }}
            >
                {menuItems?.map((item) => <MenuItem key={item?.value} value={item?.value}>{item?.name}</MenuItem>)}
            </TextField>

            {isDrawerOpen && (
                <Suspense fallback={null}>
                    <Collapse in={isDrawerOpen} timeout={500} mountOnEnter unmountOnExit>
                        {!countryDrawer && (
                            <CustomDrawer
                                title={drawerTitle || label}
                                openDrawer={isDrawerOpen}
                                onClose={closeDrawer}
                                height={isSearchEnabled ? "80vh" : ""}
                            >
                                {sortedOptions?.map((option) => (
                                    <SelectedOption
                                        key={option?.value}
                                        option={option}
                                        selected={isMultiSelect
                                            ? Array.isArray(value) && value.includes(option?.value)
                                            : value === option?.value
                                        }
                                        onSelect={handleOptionClick}
                                        isAmount={isAmount}
                                    />
                                ))}
                            </CustomDrawer>
                        )}

                        {countryDrawer && (
                            <CountryDrawer
                                openDrawer={isDrawerOpen}
                                onButtonClick={handleCountryConfirm}
                                search={search}
                                setSearch={setSearch}
                                title={drawerTitle || label}
                                onClose={closeDrawer}
                                placeholder={countryPlaceholder}
                                buttonText={countryButtonText || "Choose"}
                            >
                                {sortedOptions.map((option) => (
                                    <SelectedOption
                                        key={option?.value}
                                        option={option}
                                        selected={isMultiSelect
                                            ? Array.isArray(selectedCountry) && selectedCountry.includes(option.value)
                                            : selectedCountry === option?.value
                                        }
                                        onSelect={handleCountrySelect}
                                        isAmount={isAmount}
                                        isCountry={isCountry}
                                    />
                                ))}
                            </CountryDrawer>
                        )}
                    </Collapse>
                </Suspense>
            )}
        </div>
    ) : (
        <div>
            <span>{label}</span>
            <span>{displayValue || ""}</span>
        </div>
    )
}

const MemoizedCustomSelect = memo(CustomSelect)

export default MemoizedCustomSelect


export const ControlledSelect = ({
    name, control, onChange, ...rest
}) => {
    const { field } = useController({ name, control })
    const fieldOnChange = field.onChange

    const handleChange = useCallback((event) => {
        const nextValue = event.target.value
        fieldOnChange(nextValue)
        onChange?.(nextValue)
    }, [fieldOnChange, onChange])

    return (
        <MemoizedCustomSelect
            {...rest}
            {...field}
            inputRef={field.ref}
            onChange={onChange ? handleChange  : field.onChange}
        />
    )
}
