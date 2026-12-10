// Deterministic drafting helper. It preserves source text; it is not LLM analysis.
export function splitTranscript(text){
 const cleaned=text.trim();if(!cleaned)throw new Error('文字起こしを入力してください。');
 if(cleaned.length>100000)throw new Error('文字起こしは10万文字以内にしてください。');
 const chunks=cleaned.split(/\n\s*\n|(?=【[^】\n]+】)/).map(x=>x.trim()).filter(Boolean);
 if(chunks.length>30)throw new Error('話題が30件を超えています。ゼミを分けて登録してください。');
 return chunks.map((excerpt,i)=>{const heading=/^【([^】]+)】/.exec(excerpt);const body=excerpt.replace(/^【[^】]+】\s*/,'');if(!body)throw new Error('本文のない見出しがあります。内容を追記してください。');return{id:`topic-${Date.now()}-${i}`,title:(heading?.[1]||body.split(/[。\n]/)[0]).slice(0,100),body,excerpt,category:/学会|ポスター|発表/.test(excerpt)?'学会・発表':/輪講|次回|締切/.test(excerpt)?'お知らせ':/ランチ|交流|歓迎/.test(excerpt)?'研究室の日常':'研究進捗',selected:false}});
}
export function validMediaSource(src){return typeof src==='string'&&/^\/api\/(media\/[a-zA-Z0-9_-]{1,100}|videos\/[a-zA-Z0-9_-]{1,100}\/content)$/.test(src)}
export function validateBoard(b){
 if(!b||!Number.isInteger(b.revision)||b.revision<0||typeof b.labName!=='string'||!b.labName.trim()||b.labName.length>80||typeof b.seminarName!=='string'||b.seminarName.length>160||typeof b.transcript!=='string'||b.transcript.length>100000)throw new Error('入力内容を確認してください。');
 if(!Array.isArray(b.topics)||b.topics.length>30||!Array.isArray(b.clips)||b.clips.length>100||!Array.isArray(b.generations)||b.generations.length>100)throw new Error('保存件数の上限を超えました。');
 for(const t of b.topics)if(!t||typeof t.id!=='string'||!t.id||typeof t.title!=='string'||!t.title.trim()||t.title.length>120||typeof t.body!=='string'||!t.body.trim()||t.body.length>10000||typeof t.excerpt!=='string'||t.excerpt.length>100000||typeof t.category!=='string'||typeof t.selected!=='boolean')throw new Error('ニュース候補の入力が不正です。');
 for(const c of b.clips)if(!c||typeof c.id!=='string'||!c.id||typeof c.title!=='string'||c.title.length>200||!validMediaSource(c.src)||typeof c.enabled!=='boolean'||typeof c.demo!=='boolean'||!Number.isFinite(c.duration)||c.duration<0)throw new Error('動画の入力が不正です。');
 for(const g of b.generations)if(!g||typeof g.key!=='string'||!Array.isArray(g.topics)||g.topics.length<1||g.topics.length>6||!['submitting','queued','running','succeeded','failed'].includes(g.status)||typeof g.title!=='string'||typeof g.createdAt!=='string'||typeof g.message!=='string'||typeof g.added!=='boolean'||!Number.isFinite(g.progress)||g.progress<0||g.progress>100||(g.jobId&&!/^[a-zA-Z0-9_-]{1,100}$/.test(g.jobId)))throw new Error('生成ジョブの入力が不正です。');
 for(const list of [b.topics,b.clips])if(new Set(list.map(x=>x.id)).size!==list.length)throw new Error('IDが重複しています。');
 return b;
}
