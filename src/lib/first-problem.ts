/** Takes the keyboard to the first field with an error, once the errors are on the page. */
export const goToFirstProblem = (form: HTMLElement | null) =>
  requestAnimationFrame(() => {
    const field = form?.querySelector<HTMLElement>('[aria-invalid=true]')
    // A group of choices can't take the keyboard itself, so go to its first choice.
    const target = field?.matches('input, textarea, button') ? field : (field?.querySelector<HTMLElement>('input, button, [tabindex]') ?? field)
    target?.focus()
  })
