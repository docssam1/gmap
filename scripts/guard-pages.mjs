// Run only on the disposable Pages artifact. Never mutate the author's tree.
import {readFileSync,writeFileSync,readdirSync,unlinkSync,existsSync} from 'node:fs';
import {courseLinks} from './course-links.mjs';
import {basicPacks} from './basic-packs.mjs';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {gzipSync} from 'node:zlib';
import {createCipheriv,randomBytes} from 'node:crypto';
const root=resolve(process.argv[2]);
const {openCourses}=await import(pathToFileURL(root+'/access-mode.js'));
if(typeof openCourses!=='boolean')throw Error('Missing course access setting');
if(!existsSync(root+'/.disposable-build')||existsSync(root+'/../.git')||!/^[0-9a-f]{64}$/.test(process.env.GMAP_LESSON_KEY)) throw Error('Build folder or material key missing');
unlinkSync(root+'/.disposable-build');
courseLinks(root,process.env.SITE_BASE||'https://gmap.gfieldacademy.net/');
const get=n=>readFileSync(root+'/'+n,'utf8'), put=(n,s)=>writeFileSync(root+'/'+n,s), del=n=>unlinkSync(root+'/'+n);
function protect(path,src){
 // The guest artifact contains only the reviewed learning payload. Do not
 // expose the member key or change Supabase roles to allow guest access.
 if(openCourses){put(path+'.public.bin',gzipSync(src));return}
 const nonce=randomBytes(12);
 const cipher=createCipheriv('aes-256-gcm',Buffer.from(process.env.GMAP_LESSON_KEY,'hex'),nonce);
 cipher.setAAD(Buffer.from(path));
 const ct=Buffer.concat([cipher.update(gzipSync(src)),cipher.final()]);
 const encrypted=Buffer.concat([nonce,cipher.getAuthTag(),ct]);
 if(path==='fields_redraw_data.js'){
   const parts=10, size=Math.ceil(encrypted.length/parts);
   for(let i=0;i<parts;i++)put(path+'.part'+i+'.bin',encrypted.subarray(i*size,(i+1)*size));
 }else put(path+'.bin',encrypted);
}
const {fieldsRows,fieldData}=await import(pathToFileURL(root+'/fields_lessons.js'));
const {fieldPool}=await import(pathToFileURL(root+'/fields_bank.js'));
if(fieldsRows.length!==463)throw Error('Unexpected Basic catalog');
for(const [name,pack] of basicPacks(fieldsRows,fieldData,fieldPool)){
 protect('data/basic-'+name+'.json',JSON.stringify(pack));
}
for(const file of readdirSync(root+'/data',{recursive:true})){
 if(!file.endsWith('.json')) continue;
 const path='data/'+file;
 protect(path,get(path));del(path);
}
del('fields_intro_lessons.js');
for(const path of readFileSync('.gitignore','utf8').split('\n').filter(s=>s.startsWith('site/fields_')&&s.endsWith('.js')&&!s.includes('_intro_')).map(s=>s.slice(5))){
 const src=get(path);
 const names=Array.from(src.matchAll(/^export (?:const|function) (\w+)/gm),m=>m[1]);
 if(!names.length||names.length!==(src.match(/^export /gm)||[]).length)throw Error('Check exports in '+path);
 protect(path,src);
 put(path,"import {openModule} from './private-data.js?v=guest1';\nexport const {"+names.join(',')+"}=await openModule('"+path+"');\n");
}
let sources=[];
const html=get('pre1031/index.html').replace(/<script src="([^"]+)"><\/script>/g,(_,url)=>{
 const path='pre1031/'+url.split('?')[0];sources.push(get(path));del(path);return '';
});
if(sources.length!==9)throw Error('Check assessment bundle');
protect('pre1031/content.js',sources.join('\n;\n'));
put('pre1031/index.html',html);
put('pre1031/ui.js',get('pre1031/ui.js').replace('await startMembership();',`await startMembership();
import {openText} from '../private-data.js?v=guest1';
const tasks=document.createElement('script');
tasks.textContent=await openText('pre1031/content.js');
document.head.append(tasks);tasks.remove();`));
put('private-data.js',get('private-data.js').replace('const sealed=false','const sealed=true'));
console.log(openCourses?'Public course packs ready':'GMAP learning data protected');
