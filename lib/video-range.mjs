// Bound each video response so playback stays below Vercel's response-size limit.
export function videoRange(header,chunk=1024*1024){
 if(!header)return `bytes=0-${chunk-1}`;
 const m=/^bytes=(\d*)-(\d*)$/.exec(header);
 if(!m||(!m[1]&&!m[2]))throw new Error('Invalid range');
 if(!m[1]){const size=Number(m[2]);if(!Number.isSafeInteger(size)||size<=0)throw new Error('Invalid range');return `bytes=-${Math.min(size,chunk)}`;}
 const start=Number(m[1]),end=m[2]?Number(m[2]):start+chunk-1;
 if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||end<start||start>Number.MAX_SAFE_INTEGER-chunk)throw new Error('Invalid range');
 return `bytes=${start}-${Math.min(end,start+chunk-1)}`;
}
