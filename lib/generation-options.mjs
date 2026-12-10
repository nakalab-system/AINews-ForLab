export const presenterLabels = {human:'人間キャスター・ミライ', 'bear-lite':'くまキャスター（軽量）', bear:'くまキャスター', vector:'イラストキャスター'};
export const toneLabels = {restrained:'落ち着いた紹介', standard:'ニュース調'};
export function validateOptions(value = {}) {
 if(!value || typeof value !== 'object') throw new Error('動画の設定を確認してください。');
 const options={presenter:value.presenter??'human',tone:value.tone??'restrained',reuseScript:value.reuseScript??true};
 if(!Object.hasOwn(presenterLabels,options.presenter)||!Object.hasOwn(toneLabels,options.tone)||typeof options.reuseScript!=='boolean')throw new Error('動画の設定を確認してください。');
 return options;
}
export function availableBackends(data) {
 const names = key => Array.isArray(data?.[key]) ? data[key].filter(x=>x?.available===true&&typeof x.name==='string').map(x=>x.name) : [];
 return {presenters:names('presenters').filter(x=>Object.hasOwn(presenterLabels,x)),llm:names('llm'),tts:names('tts')};
}
export function selectBackends(data) {
 const available=availableBackends(data);
 const llm=['ollama','llamacpp','transformers','template'].find(x=>available.llm.includes(x));
 const tts=['kokoro','voicevox','sapi'].find(x=>available.tts.includes(x));
 if(!llm||!tts)throw new Error('台本生成または音声合成が利用できません。生成サーバーを確認してください。');
 return {...available,llm,tts};
}
