import {readBoard,writeBoard} from './store';
import {createVideo,jobPath,jobResponse,upstream} from './video-api';
import type {Board,Generation} from './model';

async function change(fn:(board:Board)=>void){
 for(let i=0;i<8;i++){const board=await readBoard();fn(board);try{return await writeBoard(board)}catch(e){if(!(e instanceof Error)||e.message!=='CONFLICT')throw e}}
 throw new Error('更新が競合しました。もう一度お試しください。');
}
export async function submitAutomatic(g:Generation){
 await change(b=>{if(b.generations.some(x=>x.key===g.key))throw new Error('この入力はすでに受付済みです。');b.generations.unshift(g);b.labName='中山研';});
 try{
  const job=await createVideo({stories:g.topics.map(t=>({...t,status:'approved'})),options:g.options},g.key);
  await change(b=>{const item=b.generations.find(x=>x.key===g.key)!;Object.assign(item,{jobId:job.id,status:job.status,progress:job.progress,message:job.message||''});});
 }catch(e){await change(b=>{const item=b.generations.find(x=>x.key===g.key)!;item.status='failed';item.message=e instanceof Error?e.message:'生成受付に失敗しました。';});throw e}
 return syncAutomatic();
}
const scope=globalThis as typeof globalThis&{labcastSync?:Promise<Board>};
export function syncAutomatic():Promise<Board>{
 if(scope.labcastSync)return scope.labcastSync;
 scope.labcastSync=(async()=>{
  const board=await readBoard();
  await Promise.all(board.generations.filter(g=>g.automatic&&g.jobId&&!g.added&&g.status!=='failed').slice(-3).map(async item=>{
   try{
    const job=await jobResponse(await upstream(jobPath(item.jobId!)));
    await change(b=>{
     const g=b.generations.find(x=>x.key===item.key);if(!g)return;
     Object.assign(g,{status:job.status,progress:job.progress,message:job.message||''});
     if(job.status==='succeeded'){
      if(!b.clips.some(c=>c.id===job.id))b.clips.unshift({id:job.id,title:g.title,src:`/api/videos/${job.id}/content`,duration:60,enabled:true,demo:false,seminarDate:g.seminarDate});
      g.added=true;
     }
    });
   }catch(e){await change(b=>{const g=b.generations.find(x=>x.key===item.key);if(g)g.message=e instanceof Error?e.message:'進捗取得に失敗しました。';});}
  }));
  return readBoard();
 })().finally(()=>{scope.labcastSync=undefined});
 return scope.labcastSync;
}
