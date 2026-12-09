const ensureSuccessfulResponse = (response) => {
    if (!response.ok) {
        throw new Error(`CRS request failed with status ${response.status}`)
    }

    return response
}

const getCrsUrl = (url, applicationId) => (
    applicationId
        ? `${url}?applicationId=${encodeURIComponent(applicationId)}`
        : url
)

export const getCrsDetails = async (applicationId) => {
    const response = await fetch(getCrsUrl(`https://demo.com/get-crs-details`, applicationId), {
        method: "GET"
    })

    return ensureSuccessfulResponse(response).json()
}

export const updateCrs = async (payload, applicationId) => {
    const response = await fetch(getCrsUrl(`https://demo.com/update-crs`, applicationId), {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(payload)
    })

    return ensureSuccessfulResponse(response).json()
}

export const verifyCrs = async (applicationId) => {
    const response = await fetch(getCrsUrl(`https://demo.com/verify-crs`, applicationId), {
        method: "POST"
    })

    return ensureSuccessfulResponse(response).json()
}

export const getCrsForm = async (applicationId) => {
    const response = await fetch(getCrsUrl(`https://demo.com/get-crs-form`, applicationId), {
        method: "GET"
    })

    return ensureSuccessfulResponse(response).blob()
}


//Minor

export const getCrsDetailsForMinor = async (applicationId) => {
    const response = await fetch(getCrsUrl(`https://demo.com/get-crs-details-minor`, applicationId), {
        method: "GET"
    })

    return ensureSuccessfulResponse(response).json()
}

export const updateCrsForMinor = async (payload, applicationId) => {
    const response = await fetch(getCrsUrl(`https://demo.com/update-crs-minor`, applicationId), {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(payload)
    })

    return ensureSuccessfulResponse(response).json()
}

export const verifyCrsForMinor = async (applicationId) => {
    const response = await fetch(getCrsUrl(`https://demo.com/verify-crs-minor`, applicationId), {
        method: "POST"
    })

    return ensureSuccessfulResponse(response).json()
}

export const getCrsFormMinor = async (applicationId) => {
    const response = await fetch(getCrsUrl(`https://demo.com/get-crs-form-minor`, applicationId), {
        method: "GET"
    })

    return ensureSuccessfulResponse(response).blob()
}
