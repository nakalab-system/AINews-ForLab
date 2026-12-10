import { apiError, jobResponse, jobPath, upstream } from '@/lib/video-api';
export const runtime = 'nodejs';
export async function GET(_request:Request,{params}:{params:Promise<{id:string}>}) {
  try { const {id}=await params;return Response.json(await jobResponse(await upstream(jobPath(id))),{headers:{'Cache-Control':'no-store'}}); }
  catch(error){return apiError(error)}
}
