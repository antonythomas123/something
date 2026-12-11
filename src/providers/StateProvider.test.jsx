import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { useStore } from './StateContext'
import StateProvider from './StateProvider'

const StateConsumer = () => {
    const { kycDetails } = useStore()

    return (
        <div>
            <span>{kycDetails.applicationDetails.appId || 'empty app id'}</span>
            <span>{kycDetails.personalInformation.personalDetails.countryOfResidency}</span>
            <span>{kycDetails.countriesLookup.length > 0 ? 'countries loaded' : 'no countries'}</span>
        </div>
    )
}

describe('StateProvider', () => {
    it('provides the default KYC state to descendants', () => {
        render(
            <StateProvider>
                <StateConsumer />
            </StateProvider>,
        )

        expect(screen.getByText('empty app id')).toBeVisible()
        expect(screen.getByText('AE')).toBeVisible()
        expect(screen.getByText('countries loaded')).toBeVisible()
    })
})
