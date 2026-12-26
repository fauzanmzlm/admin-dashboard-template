export const guidePages = [
  { slug: 'start', name: 'Start', intro: 'Run the template, and see where everything is.' },
  { slug: 'make-it-yours', name: 'Make it yours', intro: 'Your name, logo, colours, font and menu, each changed in one file.' },
  { slug: 'pages', name: 'Add a page', intro: 'Three small steps, with a real list page to copy from.' },
  { slug: 'server', name: 'Connect a server', intro: 'Swap the demo data for your own, one screen at a time.' },
  { slug: 'sign-in', name: 'Sign people in', intro: 'Connect the ready screens to your own accounts.' },
  { slug: 'languages', name: 'Language and state', intro: 'Bahasa Melayu, English, your weekend and your holidays.' },
  { slug: 'roles', name: 'Roles', intro: 'Decide who can see, add, change and delete.' },
  { slug: 'assistant', name: 'Assistant', intro: 'Connect an AI, and keep its key safe.' },
  { slug: 'starter', name: 'Starter version', intro: 'Begin a new project without the demo pages.' },
  { slug: 'go-live', name: 'Go live', intro: 'Build it, put it online, and check it once more.' },
  { slug: 'licences', name: 'Licences', intro: 'What is inside, who made it, and what you may do with it.' },
] as const
export type GuideSlug = (typeof guidePages)[number]['slug']
