// EKRANY: logowanie, wybór socjogramu (stwórz / dołącz kodem), okno kodu, pasek konta w nagłówku
SG.gateMode='';
SG.showGate=function(html,modal,mode){var g=SG.$('gate');SG.gateMode=mode||'';g.className='gate'+(modal?' modal':'');g.innerHTML='<div class="gcard">'+html+'<div id="gmsg"></div></div>';g.style.display='grid'};
SG.hideGate=function(){SG.$('gate').style.display='none';SG.gateMode=''};
SG.gateMsg=function(t,ok){var m=SG.$('gmsg');if(m)m.innerHTML=t?'<p class="gmsg'+(ok?' ok':'')+'">'+SG.esc(t)+'</p>':''};
SG.gateConfig=function(){SG.showGate('<h1>Relio</h1><h3>Brak konfiguracji Firebase</h3><p class="mut">Otwórz plik <b>js/firebase-config.js</b> i wklej do niego dane swojego projektu Firebase. Pełna instrukcja jest w pliku <b>README.md</b>.</p><p class="mut">Stronę trzeba uruchomić przez serwer (np. <code>python -m http.server</code> i adres <code>http://localhost:8000</code>), bo logowanie Google nie działa po otwarciu pliku z dysku.</p>',false,'config')};
SG.gateLogin=function(msg){SG.showGate('<h1>Relio</h1><p class="mut">Zaloguj się, aby tworzyć socjogramy i dołączać do nich kodem.</p><button class="btn pri wide" data-g="login">Zaloguj przez Google</button>',false,'login');SG.gateMsg(msg)};
SG.gateLobby=function(msg){var u=SG.cloud.user,rec=SG.getRecent(),loc=SG.readLocal();
 SG.showGate('<div class="gh">'+(u.photoURL?'<img src="'+SG.esc(u.photoURL)+'" alt="">':'')+'<div><b>'+SG.esc(u.displayName||'Użytkownik')+'</b><div class="mut">'+SG.esc(u.email||'')+'</div></div><button data-g="logout">Wyloguj</button></div>'
  +'<div class="gcols"><div class="gbox"><h3>Stwórz nowy</h3><input id="gname" maxlength="40" placeholder="Nazwa socjogramu (opcjonalnie)"><button class="btn pri wide" data-g="create">+ Stwórz socjogram</button>'
  +(loc?'<button class="btn wide" data-g="createlocal">Stwórz z moich lokalnych danych</button>':'')+'<p class="mut">Dostaniesz losowy 6-literowy kod, który później możesz zmienić na własny.</p></div>'
  +'<div class="gbox"><h3>Dołącz kodem</h3><input id="gcode" class="codein" maxlength="6" placeholder="ABCDEF" autocomplete="off"><button class="btn pri wide" data-g="join">Dołącz</button></div></div>'
  +(rec.length?'<h4>Ostatnie socjogramy</h4><div class="chips">'+rec.map(function(r){return'<button class="fchip" style="--c:#00f0ff" data-g="recent" data-code="'+SG.esc(r.code)+'"><b>'+SG.esc(r.code)+'</b> '+SG.esc(r.name||'')+'</button>'}).join('')+'</div>':''),false,'lobby');
 SG.gateMsg(msg)};
SG.gateCode=function(){var c=SG.cloud;
 SG.showGate('<h2>Kod socjogramu</h2><div class="bigcode">'+c.code+'</div><p class="mut">Podaj ten kod znajomym. Po zalogowaniu wpiszą go w polu „Dołącz kodem”.</p><div class="btns"><button data-g="copy">Kopiuj kod</button><button data-g="copylink">Kopiuj link</button></div>'
  +(SG.isOwner()?'<h4>Własny kod (6 liter A–Z)</h4><input id="gcode" class="codein" maxlength="6" placeholder="np. FAMILY" autocomplete="off"><div id="ghint" class="mut">Wpisz 6 liter</div><button class="btn pri wide" data-g="chgcode">Zmień kod</button>':'<p class="mut">Kod może zmienić tylko właściciel socjogramu.</p>')
  +'<button class="btn wide" data-g="cancel">Zamknij</button>',true,'code')};
