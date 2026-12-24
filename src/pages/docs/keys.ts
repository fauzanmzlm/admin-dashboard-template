/** Keys that work the same way in many controls. */
type Keys = [keys: string[], does: string][]
export const press: Keys = [[['Tab'], 'Moves to it, or on to the next one'], [['Enter', 'Space'], 'Presses it']]
export const typing: Keys = [[['Tab'], 'Moves in and out']]
export const list: Keys = [[['↓'], 'Opens the list, or moves down'], [['↑'], 'Moves up'], [['A to Z'], 'Jumps to a match'], [['Enter'], 'Chooses'], [['Esc'], 'Closes it and changes nothing']]
export const search: Keys = [[['A to Z'], 'Narrows the list'], [['↓', '↑'], 'Moves through what is left'], [['Enter'], 'Chooses'], [['Esc'], 'Closes the list']]
export const oneOf: Keys = [[['Tab'], 'Moves to the chosen one'], [['↓', '→'], 'Chooses the next'], [['↑', '←'], 'Chooses the one before'], [['Space'], 'Chooses the first, when none is']]
export const layer: Keys = [[['Tab'], 'Moves around inside, and never out'], [['Esc'], 'Closes it and goes back to the button']]
export const calendar: Keys = [[['←', '→'], 'One day'], [['↑', '↓'], 'One week'], [['Page Up', 'Page Down'], 'One month'], [['Enter'], 'Chooses the day'], [['Esc'], 'Closes the calendar']]
