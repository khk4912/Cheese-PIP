import { useState, type RefObject } from 'react'
import { Pencil, Download, Scissors, Split } from 'lucide-react'

import { formats, useConversion } from '../useConversion'
import type { RecordingResult } from '@/types/record_session'
import { ConversionProgress } from './ConversionProgress'
import { VideoEditor } from '../editor/VideoEditor'
import type { EditJob } from '@/types/conversion'
import { RecordingEditor } from './RecordingEditor'
import { ResultButton } from './ResultButton'
import './RecordingActions.css'

interface RecordingActionsProps {
  videoRef: RefObject<HTMLVideoElement | null>
  url: string
  result: RecordingResult
}

export function RecordingActions({ url, result, videoRef }: RecordingActionsProps) {
  const { blob, fileName } = result
  const isMp4 = blob.type.startsWith('video/mp4') || /\.mp4$/i.test(fileName)

  const [editor, setEditor] = useState<EditJob['mode'] | 'edit' | null>(null)
  const { mode, duration, strip, progress, error, convert } = useConversion(result)
  const modes = isMp4
    ? (['gif', 'webp'] as const)
    : (['copy', 'compatible', 'gif', 'webp'] as const)

  function edit(next: EditJob['mode'] | 'edit' | null) {
    if (next) videoRef.current?.pause()
    setEditor(next)
    convert(
      next && (!duration || (next === 'edit' && !strip))
        ? { mode: 'duration', thumbnails: next === 'edit' }
        : null
    )
  }

  return (
    <div className="result-actions">
      {editor === 'edit' ? (
        <VideoEditor
          url={url}
          duration={duration}
          strip={strip}
          error={error}
          onClose={() => edit(null)}
          onSubmit={convert}
        />
      ) : (
        editor && (
          <RecordingEditor
            mode={editor}
            duration={duration}
            url={url}
            error={error}
            onClose={() => edit(null)}
            onSubmit={job => {
              setEditor(null)
              convert(job)
            }}
          />
        )
      )}
      <ResultButton icon={<Download />} href={url} download={fileName}>
        다운로드
      </ResultButton>

      <section className="result-group">
        <h2>변환 후 다운로드</h2>
        <div className="result-buttons result-formats">
          {modes.map(value => (
            <ResultButton key={value} disabled={!!mode} onClick={() => convert({ mode: value })}>
              {formats[value]}
            </ResultButton>
          ))}
        </div>
        <div className="result-buttons">
          <ResultButton icon={<Scissors />} onClick={() => edit('trim')}>
            자르고 다운로드
          </ResultButton>
          <ResultButton icon={<Split />} onClick={() => edit('split')}>
            분할 다운로드
          </ResultButton>
          <ResultButton icon={<Pencil />} onClick={() => edit('edit')}>
            편집하고 다운로드
          </ResultButton>
        </div>
      </section>
      {mode && mode !== 'duration' && (
        <ConversionProgress progress={progress} onCancel={() => convert(null)} />
      )}
      {!editor && error && <p role="alert">{error}</p>}
    </div>
  )
}
