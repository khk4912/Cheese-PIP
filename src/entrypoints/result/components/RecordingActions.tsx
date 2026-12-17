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

const editors = [
  ['trim', Scissors, '자르고 다운로드'],
  ['split', Split, '분할 다운로드'],
  ['edit', Pencil, '편집하고 다운로드'],
] as const

type Editor = (typeof editors)[number][0]

interface RecordingActionsProps {
  videoRef: RefObject<HTMLVideoElement | null>
  url: string
  result: RecordingResult
}

export function RecordingActions({ url, result, videoRef }: RecordingActionsProps) {
  const { blob, fileName } = result
  const isMp4 = blob.type.startsWith('video/mp4') || /\.mp4$/i.test(fileName)

  const [editor, setEditor] = useState<Editor | null>(null)
  const { mode, duration, strip, progress, error, convert } = useConversion(result)

  const modes = isMp4
    ? (['gif', 'webp'] as const)
    : (['copy', 'compatible', 'gif', 'webp'] as const)

  function edit(next: Editor | null) {
    if (next) videoRef.current?.pause()
    setEditor(next)

    convert(
      next && (!duration || (next === 'edit' && !strip))
        ? { mode: 'duration', thumbnails: next === 'edit' }
        : null
    )
  }

  function submit(job: EditJob) {
    setEditor(null)
    convert(job)
  }

  const editorProps = { url, duration, error, onClose: () => edit(null) }

  return (
    <div className="result-actions">
      {editor === 'edit' ? (
        <VideoEditor {...editorProps} strip={strip} onSubmit={convert} />
      ) : (
        editor && <RecordingEditor {...editorProps} mode={editor} onSubmit={submit} />
      )}

      <a className="result-button" data-variant="primary" href={url} download={fileName}>
        <Download />
        다운로드
      </a>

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
          {editors.map(([key, Icon, label]) => (
            <ResultButton key={key} onClick={() => edit(key)}>
              <Icon />
              {label}
            </ResultButton>
          ))}
        </div>
      </section>
      {mode && mode !== 'duration' && (
        <ConversionProgress progress={progress} onCancel={() => convert(null)} />
      )}
      {!editor && error && <p role="alert">{error}</p>}
    </div>
  )
}
