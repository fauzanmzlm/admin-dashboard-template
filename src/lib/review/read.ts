import { createDocument, getSchema, type JSONContent } from '@tiptap/core'
import { reviewExtensions } from './extensions'
import { listChanges } from './list'

let schema: ReturnType<typeof getSchema> | undefined
/** Reads a saved document without opening an editor. */
export const readDocument = (content: JSONContent | string, into = (schema ??= getSchema(reviewExtensions()))) => createDocument(content, into)
export const openChanges = (content: JSONContent | string) => listChanges(readDocument(content)).length
