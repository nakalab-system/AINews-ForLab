import {test} from 'node:test';
import assert from 'node:assert/strict';
import {validateOptions,selectBackends,availableBackends} from '../lib/generation-options.mjs';
import {newscastForm} from '../lib/newscast-contract.mjs';
test('rejects unsupported options and non-boolean cache control',()=>{for(const value of [null,{presenter:'photo:arbitrary'},{tone:'unknown'},{reuseScript:'false'}])assert.throws(()=>validateOptions(value))});
test('chooses available LLM and audible TTS, with template fallback',()=>{const data={presenters:[{name:'human',available:true},{name:'bear',available:false}],llm:[{name:'ollama',available:false},{name:'template',available:true}],tts:[{name:'kokoro',available:true}]};assert.equal(selectBackends(data).llm,'template');assert.deepEqual(availableBackends(data).presenters,['human']);assert.equal(selectBackends({...data,llm:[{name:'llamacpp',available:true}]}).llm,'llamacpp');assert.throws(()=>selectBackends({...data,tts:[{name:'silent',available:true}]}))});
test('single seminar body does not repeat the title',()=>{const form=newscastForm([{title:'研究テーマ',body:'田中：評価中です。'}],{presenter:'human',tone:'restrained',reuse_script:'false',seconds:60});assert.equal(form.get('title'),'研究テーマ');assert.equal(form.get('body'),'田中：評価中です。');assert.equal(form.get('reuse_script'),'false')});

test('default tone is accepted by legacy and current newscast servers',()=>{assert.equal(validateOptions().tone,'standard');assert.equal(newscastForm([{title:'test',body:'test'}],validateOptions()).get('tone'),'standard')});
