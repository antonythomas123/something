import { fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react'
import { useForm } from 'react-hook-form'
import { describe, expect, it, vi } from 'vitest'

import AccordionGroup from './AccordionGroup'
import CountryDrawer from './CountryDrawer'
import CustomCheckbox, { ControlledCheckbox } from './CustomCheckbox'
import CustomDrawer from './CustomDrawer'
import CustomModal from './CustomModal'
import CustomRadio from './CustomRadio'
import CustomRadioGroup, { ControlledRadioGroup } from './CustomRadioGroup'
import CustomSearch from './CustomSearch'
import CustomSelect, { ControlledSelect } from './CustomSelect'
import CustomTextField, { ControlledTextField } from './CustomTextField'
import { useAutoGrowingField } from './useAutoGrowingField'

const options = [
    { value: 'b', name: 'Banana' },
    { value: 'a', name: 'Apple' },
    { value: 'c', name: 'Canada' },
]

const FormHarness = ({ children, defaultValues }) => {
    const { control } = useForm({ defaultValues })

    return children(control)
}

describe('AccordionGroup', () => {
    it('renders visible items, expands leaf details, and invokes edit', async () => {
        const onEdit = vi.fn()

        render(
            <AccordionGroup
                items={[
                    {
                        title: 'Visible section',
                        subtitle: 'Summary',
                        isVisible: true,
                        details: [
                            { title: 'Shown detail', value: 'Shown value', isVisible: true },
                            { title: 'Hidden detail', value: 'Hidden value', isVisible: false },
                        ],
                    },
                    { title: 'Hidden section', isVisible: false, details: [] },
                ]}
                onEdit={onEdit}
                editText="Edit"
            />,
        )

        expect(screen.getByText('Visible section')).toBeInTheDocument()
        expect(screen.queryByText('Hidden section')).not.toBeInTheDocument()
        expect(screen.queryByText('Shown value')).not.toBeVisible()

        fireEvent.click(screen.getByText('Visible section'))

        expect(await screen.findByText('Shown value')).toBeVisible()
        expect(screen.queryByText('Hidden value')).not.toBeInTheDocument()

        fireEvent.click(screen.getByRole('button', { name: 'Edit' }))
        expect(onEdit).toHaveBeenCalledWith(expect.objectContaining({ title: 'Visible section' }))
    })

    it('renders nested accordion items and returns null when there are no visible items', async () => {
        const { rerender } = render(
            <AccordionGroup
                items={[{
                    title: 'Parent',
                    isVisible: true,
                    details: [{
                        title: 'Child',
                        isVisible: true,
                        details: [{ title: 'Nested detail', value: 'Nested value', isVisible: true }],
                    }],
                }]}
            />,
        )

        fireEvent.click(screen.getByText('Parent'))
        fireEvent.click(await screen.findByText('Child'))
        expect(await screen.findByText('Nested value')).toBeVisible()

        rerender(<AccordionGroup items={[{ title: 'Nope', isVisible: false }]} />)
        expect(screen.queryByText('Parent')).not.toBeInTheDocument()
    })
})

describe('CountryDrawer and CustomDrawer', () => {
    it('renders CountryDrawer content, updates search, and handles close and confirm', () => {
        const onClose = vi.fn()
        const setSearch = vi.fn()
        const onButtonClick = vi.fn()

        render(
            <CountryDrawer
                openDrawer
                title="Choose country"
                search="Can"
                setSearch={setSearch}
                onClose={onClose}
                onButtonClick={onButtonClick}
                buttonText="Apply"
            >
                <span>Canada option</span>
            </CountryDrawer>,
        )

        expect(screen.getByText('Choose country')).toBeVisible()
        expect(screen.getByText('Canada option')).toBeVisible()
        fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'Canad' } })
        expect(setSearch).toHaveBeenCalledWith('Canad')

        const buttons = screen.getAllByRole('button')
        fireEvent.click(buttons[0])
        fireEvent.click(screen.getByRole('button', { name: 'Apply' }))
        expect(onClose).toHaveBeenCalledOnce()
        expect(onButtonClick).toHaveBeenCalledOnce()
    })

    it('renders CustomDrawer only when open', () => {
        const onClose = vi.fn()
        render(
            <CustomDrawer openDrawer onClose={onClose} title="Drawer title" subtitle="Drawer subtitle">
                <span>Drawer content</span>
            </CustomDrawer>,
        )

        expect(screen.getByText('Drawer title')).toBeVisible()
        expect(screen.getByText('Drawer subtitle')).toBeVisible()
        expect(screen.getByText('Drawer content')).toBeVisible()
        fireEvent.click(screen.getByRole('presentation').querySelector('.MuiBackdrop-root'))
        expect(onClose).toHaveBeenCalledOnce()
    })
})

