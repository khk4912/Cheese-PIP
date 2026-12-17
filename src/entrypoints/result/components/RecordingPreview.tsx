import { useState, type Ref } from 'react'

export function RecordingPreview({
  url,
  title,
  videoRef,
}: {
  url: string
  title: string
  videoRef?: Ref<HTMLVideoElement>
}) {
  const [previewFailed, setPreviewFailed] = useState(false)
  if (previewFailed) {
    return (
      <div className="result-message" role="alert">
        <strong>미리보기를 재생할 수 없어요</strong>
        <p>녹화본을 다운로드해 확인해주세요.</p>
      </div>
    )
  }

  return (
    <video
      ref={videoRef}
      className="result-video"
      aria-label={title}
      src={url}
      controls
      playsInline
      onError={() => setPreviewFailed(true)}
    />
  )
}
