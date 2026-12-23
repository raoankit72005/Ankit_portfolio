import React,{useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import type {Session} from '@supabase/supabase-js';
import {FlaskConical} from 'lucide-react';
import Page from './page';
import {client} from './backend';
import './globals.css';

function App(){
 const [session,setSession]=useState<Session|null>(null),[loading,setLoading]=useState(!!client),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 useEffect(()=>{if(!client)return;const {data}=client.auth.onAuthStateChange((_event,s)=>{setSession(s);setLoading(false)});client.auth.getSession().then(({data,error})=>{if(error)setError(error.message);setSession(data.session);setLoading(false)});return()=>data.subscription.unsubscribe()},[]);
 async function signIn(e:React.FormEvent<HTMLFormElement>){e.preventDefault();if(!client)return;const form=new FormData(e.currentTarget);setBusy(true);setError('');try{const {error}=await client.auth.signInWithPassword({email:String(form.get('email')),password:String(form.get('password'))});if(error)throw error;}catch(e:any){setError(e.message)}finally{setBusy(false)}}
 if(loading)return <div className="auth-wrap"><p>Loading Research Studio…</p></div>;
 if(session)return <Page key={session.user.id} onSignOut={async()=>{if(confirm('Sign out? Make sure all changes are saved first.'))await client?.auth.signOut()}}/>;
 return <div className="auth-wrap"><section className="auth-card"><div className="brand-icon"><FlaskConical size={25}/></div><h1>Research Studio</h1><p>Your private AI/ML research workspace, synced across devices.</p>{!client?<div className="error">Storage is not configured. Follow the README to add your Supabase URL and publishable key, then redeploy.</div>:<form onSubmit={signIn}><label className="field">Email<input required name="email" type="email" autoComplete="email"/></label><label className="field">Password<input required name="password" type="password" autoComplete="current-password"/></label>{error&&<p role="alert" className="error">{error}</p>}<button className="primary" disabled={busy}>{busy?'Signing in…':'Sign in'}</button></form>}</section></div>
}
createRoot(document.getElementById('root')!).render(<App/>);
