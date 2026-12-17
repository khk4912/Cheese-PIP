import './App.css'
import type { RecordingResult } from '@/types/record_session'

interface Props {
  recording?: { result: RecordingResult; url: string }
  error?: string
}

function App({ recording, error }: Props) {
  return (
    <main className="result">
      <header className="result-header">
        <img src="/icons/48.png" width="32" height="32" alt="" />
        <h1>녹화 결과</h1>
      </header>
      {error ? (
        <p role="alert">{error}</p>
      ) : recording ? (
        <RecordingPreview {...recording} />
      ) : (
        <output>녹화본을 불러오는 중이에요.</output>
      )}
    </main>
  )
}

function RecordingPreview({ result, url }: { result: RecordingResult; url: string }) {
  const { streamInfo, fileName, blob } = result
  return (
    <>
      <video className="result-video" src={url} controls playsInline />
      <div className="result-details">
        <div className="result-info">
          <h2>{streamInfo.streamTitle}</h2>
          <p>
            {streamInfo.streamerName} · {(blob.size / 1024 ** 2).toFixed(1)} MB
          </p>
        </div>
        <a className="result-download" href={url} download={fileName}>
          녹화본 다운로드
        </a>
      </div>
    </>
  )
}

export default App
