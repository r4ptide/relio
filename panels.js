// PANELE: legenda, panel szczegółów (administrator / uczestnik), panel dodawania
SG.legendOpen=true;
SG.renderLegend=function(){var o=SG.legendOpen,h='<button class="lg-h" data-lg="toggle"><span>Legenda</span><span>'+(o?'▾':'▸')+'</span></button>';
 if(o)h+='<div class="lg-b">'+SG.T.map(function(t){return'<button class="lg-i'+(SG.hid[t.k]?' off':'')+'" data-k="'+t.k+'"><i class="sw" style="background:'+t.c+';box-shadow:0 0 6px '+t.c+'"></i><span>'+t.n+'</span></button>'}).join('')+'<p class="lg-n">Linia ma dwa kolory: przy każdej osobie widać, co ona myśli o drugiej. Kliknij typ, by go ukryć.</p></div>';
 SG.$('legend').innerHTML=h};
SG.bindLegend=function(){SG.$('legend').addEventListener('click',function(e){var t=e.target.closest('button');if(!t)return;
 if(t.dataset.lg){SG.legendOpen=!SG.legendOpen;SG.renderLegend()}
 else if(t.dataset.k){SG.hid[t.dataset.k]=!SG.hid[t.dataset.k];SG.renderLegend();SG.draw(1)}})};

// --- edytor opinii "from o to": ten sam dla uczestnika i administratora
SG.opEditor=function(from,to,title){var r=SG.getRel(from,to);
 return'<div class="op"><h4>'+SG.esc(title)+'</h4><select data-op="'+from+'>'+to+'"><option value="">— brak opinii —</option>'
  +SG.T.map(function(t){return'<option value="'+t.k+'"'+(r&&r.t===t.k?' selected':'')+'>'+t.n+'</option>'}).join('')+'</select>'
  +'<input data-opl="'+from+'>'+to+'" maxlength="30" placeholder="Opis (opcjonalnie)" value="'+SG.esc(r?r.l:'')+'"'+(r?'':' disabled')+'></div>'};
SG.row=function(attr,color,name,note,arrow){return'<div class="row" '+attr+'><i class="dot" style="color:'+color+'"></i><span class="t"><b>'+SG.esc(name)+'</b> <em>'+note+'</em></span>'+(arrow?'<span class="ar">'+arrow+'</span>':'')+'</div>'};

// --- ekran startowy
SG.panelHome=function(){return SG.isAdmin()?SG.panelAdminHome():SG.panelMemberHome()};
SG.panelAdminHome=function(){var S=SG.S,chip=function(p){return'<button class="ch" data-pp="'+p.id+'" style="--c:'+SG.col(p)+'">'+SG.esc(p.name)+'</button>'},
 card=function(id,name,c,ms){return'<div class="fcard" style="--c:'+c+'"><div class="fh"'+(id?' data-ff="'+id+'"':'')+'>'+SG.esc(name)+' · '+ms.length+'</div><div class="fm">'+(ms.map(chip).join('')||'<span class="mut">pusto</span>')+'</div></div>'},
 free=S.p.filter(function(p){return !p.f}),
 h='<h2>Relio</h2><p class="mut">'+(S.p.length<2?'Dodaj co najmniej dwie osoby w panelu po lewej.':'Jesteś administratorem: widzisz opinie wszystkich o wszystkich. Kliknij osobę, linię albo folder.')+'</p>';
 S.f.forEach(function(f){h+=card(f.id,f.name,f.c,S.p.filter(function(p){return p.f===f.id}))});
 if(free.length)h+=card(0,'Bez folderu','#8b8fa8',free);
 return h+(S.p.length?'<div class="btns"><button data-act="clear">Wyczyść wszystko</button></div>':'')};
