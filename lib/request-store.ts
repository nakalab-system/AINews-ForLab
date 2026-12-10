import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {redisEnabled,redisCommand,redisKey} from './redis.mjs';
const keyFor=(key:string)=>createHash('sha256').update(key).digest('hex');
const fileFor=(key:string)=>path.join(path.resolve(/* turbopackIgnore: true */ process.env.VIDEO_REQUEST_DIR||'.video-data/requests'),keyFor(key)+'.json');
export async function claimRequest(key:string,record:object){
 if(redisEnabled())return await redisCommand(['SET',redisKey('request:'+keyFor(key)),JSON.stringify(record),'NX'])==='OK';
 const file=fileFor(key);await fs.mkdir(path.dirname(file),{recursive:true});
 try{await fs.writeFile(file,JSON.stringify(record),{flag:'wx'});return true}catch(e){if((e as NodeJS.ErrnoException).code==='EEXIST')return false;throw e}
}
export async function readRequest(key:string){
 const raw=redisEnabled()?await redisCommand(['GET',redisKey('request:'+keyFor(key))]):await fs.readFile(fileFor(key),'utf8');
 return raw?JSON.parse(raw):null;
}
export async function finishRequest(key:string,record:object){
 if(redisEnabled()){await redisCommand(['SET',redisKey('request:'+keyFor(key)),JSON.stringify(record)]);return;}
 const file=fileFor(key);await fs.writeFile(file+'.tmp',JSON.stringify(record));await fs.rename(file+'.tmp',file);
}
