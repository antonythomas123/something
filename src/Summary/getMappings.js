export const getMappings = (details, state) => {
    const getLookupLabel = (lookupKey, value) => {
        const lookup = state?.[lookupKey] ?? []

        return lookup?.find((item) => item.value === value)?.name ?? ""
    }

    const getBooleanAnswer = (value) => value === "true" || value === true ? "Yes" : "No"

    const getFormattedString = (...args) => args.filter(x => x).join(", ")

    const personalInformation = [
        {
            title: "First Name",
            value: details?.personalInformation?.personalDetails?.firstName ?? "",
            isVisible: true,
        }
    ]

    return {
        personalInformation
    }
}