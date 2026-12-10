export type GenerationOptions={presenter:'human'|'bear-lite'|'bear'|'vector';tone:'restrained'|'standard';reuseScript:boolean};
export type Topic={id:string;title:string;body:string;excerpt:string;category:string;selected:boolean};
export type Clip={id:string;title:string;src:string;duration:number;enabled:boolean;demo:boolean;seminarDate?:string};
export type Generation={key:string;jobId?:string;title:string;topics:Topic[];status:'submitting'|'queued'|'running'|'succeeded'|'failed';progress:number;createdAt:string;message:string;added:boolean;seminarDate?:string;automatic?:boolean;options?:GenerationOptions};
export type Board={revision:number;labName:string;seminarName:string;transcript:string;topics:Topic[];clips:Clip[];generations:Generation[]};
export const sampleTranscript=`【研究進捗】\n田中：画像認識モデルの評価について報告します。今回の評価データでは、ベースラインと比べて認識精度が改善しました。次は、照明条件が変わった場合にも同じ傾向が見られるかを検証します。今回の結果は研究途中のため、研究室内での共有にとどめてください。\n\n【学会発表】\n佐藤：来月の学会での発表に向けて、ポスターの初稿を作成しました。次回のゼミで発表練習を行います。図の見やすさや説明の順番について、皆さんからコメントをいただきたいです。\n\n【輪講のお知らせ】\n山本：次回の輪講では、マルチモーダル学習の論文を読みます。担当は修士1年のメンバーです。参加する人は、研究室の共有フォルダにある論文の概要に目を通しておいてください。\n\n【研究室の日常】\n鈴木：先週の研究室ランチ会では、普段あまり話す機会のないメンバー同士で交流できました。次回は新しいメンバーも誘って開催する予定です。日程は後ほど研究室のチャットで相談します。`;
export const initialBoard:Board={revision:0,labName:'中山研',seminarName:'研究室ゼミ｜サンプル文字起こし',transcript:sampleTranscript,topics:[
 {id:'research',title:'画像認識モデルの評価結果を共有',body:'画像認識モデルの評価で、ベースラインと比べた認識精度の改善が報告されました。今後は照明条件を変えた検証に取り組みます。研究途中の結果として、研究室内で共有します。',excerpt:sampleTranscript.split('\n\n')[0],category:'研究進捗',selected:true},
 {id:'conference',title:'学会ポスターの初稿が完成。次回は発表練習',body:'来月の学会に向けたポスターの初稿が完成しました。次回のゼミで発表練習を行い、図の見やすさや説明の順番についてコメントを募ります。',excerpt:sampleTranscript.split('\n\n')[1],category:'学会・発表',selected:true},
 {id:'reading',title:'次回の輪講はマルチモーダル学習',body:'次回の輪講はマルチモーダル学習の論文を扱います。修士1年のメンバーが担当し、参加者は共有フォルダの論文概要を事前に確認します。',excerpt:sampleTranscript.split('\n\n')[2],category:'お知らせ',selected:false},
 {id:'life',title:'研究室ランチ会で、メンバー同士の交流',body:'研究室ランチ会で、普段あまり話す機会のないメンバー同士が交流しました。次回は新しいメンバーも招待する予定です。',excerpt:sampleTranscript.split('\n\n')[3],category:'研究室の日常',selected:false}
],clips:[
 {id:'demo-research',title:'今週の研究ハイライト',src:'/api/media/demo-research',duration:8,enabled:true,demo:true},
 {id:'demo-seminar',title:'次回のゼミ・輪講のお知らせ',src:'/api/media/demo-seminar',duration:8,enabled:true,demo:true},
 {id:'demo-life',title:'研究室の日常',src:'/api/media/demo-life',duration:8,enabled:true,demo:true}
],generations:[]};
