export function embedURL(value: string): string | null {
  try {
    const url = new URL(value)
    const id =
      url.hostname === 'youtu.be'
        ? url.pathname.slice(1)
        : ['youtube.com', 'www.youtube.com'].includes(url.hostname)
          ? url.searchParams.get('v') ||
            (url.pathname.startsWith('/embed/')
              ? url.pathname.split('/')[2]
              : null)
          : null
    if (id && /^[a-zA-Z0-9_-]+$/.test(id))
      return `https://www.youtube-nocookie.com/embed/${id}`
    if (
      ['vimeo.com', 'www.vimeo.com'].includes(url.hostname) &&
      /^\/\d+$/.test(url.pathname)
    )
      return `https://player.vimeo.com/video${url.pathname}`
  } catch {
    return null
  }
  return null
}
