import {test} from 'node:test';
import assert from 'node:assert/strict';
import {videoRange} from '../lib/video-range.mjs';
import {redisEnabled} from '../lib/redis.mjs';
test('video responses are capped including open and suffix ranges',()=>{assert.equal(videoRange(null),'bytes=0-1048575');assert.equal(videoRange('bytes=1048576-'),'bytes=1048576-2097151');assert.equal(videoRange('bytes=4-8'),'bytes=4-8');assert.equal(videoRange('bytes=-9999999'),'bytes=-1048576');for(const h of ['bytes=0-1,3-4','bytes=4-2','bytes=-0','garbage'])assert.throws(()=>videoRange(h))});
test('Vercel requires durable storage instead of silently writing local files',()=>{const saved={...process.env};try{process.env.VERCEL='1';delete process.env.UPSTASH_REDIS_REST_URL;delete process.env.KV_REST_API_URL;assert.throws(()=>redisEnabled());process.env.UPSTASH_REDIS_REST_URL='https://example.com';assert.equal(redisEnabled(),true)}finally{process.env=saved}});
