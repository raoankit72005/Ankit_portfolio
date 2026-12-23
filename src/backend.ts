import { createClient } from '@supabase/supabase-js';
import type { Item } from './data';
const url=import.meta.env.VITE_SUPABASE_URL;
const key=import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
export const client=url&&key ? createClient(url,key) : null;
export function db(){if(!client)throw new Error('Set your Supabase project URL and publishable key first.');return client;}
export async function userId(){const {data,error}=await db().auth.getUser();if(error||!data.user)throw new Error('Please sign in again.');return data.user.id;}
export async function loadWorkspace():Promise<{data:{items:Item[]}|null;revision:number}> {
 const id=await userId();
 const {data,error}=await db().from('research_workspaces').select('data,revision').eq('user_id',id).maybeSingle();
 if(error)throw new Error(error.message);return data??{data:null,revision:0};
}
export async function saveWorkspace(items:Item[],revision:number):Promise<number>{
 const id=await userId();
 if(revision===0){const {error}=await db().from('research_workspaces').upsert({user_id:id,data:{items:[]},revision:0},{onConflict:'user_id',ignoreDuplicates:true});if(error)throw new Error(error.message);}
 const {data,error}=await db().from('research_workspaces').update({data:{items},revision:revision+1}).eq('user_id',id).eq('revision',revision).select('revision').maybeSingle();
 if(error)throw new Error(error.message);if(!data)throw new Error('This workspace changed on another device. Export your draft and reload.');return data.revision;
}
