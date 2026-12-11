import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,readFile,writeFile,rm} from 'node:fs/promises';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {createServer} from 'node:net';
import path from 'node:path';
import os from 'node:os';

test('preview reloads build configuration and never mixes assets or publishes a failed build',{timeout:15000},async t=>{
 const root=await mkdtemp(path.join(os.tmpdir(),'flight-angles-preview-test-'));
 let child;
 t.after(async()=>{if(child&&child.exitCode===null){child.kill();await once(child,'exit');}const target=path.resolve(root);assert.equal(path.dirname(target),path.resolve(os.tmpdir()));assert.ok(path.basename(target).startsWith('flight-angles-preview-test-'));await rm(target,{recursive:true,force:true});});
 for(const dir of ['tools','src','vendor','preview','dist'])await mkdir(path.join(root,dir));
 await writeFile(path.join(root,'package.json'),'{"type":"module"}');
 await writeFile(path.join(root,'tools/dev.mjs'),await readFile(new URL('../tools/dev.mjs',import.meta.url)));
 const builder=(id,fail=false)=>`import {writeFile,mkdir} from 'node:fs/promises';import path from 'node:path';export const root=${JSON.stringify(root)};export async function build(){await mkdir(path.join(root,'dist'),{recursive:true});await writeFile(path.join(root,'dist/app.js'),${JSON.stringify('code-'+id)});${fail?"throw Error('fixture failed after writing');":''}const files=['index.html','app.js','app.css'${id==='B'?",'extra.js'":''}];await writeFile(path.join(root,'dist/index.html'),'<html><head><link href="app.css"></head><body>${id==='B'?'<script src="extra.js"></script>':''}<script src="app.js"></script></body></html>');await writeFile(path.join(root,'dist/app.css'),'css-${id}');${id==='B'?"await writeFile(path.join(root,'dist/extra.js'),'dependency-B');":''}return {id:'${id}',version:'test',files};}`;
 await writeFile(path.join(root,'tools/build.mjs'),builder('A'));
 const portServer=createServer();portServer.listen(0,'127.0.0.1');await once(portServer,'listening');const port=portServer.address().port;await new Promise(resolve=>portServer.close(resolve));
 child=spawn(process.execPath,['tools/dev.mjs'],{cwd:root,env:{...process.env,ANGULOS_DE_VUELO_PORT:String(port)},windowsHide:true,stdio:'ignore'});
 const url=`http://127.0.0.1:${port}`;
 async function until(predicate){const end=Date.now()+6000;while(Date.now()<end){try{const status=await(await fetch(url+'/__dev/status')).json();if(predicate(status))return status;}catch{}await new Promise(resolve=>setTimeout(resolve,40));}throw Error('Preview did not reach expected state');}
 await until(s=>s.id==='A');assert.match(await(await fetch(url+'/')).text(),/app\.js\?build=A/);
 await writeFile(path.join(root,'tools/build.mjs'),builder('B'));await until(s=>s.id==='B');
 assert.match(await(await fetch(url+'/')).text(),/extra\.js\?build=B/);
 assert.equal(await(await fetch(url+'/app.js?build=A')).text(),'code-A');assert.equal(await(await fetch(url+'/extra.js?build=B')).text(),'dependency-B');
 await writeFile(path.join(root,'tools/build.mjs'),builder('C',true));const failed=await until(s=>s.error);assert.equal(failed.id,'B');assert.equal(await(await fetch(url+'/app.js')).text(),'code-B');assert.equal(await(await fetch(url+'/app.js?build=B')).text(),'code-B');
 assert.equal((await fetch(url+'/tools/build.mjs')).status,404);assert.equal((await fetch(url+'/src/secret')).status,404);
});
