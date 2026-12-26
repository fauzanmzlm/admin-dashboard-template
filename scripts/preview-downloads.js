// Only for the one-file preview. A page inside another page may not save files by itself,
// so this hands them to the viewer, which asks the person first.
{
  const click = HTMLAnchorElement.prototype.click
  let desk
  const ready = window.claude?.use?.('downloads').then((d) => { desk = d }, () => undefined)
  const save = async (link) => {
    const [filename, href] = [link.download || 'file', link.href]
    // Read it now, because the address stops working soon after the press.
    const data = await (await fetch(href)).blob()
    await ready
    if (!desk) return
    await desk.save({ filename, data }).catch((e) => console.info('Not saved:', e?.code))
  }
  if (window.claude?.use) {
    HTMLAnchorElement.prototype.click = function () {
      if (this.hasAttribute('download')) void save(this)
      else click.call(this)
    }
    addEventListener('click', (e) => {
      const link = e.target instanceof Element && e.target.closest('a[download]')
      if (!link) return
      e.preventDefault()
      void save(link)
    }, true)
  }
}
