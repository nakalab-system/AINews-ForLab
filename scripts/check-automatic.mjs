import {spawn} from 'node:child_process';
import http from 'node:http';
import {mkdtemp} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
const dir=await mkdtemp(path.join(os.tmpdir(),'labcast-check-'));
const cloud=process.argv.includes('--cloud');const records=new Map();
let calls=0,requestBody='';
const mock=http.createServer(async(req,res)=>{if(req.url==='/redis'){
assert.equal(req.headers.authorization,'Bearer test-redis');let raw='';for await(const b of req)raw+=b;const [command,...args]=JSON.parse(raw);let result=null;
if(command==='GET')result=records.get(args[0])??null;
if(command==='SET'){if(args[2]!=='NX'||!records.has(args[0])){records.set(args[0],args[1]);result='OK';}}
if(command==='EVAL'){const key=args[2],revision=Number(args[3]),value=args[4];const previous=JSON.parse(records.get(key)||'{"revision":0}');result=previous.revision===revision?1:0;if(result)records.set(key,value);}
res.setHeader('Content-Type','application/json');res.end(JSON.stringify({result}));return;
}assert.equal(req.headers['x-api-key'],'test-key');res.setHeader('Content-Type','application/json');if(req.url==='/api/capabilities'){res.end(JSON.stringify({presenters:[{name:'human',available:true}],llm:[{name:'template',available:true}],tts:[{name:'kokoro',available:true}]}));return;}if(req.method==='POST'){calls++;for await(const b of req)requestBody+=b;res.end(JSON.stringify({id:'test-job',state:'queued',progress:0,created_at:Date.now()/1000}));}else res.end(JSON.stringify({id:'test-job',state:'done',progress:1,created_at:Date.now()/1000}));});
await new Promise(r=>mock.listen(18099,'127.0.0.1',r));
const app=spawn(process.execPath,['node_modules/next/dist/bin/next','start','--hostname','127.0.0.1','--port','13200'],{cwd:process.cwd(),env:{...process.env,VIDEO_API_BASE_URL:'http://127.0.0.1:18099',VIDEO_API_KEY:'test-key',LABCAST_DATA_DIR:path.join(dir,'board'),VIDEO_REQUEST_DIR:path.join(dir,'requests'),...(cloud?{VERCEL:'1',UPSTASH_REDIS_REST_URL:'http://127.0.0.1:18099/redis',UPSTASH_REDIS_REST_TOKEN:'test-redis',LABCAST_PASSWORD:'test-password',LABCAST_USER:'lab',LABCAST_STORAGE_PREFIX:'integration'}:{})},stdio:'ignore'});
try{
const base='http://127.0.0.1:13200';let ready=false;for(let i=0;i<40;i++){try{if([200,401].includes((await fetch(base)).status)){ready=true;break}}catch{}await new Promise(r=>setTimeout(r,250));}assert.ok(ready,'test server ready');
const auth=cloud?{Authorization:'Basic '+Buffer.from('lab:test-password').toString('base64')}:{};
if(cloud){assert.equal((await fetch(base+'/api/board')).status,401);assert.equal((await fetch(base+'/api/videos/capabilities')).status,401);}
const body={key:'test-request-123456789',title:'接続テスト',seminarDate:'2026-12-10',options:{presenter:'human',tone:'restrained',reuseScript:false},transcript:'田中：実験の評価を進めています。次回は照明条件を変えて検証します。'};
const options={method:'POST',headers:{'Content-Type':'application/json',Origin:base,...auth},body:JSON.stringify(body)};
const res=await fetch(base+'/api/seminars',options);assert.equal(res.status,202);const board=await res.json();assert.equal(board.generations[0].added,true);assert.equal(board.clips.filter(c=>c.id==='test-job').length,1);assert.equal(board.clips.find(c=>c.id==='test-job').seminarDate,'2026-12-10');
await fetch(base+'/api/seminars',options);assert.equal(calls,1,'duplicate submission must not reach generator');
const again=await (await fetch(base+'/api/board',{headers:auth})).json();assert.equal(again.clips.filter(c=>c.id==='test-job').length,1);
assert.match(requestBody,/name="seconds"\r\n\r\n60/);assert.match(requestBody,/name="llm"\r\n\r\ntemplate/);assert.match(requestBody,/name="tts"\r\n\r\nkokoro/);
assert.match(requestBody,/name="presenter"\r\n\r\nhuman/);assert.match(requestBody,/name="tone"\r\n\r\nrestrained/);assert.match(requestBody,/name="reuse_script"\r\n\r\nfalse/);assert.equal(board.generations[0].options.presenter,'human');
if(cloud){assert.ok(records.has('integration:board'));assert.equal(JSON.parse(records.get('integration:board')).generations[0].added,true);assert.ok([...records.keys()].some(k=>k.startsWith('integration:request:')));}
console.log(cloud?'CLOUD PASS':'LOCAL PASS');
console.log('PASS: X-API-Key, multipart settings, completion -> automatic playlist, date persistence, duplicate prevention');
}finally{app.kill();mock.close();}

