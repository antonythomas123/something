import { useEffect, useState } from 'react'
import { renderHook, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import {
    getCrsDetails,
    getCrsDetailsForMinor,
    getCrsForm,
    getCrsFormMinor,
    updateCrs,
    updateCrsForMinor,
    verifyCrs,
    verifyCrsForMinor,
} from './crs.services'

const applicationId = 'application/id?42'
const encodedApplicationId = encodeURIComponent(applicationId)
const responseData = { success: true }

const responseWith = (body, status = 200) => ({
    ok: status >= 200 && status < 300,
    status,
    json: vi.fn().mockResolvedValue(body),
    blob: vi.fn().mockResolvedValue(body),
})

const useServiceRequest = (request) => {
    const [state, setState] = useState({ status: 'pending' })

    useEffect(() => {
        let isMounted = true

        request().then(
            (value) => {
                if (isMounted) {
                    setState({ status: 'fulfilled', value })
                }
            },
            (error) => {
                if (isMounted) {
                    setState({ status: 'rejected', error })
                }
            },
        )

        return () => {
            isMounted = false
        }
    }, [request])

    return state
}

const renderServiceRequest = (service, ...args) => {
    const request = () => service(...args)

    return renderHook(() => useServiceRequest(request))
}

beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn())
})

afterEach(() => {
    vi.unstubAllGlobals()
})

describe('CRS service requests', () => {
    it.each([
        ['getCrsDetails', getCrsDetails, 'get-crs-details', ['application/id?42']],
        ['updateCrs', updateCrs, 'update-crs', [{ answer: 'yes' }, 'application/id?42']],
        ['verifyCrs', verifyCrs, 'verify-crs', ['application/id?42']],
        ['getCrsForm', getCrsForm, 'get-crs-form', ['application/id?42']],
        ['getCrsDetailsForMinor', getCrsDetailsForMinor, 'get-crs-details-minor', ['application/id?42']],
        ['updateCrsForMinor', updateCrsForMinor, 'update-crs-minor', [{ answer: 'no' }, 'application/id?42']],
        ['verifyCrsForMinor', verifyCrsForMinor, 'verify-crs-minor', ['application/id?42']],
        ['getCrsFormMinor', getCrsFormMinor, 'get-crs-form-minor', ['application/id?42']],
    ])('sends the correct request for %s', async (name, service, endpoint, args) => {
        const fetchMock = fetch
        fetchMock.mockResolvedValue(responseWith(responseData))

        const { result } = renderServiceRequest(service, ...args)

        await waitFor(() => expect(result.current.status).toBe('fulfilled'))

        const expectedMethod = name.startsWith('get') ? 'GET' : 'POST'
        const expectedOptions = {
            method: expectedMethod,
        }

        if (name.startsWith('update')) {
            expectedOptions.headers = { 'Content-Type': 'application/json' }
            expectedOptions.body = JSON.stringify(args[0])
        }

        expect(fetchMock).toHaveBeenCalledWith(
            `https://demo.com/${endpoint}?applicationId=${encodedApplicationId}`,
            expectedOptions,
        )
        expect(result.current.value).toBe(responseData)
    })

    it('does not add an applicationId query parameter when one is not supplied', async () => {
        fetch.mockResolvedValue(responseWith(responseData))

        const { result } = renderServiceRequest(getCrsDetails)

        await waitFor(() => expect(result.current.status).toBe('fulfilled'))

        expect(fetch).toHaveBeenCalledWith('https://demo.com/get-crs-details', {
            method: 'GET',
        })
    })

    it.each([
        ['getCrsDetails', getCrsDetails, ['application/id?42'], 'json'],
        ['updateCrs', updateCrs, [{ answer: 'yes' }, 'application/id?42'], 'json'],
        ['verifyCrs', verifyCrs, ['application/id?42'], 'json'],
        ['getCrsForm', getCrsForm, ['application/id?42'], 'blob'],
        ['getCrsDetailsForMinor', getCrsDetailsForMinor, ['application/id?42'], 'json'],
        ['updateCrsForMinor', updateCrsForMinor, [{ answer: 'no' }, 'application/id?42'], 'json'],
        ['verifyCrsForMinor', verifyCrsForMinor, ['application/id?42'], 'json'],
        ['getCrsFormMinor', getCrsFormMinor, ['application/id?42'], 'blob'],
    ])('returns the parsed %s response', async (name, service, args, parser) => {
        const parsedResponse = parser === 'blob' ? new Blob(['crs form']) : responseData
        const response = responseWith(parsedResponse)
        fetch.mockResolvedValue(response)

        const { result } = renderServiceRequest(service, ...args)

        await waitFor(() => expect(result.current.status).toBe('fulfilled'))

        expect(result.current.value).toBe(parsedResponse)
        expect(response[parser]).toHaveBeenCalledOnce()
    })

    it.each([
        ['getCrsDetails', getCrsDetails, ['application/id?42']],
        ['updateCrs', updateCrs, [{ answer: 'yes' }, 'application/id?42']],
        ['verifyCrs', verifyCrs, ['application/id?42']],
        ['getCrsForm', getCrsForm, ['application/id?42']],
        ['getCrsDetailsForMinor', getCrsDetailsForMinor, ['application/id?42']],
        ['updateCrsForMinor', updateCrsForMinor, [{ answer: 'no' }, 'application/id?42']],
        ['verifyCrsForMinor', verifyCrsForMinor, ['application/id?42']],
        ['getCrsFormMinor', getCrsFormMinor, ['application/id?42']],
    ])('rejects %s when the response is not successful', async (name, service, args) => {
        fetch.mockResolvedValue(responseWith({}, 422))

        const { result } = renderServiceRequest(service, ...args)

        await waitFor(() => expect(result.current.status).toBe('rejected'))

        expect(result.current.error).toEqual(new Error('CRS request failed with status 422'))
    })
})