describe('CustomCheckbox', () => {
    it('supports click, keyboard activation, blur, checked, and disabled states', () => {
        const onChange = vi.fn()
        const onBlur = vi.fn()

        render(<CustomCheckbox checked={false} onChange={onChange} onBlur={onBlur} />)
        const checkbox = screen.getByRole('checkbox')

        fireEvent.click(checkbox)
        fireEvent.keyDown(checkbox, { key: 'Enter' })
        fireEvent.keyDown(checkbox, { key: ' ' })
        fireEvent.keyDown(checkbox, { key: 'Escape' })
        fireEvent.blur(checkbox)

        expect(onChange).toHaveBeenNthCalledWith(1, true)
        expect(onChange).toHaveBeenCalledTimes(3)
        expect(onBlur).toHaveBeenCalledOnce()

        const { rerender } = render(<CustomCheckbox checked disabled onChange={onChange} />)
        const disabledCheckbox = screen.getAllByRole('checkbox')[1]
        expect(disabledCheckbox).toHaveAttribute('aria-checked', 'true')
        expect(disabledCheckbox).toHaveAttribute('tabindex', '-1')
        fireEvent.click(disabledCheckbox)
        fireEvent.keyDown(disabledCheckbox, { key: 'Enter' })
        expect(onChange).toHaveBeenCalledTimes(3)
        rerender(<CustomCheckbox checked={false} onChange={onChange} />)
        expect(screen.getAllByRole('checkbox')[1]).toHaveAttribute('aria-checked', 'false')
    })

    it('connects ControlledCheckbox to React Hook Form', async () => {
        const onChange = vi.fn()

        render(
            <FormHarness defaultValues={{ accepted: false }}>
                {(control) => (
                    <ControlledCheckbox name="accepted" control={control} onChange={onChange} />
                )}
            </FormHarness>,
        )

        fireEvent.click(screen.getByRole('checkbox'))
        expect(onChange).toHaveBeenCalledWith(true)
        await waitFor(() => expect(screen.getByRole('checkbox')).toHaveAttribute('aria-checked', 'true'))
    })
})

describe('CustomModal', () => {
    it('renders modal actions and invokes callbacks', () => {
        const onClose = vi.fn()
        const onCancelClick = vi.fn()
        const onActionClick = vi.fn()

        render(
            <CustomModal
                open
                onClose={onClose}
                title="Confirm action"
                content="Are you sure?"
                cancelButtonText="Cancel"
                actionButtonText="Confirm"
                onCancelClick={onCancelClick}
                onActionClick={onActionClick}
            />,
        )

        expect(screen.getByText('Confirm action')).toBeVisible()
        expect(screen.getByText('Are you sure?')).toBeVisible()
        fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
        fireEvent.click(screen.getByRole('button', { name: 'Confirm' }))
        expect(onCancelClick).toHaveBeenCalledOnce()
        expect(onActionClick).toHaveBeenCalledOnce()

        const { rerender } = render(<CustomModal open={false} content="Hidden" actionButtonText="OK" />)
        expect(screen.queryByText('Hidden')).not.toBeInTheDocument()
        rerender(<CustomModal open content="Visible" actionButtonText="OK" />)
        expect(screen.getByText('Visible')).toBeVisible()
    })
})

