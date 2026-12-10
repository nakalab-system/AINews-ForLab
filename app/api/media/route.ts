import fs from 'node:fs/promises';
import path from 'node:path';
import {dataRoot} from '@/lib/store';
export const runtime='nodejs';
export async function POST(req:Request){
 if(process.env.VERCEL)return Response.json({error:'クラウド版は生成APIの動画を使用します。ローカルMP4アップロードは利用できません。'},{status:405});
 try{const origin=req.headers.get('origin');if(!origin||new URL(origin).host!==req.headers.get('host'))return Response.json({error:'管理画面から操作してください。'},{status:403});
 if(Number(req.headers.get('content-length')||0)>105000000)return Response.json({error:'動画は100MB以内で選択してください。'},{status:413});
 const form=await req.formData();const file=form.get('file');if(!(file instanceof File)||file.size>100000000||file.size<12)return Response.json({error:'100MB以内のMP4動画を選んでください。'},{status:400});
 const bytes=Buffer.from(await file.arrayBuffer());if(bytes.subarray(4,8).toString()!=='ftyp')return Response.json({error:'MP4形式の動画を選んでください。'},{status:400});
 const id=crypto.randomUUID();const dir=path.join(dataRoot(),'media');await fs.mkdir(dir,{recursive:true});await fs.writeFile(path.join(dir,id+'.mp4'),bytes);
 return Response.json({id,title:file.name.replace(/\.mp4$/i,'').slice(0,200),src:`/api/media/${id}`,duration:0,enabled:false,demo:false});
 }catch{return Response.json({error:'動画を保存できませんでした。'},{status:500})}
}
