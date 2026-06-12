import { NextResponse } from 'next/server'
import db from '@/lib/db'

export async function POST(request: Request) {
  const { question, options } = await request.json()

  if (!question?.trim() || !options?.length || options.length < 2) {
    return NextResponse.json(
      { error: '질문과 2개 이상의 선택지가 필요합니다.' },
      { status: 400 }
    )
  }

  const session = await db.session.create({
    data: {
      question: question.trim(),
      options: {
        create: (options as string[]).map((text: string, index: number) => ({
          text: text.trim(),
          order: index,
        })),
      },
    },
    include: { options: true },
  })

  return NextResponse.json(session, { status: 201 })
}
