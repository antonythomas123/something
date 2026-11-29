import { useCallback, useLayoutEffect, useRef, useState } from 'react'

const DEFAULT_FIELD_HEIGHT = 56
const LABEL_TOP_OFFSET = 16
const LABEL_BOTTOM_OFFSET = 8

export const useAutoGrowingField = (label) => {
    const fieldRef = useRef(null)
    const labelRef = useRef(null)
    const [fieldHeight, setFieldHeight] = useState(DEFAULT_FIELD_HEIGHT)
    const [labelHeight, setLabelHeight] = useState(0)

    const updateFieldHeight = useCallback(() => {
        const labelElement = labelRef.current

        if (!labelElement) return

        const measuredLabelHeight = Math.ceil(labelElement.scrollHeight)
        const nextHeight = Math.max(
            DEFAULT_FIELD_HEIGHT,
            measuredLabelHeight + LABEL_TOP_OFFSET + LABEL_BOTTOM_OFFSET,
        )

        setLabelHeight((currentHeight) => (
            currentHeight === measuredLabelHeight ? currentHeight : measuredLabelHeight
        ))
        setFieldHeight((currentHeight) => (
            currentHeight === nextHeight ? currentHeight : nextHeight
        ))
    }, [])

    useLayoutEffect(() => {
        updateFieldHeight()

        if (typeof ResizeObserver === 'undefined' || !labelRef.current) {
            return undefined
        }

        const observer = new ResizeObserver(updateFieldHeight)
        observer.observe(labelRef.current)

        return () => observer.disconnect()
    }, [label, updateFieldHeight])

    return { fieldRef, labelRef, fieldHeight, labelHeight }
}
