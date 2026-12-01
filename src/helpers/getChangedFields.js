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

        if (Array.isArray(n1) || Array.isArray(n2)) {
            const array1 = Array.isArray(n1) ? n1 : []
            const array2 = Array.isArray(n2) ? n2 : []
            const length = Math.max(array1.length, array2.length)

            for (let index = 0; index < length; index += 1) {
                compare(
                    array1[index],
                    array2[index],
                    `${path}${path ? "-" : ""}${index}`,
                )
            }
        } else if (
            (typeof n1 === "object" && n1 !== null)
            || (typeof n2 === "object" && n2 !== null)
        ) {
            const object1 = typeof n1 === "object" && n1 !== null ? n1 : {}
            const object2 = typeof n2 === "object" && n2 !== null ? n2 : {}
            const keys = new Set([...Object.keys(object1), ...Object.keys(object2)])
            keys.forEach(key => {
                compare(object1[key], object2[key], `${path}${path ? "-" : ""}${key}`)
            })
        } else if (n1 !== n2) {
            differences[path] = n1;
        }
    }

    compare(obj1, obj2, '');

    let finalDiffs = { ...differences, ...existingChangedFields }

    return isUIChangedFields ? differences : finalDiffs
}
