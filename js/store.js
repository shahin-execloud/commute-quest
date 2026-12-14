/* Commute Quest question store (FR-1.12): AI questions, daily quests, Library records and the copy kept before an
   upgrade live in the phone's own database (IndexedDB), apart from profile data and without the 5 MB limit of the
   older storage. If the database cannot be opened (some private-browsing modes), a small in-memory copy mirrored to
   the older storage is used instead, so the app still works.
   Stores: q = AI questions, quest = daily quests and extra packs, lib = one record per question a person has met,
   bak = each person's data as it was before an upgrade. Every record has k (its key) and pid (the person it belongs to). */
'use strict';
const Store=(()=>{
  const DB='commute-quest',VER=1,NAMES=['q','quest','lib','bak'];
  let dbp=null,mem=null,persistent=true;
  function useMem(){persistent=false;if(mem)return mem;mem={};
    for(const n of NAMES){mem[n]=new Map();try{const a=JSON.parse(localStorage.getItem('cq.db.'+n)||'[]');for(const r of a)mem[n].set(r.k,r)}catch(e){}}
    return mem}
  function mirror(n){try{localStorage.setItem('cq.db.'+n,JSON.stringify([...mem[n].values()]))}catch(e){}}
  function open(){if(dbp)return dbp;
    dbp=new Promise(res=>{let done=false;const fin=v=>{if(!done){done=true;res(v)}};
      try{if(typeof indexedDB==='undefined'||!indexedDB)return fin(null);
        const r=indexedDB.open(DB,VER);
        r.onupgradeneeded=()=>{const d=r.result;for(const n of NAMES)if(!d.objectStoreNames.contains(n)){const s=d.createObjectStore(n,{keyPath:'k'});s.createIndex('pid','pid',{unique:false})}};
        r.onsuccess=()=>fin(r.result);r.onerror=()=>fin(null);r.onblocked=()=>fin(null);
        setTimeout(()=>fin(null),4000);
      }catch(e){fin(null)}}).then(d=>{if(!d)useMem();return d});
    return dbp}
  /* One transaction over several stores: either every write lands or none does (NFR-04). ops = [[store,'put'|'del',recordOrKey],...] */
  async function batch(ops){if(!ops.length)return true;const d=await open();
    if(!d){const touched=new Set();for(const [n,op,v] of ops){if(op==='put')mem[n].set(v.k,v);else mem[n].delete(v);touched.add(n)}touched.forEach(mirror);return true}
    return new Promise((res,rej)=>{let tx;try{tx=d.transaction([...new Set(ops.map(o=>o[0]))],'readwrite')}catch(e){return rej(e)}
      tx.oncomplete=()=>res(true);tx.onerror=()=>rej(tx.error||new Error('write failed'));tx.onabort=()=>rej(tx.error||new Error('write stopped'));
      try{for(const [n,op,v] of ops){const s=tx.objectStore(n);if(op==='put')s.put(v);else s.delete(v)}}catch(e){try{tx.abort()}catch(x){}rej(e)}})}
  const put=(n,rec)=>batch([[n,'put',rec]]);
  const del=(n,k)=>batch([[n,'del',k]]);
  async function get(n,k){const d=await open();if(!d)return mem[n].get(k)||null;
    return new Promise(res=>{try{const r=d.transaction(n).objectStore(n).get(k);r.onsuccess=()=>res(r.result||null);r.onerror=()=>res(null)}catch(e){res(null)}})}
  async function byPid(n,pid){const d=await open();if(!d)return [...mem[n].values()].filter(r=>r.pid===pid);
    return new Promise(res=>{try{const r=d.transaction(n).objectStore(n).index('pid').getAll(pid);r.onsuccess=()=>res(r.result||[]);r.onerror=()=>res([])}catch(e){res([])}})}
  async function wipe(pid){const ops=[];for(const n of NAMES)for(const r of await byPid(n,pid))ops.push([n,'del',r.k]);return batch(ops)}
  /* How full the phone's storage for this app is, 0 to 1, or null when the phone does not say (NFR-08). */
  async function fullness(){try{if(navigator.storage&&navigator.storage.estimate){const e=await navigator.storage.estimate();if(e&&e.quota)return e.usage/e.quota}}catch(e){}return null}
  return{open,batch,put,del,get,byPid,wipe,fullness,isPersistent:()=>persistent,_reset(){dbp=null;mem=null;persistent=true}}
})();
