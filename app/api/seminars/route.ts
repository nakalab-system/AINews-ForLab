export const maxDuration=60;
import {checkMutation,apiError,VideoApiError} from '@/lib/video-api';
import {validateOptions} from '@/lib/generation-options.mjs';
import {submitAutomatic} from '@/lib/automatic';
export const runtime='nodejs';
export async function POST(req:Request){
 try{
  checkMutation(req);
  if(!process.env.VIDEO_API_KEY)throw new VideoApiError('動画生成APIのキーが未設定です。サーバー側で設定してから生成してください。',503);
  const raw=await req.text();if(raw.length>40000)throw new VideoApiError('入力は1万文字以内にしてください。',413);
  const {title,transcript,seminarDate,key,options:inputOptions}=JSON.parse(raw);
  if(typeof title!=='string'||!title.trim()||title.length>120||typeof transcript!=='string'||!transcript.trim()||transcript.length>10000||typeof key!=='string'||!/^[-a-zA-Z0-9_]{16,100}$/.test(key)||typeof seminarDate!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(seminarDate)||!Number.isFinite(Date.parse(seminarDate))||new Date(seminarDate).toISOString().slice(0,10)!==seminarDate)throw new VideoApiError('ゼミ名・開催日・文字起こしを確認してください。',400);
  let options;try{options=validateOptions(inputOptions)}catch(e){throw new VideoApiError((e as Error).message,400)}
  return Response.json(await submitAutomatic({options,key,title:title.trim(),seminarDate,automatic:true,topics:[{id:key,title:title.trim(),body:transcript.trim(),excerpt:transcript.trim(),category:'研究進捗',selected:true}],status:'submitting',progress:0,createdAt:new Date().toISOString(),message:'生成を受け付けています',added:false}),{status:202});
 }catch(e){return apiError(e)}
}
