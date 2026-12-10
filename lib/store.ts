import {redisEnabled,readRemoteBoard,writeRemoteBoard} from './redis.mjs';
import fs from 'node:fs/promises';
import path from 'node:path';
import {initialBoard,type Board} from './model';
import {validateBoard} from './topics.mjs';
export const dataRoot=()=>path.resolve(/* turbopackIgnore: true */ process.env.LABCAST_DATA_DIR||'.lab-data');
export async function readBoard():Promise<Board>{if(redisEnabled())return await readRemoteBoard()||{...structuredClone(initialBoard),transcript:"",topics:[],clips:[],generations:[]};try{return JSON.parse(await fs.readFile(path.join(dataRoot(),'board.json'),'utf8'))}catch(e){if((e as NodeJS.ErrnoException).code==='ENOENT')return structuredClone(initialBoard);throw e}}
const scope=globalThis as typeof globalThis & {labcastWrite?:Promise<unknown>};
export async function writeBoard(input:Board){
 validateBoard(input);if(redisEnabled())return writeRemoteBoard(input);
 const task=(scope.labcastWrite||Promise.resolve()).catch(()=>{}).then(async()=>{
  validateBoard(input);const previous=await readBoard();if(previous.revision!==input.revision)throw new Error('CONFLICT');
  const next={...input,revision:previous.revision+1};await fs.mkdir(dataRoot(),{recursive:true});const file=path.join(dataRoot(),'board.json');await fs.writeFile(file+'.tmp',JSON.stringify(next));await fs.rename(file+'.tmp',file);return next;
 });scope.labcastWrite=task;return task;
}
