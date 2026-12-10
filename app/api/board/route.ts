export const maxDuration=60;
import {readBoard,writeBoard} from '@/lib/store';
import {checkMutation,apiError} from '@/lib/video-api';
import {syncAutomatic} from '@/lib/automatic';
export const runtime='nodejs';
export async function GET(){return Response.json(await syncAutomatic(),{headers:{'Cache-Control':'no-store'}})}
export async function PUT(req:Request){try{checkMutation(req);const body=await req.text();if(body.length>1500000)return Response.json({error:'データが大きすぎます。'},{status:413});return Response.json(await writeBoard(JSON.parse(body)),{headers:{'Cache-Control':'no-store'}})}catch(e){if(e instanceof Error&&e.message==='CONFLICT')return Response.json({error:'別の画面で更新されました。最新データを読み直してから再操作してください。'},{status:409});if(e instanceof Error&&e.name!=='VideoApiError')return Response.json({error:e.message},{status:400});return apiError(e)}}
