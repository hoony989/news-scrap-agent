import emitter from '@/lib/events'
import db from '@/lib/db'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  const encoder = new TextEncoder()

  const sendSnapshot = async () => {
    const session = await db.session.findUnique({
      where: { id },
      include: {
        options: {
          orderBy: { order: 'asc' },
          include: { _count: { select: { votes: true } } },
        },
        _count: { select: { votes: true } },
      },
    })
    return session
  }

  const stream = new ReadableStream({
    async start(controller) {
      const send = (data: unknown) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`))
      }

      // 초기 스냅샷 전송
      const initial = await sendSnapshot()
      send(initial)

      const listener = async () => {
        const snapshot = await sendSnapshot()
        send(snapshot)
      }

      emitter.on(`session:${id}`, listener)

      request.signal.addEventListener('abort', () => {
        emitter.off(`session:${id}`, listener)
        controller.close()
      })
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  })
}
