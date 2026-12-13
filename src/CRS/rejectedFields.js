const getRejectedFieldKey = (fieldPath) => fieldPath.split('.').join('-')
const getNestedValue = (object, path) => path.split('.').reduce(
    (value, key) => value?.[key],
    object,
)

export const getFieldError = (
    fieldPath,
    rejectedFields = [],
    validationError = '',
    dirtyFields = {},
) => {
    if (validationError) {
        return validationError
    }

    const isRejected = rejectedFields.some((rejectedField) => (
        rejectedField === fieldPath
        || rejectedField === getRejectedFieldKey(fieldPath)
    ))

    return isRejected && !getNestedValue(dirtyFields, fieldPath)
}
