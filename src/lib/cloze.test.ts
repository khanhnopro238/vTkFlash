import { describe, expect, it } from 'vitest'
import { makeCloze } from './cloze'

describe('makeCloze', () => {
  it('masks an exact single word and preserves surrounding text', () => {
    const q = makeCloze('Planting trees can help mitigate climate change.', 'mitigate')
    expect(q).not.toBeNull()
    expect(q?.before).toBe('Planting trees can help ')
    expect(q?.answer).toBe('mitigate')
    expect(q?.after).toBe(' climate change.')
    expect(q?.hint).toContain('m')
    expect(q?.hint).toContain('e')
  })

  it('masks inflected verb/noun forms such as analysed or emissions', () => {
    const q1 = makeCloze('Researchers analysed data from over 2,000 patients.', 'analyse')
    expect(q1?.answer).toBe('analysed')
    expect(q1?.before).toBe('Researchers ')

    const q2 = makeCloze('Cars are a major source of carbon emissions.', 'emission')
    expect(q2?.answer).toBe('emissions')
  })

  it('masks multi-word phrasal verbs including inflected first verb', () => {
    const q = makeCloze('They phased out old plastic bags last year.', 'phase out')
    expect(q).not.toBeNull()
    expect(q?.answer).toBe('phased out')
    expect(q?.before).toBe('They ')
    expect(q?.after).toBe(' old plastic bags last year.')
  })

  it('preserves capitalization of sentence-initial matched word', () => {
    const q = makeCloze('Deforestation threatens many animal species.', 'deforestation')
    expect(q?.answer).toBe('Deforestation')
    expect(q?.before).toBe('')
  })

  it('returns null when the target word does not appear or is a sentence card', () => {
    expect(makeCloze('The weather is sunny today.', 'mitigate')).toBeNull()
    expect(makeCloze('How are you?', 'How are you?')).toBeNull()
  })
})
