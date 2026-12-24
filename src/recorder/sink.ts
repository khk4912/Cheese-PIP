export function insertSink() {
  const iframe = document.createElement('iframe')
  iframe.src = browser.runtime.getURL('/recorder-sink.html')
  iframe.style.display = 'none'

  document.body.appendChild(iframe)
}