SG.panelMemberHome=function(){var S=SG.S,c=SG.cloud,me=SG.P(S.me);
 if(!me){var free=S.p.filter(function(p){return !c.claims[p.id]});
  return'<h2>Kim jesteś?</h2><p class="mut">Wybierz swoją osobę. Dzięki temu określisz, co myślisz o pozostałych. Widzisz tylko własne oceny.</p>'
   +(free.map(function(p){return SG.row('data-claim="'+p.id+'"',SG.col(p),p.name,'to ja','→')}).join('')||'<p class="mut">Brak wolnych osób. Poproś administratora o dodanie Cię do socjogramu.</p>')}
 return'<h2>Cześć, '+SG.esc(me.name)+'</h2><p class="mut">Kliknij osobę na mapie albo na liście i wybierz, co o niej myślisz. Twoje oceny widzisz tylko Ty i administrator.</p><h4>Twoje oceny</h4>'
  +S.p.filter(function(p){return p.id!==me.id}).map(function(p){var r=SG.getRel(me.id,p.id),t=r&&SG.TY(r.t);return SG.row('data-pp="'+p.id+'"',t?t.c:'#4a5266',p.name,t?t.n+(r.l?' · '+SG.esc(r.l):''):'brak oceny','')}).join('')
  +'<div class="btns"><button data-act="unclaim" data-pid="'+me.id+'">To nie ja</button></div>'};

// --- osoba
SG.panelPerson=function(p){return SG.isAdmin()?SG.panelPersonAdmin(p):SG.panelPersonMember(p)};
SG.panelPersonMember=function(p){var S=SG.S;if(!S.me)return SG.panelMemberHome();
 if(p.id===S.me)return'<h2>'+SG.esc(p.name)+' (Ty)</h2><p class="mut">To Ty. Kliknij inną osobę, aby określić, co o niej myślisz.</p><div class="btns"><button data-act="close">Odznacz</button></div>';
 return'<h2 style="color:'+SG.col(p)+'">'+SG.esc(p.name)+'</h2><p class="mut">Ta ocena jest widoczna tylko dla Ciebie i administratora.</p>'+SG.opEditor(S.me,p.id,'Co myślisz o '+p.name)+'<div class="btns"><button data-act="close">Zamknij</button></div>'};
SG.lnkUI=function(p){var o=SG.S.p.filter(function(x){return x.id!==p.id&&!SG.hasLink(p.id,x.id)});
 if(!o.length)return'';
 return'<h4>Połącz ręcznie z</h4><div style="display:flex;gap:8px"><select id="lt">'+o.map(function(x){var f=SG.FO(x.f);return'<option value="'+x.id+'">'+SG.esc(x.name)+(f?' ('+SG.esc(f.name)+')':'')+'</option>'}).join('')+'</select><button data-act="lnk">Połącz</button></div>'};
SG.panelPersonAdmin=function(p){var S=SG.S,cl=SG.cloud.claims[p.id],
 out=S.r.filter(function(r){return r.a===p.id}),inn=S.r.filter(function(r){return r.b===p.id}),
 row=function(r,o){var t=SG.TY(r.t);return SG.row('data-pair="'+SG.pk(r.a,r.b)+'"',t.c,SG.P(o).name,t.n+(r.l?' · '+SG.esc(r.l):''),'')},
 fo='<option value="0">Bez folderu</option>'+S.f.map(function(f){return'<option value="'+f.id+'"'+(f.id===p.f?' selected':'')+'>'+SG.esc(f.name)+'</option>'}).join('');
 return'<h2 style="color:'+SG.col(p)+'">'+SG.esc(p.name)+'</h2>'
  +(cl?'<p class="mut">Konto: <b>'+SG.esc(cl.name||'')+'</b> <button data-act="unclaim" data-pid="'+p.id+'">Odepnij</button></p>':(S.me?'':'<p><button data-act="claim" data-pid="'+p.id+'">To jestem ja</button></p>'))
  +'<label>Imię (Enter zatwierdza)</label><input id="pn" maxlength="30" value="'+SG.esc(p.name)+'"><label>Folder</label><select id="pf">'+fo+'</select>'
  +'<h4>Co '+SG.esc(p.name)+' myśli o innych</h4>'+(out.map(function(r){return row(r,r.b)}).join('')||'<p class="mut">Brak opinii.</p>')
  +'<h4>Co inni myślą o '+SG.esc(p.name)+'</h4>'+(inn.map(function(r){return row(r,r.a)}).join('')||'<p class="mut">Brak opinii.</p>')
  +SG.lnkUI(p)+'<div class="btns"><button data-act="close">Odznacz</button><button data-act="rm">Usuń osobę</button></div>'};

