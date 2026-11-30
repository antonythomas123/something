export const isEmpty = (j) => {
    if (Object.keys(j)?.length === 0) {
        return true
    } else {
        return false
    }
}

export const getChangedFields = (initialData, updateDetails, isUIChangedFields) => {
    let obj1 = { ...initialData, changedFields: {}, "documentLocations": [], greenFlag: "", redFlag: "" };
    let obj2 = { ...updateDetails, changedFields: {}, "documentLocations": [], greenFlag: "", redFlag: "" }


    let existingChangedFields = { ...initialData?.changedFields };
    const differences = {};

    const normalize = (value) => {
        if (value === null || value === undefined || value === "") return null;
        if (Array.isArray(value) && value.length === 0) return null;
        return value;
    }

    function compare(value1, value2, path) {
        const n1 = normalize(value1)
        const n2 = normalize(value2)

        if (n1 === null && n2 === null) return;

        if (Array.isArray(n1) && Array.isArray(n2)) {
            const length = Math.max(n1.length, n2.length)

            for (let index = 0; index < length; index += 1) {
                compare(
                    n1[index],
                    n2[index],
                    `${path}${path ? "-" : ""}${index}`,
                )
            }
        } else if (typeof n1 === "object" && n1 !== null && typeof n2 === "object" && n2 !== null) {
            const keys = new Set([...Object.keys(n1), ...Object.keys(n2)]);
            keys.forEach(key => {
                compare(n1[key], n2[key], `${path}${path ? "-" : ""}${key}`)
            })
        } else if (n1 !== n2) {
            differences[path] = n1;
        }
    }

    compare(obj1, obj2, '');

    let finalDiffs = { ...differences, ...existingChangedFields }

    return isUIChangedFields ? differences : finalDiffs
}