SG.enterApp=function(code){document.body.classList.add('in-app');document.body.classList.toggle('role-member',!SG.isOwner());try{history.replaceState(null,'','#'+code)}catch(e){}
 SG.addRecent(code,SG.cloud.meta.name);SG.hideGate();SG.renderCloudBar()};
SG.leave=function(){SG.closeSocjogram();SG.resetData();SG.draw();document.body.classList.remove('in-app','role-member');
 try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}SG.renderCloudBar();SG.gateLobby()};
SG.logout=function(){SG.closeSocjogram();SG.resetData();SG.draw();document.body.classList.remove('in-app','role-member');return SG.auth.signOut()};

SG.renderCloudBar=function(){var c=SG.cloud,u=c.user,h='';
 if(u){if(c.code)h+='<button class="codechip" data-cb="code" title="Kliknij, aby skopiować lub zmienić kod"><span>KOD</span><b>'+(c.meta&&c.meta.code||c.code)+'</b></button><span class="sname">'+SG.esc(c.meta?c.meta.name:'')+'</span><span class="role">'+(SG.isOwner()?'Administrator':'Uczestnik')+'</span><span id="cstatus" class="mut">'+SG.esc(c.status)+'</span><button data-cb="leave">Wyjdź</button>';
  h+='<span class="user">'+(u.photoURL?'<img src="'+SG.esc(u.photoURL)+'" alt="">':'')+'<span>'+SG.esc(u.displayName||u.email||'')+'</span><button data-cb="logout">Wyloguj</button></span>'}
 SG.$('cloudbar').innerHTML=h};
SG.toast=function(t){var e=document.createElement('div');e.className='toast';e.textContent=t;document.body.appendChild(e);setTimeout(function(){e.remove()},4500)};
SG.copy=function(t){try{navigator.clipboard.writeText(t);SG.gateMsg('Skopiowano',true)}catch(e){SG.gateMsg(t)}};
SG.bindGate=function(){var g=SG.$('gate'),cb=SG.$('cloudbar');
 cb.addEventListener('click',function(e){var b=e.target.closest('[data-cb]');if(!b)return;var a=b.dataset.cb;if(a==='code')SG.gateCode();else if(a==='leave')SG.leave();else if(a==='logout')SG.logout()});
 g.addEventListener('click',async function(e){var b=e.target.closest('[data-g]');if(!b)return;var a=b.dataset.g,code;
  try{SG.gateMsg('');
   if(a==='login')await SG.login();
   else if(a==='logout')await SG.logout();
   else if(a==='create'||a==='createlocal'){SG.gateMsg('Tworzę…',true);code=await SG.createSocjogram(SG.$('gname').value.trim(),a==='createlocal'?SG.readLocal():null);await SG.openSocjogram(code)}
   else if(a==='join'){code=SG.cleanCode(SG.$('gcode').value);if(!SG.CODE_RE.test(code))throw new Error('Kod musi mieć dokładnie 6 liter (A–Z)');await SG.openSocjogram(code)}
   else if(a==='recent'){code=b.dataset.code;try{await SG.openSocjogram(code)}catch(er){SG.dropRecent(code);throw er}}
   else if(a==='chgcode'){var nc=await SG.changeCode(SG.$('gcode').value);SG.hideGate()}
   else if(a==='copy')SG.copy(SG.cloud.code);
   else if(a==='copylink')SG.copy(location.href.split('#')[0]+'#'+SG.cloud.code);
   else if(a==='cancel')SG.hideGate()}
  catch(err){SG.gateMsg((err&&err.message)||String(err))}});
 g.addEventListener('input',function(e){if(e.target.id!=='gcode')return;e.target.value=SG.cleanCode(e.target.value);
  if(SG.gateMode!=='code')return;var h=SG.$('ghint'),v=e.target.value;clearTimeout(SG.hintT);
  if(v.length<6){h.textContent='Wpisz 6 liter';return}
  if(v===SG.cloud.code){h.textContent='To jest aktualny kod';return}
  h.textContent='Sprawdzam…';
  SG.hintT=setTimeout(function(){SG.checkCode(v).then(function(free){var hh=SG.$('ghint'),cc=SG.$('gcode');if(hh&&cc&&cc.value===v)hh.innerHTML=free?'<span class="okc">✓ Kod jest wolny</span>':'<span class="badc">✗ Kod jest już zajęty</span>'}).catch(function(){})},300)})};
