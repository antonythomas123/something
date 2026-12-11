import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { StateContext } from '../providers/StateContext'
import Summary from './index.jsx'

const state = {
    countriesLookup: [{ value: 'AE', name: 'United Arab Emirates' }],
    reasonableExplanations: [],
    summaryDetails: {
        guardian: {
            personalInformation: {
                personalDetails: {
                    firstName: 'Alice',
                },
            },
            crsDetails: {
                countryOfTaxResidence: [{
                    countryOfTaxResidence: 'AE',
                    tin: '12345',
                    tinNotAvailable: false,
                    investmentSchemeQuestions: {
                        obtainedResidenceRightsByInvestmentScheme: false,
                    },
                }],
            },
        },
    },
}

describe('Summary', () => {
    it('renders mapped personal and CRS details and expands a section', () => {
        render(
            <StateContext.Provider value={state}>
                <Summary />
            </StateContext.Provider>,
        )

        expect(screen.getByText('Personal Information')).toBeVisible()
        expect(screen.getByText('CRS Details')).toBeVisible()
        expect(screen.queryByText('Alice')).not.toBeVisible()

        fireEvent.click(screen.getByText('Personal Information'))
        expect(screen.getByText('Alice')).toBeVisible()

        fireEvent.click(screen.getByText('CRS Details'))
        expect(screen.getByText('United Arab Emirates')).toBeVisible()
        expect(screen.getByText('12345')).toBeVisible()
    })

    it('renders nothing when guardian details are unavailable', () => {
        render(
            <StateContext.Provider value={{}}>
                <Summary />
            </StateContext.Provider>,
        )

        expect(screen.queryByText('Personal Information')).not.toBeInTheDocument()
    })
})
