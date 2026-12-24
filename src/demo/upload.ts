/** Stands in for a real upload. Replace it with a request to your own server. */
export function pretend(_: File, progress: (percent: number) => void, signal: AbortSignal) {
  return new Promise<void>((done, fail) => {
    let percent = 0
    const timer = setInterval(() => {
      percent += 10
      progress(percent)
      if (percent < 100) return
      clearInterval(timer)
      done()
    }, 150)
    signal.addEventListener('abort', () => {
      clearInterval(timer)
      fail(new Error('Stopped'))
    })
  })
}
