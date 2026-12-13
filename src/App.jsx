
import Fatca from './Fatca'
import StateProvider from './providers/StateProvider'
import { CircularProgress } from '@mui/material'
import { usePromiseTracker } from 'react-promise-tracker'

const LoadingScreen = () => {
  const { promiseInProgress } = usePromiseTracker()

  if (!promiseInProgress) {
    return null
  }

  return (
    <div
      role="status"
      aria-label="Loading"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1300,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.75)',
      }}
    >
      <CircularProgress />
    </div>
  )
}

function App() {

  return (
    <StateProvider>
      <Fatca />
      <LoadingScreen />
    </StateProvider>
  )
}

export default App
