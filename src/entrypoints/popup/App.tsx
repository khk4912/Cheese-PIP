import './App.css'

import { useOptions } from '@/hooks/useOptions'
import { Header } from './components/Header'
import { OptionList } from './components/OptionList'
import { Footer } from './components/Footer'

function App() {
  const { isLoading, isReady, isSaving, error } = useOptions()

  return (
    <div className="popup">
      <Header />
      {isLoading && <output>설정을 불러오는 중이에요.</output>}
      {error && (
        <p role="alert" className="popup-error">
          {error}
        </p>
      )}
      <fieldset disabled={!isReady || isSaving} className="popup-settings">
        <OptionList />
        <Footer />
      </fieldset>
    </div>
  )
}

export default App
