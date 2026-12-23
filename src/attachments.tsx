import type { Attachment, Item } from './data';
import {useEffect,useState} from 'react';
import {db,userId} from './backend';
const bucket='research-files';
async function pathFor(id:string){if(!/^[0-9a-f-]{36}$/.test(id))throw Error('Invalid file ID');return (await userId())+'/'+id;}
export async function getAttachmentBlob(id:string){const {data,error}=await db().storage.from(bucket).download(await pathFor(id));if(error||!data)throw Error(error?.message||'File unavailable');return data;}
async function signedUrl(id:string){const {data,error}=await db().storage.from(bucket).createSignedUrl(await pathFor(id),3600);if(error||!data)throw Error(error?.message||'File unavailable');return data.signedUrl;}
export function AttachmentPreview({attachment}:{attachment:Attachment}){const [url,setUrl]=useState(''),[error,setError]=useState(false);useEffect(()=>{let live=true;signedUrl(attachment.id).then(v=>{if(live)setUrl(v)}).catch(()=>{if(live)setError(true)});return()=>{live=false}},[attachment.id]);return url?<a href={url} target='_blank' rel='noreferrer'><img src={url} alt={attachment.name} loading='lazy' onError={()=>{setError(true);setUrl('')}}/></a>:<div className='file-icon'>{error?'Preview unavailable':'Loading image…'}</div>}
export async function downloadAttachment(a:Attachment){const b=await getAttachmentBlob(a.id);const url=URL.createObjectURL(b);const link=document.createElement('a');link.href=url;link.download=a.name;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
const types:Record<string,string>={png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',gif:'image/gif',pdf:'application/pdf',txt:'text/plain',md:'text/plain',tex:'text/plain',py:'text/plain',json:'application/json',ipynb:'application/x-ipynb+json'};
export async function uploadFile(file:Blob,name:string,section?:number):Promise<Attachment>{
 const ext=name.split('.').pop()?.toLowerCase()||'';
 const type=types[ext]||file.type;
 if(file.size<1||file.size>15*1024*1024)throw Error('Choose a file between 1 byte and 15 MB.');
 if(!Object.values(types).includes(type))throw Error('Unsupported file type.');
 const id=crypto.randomUUID();
 const {error}=await db().storage.from(bucket).upload(await pathFor(id),file,{contentType:type,upsert:false});
 if(error)throw Error(error.message);
 return {id,type,size:file.size,name,section};
}
const toData=(b:Blob)=>new Promise<string>((resolve,reject)=>{const f=new FileReader();f.onload=()=>resolve(String(f.result));f.onerror=()=>reject(Error('Could not read file'));f.readAsDataURL(b)});
export async function createBackup(items:Item[]){
 const files:Record<string,string>={};
 for(const a of items.flatMap(i=>i.attachments||[])){
  if(files[a.id])continue;
  files[a.id]=await toData(await getAttachmentBlob(a.id));
 }
 return JSON.stringify({format:'research-studio-v2',items,files},null,2);
}
const strings=(v:any,keys:string[])=>keys.every(k=>typeof v?.[k]==='string');
export async function readBackup(file:File):Promise<Item[]>{
 if(file.size>150*1024*1024)throw Error('Backup exceeds 150 MB.');
 const d=JSON.parse(await file.text());
 if(!Array.isArray(d.items)||!d.items.every((i:any)=>strings(i,['id','title','kind','area','status','review','url','notes','equation','takeaway','task','code','result'])&&Array.isArray(i.sections)&&i.sections.every((s:any)=>strings(s,['title','status','understanding','confusion','equation','takeaway']))&&Array.isArray(i.history)&&i.history.every((v:any)=>typeof v==='string')&&(!i.attachments||Array.isArray(i.attachments)&&i.attachments.every((a:any)=>strings(a,['name','id','type'])))))throw Error('Invalid Research Studio backup.');
 if(new Set(d.items.map((i:Item)=>i.id)).size!==d.items.length)throw Error('Duplicate IDs in backup.');
 const items=d.items as Item[];
 const map=new Map<string,Attachment>();
 for(const i of items)for(const a of i.attachments||[]){
  const data=d.files?.[a.id];
  if(typeof data!=='string'||!/^data:[a-z0-9/+.-]+;base64,/i.test(data))throw Error('Backup missing file '+a.name);
  if(!map.has(a.id)){const raw=atob(data.split(',')[1]);const bytes=Uint8Array.from(raw,c=>c.charCodeAt(0));map.set(a.id,await uploadFile(new Blob([bytes],{type:a.type}),a.name));}
 }
 return items.map(i=>({...i,attachments:(i.attachments||[]).map(a=>({...map.get(a.id)!,section:a.section}))}));
}
