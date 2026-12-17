import '@/assets/tailwind.css'
import './App.css'
import type { RecordingResult } from '@/types/record_session'

interface Props {
  recording?: { result: RecordingResult; url: string }
  error?: string
}

function App({ recording, error }: Props) {
  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <header className="mb-6 flex items-center gap-3">
        <img src="/icons/48.png" width="32" height="32" alt="" />
        <h1 className="text-xl font-bold">녹화 결과</h1>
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
      <video className="aspect-video w-full rounded-xl bg-black" src={url} controls playsInline />
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0 flex-1 basis-64">
          <h2 className="text-xl font-semibold wrap-anywhere">{streamInfo.streamTitle}</h2>
          <p className="mt-1 text-sm text-zinc-400">
            {streamInfo.streamerName} · {(blob.size / 1024 ** 2).toFixed(1)} MB
          </p>
        </div>
        <a
          className="rounded-lg bg-chzzk-green px-5 py-3 text-base font-semibold text-black hover:brightness-90"
          href={url}
          download={fileName}
        >
          녹화본 다운로드
        </a>
      </div>
      <p className="mt-6 text-sm text-zinc-400">
        페이지를 새로고침하거나 닫기 전에 녹화본을 다운로드해 주세요.
      </p>
    </>
  )
}

export default App
