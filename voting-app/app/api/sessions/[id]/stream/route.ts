// 이 엔드포인트는 더 이상 사용하지 않습니다.
// 호스트 대시보드는 /api/sessions/[id] 를 2초마다 폴링합니다.
export const runtime = 'nodejs'

export async function GET() {
  return new Response(null, { status: 404 })
}
