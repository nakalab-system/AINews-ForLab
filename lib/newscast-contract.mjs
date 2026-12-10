import { validateJob } from './video-contract.mjs';
export function normalizeNewscast(value) {
  const states={queued:'queued',running:'running',done:'succeeded',error:'failed',cancelled:'failed'};
  if(!value || typeof value.created_at!=='number' || !Number.isFinite(value.created_at) || typeof value.progress!=='number') throw new Error('Invalid newscast response');
  return validateJob({id:value.id,status:states[value.state],progress:Math.round(value.progress*100),createdAt:new Date(value.created_at*1000).toISOString(),renderer:'external',message:value.message});
}
export function newscastForm(stories,settings={}) {
  const form=new FormData();
  form.set('mode','text');form.set('title',stories.length===1?stories[0].title:'研究室ニュース');
  form.set('body',stories.length===1?stories[0].body:stories.map((s,i)=>`${i+1}. ${s.title}\n${s.body}`).join('\n\n'));
  const defaults={seconds:'24',video_format:'landscape',presenter:'bear-lite',tone:'standard',video_layout:'studio',llm:'auto',tts:'auto',broll:'gradient',program:'LABCAST',reuse_script:'true'};
  for(const [key,value] of Object.entries({...defaults,...settings}))form.set(key,String(value));
  return form;
}
