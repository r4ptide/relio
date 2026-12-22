// CHMURA: Firebase (logowanie Google), kody, role (administrator / uczestnik), opinie osobno dla każdej osoby.
// kody/{KOD} -> {sid, owner} | socjogramy/{sid} -> osoby i foldery (czyta każdy z kodem, zapisuje tylko administrator)
// socjogramy/{sid}/opinie/p{id} -> opinie osoby {id} (czyta i zapisuje ona sama oraz administrator)
// socjogramy/{sid}/czlonkowie/p{id} -> które konto Google jest którą osobą
SG.cloud={user:null,code:null,sid:null,meta:null,unsubs:[],unsubOp:null,last:'',timer:null,dirty:false,pending:null,switching:false,
 status:'☁ zapisano',claims:{},ops:{},lastOps:{},opsLoaded:false,by:Math.random().toString(36).slice(2)};
SG.CODE_RE=/^[A-Z]{6}$/;
SG.cleanCode=function(s){return String(s||'').toUpperCase().replace(/[^A-Z]/g,'').slice(0,6)};
SG.randCode=function(){var s='';for(var i=0;i<6;i++)s+=String.fromCharCode(65+Math.floor(Math.random()*26));return s};

SG.fbInit=function(){var c=window.SG_FIREBASE_CONFIG;
 if(!window.firebase||!c||!c.apiKey||/WKLEJ/.test(c.apiKey))return false;
 try{firebase.initializeApp(c);SG.auth=firebase.auth();SG.db=firebase.firestore();return true}catch(e){return false}};
SG.kodRef=function(code){return SG.db.collection('kody').doc(code)};
SG.sRef=function(sid){return SG.db.collection('socjogramy').doc(sid)};
SG.opRef=function(sid,pid){return SG.sRef(sid).collection('opinie').doc('p'+pid)};
SG.clRef=function(sid,pid){return SG.sRef(sid).collection('czlonkowie').doc('p'+pid)};
SG.ts=function(){return firebase.firestore.FieldValue.serverTimestamp()};
SG.login=function(){return SG.auth.signInWithPopup(new firebase.auth.GoogleAuthProvider())};
SG.isOwner=function(){return SG.isAdmin()&&!!SG.cloud.meta};

// --- ostatnio otwierane (osobno dla konta, tylko w tej przeglądarce)
SG.recentKey=function(){return 'relio_recent_'+SG.cloud.user.uid};
SG.getRecent=function(){try{return JSON.parse(localStorage.getItem(SG.recentKey()))||[]}catch(e){return[]}};
SG.setRecent=function(l){try{localStorage.setItem(SG.recentKey(),JSON.stringify(l.slice(0,8)))}catch(e){}};
SG.addRecent=function(code,name){SG.setRecent([{code:code,name:name}].concat(SG.getRecent().filter(function(x){return x.code!==code})))};
SG.dropRecent=function(code){SG.setRecent(SG.getRecent().filter(function(x){return x.code!==code}))};

// --- opinie: zapis w częściach, po jednym dokumencie na autora
SG.opsMap=function(rels){var m={};rels.forEach(function(r){(m['p'+r.a]=m['p'+r.a]||[]).push({b:r.b,t:r.t,l:r.l||''})});
 Object.keys(m).forEach(function(k){m[k].sort(function(x,y){return x.b-y.b});m[k]=JSON.stringify(m[k])});return m};
SG.mainStr=function(){var S=SG.S;return JSON.stringify({p:S.p,f:S.f,n:S.n})};
SG.writeOps=async function(sid,rels){var m=SG.opsMap(rels);
 for(var k in m)await SG.opRef(sid,+k.slice(1)).set({rels:m[k],from:k.slice(1),updatedAt:SG.ts(),by:SG.cloud.by})};

// --- kody
SG.checkCode=async function(code){var s=await SG.kodRef(code).get();return !s.exists};
SG.createSocjogram=async function(name,seed){var c=SG.cloud,uid=c.user.uid,
 main=JSON.stringify({p:seed?seed.p:[],f:seed?(seed.f||[]):[],n:seed?seed.n:1});
 for(var i=0;i<12;i++){var code=SG.randCode(),kr=SG.kodRef(code),sref=SG.db.collection('socjogramy').doc(),made=false;
  await SG.db.runTransaction(async function(tx){var s=await tx.get(kr);if(s.exists)return;
   tx.set(kr,{sid:sref.id,owner:uid});
   tx.set(sref,{owner:uid,name:name||'Relio',code:code,data:main,createdAt:SG.ts(),updatedAt:SG.ts(),by:c.by});made=true});
  if(made){if(seed&&seed.r&&seed.r.length)await SG.writeOps(sref.id,seed.r);return code}}
 throw new Error('Nie udało się wylosować wolnego kodu, spróbuj ponownie')};
