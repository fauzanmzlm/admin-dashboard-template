import type { Notice } from '@/ui/notices'

export const notices: Notice[] = [
  { id: 'n1', title: 'Studio Oduya placed an order', words: '1,150 Tejo leaf for a courtyard', when: '14:02', day: 'Today', who: 'Ade Oduya', to: '/orders' },
  { id: 'n2', title: 'Kiln 4 will finish early', words: 'Rossio ring should be ready at 21:10', when: '13:45', day: 'Today', kind: 'info', to: '/' },
  { id: 'n3', title: 'Payment refused', words: 'Greta Lindqvist, €571', when: '10:15', day: 'Yesterday', kind: 'problem', to: '/orders' },
  { id: 'n4', title: 'Teresa asked for your opinion', words: 'Which green goes with Tejo leaf?', when: '09:30', day: 'Yesterday', who: 'Teresa Quintela', read: true },
  { id: 'n5', title: 'Hotel Brisa delivery is booked', words: 'Leaves on 29 December at 08:00', when: '16:20', day: 'Tuesday', kind: 'done', read: true },
]
