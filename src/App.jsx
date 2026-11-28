
import CRS from './CRS'
import StateProvider from './providers/StateProvider'

function App() {

  return (
    <StateProvider>
      <CRS />
    </StateProvider>
  )
}

export default App
