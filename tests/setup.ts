// People start in Malay. The unit tests read English, as if someone had chosen it.
Object.assign(globalThis, { localStorage: { getItem: (key: string) => (key === 'language' ? 'en' : null) } })
