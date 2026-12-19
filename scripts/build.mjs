import {cpSync,mkdirSync,rmSync} from 'node:fs';
import {resolve} from 'node:path';
const root=resolve(import.meta.dirname,'..'),dist=resolve(root,'dist');
rmSync(dist,{recursive:true,force:true});mkdirSync(resolve(dist,'vendor'),{recursive:true});
for(const name of ['index.html','styles.css','LICENSE','src'])cpSync(resolve(root,name),resolve(dist,name),{recursive:true});
for(const name of ['three.module.js','three.core.js'])cpSync(resolve(root,'node_modules/three/build',name),resolve(dist,'vendor',name));
cpSync(resolve(root,'node_modules/three/LICENSE'),resolve(dist,'vendor/LICENSE-three.txt'));
console.log('Static build ready in dist/');
