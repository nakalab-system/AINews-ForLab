export const maxDuration=60;
import {videoRange} from '@/lib/video-range.mjs';
import { apiError, jobPath, isNewscast, upstream, VideoApiError } from '@/lib/video-api';
export const runtime = 'nodejs';
export async function GET(request:Request,{params}:{params:Promise<{id:string}>}) {
  try {
    const {id}=await params;const headers=new Headers();const range=request.headers.get('range');if(process.env.VERCEL){try{headers.set('Range',videoRange(range))}catch{return new Response(null,{status:416})}}else if(range)headers.set('Range',range);
    const r=await upstream(`${jobPath(id)}/${isNewscast()?'video':'content'}`,{headers},true);
    if(r.status!==416 && !r.headers.get('content-type')?.startsWith('video/')) throw new VideoApiError('生成サービスが動画データを返しませんでした。');
    if(process.env.VERCEL&&r.status!==206&&r.status!==416){await r.body?.cancel();throw new VideoApiError('生成サーバーが分割動画配信に対応していません。');}
    const output=new Headers({'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'});
    for(const h of ['Content-Type','Content-Length','Content-Range','Accept-Ranges']){const v=r.headers.get(h);if(v)output.set(h,v)}
    output.set('Content-Disposition',`inline; filename="ainews-${id}.mp4"`);
    return new Response(r.body,{status:r.status,headers:output});
  } catch(error){return apiError(error)}
}
