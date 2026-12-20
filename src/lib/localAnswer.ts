/**
 * Offline answers for "Ask my portfolio": finds the content that best matches the question.
 * Used when the AI isn't available (local development, or before Workers AI is switched on).
 */
import { profile } from '../content/profile'
import { intentAnswer } from './chatAnswers'
import { knowledgeDocs } from './knowledge'
import type { KnowledgeDoc } from './knowledge'

const stopWords = new Set('a an and are as at be can do does for from has have how i in is it me my of on or so tell the to what when where which who why with you your his her their alex abdalla'.split(' '))

function words(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9+#.\s]/g, ' ').split(/\s+/).filter(word => word.length > 1 && !stopWords.has(word))
}

type IndexedDoc = { doc: KnowledgeDoc; keywords: string[]; title: string[]; body: string[] }
let cachedIndex: IndexedDoc[] | null = null

function getIndex(): IndexedDoc[] {
  if (!cachedIndex) {
    cachedIndex = knowledgeDocs().map(doc => ({
      doc,
      keywords: words(doc.keywords),
      title: words(doc.title),
      body: words(doc.text),
    }))
  }
  return cachedIndex
}

function matches(terms: string[], word: string) {
  return terms.some(term => term === word || (word.length > 3 && (term.startsWith(word) || word.startsWith(term))))
}

export function localAnswer(question: string): { text: string; link?: string } {
  // Common questions have ready-made answers (lib/chatAnswers.ts).
  const ready = intentAnswer(question)
  if (ready) return ready
  const asked = words(question)
  // Topic keywords count most, then titles, then the text itself.
  let bestDoc: KnowledgeDoc | null = null
  let bestScore = 0
  for (const entry of getIndex()) {
    let score = 0
    for (const word of asked) {
      if (matches(entry.keywords, word)) score += 3
      if (matches(entry.title, word)) score += 2
      if (matches(entry.body, word)) score += 1
    }
    if (score > bestScore) {
      bestScore = score
      bestDoc = entry.doc
    }
  }

  if (!bestDoc || bestScore === 0) {
    return { text: `I can tell you about ${profile.firstName}'s projects, skills, experience, hobbies or how to get in touch. Try one of the suggestions below.` }
  }
  const firstSentences = bestDoc.text.split(/(?<=[.)])\s/).slice(0, 4).join(' ')
  return { text: `${bestDoc.title}: ${firstSentences}`, link: bestDoc.link }
}
