import { fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react'
import { useForm } from 'react-hook-form'
import { describe, expect, it, vi } from 'vitest'

vi.mock('../../components/CustomSelect', () => ({
    ControlledSelect: ({ name, label, onChange, error }) => (
        <button
            type="button"
            data-testid={`select-${name}`}
            onClick={() => onChange?.('CA')}
        >
            {label}
            {error}
        </button>
    ),
}))

vi.mock('../../components/CustomTextField', () => ({
    ControlledTextField: ({ name, label, error }) => (
        <input aria-label={label} data-testid={`text-${name}`} placeholder={error} />
    ),
}))

vi.mock('../../components/CustomCheckbox', () => ({
    ControlledCheckbox: ({ name, onChange, disabled }) => (
        <button
            type="button"
            role="checkbox"
            aria-label={name}
            disabled={disabled}
            onClick={() => onChange?.(true)}
        />
    ),
}))

vi.mock('../../components/CustomRadioGroup', () => ({
    ControlledRadioGroup: ({ name, label, onChange, error }) => (
        <div>
            <span>{label}</span>
            {error && <span>{error}</span>}
            <button type="button" data-testid={`radio-${name}-true`} onClick={() => onChange?.(true)}>
                Yes
            </button>
            <button type="button" data-testid={`radio-${name}-false`} onClick={() => onChange?.(false)}>
                No
            </button>
        </div>
    ),
}))

import HighRiskQuestions from './HighRiskQuestions'
import IndiciaQuestions from './IndiciaQuestions'
import ResidencyRow from './ResidencyRow'

const countries = [
    { value: 'AE', name: 'United Arab Emirates' },
    { value: 'CA', name: 'Canada' },
    { value: 'US', name: 'United States' },
]

const getControl = (defaultValues = {}) => {
    const { result } = renderHook(() => useForm({ defaultValues }))
    return result.current.control
}

describe('HighRiskQuestions', () => {
    const baseProps = {
        countries,
        selectedCountryCodes: ['AE'],
        countryOfTaxResidence: [{ countryOfTaxResidence: 'AE' }],
        onAddCountry: vi.fn(() => true),
    }

    it('renders nothing when there is no investment-scheme residence', () => {
        render(
            <HighRiskQuestions
                {...baseProps}
                control={getControl()}
                setValue={vi.fn()}
                hasInvestmentSchemeResidence={false}
            />,
        )

        expect(screen.queryByText(/hold residence rights/i)).not.toBeInTheDocument()
    })

    it('renders high-risk questions and handles country additions and reset callbacks', async () => {
        const setValue = vi.fn()
        const onAddCountry = vi.fn(() => true)
        const control = getControl({
            holdsResidenceRightsInOtherJurisdiction: true,
            spentMoreThan90DaysInOtherJurisdictionLastYear: true,
            spentMoreThan90DaysCountry: 'CA',
            add90DaysJurisidictionCountryAsCountryOfTaxResidence: false,
            reasonForNotAdding90DaysJurisdictionCountryAsCountryOfTaxResidence: {
                explanationType: 'OTHERS',
            },
            jurisdictionFiledIncomeTaxReturnsPreviousYear: 'CA',
            addPreviousPersonalIncomeTaxJurisdictionCountryAsCountryOfTaxResidence: false,
            reasonForNotAddingPreviousPersonalIncomeTaxJurisdictionCountryAsCountryOfTaxResidence: {
                explanationType: 'OTHERS',
            },
        })

        render(
            <HighRiskQuestions
                {...baseProps}
                control={control}
                setValue={setValue}
                onAddCountry={onAddCountry}
                hasInvestmentSchemeResidence
            />,
        )

        expect(screen.getByText(/hold residence rights/i)).toBeVisible()
        expect(screen.getByText(/spent more than 90 days/i)).toBeVisible()
        expect(screen.getByTestId('select-otherResidenceRightsCountry')).toBeVisible()

        fireEvent.click(screen.getByTestId('select-otherResidenceRightsCountry'))
        expect(onAddCountry).toHaveBeenCalledWith('CA')

        fireEvent.click(screen.getByTestId('select-spentMoreThan90DaysCountry'))
        expect(setValue).toHaveBeenCalledWith(
            'add90DaysJurisidictionCountryAsCountryOfTaxResidence',
            null,
        )

        fireEvent.click(screen.getByTestId('radio-add90DaysJurisidictionCountryAsCountryOfTaxResidence-true'))
        expect(onAddCountry).toHaveBeenCalledWith('CA')

        fireEvent.click(screen.getByTestId('select-jurisdictionFiledIncomeTaxReturnsPreviousYear'))
        expect(setValue).toHaveBeenCalledWith(
            'addPreviousPersonalIncomeTaxJurisdictionCountryAsCountryOfTaxResidence',
            null,
        )

        fireEvent.click(screen.getByTestId('radio-addPreviousPersonalIncomeTaxJurisdictionCountryAsCountryOfTaxResidence-true'))
        expect(onAddCountry).toHaveBeenCalledTimes(3)
        await waitFor(() => expect(setValue).toHaveBeenCalled())
    })

    it('clears dependent values when an added country cannot be added', () => {
        const setValue = vi.fn()
        const onAddCountry = vi.fn(() => false)
        const control = getControl({
            holdsResidenceRightsInOtherJurisdiction: true,
            spentMoreThan90DaysInOtherJurisdictionLastYear: true,
            spentMoreThan90DaysCountry: 'CA',
            jurisdictionFiledIncomeTaxReturnsPreviousYear: 'CA',
        })

        render(
            <HighRiskQuestions
                {...baseProps}
                control={control}
                setValue={setValue}
                onAddCountry={onAddCountry}
                hasInvestmentSchemeResidence
            />,
        )

        fireEvent.click(screen.getByTestId('select-otherResidenceRightsCountry'))
        fireEvent.click(screen.getByTestId('radio-add90DaysJurisidictionCountryAsCountryOfTaxResidence-true'))
        fireEvent.click(screen.getByTestId('radio-addPreviousPersonalIncomeTaxJurisdictionCountryAsCountryOfTaxResidence-true'))

        expect(setValue).toHaveBeenCalledWith('otherResidenceRightsCountry', '')
        expect(setValue).toHaveBeenCalledWith('spentMoreThan90DaysCountry', '')
        expect(setValue).toHaveBeenCalledWith('jurisdictionFiledIncomeTaxReturnsPreviousYear', '')
    })

    it('clears high-risk answers when the last investment-scheme country is removed', () => {
        const setValue = vi.fn()
        const control = getControl()
        const { rerender } = render(
            <HighRiskQuestions
                {...baseProps}
                control={control}
                setValue={setValue}
                hasInvestmentSchemeResidence
            />,
        )

        rerender(
            <HighRiskQuestions
                {...baseProps}
                control={control}
                setValue={setValue}
                hasInvestmentSchemeResidence={false}
            />,
        )

        expect(setValue).toHaveBeenCalledWith('holdsResidenceRightsInOtherJurisdiction', null)
        expect(setValue).toHaveBeenCalledWith('jurisdictionFiledIncomeTaxReturnsPreviousYear', '')
    })
})

describe('IndiciaQuestions', () => {
    const indiciaCountries = {
        personal: 'AE',
        employment: 'CA',
    }

    const props = {
        countries,
        indiciaCountries,
        selectedCountryCodes: [],
        showQuestions: true,
        activeAnswerKey: 'personalIndicia',
        onModalClose: vi.fn(),
    }

    it('asks to add an indicia country and handles a successful Yes answer', () => {
        const onAddCountry = vi.fn(() => true)
        const setValue = vi.fn()
        const onModalClose = vi.fn()
        const control = getControl({ indiciaCountriesDetails: {} })

        render(
            <IndiciaQuestions
                {...props}
                control={control}
                setValue={setValue}
                onAddCountry={onAddCountry}
                onModalClose={onModalClose}
            />,
        )

        expect(screen.getByText(/Do you want to add United Arab Emirates/i)).toBeVisible()
        fireEvent.click(screen.getByRole('button', { name: 'Yes' }))

        expect(onAddCountry).toHaveBeenCalledWith('AE')
        expect(setValue).toHaveBeenCalledWith(
            'indiciaCountriesDetails.personalIndiciaReasonForNotAdding',
            '',
            { shouldDirty: true },
        )
        expect(onModalClose).toHaveBeenCalledOnce()
    })

    it('resets an answer when adding the country fails and handles No answers', () => {
        const setValue = vi.fn()
        const onModalClose = vi.fn()
        const onAddCountry = vi.fn(() => false)
        const control = getControl({ indiciaCountriesDetails: {} })

        render(
            <IndiciaQuestions
                {...props}
                control={control}
                setValue={setValue}
                onAddCountry={onAddCountry}
                onModalClose={onModalClose}
            />,
        )

        fireEvent.click(screen.getByRole('button', { name: 'Yes' }))
        expect(setValue).toHaveBeenCalledWith(
            'indiciaCountriesDetails.personalIndicia',
            null,
            { shouldDirty: true },
        )
        expect(onModalClose).not.toHaveBeenCalled()

        fireEvent.click(screen.getByRole('button', { name: 'No' }))
        expect(setValue).toHaveBeenCalledWith(
            'indiciaCountriesDetails.personalIndiciaReasonForNotAdding',
            '',
            { shouldDirty: true },
        )
        expect(onModalClose).toHaveBeenCalledOnce()
    })

    it('keeps saved answers visible and shows the reason field for a No answer', () => {
        const control = getControl({
            indiciaCountriesDetails: {
                personalIndicia: false,
            },
        })

        render(
            <IndiciaQuestions
                {...props}
                showQuestions={false}
                activeAnswerKey={null}
                control={control}
                setValue={vi.fn()}
                onAddCountry={vi.fn()}
            />,
        )

        expect(screen.getByText(/Reasonable Explanation related to the country/i)).toBeVisible()
    })
})

describe('ResidencyRow', () => {
    const baseProps = {
        index: 0,
        countries,
        selectedCountryCodes: [],
        initialCountryOfTaxResidence: 'AE',
        canRemove: true,
        isCountryLocked: false,
    }

    it('renders a residency row and handles delete, TIN, and country changes', () => {
        const setValue = vi.fn()
        const trigger = vi.fn()
        const onRemove = vi.fn()
        const onInvestmentSchemeChange = vi.fn()
        const control = getControl({
            countryOfTaxResidence: [{
                countryOfTaxResidence: 'AE',
                tinNotAvailable: true,
                tinReason: 'B',
            }],
        })

        render(
            <ResidencyRow
                {...baseProps}
                control={control}
                setValue={setValue}
                trigger={trigger}
                onRemove={onRemove}
                onInvestmentSchemeChange={onInvestmentSchemeChange}
            />,
        )

        expect(screen.getByText('Country 1')).toBeVisible()
        expect(screen.getByText('TIN is not applicable')).toBeVisible()
        expect(screen.getByTestId('select-countryOfTaxResidence.0.tinReason')).toBeVisible()
        expect(screen.getByTestId('text-countryOfTaxResidence.0.reasonBExplanation')).toBeVisible()
        expect(screen.getByText(/Did you obtain residence rights/i)).toBeVisible()

        fireEvent.click(screen.getByRole('button', { name: 'Delete' }))
        expect(onRemove).toHaveBeenCalledWith(0)

        fireEvent.click(screen.getByRole('checkbox'))
        expect(setValue).toHaveBeenCalledWith('countryOfTaxResidence.0.tin', '')
        expect(setValue).toHaveBeenCalledWith('countryOfTaxResidence.0.tinReason', 'A')
        expect(trigger).toHaveBeenCalledWith('countryOfTaxResidence.0.tin')

        fireEvent.click(screen.getByTestId('select-countryOfTaxResidence.0.countryOfTaxResidence'))
        expect(setValue).toHaveBeenCalledWith('countryOfTaxResidence.0.tinNotAvailable', false)
        expect(onInvestmentSchemeChange).toHaveBeenCalledWith(null)

        fireEvent.click(screen.getByTestId('radio-countryOfTaxResidence.0.investmentSchemeQuestions.obtainedResidenceRightsByInvestmentScheme-true'))
        expect(onInvestmentSchemeChange).toHaveBeenCalledWith(true)
    })

    it('does not render delete or investment controls when disabled by props', () => {
        const control = getControl({
            countryOfTaxResidence: [{ countryOfTaxResidence: 'US', tinNotAvailable: false }],
        })

        render(
            <ResidencyRow
                {...baseProps}
                control={control}
                canRemove={false}
                isCountryLocked
                setValue={vi.fn()}
                trigger={vi.fn()}
                onRemove={vi.fn()}
            />,
        )

        expect(screen.queryByRole('button', { name: 'Delete' })).not.toBeInTheDocument()
        expect(screen.queryByText(/Did you obtain residence rights/i)).not.toBeInTheDocument()
        expect(screen.getByRole('checkbox')).toBeDisabled()
    })
})
