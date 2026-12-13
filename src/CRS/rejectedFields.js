const getRejectedFieldKey = (fieldPath) => fieldPath.split('.').join('-')

export const getFieldError = (fieldPath, rejectedFields = [], validationError = '') => {
    if (validationError) {
        return validationError
    }

    const isRejected = rejectedFields.some((rejectedField) => (
        rejectedField === fieldPath
        || rejectedField === getRejectedFieldKey(fieldPath)
    ))

    return isRejected
}