SG.changeCode=async function(raw){var c=SG.cloud,nc=SG.cleanCode(raw),old=c.code;
 if(!SG.CODE_RE.test(nc))throw new Error('Kod musi mieć dokładnie 6 liter (A–Z)');
 if(nc===old)throw new Error('To jest już aktualny kod');
 await SG.db.runTransaction(async function(tx){
  var n=await tx.get(SG.kodRef(nc));if(n.exists)throw new Error('Kod '+nc+' jest już zajęty');
  var o=await tx.get(SG.kodRef(old));if(!o.exists||o.data().owner!==c.user.uid)throw new Error('Tylko właściciel może zmienić kod');
  tx.set(SG.kodRef(nc),{sid:c.sid,owner:c.user.uid});tx.delete(SG.kodRef(old));tx.update(SG.sRef(c.sid),{code:nc})});
 SG.dropRecent(old);c.code=nc;if(c.meta)c.meta.code=nc;SG.addRecent(nc,c.meta.name);
 try{history.replaceState(null,'','#'+nc)}catch(e){}
 SG.renderCloudBar();return nc};

// --- otwieranie i zamykanie
SG.openSocjogram=async function(code){SG.closeSocjogram();var c=SG.cloud,k=await SG.kodRef(code).get();
 if(!k.exists)throw new Error('Nie ma socjogramu o kodzie '+code);
 c.sid=k.data().sid;c.code=code;var sid=c.sid;
 await new Promise(function(res,rej){var first=true;
  c.unsubs.push(SG.sRef(sid).onSnapshot(function(snap){
   if(!snap.exists){var f=first;first=false;SG.closeSocjogram();
    if(f)rej(new Error('Ten socjogram już nie istnieje'));else{SG.resetData();SG.draw();document.body.classList.remove('in-app','role-member');SG.renderCloudBar();SG.gateLobby('Ten socjogram nie jest już dostępny.')}return}
   var d=snap.data();c.meta={owner:d.owner,name:d.name||'Relio',code:d.code||code};c.code=c.meta.code;
   if(snap.metadata&&snap.metadata.hasPendingWrites)return;
   if(first){first=false;SG.resetData();SG.applyMain(d.data,true);res();return}
   if(d.data===c.last){SG.renderCloudBar();return}
   if(SG.busy){c.pending=d.data;return}
   SG.applyMain(d.data,false);SG.renderCloudBar()},
  function(err){if(first){first=false;SG.closeSocjogram();rej(err)}else SG.setStatus('⚠ '+(err.message||err))}))});
 SG.listenClaims();
 if(SG.isOwner())SG.listenAllOps();
 SG.enterApp(c.code)};
SG.closeSocjogram=function(){var c=SG.cloud;if(c.sid)SG.flushSave();
 c.unsubs.forEach(function(u){u()});c.unsubs=[];if(c.unsubOp)c.unsubOp();c.unsubOp=null;
 c.sid=null;c.code=null;c.meta=null;c.last='';c.pending=null;c.claims={};c.ops={};c.lastOps={};c.opsLoaded=false;c.dirty=false;clearTimeout(c.timer)};
SG.applyMain=function(str,fit){var c=SG.cloud,o=null;try{o=JSON.parse(str||'{}')}catch(e){}
 SG.applyingRemote=true;SG.setMain(o);c.last=str;SG.draw();if(fit)SG.fit();SG.applyingRemote=false};
SG.flushRemote=function(){var c=SG.cloud;if(c.pending!==null&&!SG.busy){var s=c.pending;c.pending=null;if(s!==c.last){SG.applyMain(s,false);SG.renderCloudBar()}}};

// --- opinie: administrator czyta wszystkie, uczestnik tylko swoje
SG.rebuildRels=function(){var c=SG.cloud;
 if(c.dirty&&c.opsLoaded){clearTimeout(c.rt);c.rt=setTimeout(SG.rebuildRels,700);return}
 var r=[];Object.keys(c.ops).forEach(function(k){var list=[];try{list=JSON.parse(c.ops[k])}catch(e){}
  list.forEach(function(x){r.push({a:+k.slice(1),b:x.b,t:x.t,l:x.l||''})})});
 SG.applyingRemote=true;SG.S.r=r;SG.draw();SG.applyingRemote=false;c.lastOps=SG.opsMap(SG.S.r);c.opsLoaded=true;
 if(SG.$('panel'))SG.renderPanel()};