// --- linia między dwiema osobami (administrator)
SG.panelEdge=function(k){var q=SG.pairOf(k),a=SG.P(q[0]),b=SG.P(q[1]),ra=SG.getRel(a.id,b.id),rb=SG.getRel(b.id,a.id),
 ca=ra?SG.TY(ra.t).c:'#8b8fa8',cb=rb?SG.TY(rb.t).c:'#8b8fa8';
 return'<h2>'+SG.esc(a.name)+' ↔ '+SG.esc(b.name)+'</h2><div class="gbar" style="background:linear-gradient(90deg,'+ca+','+cb+')"></div>'
  +'<p class="mut">Jedna linia, dwa kolory: przy '+SG.esc(a.name)+' widać, co ona myśli o '+SG.esc(b.name)+', a przy '+SG.esc(b.name)+' odwrotnie.</p>'
  +SG.opEditor(a.id,b.id,a.name+' o '+b.name)+SG.opEditor(b.id,a.id,b.name+' o '+a.name)
  +'<div class="btns"><button class="pri" data-act="back">Gotowe</button><button data-act="delpair">Usuń obie opinie</button></div>'};

// --- folder (administrator)
SG.panelFolder=function(f){var ms=SG.S.p.filter(function(x){return x.f===f.id});
 return'<h2 style="color:'+f.c+'">'+SG.esc(f.name)+'</h2><label>Nazwa folderu (Enter)</label><input id="fn" maxlength="24" value="'+SG.esc(f.name)+'"><label>Kolor</label><div class="btns" style="margin-top:0">'
  +SG.FP.map(function(c){return'<button data-col="'+c+'" style="background:'+c+';width:28px;height:28px;padding:0;border-radius:50%'+(c===f.c?';outline:2px solid #fff':'')+'"></button>'}).join('')+'</div>'
  +'<h4>Osoby w folderze: '+ms.length+'</h4>'+(ms.map(function(x){return SG.row('data-pp="'+x.id+'"',SG.col(x),x.name,'','')}).join('')||'<p class="mut">Pusto. Wybierz folder przy dodawaniu osoby albo przeciągnij osobę w ten obszar.</p>')
  +'<p class="mut">Przeciągnij nazwę folderu na mapie, by przesunąć całą grupę.</p><div class="btns"><button data-act="close">Zamknij</button><button data-act="fdel">Usuń folder</button></div>'};

SG.renderPanel=function(){var S=SG.S,adm=SG.isAdmin(),p=SG.P(S.sel),f=SG.FO(S.sf),h;
 if(adm&&S.se&&SG.P(SG.pairOf(S.se)[0])&&SG.P(SG.pairOf(S.se)[1]))h=SG.panelEdge(S.se);
 else if(adm&&f)h=SG.panelFolder(f);
 else if(p)h=SG.panelPerson(p);
 else h=SG.panelHome();
 SG.$('panel').innerHTML=h};

