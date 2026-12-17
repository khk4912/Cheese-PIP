import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { receiveRecording } from './receive'
import '@/assets/base.css'

const root = ReactDOM.createRoot(document.getElementById('root')!)
root.render(<App />)

receiveRecording().then(
  result => {
    const url = URL.createObjectURL(result.blob)
    window.addEventListener('pagehide', event => {
      if (!event.persisted) URL.revokeObjectURL(url)
    })
    root.render(
      <React.StrictMode>
        <App recording={{ result, url }} />
      </React.StrictMode>
    )
  },
  error => {
    const message =
      error instanceof Error ? error.message : '원본 방송 탭에서 녹화본을 가져오지 못했어요.'
    root.render(<App error={message} />)
  }
)