SG.listenAllOps=function(){var c=SG.cloud;
 c.unsubs.push(SG.sRef(c.sid).collection('opinie').onSnapshot(function(qs){if(qs.metadata&&qs.metadata.hasPendingWrites)return;
  c.ops={};qs.forEach(function(d){c.ops[d.id]=d.data().rels||'[]'});SG.rebuildRels()},
  function(err){SG.setStatus('⚠ '+(err.message||err))}))};
SG.listenClaims=function(){var c=SG.cloud;
 c.unsubs.push(SG.sRef(c.sid).collection('czlonkowie').onSnapshot(function(qs){c.claims={};qs.forEach(function(d){c.claims[+d.id.slice(1)]=d.data()});SG.syncMe()},
  function(err){SG.setStatus('⚠ '+(err.message||err))}))};
SG.syncMe=function(){var c=SG.cloud,S=SG.S,me=null;
 Object.keys(c.claims).forEach(function(k){if(c.claims[k].uid===c.user.uid)me=+k});
 var changed=S.me!==me;S.me=me;
 if(!SG.isOwner()&&changed){if(c.unsubOp){c.unsubOp();c.unsubOp=null}c.ops={};c.lastOps={};c.opsLoaded=!me;
  SG.applyingRemote=true;S.r=[];SG.applyingRemote=false;
  if(me)c.unsubOp=SG.opRef(c.sid,me).onSnapshot(function(d){c.ops={};if(d.exists)c.ops['p'+me]=d.data().rels||'[]';SG.rebuildRels()},function(err){SG.setStatus('⚠ '+(err.message||err))})}
 SG.applyingRemote=true;SG.draw();SG.applyingRemote=false};
SG.claim=async function(pid){var c=SG.cloud,u=c.user;
 try{if(SG.S.me)throw new Error('Najpierw odepnij obecną osobę („To nie ja”).');
  if(c.claims[pid]&&c.claims[pid].uid!==u.uid)throw new Error('Ta osoba jest już przypisana do innego konta.');
  await SG.clRef(c.sid,pid).set({uid:u.uid,name:u.displayName||u.email||'',photo:u.photoURL||'',at:SG.ts()})}
 catch(e){SG.toast(e.message||String(e))}};
SG.unclaim=async function(pid){try{await SG.clRef(SG.cloud.sid,pid).delete()}catch(e){SG.toast(e.message||String(e))}};

// --- zapis (opóźniony, tylko faktyczne zmiany)
SG.setStatus=function(t){SG.cloud.status=t;var e=SG.$('cstatus');if(e)e.textContent=t};
SG.onChange=function(){var c=SG.cloud;if(!c.sid||SG.applyingRemote)return;c.dirty=true;clearTimeout(c.timer);c.timer=setTimeout(SG.flushSave,600)};
SG.flushSave=function(){var c=SG.cloud,S=SG.S,ok=function(){SG.setStatus('☁ zapisano')},fail=function(e){SG.setStatus('⚠ nie zapisano: '+(e.message||e))};
 clearTimeout(c.timer);c.dirty=false;if(!c.sid)return;
 if(SG.isOwner()){var s=SG.mainStr();
  if(s!==c.last){var prev=c.last;c.last=s;SG.setStatus('☁ zapisywanie…');SG.sRef(c.sid).update({data:s,updatedAt:SG.ts(),by:c.by}).then(ok).catch(function(e){c.last=prev;fail(e)})}}
 if(!c.opsLoaded)return;
 var cur=SG.opsMap(S.r),keys=SG.isOwner()?Object.keys(cur).concat(Object.keys(c.lastOps)):(S.me?['p'+S.me]:[]);
 keys.filter(function(k,i){return keys.indexOf(k)===i}).forEach(function(k){var v=cur[k]||'[]',old=c.lastOps[k]||'[]';if(v===old)return;c.lastOps[k]=v;
  SG.opRef(c.sid,+k.slice(1)).set({rels:v,from:k.slice(1),updatedAt:SG.ts(),by:c.by}).then(ok).catch(function(e){c.lastOps[k]=old;fail(e)})})};
