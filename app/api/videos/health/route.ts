import { apiError, isNewscast, upstream } from '@/lib/video-api';
export const runtime = 'nodejs';
export async function GET() {
  try { const r=await upstream(isNewscast()?'/api/jobs?limit=1':'/health');const data=await r.json();return Response.json({connected:true,renderer:data.renderer==='local-slides'?'local-slides':'external'},{headers:{'Cache-Control':'no-store'}}); }
  catch(error){return apiError(error)}
}
