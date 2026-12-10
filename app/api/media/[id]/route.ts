import {createReadStream} from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';
import {Readable} from 'node:stream';
import {dataRoot} from '@/lib/store';
import {byteRange,JOB_ID} from '@/lib/video-contract.mjs';
export const runtime='nodejs';
export async function GET(req:Request,{params}:{params:Promise<{id:string}>}){const {id}=await params;if(!JOB_ID.test(id))return new Response(null,{status:400});try{const file=path.join(dataRoot(),'media',id+'.mp4');const {size}=await fs.stat(file);let range;try{range=byteRange(req.headers.get('range'),size)}catch{return new Response(null,{status:416,headers:{'Content-Range':`bytes */${size}`}})}const headers=new Headers({'Content-Type':'video/mp4','Accept-Ranges':'bytes','Content-Length':String(range?range.end-range.start+1:size),'Cache-Control':'no-store'});if(range)headers.set('Content-Range',`bytes ${range.start}-${range.end}/${size}`);return new Response(Readable.toWeb(createReadStream(file,range||undefined)) as ReadableStream,{status:range?206:200,headers})}catch{return new Response(null,{status:404})}}
