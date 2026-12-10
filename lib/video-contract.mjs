export const JOB_ID = /^[a-zA-Z0-9_-]{1,100}$/;
export const STATES = ['queued', 'running', 'succeeded', 'failed'];

export function validateGeneration(value) {
  if (!value || !Array.isArray(value.stories) || value.stories.length < 1 || value.stories.length > 6) {
    throw new Error('承認済みニュースを1〜6件選んでください。');
  }
  const ids = new Set();
  const stories = value.stories.map(s => {
    if (!s || s.status !== 'approved') throw new Error('公開承認済みのニュースのみ生成できます。');
    if (typeof s.id !== 'string' || !s.id || s.id.length > 100 || ids.has(s.id)) throw new Error('ニュースIDが不正または重複しています。');
    ids.add(s.id);
    if (typeof s.title !== 'string' || !s.title.trim() || s.title.length > 120) throw new Error('タイトルは1〜120文字で入力してください。');
    if (typeof s.body !== 'string' || !s.body.trim() || s.body.length > 10000) throw new Error('本文は1〜10000文字で入力してください。');
    return { id: s.id, title: s.title.trim(), body: s.body.trim(), status: 'approved' };
  });
  return { stories, format: 'mp4', language: 'ja' };
}

export function validateJob(value) {
  if (!value || typeof value.id !== 'string' || !JOB_ID.test(value.id) || !STATES.includes(value.status) ||
    typeof value.progress !== 'number' || !Number.isFinite(value.progress) || value.progress < 0 || value.progress > 100 ||
    typeof value.createdAt !== 'string' || !Number.isFinite(Date.parse(value.createdAt))) {
    throw new Error('動画APIから不正なジョブ情報が返されました。');
  }
  return {
    id: value.id, status: value.status, progress: value.progress, createdAt: value.createdAt,
    renderer: value.renderer === 'local-slides' ? 'local-slides' : 'external',
    message: typeof value.message === 'string' ? value.message.slice(0,300) : '',
    error: value.status === 'failed' ? '動画生成に失敗しました。再試行するか、生成サービスのログを確認してください。' : undefined,
  };
}

export function byteRange(header, size) {
  if (!header) return null;
  const match = /^bytes=(\d*)-(\d*)$/.exec(header);
  if (!match || (!match[1] && !match[2])) throw new Error('Invalid range');
  let start = match[1] ? Number(match[1]) : Math.max(0,size - Number(match[2]));
  let end = match[1] && match[2] ? Math.min(Number(match[2]),size - 1) : size - 1;
  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start < 0 || start > end || start >= size) throw new Error('Invalid range');
  return { start, end };
}
