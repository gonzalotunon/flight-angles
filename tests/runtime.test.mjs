import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {webcrypto} from 'node:crypto';
const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');

test('frame loop has one scheduled callback, cancels even frame zero and resumes once',()=>{
 const queue=new Map();let id=0,draws=0;const ctx={requestAnimationFrame:fn=>{queue.set(id,fn);return id++;},cancelAnimationFrame:key=>queue.delete(key)};
 runInNewContext(read('src/runtime/frame-loop.js'),ctx);const loop=ctx.FlightAnglesFrameLoop.create(()=>draws++);
 loop.setActive(true);loop.setActive(true);assert.equal(queue.size,1);loop.setActive(false);assert.equal(queue.size,0);
 loop.setActive(true);const [key,fn]=[...queue][0];queue.delete(key);fn(10);assert.equal(draws,1);assert.equal(queue.size,1);
 loop.setActive(false);assert.equal(queue.size,0);assert.equal(draws,1);
});
test('a frame callback can stop itself without leaving a background loop',()=>{
 const queue=[];const ctx={requestAnimationFrame:fn=>{queue.push(fn);return queue.length;},cancelAnimationFrame(){}};
 runInNewContext(read('src/runtime/frame-loop.js'),ctx);const loop=ctx.FlightAnglesFrameLoop.create(()=>loop.setActive(false));loop.setActive(true);queue.shift()(0);assert.equal(queue.length,0);
});
test('reactivating inside a frame cannot create duplicate loops and errors cancel queued work',()=>{
 const queue=new Map();let id=0,fail=false;const ctx={requestAnimationFrame:fn=>{queue.set(id,fn);return id++;},cancelAnimationFrame:key=>queue.delete(key)};
 runInNewContext(read('src/runtime/frame-loop.js'),ctx);const loop=ctx.FlightAnglesFrameLoop.create(()=>{loop.setActive(true);if(fail)throw Error('draw failed');});loop.setActive(true);
 let [key,fn]=[...queue][0];queue.delete(key);fn(0);assert.equal(queue.size,1);
 fail=true;[key,fn]=[...queue][0];queue.delete(key);assert.throws(()=>fn(1),/draw failed/);assert.equal(queue.size,0);
});
function library(initial=null){let raw=initial;const storage={getItem:()=>raw,setItem:(_key,value)=>{raw=value;}};const ctx={crypto:webcrypto};runInNewContext(read('src/shell/scene-library.js'),ctx);return {api:ctx.FlightAnglesSceneLibrary.create(storage),raw:()=>raw,storage};}
test('scene library preserves damaged files and failed writes rather than silently replacing them',()=>{
 for(const raw of ['broken','{}','[{"id":"bad","name":"x","scene":null}]']){const l=library(raw);assert.throws(()=>l.api.save('Nueva',{angles:{}}));assert.throws(()=>l.api.remove('bad'));assert.equal(l.raw(),raw);}
 const l=library();l.api.save('Anterior',{angles:{phi:40}});const before=l.raw();l.storage.setItem=()=>{throw Error('quota');};assert.throws(()=>l.api.save('Otra',{angles:{}}));assert.throws(()=>l.api.remove(JSON.parse(before)[0].id));assert.equal(l.raw(),before);
});
test('scene library retains existing entries and creates distinct IDs and a bounded collection',()=>{
 const l=library('[{"id":"legacy","name":"Guardada","scene":{"angles":{"phi":40}},"extra":"keep"}]');const one=l.api.save(' Uno ',{angles:{phi:10}}),two=l.api.save('Dos',{angles:{phi:20}});assert.notEqual(one,two);assert.equal(l.api.list().find(r=>r.id==='legacy').extra,'keep');l.api.remove(one);assert.equal(l.api.list().length,2);
 for(let i=2;i<30;i++)l.api.save('Escena '+i,{angles:{}});const before=l.raw();assert.throws(()=>l.api.save('Límite',{angles:{}}),/30/);assert.equal(l.raw(),before);
});
