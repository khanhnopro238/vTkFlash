import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchCollocations, lookupWord, translateEnToVi } from './dictionary'

describe('dictionary', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('extracts US and UK IPA, mp3 URLs, POS, definition, example, and synonyms', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => [
          {
            phonetic: '/həˈləʊ/',
            phonetics: [
              { text: '/həˈləʊ/', audio: '//ssl.gstatic.com/dictionary/static/sounds/20200429/hello--_gb_1.mp3' },
              { text: '/həˈloʊ/', audio: 'https://api.dictionaryapi.dev/media/pronunciations/en/hello-us.mp3' },
            ],
            meanings: [
              {
                partOfSpeech: 'noun',
                synonyms: ['greeting'],
                definitions: [
                  {
                    definition: 'An expression of greeting.',
                    example: 'She gave a cheerful hello.',
                    synonyms: ['salutation'],
                  },
                ],
              },
            ],
          },
        ],
      }),
    )

    const res = await lookupWord('hello')
    expect(res).not.toBeNull()
    expect(res?.ipaUk).toBe('həˈləʊ')
    expect(res?.ipaUs).toBe('həˈloʊ')
    expect(res?.audioUk).toBe('https://ssl.gstatic.com/dictionary/static/sounds/20200429/hello--_gb_1.mp3')
    expect(res?.audioUs).toBe('https://api.dictionaryapi.dev/media/pronunciations/en/hello-us.mp3')
    expect(res?.pos).toBe('n')
    expect(res?.example).toBe('She gave a cheerful hello.')
    expect(res?.synonyms).toEqual(['greeting', 'salutation'])
  })

  it('returns empty array/string gracefully when Datamuse or MyMemory fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Network down')))
    await expect(fetchCollocations('analysis')).resolves.toEqual([])
    await expect(translateEnToVi('analysis')).resolves.toBe('')
  })
})
