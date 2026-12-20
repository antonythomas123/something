import { useEffect, useRef } from 'react'

const toCssSize = (size, fallback) => {
    if (size === undefined || size === null || size === '') return fallback
    if (typeof size === 'number' || /^\d+$/.test(size)) return `${size}px`
    return size
}

const Scaffold = ({
    simulateOs,
    launchOptions,
    Header,
    children,
    Footer,
    headerHeight,
    footerHeight
}) => {
    const target = useRef(null);
    const deviceOs = launchOptions?.deviceOs || simulateOs

    useEffect(() => {
        if (deviceOs !== "ios") return undefined

        const updateHeight = () => {
            if (!target.current) return

            const bottomInset = window.innerHeight > 900
                ? 70
                : window.innerHeight > 700
                    ? 60
                    : 40

            target.current.style.height = `${window.innerHeight - bottomInset}px`
        }

        updateHeight()
        window.addEventListener('resize', updateHeight)
        window.visualViewport?.addEventListener('resize', updateHeight)

        return () => {
            window.removeEventListener('resize', updateHeight)
            window.visualViewport?.removeEventListener('resize', updateHeight)
        }
    }, [deviceOs])

    return (
        <div
            ref={target}
            style={{
                height: "100vh",
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                flexWrap: "nowrap"
            }}
        >
            <header style={{ flexShrink: 0, height: toCssSize(headerHeight, '50px') }}>
                {Header}
            </header>
            <main style={{ flexGrow: 1, overflow: 'auto', minHeight: '2em' }}>
                {children}
            </main>
            <footer style={{ flexShrink: 0, height: toCssSize(footerHeight, '70px') }}>
                {Footer}
            </footer>
        </div>
    )
}

export default Scaffold