describe('CustomRadio and CustomRadioGroup', () => {
    it('renders and changes a custom radio', () => {
        const onChange = vi.fn()
        const onBlur = vi.fn()

        const { rerender } = render(
            <CustomRadio
                isChecked={false}
                onChange={onChange}
                name="choice"
                value="yes"
                onBlur={onBlur}
            />,
        )

        const radio = screen.getByRole('radio', { hidden: true })
        fireEvent.click(radio)
        fireEvent.blur(radio)
        expect(onChange).toHaveBeenCalledOnce()
        expect(onBlur).toHaveBeenCalledOnce()

        rerender(<CustomRadio isChecked disabled name="choice" value="yes" />)
        expect(screen.getByRole('radio', { hidden: true })).toBeDisabled()
        rerender(<CustomRadio isChecked={false} name="choice" value="no" />)
        expect(screen.getByRole('radio', { hidden: true })).not.toBeChecked()
    })

    it('renders radio group values and errors', () => {
        const onChange = vi.fn()

        render(
            <CustomRadioGroup
                label="Do you agree?"
                option1="Yes"
                option2="No"
                value={true}
                name="agree"
                error="Answer required"
                onChange={onChange}
            />,
        )

        expect(screen.getByText('Do you agree?')).toBeVisible()
        expect(screen.getByText('Answer required')).toBeVisible()
        expect(screen.getAllByRole('radio', { hidden: true })[0]).toBeChecked()
        fireEvent.click(screen.getAllByRole('radio', { hidden: true })[1])
        expect(onChange).toHaveBeenCalledWith(false)
    })

    it('connects ControlledRadioGroup to React Hook Form', async () => {
        const onChange = vi.fn()

        render(
            <FormHarness defaultValues={{ answer: null }}>
                {(control) => (
                    <ControlledRadioGroup
                        name="answer"
                        control={control}
                        option1="Yes"
                        option2="No"
                        onChange={onChange}
                    />
                )}
            </FormHarness>,
        )

        fireEvent.click(screen.getAllByRole('radio', { hidden: true })[0])
        expect(onChange).toHaveBeenCalledWith(true)
        await waitFor(() => expect(screen.getAllByRole('radio', { hidden: true })[0]).toBeChecked())
    })
})

describe('CustomSearch', () => {
    it('renders the controlled search input and forwards changes', () => {
        const setSearch = vi.fn()
        render(<CustomSearch search="initial" setSearch={setSearch} placeholder="Search countries" />)

        const input = screen.getByRole('searchbox', { name: '' })
        expect(input).toHaveValue('initial')
        expect(input).toHaveAttribute('placeholder', 'Search countries')
        fireEvent.change(input, { target: { value: 'Canada' } })
        expect(setSearch).toHaveBeenCalledWith('Canada')
    })
})

describe('CustomTextField', () => {
    it('renders read-only and edit modes with helper/error text', () => {
        const { rerender } = render(<CustomTextField label="Name" value="Alice" />)
        expect(screen.getByText('Name')).toBeVisible()
        expect(screen.getByText('Alice')).toBeVisible()

        const onChange = vi.fn()
        rerender(
            <CustomTextField
                label="Name"
                value="Alice"
                isEditMode
                onChange={onChange}
                helperText="Helpful text"
                maxLength={20}
                inputMode="numeric"
                placeholder="Enter name"
                endAdornment={<span>suffix</span>}
            />,
        )
        const input = screen.getByRole('textbox', { name: 'Name' })
        expect(input).toHaveValue('Alice')
        expect(input).toHaveAttribute('maxlength', '20')
        expect(input).toHaveAttribute('inputmode', 'numeric')
        expect(screen.getByText('Helpful text')).toBeVisible()
        fireEvent.change(input, { target: { value: 'Bob' } })
        expect(onChange).toHaveBeenCalled()

        rerender(<CustomTextField label="Name" value="Alice" isEditMode error="Invalid name" />)
        expect(screen.getByText('Invalid name')).toBeVisible()
    })

    it('connects ControlledTextField to React Hook Form', async () => {
        const onChange = vi.fn()

        render(
            <FormHarness defaultValues={{ name: 'Alice' }}>
                {(control) => (
                    <ControlledTextField name="name" control={control} onChange={onChange} isEditMode />
                )}
            </FormHarness>,
        )

        const input = screen.getByRole('textbox')
        fireEvent.change(input, { target: { value: 'Bob' } })
        expect(onChange).toHaveBeenCalled()
        await waitFor(() => expect(input).toHaveValue('Bob'))
    })
})

