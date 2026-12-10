export function recentClips(clips, now = new Date()) {
 const today = new Intl.DateTimeFormat('en-CA', {timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);
 const [y,m,d] = today.split('-').map(Number);
 const lastDay = new Date(Date.UTC(y,m-1,0)).getUTCDate();
 const cutoff = new Date(Date.UTC(y,m-2,Math.min(d,lastDay))).toISOString().slice(0,10);
 return clips.filter(c=>c.enabled&&!c.demo&&c.seminarDate&&c.seminarDate>=cutoff&&c.seminarDate<=today);
}
