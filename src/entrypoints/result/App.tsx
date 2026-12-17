import { useRef } from 'react'
import type { RecordingResult } from '@/types/record_session'
import { RecordingActions } from './components/RecordingActions'
import { RecordingPreview } from './components/RecordingPreview'
import './App.css'

interface PreviewProps {
  result: RecordingResult
  url: string
}

interface Props {
  recording?: PreviewProps
  error?: string
}

export default function App({ recording, error }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null)
  return (
    <main className="result">
      <header className="result-header">
        <div className="result-brand">
          <img src="/icons/128.png" width="40" height="40" alt="" />
          {error ? '오류 발생' : '녹화 완료!'}
        </div>
      </header>
      {error ? (
        <section className="result-message" role="alert">
          <div>
            <h1>녹화 결과를 불러오는데 실패했어요</h1>
            <p>{error}</p>
          </div>
          <p className="error-description">
            현재 Cheese-PIP가 사용하는 Web API의 한계로, <br /> 너무 긴 영상을 녹화하거나, 녹화를
            완료한 후 탭이 닫히면 불러오지 못할 수 있어요.
          </p>
        </section>
      ) : recording ? (
        <>
          <RecordingPreview
            videoRef={videoRef}
            url={recording.url}
            title={recording.result.streamInfo.streamTitle}
          />
          <RecordingActions videoRef={videoRef} {...recording} />
        </>
      ) : (
        <output className="result-message">녹화 파일을 불러오고 있어요.</output>
      )}
    </main>
  )
}
