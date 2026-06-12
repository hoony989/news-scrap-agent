import { NextResponse } from 'next/server'
import db from '@/lib/db'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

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

  if (!session) {
    return NextResponse.json({ error: '세션을 찾을 수 없습니다.' }, { status: 404 })
  }

  return NextResponse.json(session)
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const { isActive } = await request.json()

  const session = await db.session.update({
    where: { id },
    data: { isActive },
  })

  return NextResponse.json(session)
}
