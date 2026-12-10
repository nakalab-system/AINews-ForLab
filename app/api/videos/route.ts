export const maxDuration=60;
import { apiError, checkMutation, createVideo, VideoApiError } from '@/lib/video-api';
import { validateGeneration } from '@/lib/video-contract.mjs';
export const runtime = 'nodejs';
export async function POST(request:Request) {
  try {
    checkMutation(request);
    const key = request.headers.get('idempotency-key');
    if(!key || !/^[a-zA-Z0-9_-]{16,100}$/.test(key)) throw new VideoApiError('リクエストIDが必要です。',400);
    const text = await request.text();
    if(text.length > 100000) throw new VideoApiError('素材のサイズが大きすぎます。',413);
    let payload;
    try { payload = validateGeneration(JSON.parse(text)); } catch(error) { throw new VideoApiError(error instanceof Error?error.message:'入力内容が不正です。',400); }
    const job = await createVideo(payload,key);
    return Response.json(job,{status:202,headers:{'Cache-Control':'no-store'}});
  } catch(error) { return apiError(error); }
}
