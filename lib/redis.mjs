export function redisEnabled(){
 const configured=Boolean(process.env.UPSTASH_REDIS_REST_URL||process.env.KV_REST_API_URL);
 if(process.env.VERCEL&&!configured)throw new Error('Upstash Redisの環境変数を設定してください。');
 return configured;
}
export const redisKey=name=>`${process.env.LABCAST_STORAGE_PREFIX||'labcast'}:${name}`;
export async function redisCommand(command){
 const url=process.env.UPSTASH_REDIS_REST_URL||process.env.KV_REST_API_URL;
 const token=process.env.UPSTASH_REDIS_REST_TOKEN||process.env.KV_REST_API_TOKEN;
 if(!url||!token)throw new Error('Redisの接続設定が不足しています。');
 const response=await fetch(url,{method:'POST',headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'},body:JSON.stringify(command),cache:'no-store',signal:AbortSignal.timeout(10000),redirect:'error'});
 if(!response.ok)throw new Error('保存先に接続できません。');
 const data=await response.json();if(data.error)throw new Error('保存先でエラーが発生しました。');return data.result;
}
export async function readRemoteBoard(){const raw=await redisCommand(['GET',redisKey('board')]);return raw?JSON.parse(raw):null;}
export async function writeRemoteBoard(input){
 const next={...input,revision:input.revision+1};
 const script=`local raw=redis.call('GET',KEYS[1]);local revision=0;if raw then revision=cjson.decode(raw).revision end;if revision~=tonumber(ARGV[1]) then return 0 end;redis.call('SET',KEYS[1],ARGV[2]);return 1`;
 const result=await redisCommand(['EVAL',script,1,redisKey('board'),input.revision,JSON.stringify(next)]);
 if(result!==1)throw new Error('CONFLICT');return next;
}
