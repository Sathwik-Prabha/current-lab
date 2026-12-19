import test from 'node:test';
import assert from 'node:assert/strict';
import {positionAt,tangentAt,advanceTime,clampSpeed,patterns} from '../src/motion.js';
import {readFileSync} from 'node:fs';
test('All motion modes are bounded and finite throughout the cycle',()=>{
 for(const pattern of patterns)for(let i=0;i<720;i++){
  const p=positionAt(pattern,i*Math.PI/360);
  assert.equal(p.length,3);assert.ok(p.every(v=>Number.isFinite(v)&&Math.abs(v)<=2));
  assert.ok(tangentAt(pattern,i*Math.PI/360).every(Number.isFinite));
 }
});
test('Each path is periodic',()=>{
 for(const p of patterns)positionAt(p,1.3).forEach((x,i)=>assert.ok(Math.abs(x-positionAt(p,1.3+2*Math.PI)[i])<1e-10));
});
test('Modes have distinct positions',()=>assert.equal(new Set(patterns.map(p=>positionAt(p,1.7).join(','))).size,3));
test('Speed is finite and constrained',()=>{
 assert.equal(clampSpeed(NaN),1);assert.equal(clampSpeed(-100),.25);assert.equal(clampSpeed(100),2);assert.equal(clampSpeed('1.5'),1.5);
});
test('Time update caps frame gaps and rejects invalid inputs',()=>{
 assert.equal(advanceTime(0,200,1),.05*.7);assert.equal(advanceTime(1,-4,2),1);assert.equal(advanceTime(2,NaN,1),2);
});
test('Static interface has labelled controls and no email or remote script',()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 for(const id of ['motion','speed','scene','fish-color','view'])assert.match(html,new RegExp('for="'+id+'"'));
 assert.doesNotMatch(html,/type="email"|https?:\/\//);
});