// --- zdarzenia panelu
SG.bindPanel=function(){var el=SG.$('panel'),S=SG.S;
 el.addEventListener('click',function(e){var t=e.target,pp=t.closest('[data-pp]'),pr=t.closest('[data-pair]'),ff=t.closest('[data-ff]'),cl=t.closest('[data-claim]'),a=t.dataset.act,fo=SG.FO(S.sf);
  if(cl)SG.claim(+cl.dataset.claim);
  else if(pp){S.sel=+pp.dataset.pp;S.sf=null;S.se=null;SG.draw()}
  else if(ff){S.sf=+ff.dataset.ff;S.sel=null;S.se=null;SG.draw();var b=SG.fr(S.sf,0);if(b)SG.fitTo(b,60)}
  else if(pr){S.se=+pr.dataset.pair;SG.draw()}
  else if(t.dataset.col&&fo)SG.recolorFolder(fo.id,t.dataset.col);
  else if(a==='fdel'&&fo)SG.removeFolder(fo.id);
  else if(a==='lnk'){var v=+SG.$('lt').value;if(v&&S.sel)SG.connect(S.sel,v)}
  else if(a==='claim')SG.claim(+t.dataset.pid);
  else if(a==='unclaim')SG.unclaim(+t.dataset.pid);
  else if(a==='delpair'&&S.se){var q=SG.pairOf(S.se);SG.push();SG.removeOpinion(q[0],q[1]);SG.removeOpinion(q[1],q[0]);S.se=null;SG.draw()}
  else if(a==='back'){S.se=null;SG.draw()}
  else if(a==='close'){S.sel=null;S.se=null;S.sf=null;SG.draw()}
  else if(a==='rm'&&S.sel)SG.removePerson(S.sel);
  else if(a==='clear'){if(t.dataset.ok){SG.push();S.p=[];S.r=[];S.f=[];S.sel=S.se=S.sf=null;SG.draw();SG.fit()}else{t.dataset.ok=1;t.textContent='Na pewno? Kliknij ponownie'}}});
 el.addEventListener('change',function(e){var t=e.target,v=t.value.trim();
  if(t.dataset.op){var m=t.dataset.op.split('>'),from=+m[0],to=+m[1];if(SG.isAdmin())SG.push();
   if(!t.value)SG.removeOpinion(from,to);else SG.setOpinion(from,to,t.value);SG.draw()}
  else if(t.id==='pf')SG.setPersonFolder(S.sel,+t.value);
  else if(t.id==='pn')SG.renamePerson(S.sel,v);
  else if(t.id==='fn')SG.renameFolder(S.sf,v)});
 el.addEventListener('focusin',function(e){if(e.target.dataset.opl&&SG.isAdmin())SG.push()});
 el.addEventListener('input',function(e){var t=e.target;if(t.dataset.opl){var m=t.dataset.opl.split('>');if(SG.getRel(+m[0],+m[1])){SG.setOpinion(+m[0],+m[1],undefined,t.value.trim());SG.draw(1)}}})};

// --- panel dodawania (administrator)
SG.renderAddChips=function(){if(SG.addSel&&!SG.FO(SG.addSel))SG.addSel=0;
 var chip=function(id,name,c,s){return'<button type="button" class="fchip'+(SG.addSel===id?' on':'')+'" data-af="'+id+'" style="--c:'+c+'"><svg width="18" height="18" viewBox="-11 -11 22 22"><polygon points="'+SG.shapePts(s,0,0,9)+'" fill="'+c+'"/></svg>'+SG.esc(name)+'</button>'};
 SG.$('fchips').innerHTML=chip(0,'Bez folderu','#8b8fa8','hex')+SG.S.f.map(function(f){return chip(f.id,f.name,f.c,f.s)}).join('')};
SG.bindAdd=function(){var nm=SG.$('nm'),fn=SG.$('fnm');
 SG.$('fchips').addEventListener('click',function(e){var b=e.target.closest('[data-af]');if(b){SG.addSel=+b.dataset.af;SG.renderAddChips()}});
 var addP=function(){var n=nm.value.trim();if(!n)return;SG.addPerson(n,SG.addSel||0);nm.value='';nm.focus()},
  addF=function(){var n=fn.value.trim();if(!n)return;SG.addFolder(n);fn.value=''};
 SG.$('add').onclick=addP;SG.$('fadd').onclick=addF;
 nm.addEventListener('keydown',function(e){if(e.key==='Enter')addP()});fn.addEventListener('keydown',function(e){if(e.key==='Enter')addF()})};
