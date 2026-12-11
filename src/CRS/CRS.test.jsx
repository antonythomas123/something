import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('./components/ResidencyRow', () => ({
    default: ({ index }) => <div data-testid="residency-row">Residency {index + 1}</div>,
}))

vi.mock('./components/HighRiskQuestions', () => ({
    default: () => null,
}))

vi.mock('./components/IndiciaQuestions', () => ({
    default: () => null,
}))

vi.mock('../providers/StateContext', () => ({
    useStore: vi.fn(),
}))

vi.mock('./indicia', async () => {
    const actual = await vi.importActual('./indicia')

    return {
        ...actual,
        getMissingIndiciaFields: vi.fn(() => []),
    }
})

vi.mock('./validation', async () => {
    const yup = await import('yup')

    return {
        createCrsSchema: () => yup.object(),
    }
})

vi.mock('../services/crs.services', () => ({
    getCrsDetails: vi.fn(),
    getCrsDetailsForMinor: vi.fn(),
    getCrsForm: vi.fn(),
    getCrsFormMinor: vi.fn(),
    updateCrs: vi.fn(),
    updateCrsForMinor: vi.fn(),
    verifyCrs: vi.fn(),
    verifyCrsForMinor: vi.fn(),
}))

vi.mock('react-promise-tracker', () => ({
    trackPromise: vi.fn((promise) => promise),
}))

import CRS from './index'
import { useStore } from '../providers/StateContext'
import {
    getCrsDetails,
    getCrsDetailsForMinor,
    getCrsForm,
    getCrsFormMinor,
    updateCrs,
    updateCrsForMinor,
    verifyCrs,
    verifyCrsForMinor,
} from '../services/crs.services'

const adultKycDetails = {
    applicationDetails: { appId: 'adult-app', minorId: '' },
    personalInformation: {
        personalDetails: { countryOfResidency: 'AE' },
    },
    residenceDetails: {
        residenceAddress: { country: 'CA', mobileCode1: '971', mobileCode2: '971' },
    },
    employmentDetails: { country: 'US' },
}

const minorKycDetails = {
    applicationDetails: { appId: 'adult-app', minorId: 'minor-app' },
    personalInformation: {
        personalDetails: { countryOfResidency: 'AE' },
    },
    guardianResidenceCountry: 'CA',
    guardianEmploymentCountry: 'US',
    guardianMobileCode: '971',
}

const loadedDetails = {
    countryOfTaxResidence: [{
        countryOfTaxResidence: 'AE',
        tinNotAvailable: true,
        tinReason: 'A',
        investmentSchemeQuestions: {
            obtainedResidenceRightsByInvestmentScheme: false,
        },
    }],
    indiciaCountriesDetails: {
        personalIndicia: true,
        employmentIndicia: true,
        residentialIndicia: true,
        telephone1Indicia: true,
        telephone2Indicia: true,
    },
}

beforeEach(() => {
    vi.clearAllMocks()
    HTMLElement.prototype.scrollIntoView = vi.fn()
})

describe('CRS', () => {
    it('loads adult details, adds a residency row, and submits the CRS workflow', async () => {
        useStore.mockReturnValue({ kycDetails: adultKycDetails })
        getCrsDetails.mockResolvedValue({ data: loadedDetails })
        updateCrs.mockResolvedValue({ success: true })
        verifyCrs.mockResolvedValue({ success: true })
        getCrsForm.mockResolvedValue(new Blob(['pdf']))
        vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:crs-form')
        vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})

        render(<CRS />)

        await waitFor(() => expect(getCrsDetails).toHaveBeenCalledWith('adult-app'))
        expect(screen.getAllByTestId('residency-row')).toHaveLength(1)

        fireEvent.click(screen.getByRole('button', { name: /Review CRS Self certification form/i }))

        await waitFor(() => expect(updateCrs).toHaveBeenCalledWith(
            expect.objectContaining({ countryOfTaxResidence: expect.any(Array) }),
            'adult-app',
        ))
        expect(verifyCrs).toHaveBeenCalledWith('adult-app')
        expect(getCrsForm).toHaveBeenCalledWith('adult-app')
        expect(URL.createObjectURL).toHaveBeenCalled()

        fireEvent.click(screen.getByRole('button', { name: 'Add Country' }))
        expect(screen.getAllByTestId('residency-row')).toHaveLength(2)
    })

    it('uses the minor-specific service functions for a minor application', async () => {
        useStore.mockReturnValue({ kycDetails: minorKycDetails })
        getCrsDetailsForMinor.mockResolvedValue(loadedDetails)

        render(<CRS />)

        await waitFor(() => expect(getCrsDetailsForMinor).toHaveBeenCalledWith('minor-app'))
        expect(getCrsDetails).not.toHaveBeenCalled()
        expect(updateCrsForMinor).not.toHaveBeenCalled()
        expect(verifyCrsForMinor).not.toHaveBeenCalled()
        expect(getCrsFormMinor).not.toHaveBeenCalled()
    })
})
