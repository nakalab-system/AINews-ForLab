import {test} from 'node:test';
import assert from 'node:assert/strict';
import {recentClips} from '../lib/playlist.mjs';
const clip=(id,seminarDate,extra={})=>({id,seminarDate,enabled:true,demo:false,...extra});
test('Tokyo calendar month includes boundary and excludes old, future, demo and undated clips',()=>{
const clips=[clip('edge','2026-11-10'),clip('old','2026-11-09'),clip('today','2026-12-10'),clip('future','2026-12-11'),clip('demo','2026-12-10',{demo:true}),clip('off','2026-12-10',{enabled:false}),clip('undated')];
assert.deepEqual(recentClips(clips,new Date('2026-12-09T16:00:00Z')).map(c=>c.id),['edge','today']);
});
test('month end clamps to last day of previous month',()=>{assert.deepEqual(recentClips([clip('edge','2026-02-28'),clip('old','2026-02-27')],new Date('2026-03-31T03:00:00Z')).map(c=>c.id),['edge'])});
