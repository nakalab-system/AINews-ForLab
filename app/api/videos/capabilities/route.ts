import {upstream,apiError} from '@/lib/video-api';
import {availableBackends} from '@/lib/generation-options.mjs';
export const runtime='nodejs';
export async function GET(){try{return Response.json(availableBackends(await (await upstream('/api/capabilities')).json()),{headers:{'Cache-Control':'no-store'}})}catch(e){return apiError(e)}}
