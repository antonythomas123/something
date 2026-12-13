const getRejectedFieldKey = (fieldPath) => fieldPath.split('.').join('-')
const getFormFieldPath = (fieldPath) => fieldPath.includes('.')
    ? fieldPath
    : fieldPath.split('-').join('.')
const getNestedValue = (object, path) => path.split('.').reduce(
    (value, key) => value?.[key],
    object,
)

export const isFieldAmended = (fieldPath, dirtyFields = {}) => Boolean(
    getNestedValue(dirtyFields, fieldPath)
    || getNestedValue(dirtyFields, getFormFieldPath(fieldPath))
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

    return isRejected && !isFieldAmended(fieldPath, dirtyFields)
}

export const getUnamendedRejectedFields = (rejectedFields = [], dirtyFields = {}) => (
    rejectedFields.filter((fieldPath) => !isFieldAmended(fieldPath, dirtyFields))
)
