import { createClient, type RealtimeChannel } from '@supabase/supabase-js';
import type { LocalBackupPayload } from '../types';

type Kind = 'orders' | 'kas_keluar' | 'jajan_keluar' | 'reserve_targets';
type Item = { id: string; cloudRevision?: number };
type Row = { owner_id: string; kind: Kind; id: string; payload: Item; revision: number; deleted: boolean };
type Status = 'local' | 'syncing' | 'synced' | 'offline' | 'error';
const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
export const cloudConfigured = Boolean(url && key);
const client = cloudConfigured ? createClient(url, key, { auth: { persistSession: false, autoRefreshToken: true, detectSessionInUrl: false } }) : null;
let owner: string | null = null;
let rows = new Map<string, Row>();
let channel: RealtimeChannel | null = null;
let timer: ReturnType<typeof setInterval> | null = null;
let status: Status = 'local';
let generation = 0;
let request: Promise<void> | null = null;
const listeners = new Set<() => void>();
const statusListeners = new Set<(state: Status, message?: string) => void>();
const keyFor = (kind: Kind, id: string) => `${kind}:${id}`;
const emit = () => listeners.forEach(fn => fn());
function report(next: Status, message?: string) { status = next; statusListeners.forEach(fn => fn(next, message)); }
export function subscribeCloudStatus(fn: (state: Status, message?: string) => void) { statusListeners.add(fn); fn(status); return () => {statusListeners.delete(fn);}; }
export function subscribeCloudChanges(fn: () => void) { listeners.add(fn); return () => {listeners.delete(fn);}; }
export function cloudActive() { return owner !== null; }
function needCloud() { if (!client || !owner) throw new Error('Sesi Cloud tidak aktif. Masuk kembali.'); return { client, owner, generation }; }
export function cloudItems<T>(kind: Kind): T[] { return [...rows.values()].filter(r => r.kind === kind && !r.deleted).map(r => ({...r.payload, cloudRevision:r.revision}) as T); }
export function cleanItem<T extends Item>(item: T): Omit<T,'cloudRevision'> { const { cloudRevision, ...data } = item; return data; }
export function refreshCloud(): Promise<void> {
  if (!owner) return Promise.resolve();
  if (request) return request;
  const session = needCloud();
  const run = async () => {
    try {
      const fresh = new Map<string, Row>();
      for (let start=0;;start+=500) {
        const {data,error}=await session.client.from('markicu_ledger').select('owner_id,kind,id,payload,revision,deleted').eq('owner_id',session.owner).order('kind').order('id').range(start,start+499);
        if(error) throw error;
        if(session.generation!==generation) return;
        for(const row of data as Row[]) fresh.set(keyFor(row.kind,row.id),row);
        if(data.length<500) break;
      }
      if(session.generation!==generation) return;
      // A concurrent realtime event may contain a more recent revision than the fetch.
      for(const [k,row] of rows) if(!fresh.has(k)||fresh.get(k)!.revision<row.revision) fresh.set(k,row);
      rows=fresh; report('synced'); emit();
    } catch(e) { if(session.generation===generation) report(navigator.onLine?'error':'offline','Gagal mengambil data cloud. Data lama tidak dihapus.'); throw e; }
  };
  const promise = run().finally(()=>{if(request===promise) request=null;}); request=promise;return promise;
}
function refreshSafe(){ void refreshCloud().catch(()=>{}); }
export async function loginCloud(email:string,password:string) {
  if(!client) throw new Error('Cloud belum dikonfigurasi untuk deployment ini.');
  const {data,error}=await client.auth.signInWithPassword({email,password});
  if(error||!data.user) throw new Error(error?.message||'Login gagal.');
  owner = data.user.id; generation++; rows.clear(); report('syncing');
  try { await refreshCloud(); } catch { await logoutCloud(); throw new Error('Login berhasil, tetapi data cloud belum dapat dibuka. Coba lagi.'); }
  const current=owner;
  channel=client.channel(`markicu-ledger-${crypto.randomUUID()}`).on('postgres_changes',{event:'*',schema:'public',table:'markicu_ledger',filter:`owner_id=eq.${current}`},event=>{
    if(owner!==current) return;
    const row=event.new as Row;
    if(row?.id && row.owner_id===current) {const k=keyFor(row.kind,row.id); if(!rows.has(k)||rows.get(k)!.revision<=row.revision){rows.set(k,row);emit();}}
    refreshSafe();
  }).subscribe(()=>refreshSafe());
  timer=setInterval(refreshSafe,5000);
  window.addEventListener('online',refreshSafe);
  window.addEventListener('offline',offline);
  return data.user.email || email;
}
function offline(){report('offline','Tidak ada koneksi. Perubahan cloud belum dapat disimpan.');}
export async function logoutCloud(){
  generation++;owner=null;rows.clear();request=null; if(timer){clearInterval(timer);timer=null;}
  window.removeEventListener('online',refreshSafe);window.removeEventListener('offline',offline);
  if(channel&&client){void client.removeChannel(channel);channel=null;}
  report('local'); emit(); if(client) await client.auth.signOut({scope:'local'});
}
async function write(kind:Kind,item:Item,deleted=false){
  const session=needCloud(); const existing=rows.get(keyFor(kind,item.id));
  if(!navigator.onLine) {offline();throw new Error('Offline. Sambungkan internet untuk menyimpan; perubahan belum dicatat.');}
  report('syncing');
  try{
    if(existing?.deleted) throw new Error('Data ini sudah dihapus dari perangkat lain.');
    if(item.cloudRevision!==undefined&&(!existing||item.cloudRevision!==existing.revision)) throw new Error('Data sudah berubah di perangkat lain. Muat ulang lalu ulangi perubahan.');
    const payload=cleanItem(item);
    const result=existing
      ? await session.client.from('markicu_ledger').update({payload,deleted,revision:existing.revision+1}).eq('owner_id',session.owner).eq('kind',kind).eq('id',item.id).eq('revision',existing.revision).select().maybeSingle()
      : deleted ? {data:null,error:{message:'Data tidak ditemukan.'}} : await session.client.from('markicu_ledger').insert({owner_id:session.owner,kind,id:item.id,payload}).select().single();
    if(result.error||!result.data) throw new Error(result.error?.message||'Konflik data. Muat ulang sebelum menyimpan.');
    if(session.generation!==generation) return;
    const row=result.data as Row;rows.set(keyFor(kind,item.id),row);emit();report('synced');refreshSafe();
  }catch(e){const msg=e instanceof Error?e.message:'Gagal menyimpan cloud.';if(session.generation===generation){report('error',msg);refreshSafe();}throw new Error(msg);}
}
export const saveCloudItem=(kind:Kind,item:Item)=>write(kind,item);
export async function deleteCloudItem(kind:Kind,id:string){const old=rows.get(keyFor(kind,id));if(!old||old.deleted)throw new Error('Data tidak ditemukan.');await write(kind,{...old.payload,cloudRevision:old.revision},true);}
export async function importCloud(payload:LocalBackupPayload){
  const session=needCloud(); if(!navigator.onLine)throw new Error('Sambungkan internet sebelum impor.');
  // Never transfer staff PINs/user sessions. Never overwrite existing IDs (including tombstones).
  const objects: {owner_id:string;kind:Kind;id:string;payload:Item}[]=[];
  for(const kind of ['orders','kas_keluar','jajan_keluar','reserve_targets'] as const){
    for(const item of payload[kind]||[]){ if(!item.id||typeof item.id!=='string')throw new Error('Ada ID data tidak valid. Impor dibatalkan.');objects.push({owner_id:session.owner,kind,id:item.id,payload:cleanItem(item)}); }
  }
  const unique=new Map(objects.map(row=>[keyFor(row.kind,row.id),row]));
  if(unique.size>5000)throw new Error('File terlalu besar. Impor maksimal 5.000 catatan sekaligus.');
  if(unique.size===0)return {orders:0,biz:0,prs:0,staff:0,skipped:0};
  report('syncing');
  const {data,error}=await session.client.from('markicu_ledger').upsert([...unique.values()],{onConflict:'owner_id,kind,id',ignoreDuplicates:true}).select('kind,id');
  if(error){report('error','Impor gagal. File sumber tidak diubah.');throw new Error(error.message);}
  const counts={orders:data.filter(r=>r.kind==='orders').length,biz:data.filter(r=>r.kind==='kas_keluar').length,prs:data.filter(r=>r.kind==='jajan_keluar').length,staff:0,skipped:objects.length-data.length};
  try {await refreshCloud();} catch { /* upload succeeded; poll will retry */ }
  return counts;
}
