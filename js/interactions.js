// INTERAKCJE: mysz i klawiatura, tryb łączenia, przyciski paska, zapis PNG

// --- interactions ---
SG.bindPointer=function(){var svg=SG.svg,S=SG.S,drag=null,moved=false,pan=null;
 svg.addEventListener('pointerdown',function(e){SG.busy=true;
  var g=e.target.closest('[data-id]');
  if(g){var p=SG.P(+g.dataset.id),q=SG.pt(e);drag={p:p,dx:p.x-q.x,dy:p.y-q.y,before:SG.snap(),ro:!SG.isAdmin()};moved=false;svg.setPointerCapture(e.pointerId);return}
  var ft=e.target.closest('[data-fo]');
  if(ft&&SG.isAdmin()){var fid=+ft.dataset.fo,fd=SG.FO(fid);drag={fo:fid,fd:fd,fx:fd.x,fy:fd.y,q:SG.pt(e),orig:S.p.filter(function(p){return p.f===fid}).map(function(p){return[p,p.x,p.y]}),before:SG.snap()};moved=false;svg.setPointerCapture(e.pointerId);return}
  var l=e.target.closest('[data-e]');
  if(l&&SG.isAdmin()){S.se=+l.dataset.e;S.sel=null;S.sf=null;SG.draw();return}
  pan={cx:e.clientX,cy:e.clientY,s:SG.pt(e),m:false};svg.setPointerCapture(e.pointerId);svg.style.cursor='grabbing'});
 svg.addEventListener('pointermove',function(e){
  if(drag){if(drag.ro)return;var q=SG.pt(e);if(!moved){moved=true;SG.push(drag.before)}
   if(drag.fo){var dx=q.x-drag.q.x,dy=q.y-drag.q.y;if(!drag.orig.length){drag.fd.x=drag.fx+dx;drag.fd.y=drag.fy+dy}drag.orig.forEach(function(o){o[0].x=o[1]+dx;o[0].y=o[2]+dy})}
   else{drag.p.x=q.x+drag.dx;drag.p.y=q.y+drag.dy}
   SG.draw(1);return}
  if(pan){if(!pan.m&&Math.hypot(e.clientX-pan.cx,e.clientY-pan.cy)>4)pan.m=true;if(pan.m){var q2=SG.pt(e);SG.view.x+=pan.s.x-q2.x;SG.view.y+=pan.s.y-q2.y;SG.setView()}}});
 svg.addEventListener('pointercancel',function(){SG.busy=false});
 svg.addEventListener('pointerup',function(){SG.busy=false;setTimeout(function(){if(SG.flushRemote)SG.flushRemote()},0);svg.style.cursor='';
  if(pan){var m=pan.m;pan=null;if(!m&&(S.sel!==null||S.se!==null||S.sf!==null)){SG.linkFrom=null;S.sel=S.se=S.sf=null;SG.draw()}return}
  if(!drag)return;
  if(drag.fo){if(!moved){S.sf=(S.sf===drag.fo?null:drag.fo);S.sel=null;S.se=null}}
  else if(!moved){if(SG.linkMode){var d=drag;drag=null;SG.linkClick(d.p.id);return}S.se=null;S.sf=null;S.sel=(S.sel===drag.p.id?null:drag.p.id)}
  else{var pd=drag.p,tf=null;S.f.forEach(function(f){var g=SG.geo(f,pd.id);if(g&&SG.inside(g.h,pd.x,pd.y))tf=f.id});if(tf!==null&&tf!==pd.f)pd.f=tf}
  drag=null;SG.draw()});
 svg.addEventListener('wheel',function(e){e.preventDefault();SG.zoom(e.deltaY<0?.87:1.15,SG.pt(e))},{passive:false});
 document.addEventListener('keydown',function(e){
  if(e.key==='Escape'&&SG.linkMode)return SG.setLink(false);
  if(!(e.ctrlKey||e.metaKey)||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;
  var k=e.key.toLowerCase();if(k==='z'){e.preventDefault();e.shiftKey?SG.redo():SG.undo()}else if(k==='y'){e.preventDefault();SG.redo()}})};


// --- link-mode ---
SG.linkMode=false;SG.linkFrom=null;
SG.setLink=function(on){var S=SG.S;SG.linkMode=on;SG.linkFrom=null;SG.$('lk').classList.toggle('on',on);SG.$('lk').textContent=on?'🔗 Kliknij dwie osoby…':'🔗 Łącz osoby';S.sel=S.se=S.sf=null;SG.draw()};
SG.linkClick=function(id){var S=SG.S;
 if(SG.linkFrom===null){SG.linkFrom=id;S.sel=id;S.se=null;S.sf=null;SG.draw()}
 else if(SG.linkFrom===id){SG.linkFrom=null;S.sel=null;SG.draw()}
 else{var from=SG.linkFrom;SG.linkFrom=null;SG.connect(from,id)}};


// --- tools ---
SG.bindTools=function(){var $=SG.$;
 $('un').onclick=SG.undo;$('re').onclick=SG.redo;$('zi').onclick=function(){SG.zoom(.8)};$('zo').onclick=function(){SG.zoom(1.25)};
 $('fit').onclick=SG.fit;$('arr').onclick=SG.arrange;$('png').onclick=SG.exportPNG;$('lk').onclick=function(){SG.setLink(!SG.linkMode)}};


// --- export-png ---
SG.exportPNG=function(){var b=SG.bounds();if(!b)return;var pad=110,x=b.x-pad,y=b.y-pad,w=b.w+2*pad,h=b.h+2*pad,c=SG.svg.cloneNode(true);
 c.setAttribute('xmlns','http://www.w3.org/2000/svg');c.setAttribute('viewBox',x+' '+y+' '+w+' '+h);c.setAttribute('width',Math.round(w*2));c.setAttribute('height',Math.round(h*2));c.removeAttribute('style');
 c.insertAdjacentHTML('afterbegin','<defs>'+SG.$('defs').innerHTML+'</defs><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="#06050f"/>');
 var im=new Image(),u=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(c)],{type:'image/svg+xml'}));
 im.onload=function(){var cv=document.createElement('canvas');cv.width=Math.round(w*2);cv.height=Math.round(h*2);cv.getContext('2d').drawImage(im,0,0);var a=document.createElement('a');a.download='socjogram.png';a.href=cv.toDataURL('image/png');a.click();URL.revokeObjectURL(u)};im.src=u};