describe('CustomSelect', () => {
    it('renders the selected display value in read mode, including multi-select values', () => {
        const { rerender } = render(
            <CustomSelect label="Fruit" value="a" options={options} />,
        )
        expect(screen.getByText('Apple')).toBeVisible()

        rerender(<CustomSelect label="Fruit" value={['a', 'c']} options={options} isMultiSelect />)
        expect(screen.getByText('Apple, Canada')).toBeVisible()
    })

    it('opens a normal drawer, filters sorted options, and selects one option', async () => {
        const onChange = vi.fn()

        render(
            <CustomSelect
                label="Fruit"
                name="fruit"
                value=""
                options={options}
                isEditMode
                isSearchEnabled
                onChange={onChange}
            />,
        )

        fireEvent.click(screen.getByLabelText('Fruit'))
        expect((await screen.findAllByText('Apple')).at(-1)).toBeVisible()
        expect(screen.getByText('Banana')).toBeVisible()

        fireEvent.click(screen.getByText('Apple'))
        expect(onChange).toHaveBeenCalledWith({ target: { name: 'fruit', value: 'a' } })
        await waitFor(() => expect(screen.queryByText('Banana')).not.toBeInTheDocument())
    })

    it('filters country options and confirms a single country selection', async () => {
        const onChange = vi.fn()

        render(
            <CustomSelect
                label="Country"
                name="country"
                value=""
                options={options}
                isEditMode
                isCountry
                countryButtonText="Choose country"
                onChange={onChange}
            />,
        )

        fireEvent.click(screen.getByLabelText('Country'))
        const search = await screen.findByRole('searchbox')
        fireEvent.change(search, { target: { value: 'can' } })
        expect(await screen.findByText('Canada')).toBeVisible()
        expect(screen.queryByText('Apple')).not.toBeInTheDocument()
        fireEvent.click(screen.getByText('Canada'))
        fireEvent.click(screen.getByRole('button', { name: 'Choose country' }))
        expect(onChange).toHaveBeenCalledWith({ target: { name: 'country', value: 'c' } })
    })

    it('supports multi-select toggling and does not open when disabled', async () => {
        const onChange = vi.fn()
        const { unmount } = render(
            <CustomSelect
                label="Fruits"
                name="fruits"
                value={['a']}
                options={options}
                isEditMode
                isMultiSelect
                open
                onChange={onChange}
            />,
        )

        expect((await screen.findAllByText('Apple')).at(-1)).toBeVisible()
        fireEvent.click(screen.getByText('Banana'))
        expect(onChange).toHaveBeenCalledWith({ target: { name: 'fruits', value: ['a', 'b'] } })
        fireEvent.click(screen.getAllByText('Apple').at(-1))
        expect(onChange).toHaveBeenCalledWith({ target: { name: 'fruits', value: [] } })

        unmount()
        render(
            <CustomSelect
                label="Disabled"
                options={options}
                isEditMode
                disabled
            />,
        )
        fireEvent.click(screen.getByLabelText('Disabled'))
        expect(screen.queryByText('Banana')).not.toBeInTheDocument()
    })

    it('connects ControlledSelect to React Hook Form', async () => {
        const onChange = vi.fn()

        render(
            <FormHarness defaultValues={{ fruit: '' }}>
                {(control) => (
                    <ControlledSelect
                        name="fruit"
                        control={control}
                        label="Fruit"
                        options={options}
                        isEditMode
                        onChange={onChange}
                    />
                )}
            </FormHarness>,
        )

        fireEvent.click(screen.getByLabelText('Fruit'))
        fireEvent.click(await screen.findByText('Apple'))
        expect(onChange).toHaveBeenCalledWith('a')
    })
})

describe('useAutoGrowingField', () => {
    it('provides default field dimensions', () => {
        const { result } = renderHook(() => useAutoGrowingField('Name'))

        expect(result.current.fieldHeight).toBe(56)
        expect(result.current.labelHeight).toBe(0)
        expect(result.current.fieldRef).toBeDefined()
        expect(result.current.labelRef).toBeDefined()
    })
})
