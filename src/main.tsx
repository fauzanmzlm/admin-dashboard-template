import { readyWords } from './lib/i18n'

// The words come first, because the rest of the app uses them as soon as it loads.
void readyWords().then(async () => (await import('./app')).start())
