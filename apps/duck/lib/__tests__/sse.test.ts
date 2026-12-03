import { describe, expect, test } from 'vitest'
import { readSseData } from '../sse'

function streamOf(chunks: string[]) {
  const encoder = new TextEncoder()
  return new ReadableStream<Uint8Array>({
    start(controller) {
      for (const chunk of chunks) controller.enqueue(encoder.encode(chunk))
      controller.close()
    },
  })
}

async function collect(chunks: string[]) {
  const out: string[] = []
  for await (const data of readSseData(streamOf(chunks))) out.push(data)
  return out
}

describe('readSseData', () => {
  test('joins an event split across chunks', async () => {
    expect(await collect(['data: {"a"', ':1}\n\n'])).toEqual(['{"a":1}'])
  })

  test('yields every event in one chunk, in order', async () => {
    expect(await collect(['data: one\n\ndata: two\n\n'])).toEqual(['one', 'two'])
  })

  test('skips comments, other fields and empty payloads', async () => {
    expect(await collect([': ping\nevent: x\ndata: \ndata:  kept \n\n'])).toEqual(['kept'])
  })

  test('drops a last line the stream never ended', async () => {
    expect(await collect(['data: whole\n', 'data: cut'])).toEqual(['whole'])
  })
})
