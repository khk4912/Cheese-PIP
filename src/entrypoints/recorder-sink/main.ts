const worker = new Worker(browser.runtime.getURL('/recorder-worker.js'))

window.addEventListener('message', ({ source, origin, data, ports }) => {
  if (source !== window.parent || origin !== 'https://chzzk.naver.com') return
  worker.postMessage(data, [...ports])
})
