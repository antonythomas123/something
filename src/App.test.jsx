import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

vi.mock('./CRS', () => ({
    default: () => <div>CRS form</div>,
}))

vi.mock('react-promise-tracker', () => ({
    usePromiseTracker: vi.fn(),
}))

import App from './App'
import { usePromiseTracker } from 'react-promise-tracker'

describe('App', () => {
    it('renders the CRS form without a loading overlay when idle', () => {
        usePromiseTracker.mockReturnValue({ promiseInProgress: false })

        render(<App />)

        expect(screen.getByText('CRS form')).toBeVisible()
        expect(screen.queryByRole('status', { name: 'Loading' })).not.toBeInTheDocument()
    })

    it('renders the loading overlay while a promise is in progress', () => {
        usePromiseTracker.mockReturnValue({ promiseInProgress: true })

        render(<App />)

        expect(screen.getByRole('status', { name: 'Loading' })).toBeVisible()
        expect(screen.getByRole('progressbar')).toBeInTheDocument()
    })
})
