// Web Worker: mengirim "tick" tiap 200 ms. Berjalan di thread terpisah agar timer tidak ikut
// tertahan saat tab di latar belakang atau layar terkunci (mitigasi risiko di presentasi).
let id = null
onmessage = e => {
  if (e.data === 'start' && !id) id = setInterval(() => postMessage('tick'), 200)
  if (e.data === 'stop') { clearInterval(id); id = null }
}
