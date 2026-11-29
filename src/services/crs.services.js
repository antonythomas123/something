const ensureSuccessfulResponse = (response) => {
    if (!response.ok) {
        throw new Error(`CRS request failed with status ${response.status}`)
    }

    return response
}

export const getCrsDetails = async () => {
    const response = await fetch(`https://demo.com/get-crs-details`, {
        method: "GET"
    })

    return ensureSuccessfulResponse(response).json()
}

export const updateCrs = async (payload) => {
    const response = await fetch(`https://demo.com/update-crs`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(payload)
    })

    return ensureSuccessfulResponse(response).json()
}

export const verifyCrs = async () => {
    const response = await fetch(`https://demo.com/verify-crs`, {
        method: "POST"
    })

    return ensureSuccessfulResponse(response).json()
}

export const getCrsForm = async () => {
    const response = await fetch(`https://demo.com/get-crs-form`, {
        method: "GET"
    })

    return ensureSuccessfulResponse(response).blob()
}
