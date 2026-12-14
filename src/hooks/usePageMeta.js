import { useEffect } from 'react'

const siteName = 'TableWorld'

export function usePageMeta(title, description) {
  useEffect(() => {
    document.title = title ? `${title} — ${siteName}` : siteName
    if (description) {
      document.querySelector('meta[name="description"]')?.setAttribute('content', description)
    }
  }, [title, description])
}
