import type {GenerationOptions} from './model';
import {validateOptions,selectBackends} from './generation-options.mjs';
import { validateJob, JOB_ID } from './video-contract.mjs';
import { normalizeNewscast, newscastForm } from './newscast-contract.mjs';
import {claimRequest,readRequest,finishRequest} from './request-store';
import { createHash } from 'node:crypto';

export const isNewscast = () => (process.env.VIDEO_API_PROVIDER || 'newscast') === 'newscast';
export const jobPath = (id:string) => isNewscast()?`/api/jobs/${safeId(id)}`:`/v1/videos/${safeId(id)}`;

export async function createVideo(payload:{stories:{id:string;title:string;body:string;status:string}[];options?:GenerationOptions},key:string) {
  if(!isNewscast())return jobResponse(await upstream('/v1/videos',{method:'POST',headers:{'Content-Type':'application/json','Idempotency-Key':key},body:JSON.stringify(payload)}));
  let options,backends;
  try {options=validateOptions(payload.options);backends=selectBackends(await (await upstream('/api/capabilities')).json());}
  catch(e){throw new VideoApiError(e instanceof Error?e.message:'生成機能を確認できません。',503)}
  if(!backends.presenters.includes(options.presenter))throw new VideoApiError('選択したキャスターは接続先で利用できません。動画の設定を変更してください。',400);
  // The existing newscast API has no idempotency support. Journal before POST;
  // an uncertain result is never automatically resubmitted to the GPU queue.
  // Runtime data is created on the server, never bundled into a deployment.
  const fingerprint=createHash('sha256').update(JSON.stringify(payload)).digest('hex');
  const origin=process.env.VIDEO_API_BASE_URL||'http://127.0.0.1:8000';
  if(!await claimRequest(key,{fingerprint,origin})){
    let saved;try{saved=await readRequest(key)}catch{throw new VideoApiError('受付記録を確認中です。少し待って再確認してください。',409)}
    if(!saved)throw new VideoApiError('受付記録が見つかりません。',409);
    if(saved.fingerprint!==fingerprint||saved.origin!==origin)throw new VideoApiError('受付時のニュース本文または接続先が異なります。新規リクエストとして実行してください。',409);
    if(saved.id)return jobResponse(await upstream(jobPath(saved.id)));
    throw new VideoApiError('生成APIへの送信結果が未確定です。重複生成を避けるため再送を停止しました。生成APIのジョブ一覧で受付状況を確認してください。',409);
  }
  const form=newscastForm(payload.stories,{
    seconds:process.env.VIDEO_DURATION_SECONDS||'60',presenter:options.presenter,
    llm:backends.llm,tts:backends.tts,broll:process.env.VIDEO_BROLL||'gradient',
    tone:options.tone,video_layout:'studio',reuse_script:String(options.reuseScript),program:'中山研ニュース',video_format:'landscape',
  });
  const job=await jobResponse(await upstream('/api/jobs',{method:'POST',body:form}));
  await finishRequest(key,{fingerprint,origin,id:job.id});
  return job;
}

export class VideoApiError extends Error {
  constructor(message:string, public status = 502) { super(message); }
}

function config() {
  const base = process.env.VIDEO_API_BASE_URL || (process.env.NODE_ENV === 'development' ? 'http://127.0.0.1:8000' : '');
  if (!base) throw new VideoApiError('VIDEO_API_BASE_URLが未設定です。サーバーの環境変数を設定してください。',503);
  const url = new URL(base);
  if (!['http:','https:'].includes(url.protocol) || url.username || url.password || url.search || url.hash) throw new VideoApiError('動画APIの接続設定が不正です。',503);
  const timeout = Number(process.env.VIDEO_API_TIMEOUT_MS || 15000);
  return { base: base.replace(/\/$/,''), timeout: Number.isFinite(timeout) ? Math.min(120000,Math.max(1000,timeout)) : 15000 };
}

export async function upstream(path:string, init:RequestInit = {}, stream = false) {
  const {base,timeout} = config();
  const headers = new Headers(init.headers);
  if (process.env.VIDEO_API_KEY) headers.set('X-API-Key',process.env.VIDEO_API_KEY);
  const controller=new AbortController();
  const headerTimer=stream?setTimeout(()=>controller.abort(),timeout):undefined;
  try {
    const response = await fetch(`${base}${path}`,{...init,headers,cache:'no-store',redirect:'error',signal:stream?controller.signal:AbortSignal.timeout(timeout)});
    if (!response.ok && response.status !== 416) {
      if(response.status===400){const detail=await response.clone().json().catch(()=>null);if(detail?.detail==='tone は standard / playful のいずれかです')throw new VideoApiError('接続先は旧版のため「落ち着いた紹介」に未対応です。動画の設定で「ニュース調」を選んでください。',400);}
      if (response.status === 404) throw new VideoApiError('生成ジョブが見つかりません。接続先や保存先の変更を確認してください。',404);
      if (response.status === 401 || response.status === 403) throw new VideoApiError('動画APIの認証に失敗しました。サーバーのAPIキーを確認してください。',502);
      if (response.status === 409) throw new VideoApiError('同じリクエストIDで異なる内容が送信されました。',409);
      throw new VideoApiError('動画APIでエラーが発生しました。生成サービスのログを確認してください。',502);
    }
    return response;
  } catch(error) {
    if (error instanceof VideoApiError) throw error;
    throw new VideoApiError('動画APIに接続できないか、応答がタイムアウトしました。ローカル生成サービスの起動と接続設定を確認してください。',503);
  } finally { if(headerTimer)clearTimeout(headerTimer); }
}

export async function jobResponse(response:Response) {
  try { const data=await response.json();return isNewscast()?normalizeNewscast(data):validateJob(data); }
  catch { throw new VideoApiError('動画APIのレスポンスが契約形式と一致しません。APIアダプターを確認してください。'); }
}
export function safeId(id:string) { if(!JOB_ID.test(id)) throw new VideoApiError('ジョブIDが不正です。',400);return encodeURIComponent(id); }
export function apiError(error:unknown) {return Response.json({error:error instanceof VideoApiError?error.message:'リクエストを処理できませんでした。'}, {status:error instanceof VideoApiError?error.status:500,headers:{'Cache-Control':'no-store'}})}

export function checkMutation(request:Request) {
  const origin = request.headers.get('origin');
  // Next's internal request URL can use localhost while the browser uses 127.0.0.1.
  // Compare to the HTTP Host received from the browser, not that internal alias.
  const host = request.headers.get('host') || new URL(request.url).host;
  let sameOrigin=false;
  try { const source=new URL(origin||'');sameOrigin=['http:','https:'].includes(source.protocol)&&source.host===host; } catch {}
  if (!sameOrigin) throw new VideoApiError('この画面から生成を実行してください。',403);
  if (!request.headers.get('content-type')?.startsWith('application/json')) throw new VideoApiError('JSON形式が必要です。',415);
}
