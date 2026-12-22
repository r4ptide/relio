// RYSOWANIE: filtry SVG, strefy folderów, jednokolorowa/dwukolorowa linia, osoby, główna funkcja draw()
// --- defs
SG.buildDefs=function(){var f='filterUnits="userSpaceOnUse" x="-20000" y="-20000" width="40000" height="40000"';
 SG.$('defs').innerHTML='<filter id="glow" '+f+'><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter><filter id="glow2" '+f+'><feGaussianBlur stdDeviation="2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>'};

// --- render-zones ---
SG.zonesSVG=function(){var S=SG.S,h='';
 S.f.forEach(function(f){var g=SG.geo(f,0);if(!g)return;
  var on=!S.sf||S.sf===f.id,sl=S.sf===f.id,n=g.m.length,nm=g.m.map(function(p){return p.name}).join(', '),lab='📁 '+f.name+' · '+n,tw=lab.length*7.6+26;
  if(n){var cx=0,cy=0;g.m.forEach(function(p){cx+=p.x;cy+=p.y});f.x=cx/n;f.y=cy/n}
  var tx=f.x-tw/2,ty=g.top-14,fs=Math.max(22,Math.min(64,g.bb.w/(Math.max(f.name.length,3)*.62)));
  h+='<g opacity="'+(on?1:.25)+'"><radialGradient id="rg'+f.id+'"><stop offset="0" stop-color="'+f.c+'" stop-opacity=".4"/><stop offset="1" stop-color="'+f.c+'" stop-opacity=".1"/></radialGradient>'
   +'<path class="'+(sl?'beat':'mq')+'" d="'+SG.smooth(g.h)+'" fill="url(#rg'+f.id+')" stroke="'+f.c+'" stroke-width="'+(sl?4:2.5)+'"'+(sl?'':' stroke-dasharray="14 8"')+' filter="url(#glow2)" pointer-events="none"/>'
   +'<text x="'+f.x+'" y="'+f.y+'" text-anchor="middle" dominant-baseline="central" font-size="'+fs+'" font-weight="800" fill="'+f.c+'" fill-opacity=".14" pointer-events="none">'+SG.esc(f.name.toUpperCase())+'</text>';
  if(n)h+='<text x="'+f.x+'" y="'+(g.top+30)+'" text-anchor="middle" font-size="11" fill="'+f.c+'" fill-opacity=".85" pointer-events="none">'+SG.esc(nm.length>38?nm.slice(0,37)+'…':nm)+'</text>';
  else h+='<text x="'+f.x+'" y="'+(f.y+52)+'" text-anchor="middle" font-size="12" fill="'+f.c+'" fill-opacity=".8" pointer-events="none">pusto — przeciągnij tu osoby</text>';
  h+='<g data-fo="'+f.id+'" style="cursor:grab"><rect x="'+tx+'" y="'+ty+'" width="'+tw+'" height="26" rx="13" fill="'+f.c+'" style="filter:drop-shadow(0 0 6px '+f.c+')"/><text x="'+f.x+'" y="'+(ty+18)+'" text-anchor="middle" font-size="13" font-weight="700" fill="#0c0a1c" pointer-events="none">'+SG.esc(lab)+'</text></g></g>'});
 return h};


// --- render-edges
// Jedna prosta linia na parę osób. Kolor przy każdej osobie = to, co ONA myśli o drugiej.
SG.edgesSVG=function(){var S=SG.S,adm=SG.isAdmin(),h='',seen={},keys=[],GR='#8b8fa8',short=function(n){return n.length>8?n.slice(0,7)+'…':n};
 S.r.forEach(function(r){var k=SG.pk(r.a,r.b);if(!seen[k]){seen[k]=1;keys.push(k)}});
 if(adm)S.p.forEach(function(a,i){for(var j=i+1;j<S.p.length;j++){var b=S.p[j];if(a.f===b.f){var k=SG.pk(a.id,b.id);if(!seen[k]){seen[k]=1;keys.push(k)}}}});
 keys.forEach(function(k){var q=SG.pairOf(k),a=SG.P(q[0]),b=SG.P(q[1]);if(!a||!b)return;
  var ra=SG.getRel(a.id,b.id),rb=SG.getRel(b.id,a.id),ta=ra&&SG.TY(ra.t),tb=rb&&SG.TY(rb.t);
  if(!((ra&&!SG.hid[ra.t])||(rb&&!SG.hid[rb.t])||(!ra&&!rb&&!SG.hid.oth)))return;
  var ca=ta?ta.c:GR,cb=tb?tb.c:GR;if(!adm){ca=cb=ra?ta.c:tb.c}
  var dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,sx=a.x+ux*42,sy=a.y+uy*42,ex=b.x-ux*42,ey=b.y-uy*42,
   w=Math.max(ta?ta.w:1.5,tb?tb.w:1.5),sel=k===S.se,touch=!!S.sel&&(a.id===S.sel||b.id===S.sel),inF=!!S.sf&&(a.f===S.sf||b.f===S.sf),
   hot=sel||(!S.se&&(touch||inF)),op=S.se?(sel?1:.07):S.sf?(inF?1:.07):S.sel?(touch?1:.07):1,
   lbl=function(r,t,who,f){if(!t&&!sel)return'';var tx=sx+(ex-sx)*f-uy*15,ty=sy+(ey-sy)*f+ux*15;
    if(sel){var txt=short(who.name)+': '+(t?t.n+(r.l?' · '+r.l:''):'brak'),wd=txt.length*6.4+16;
     return'<rect x="'+(tx-wd/2)+'" y="'+(ty-10)+'" width="'+wd+'" height="20" rx="10" fill="'+(t?t.c:GR)+'" pointer-events="none"/><text x="'+tx+'" y="'+(ty+4)+'" text-anchor="middle" font-size="11" font-weight="700" fill="#0c0a1c" pointer-events="none">'+SG.esc(txt)+'</text>'}
    return r.l?'<text x="'+tx+'" y="'+(ty+4)+'" text-anchor="middle" font-size="11" fill="'+t.c+'" stroke="#06050f" stroke-width="4" paint-order="stroke" pointer-events="none">'+SG.esc(r.l)+'</text>':''};
  h+='<g data-e="'+k+'" opacity="'+op+'" style="cursor:pointer"><linearGradient id="gl'+k+'" gradientUnits="userSpaceOnUse" x1="'+sx+'" y1="'+sy+'" x2="'+ex+'" y2="'+ey+'"><stop offset=".12" stop-color="'+ca+'"/><stop offset=".88" stop-color="'+cb+'"/></linearGradient>'
   +'<line class="'+(hot?'flow':'')+(sel?' beat':'')+'" x1="'+sx+'" y1="'+sy+'" x2="'+ex+'" y2="'+ey+'" stroke="url(#gl'+k+')" stroke-width="'+(sel?w+2:w)+'" stroke-linecap="round" filter="url(#glow)"/>'
   +'<line x1="'+sx+'" y1="'+sy+'" x2="'+ex+'" y2="'+ey+'" stroke="transparent" stroke-width="16"/>'
   +(ra?lbl(ra,ta,a,.2):sel?lbl(null,null,a,.2):'')+(rb?lbl(rb,tb,b,.8):sel?lbl(null,null,b,.8):'')+'</g>'});
 return h};

// --- render-nodes
SG.nodesSVG=function(){var S=SG.S,h='',q=S.se?SG.pairOf(S.se):null;
 S.p.forEach(function(p){
  var con=q?(q[0]===p.id||q[1]===p.id):S.sf?p.f===S.sf:S.sel?(p.id===S.sel||S.r.some(function(r){return !SG.hid[r.t]&&((r.a===S.sel&&r.b===p.id)||(r.b===S.sel&&r.a===p.id))})):true,
   c=SG.col(p),x=p.x,y=p.y,s=p.id===S.sel,gf=SG.FO(p.f),sh=SG.shape(p),pts=function(r){return SG.shapePts(sh,x,y,r)},
   nm=p.name.length>8?p.name.slice(0,7)+'…':p.name;
  h+='<g data-id="'+p.id+'" style="cursor:'+(SG.isAdmin()?'grab':'pointer')+'" opacity="'+(con?1:.2)+'">';
  if(gf)h+='<polygon points="'+pts(52)+'" fill="none" stroke="'+gf.c+'" stroke-width="3" stroke-dasharray="3 5" stroke-opacity=".9" stroke-linejoin="round" pointer-events="none"/>';
  if(s)h+='<polygon class="rip" points="'+pts(40)+'" fill="none" stroke="'+c+'" stroke-width="3" filter="url(#glow2)"/><polygon class="rip b" points="'+pts(40)+'" fill="none" stroke="'+c+'" stroke-width="3" filter="url(#glow2)"/>';
  h+='<g class="'+(s?'br':p.id===SG.fresh?'pop':'')+'"><polygon points="'+pts(40)+'" fill="#0c0a1c"/><polygon points="'+pts(40)+'" fill="'+c+'" fill-opacity=".18" stroke="'+c+'" stroke-width="'+(s?5:3.5)+'" stroke-linejoin="round" filter="url(#glow)"/><polygon points="'+pts(31)+'" fill="none" stroke="'+c+'" stroke-opacity=".35" stroke-linejoin="round"/></g>'
   +'<text x="'+x+'" y="'+(y+5)+'" text-anchor="middle" font-size="13" font-weight="700" fill="#fff" pointer-events="none" filter="url(#glow2)">'+SG.esc(nm)+'</text><title>'+SG.esc(p.name)+'</title>';
  if(p.id===S.me)h+='<g pointer-events="none"><rect x="'+(x-16)+'" y="'+(y-80)+'" width="32" height="18" rx="9" fill="#fff"/><text x="'+x+'" y="'+(y-67)+'" text-anchor="middle" font-size="11" font-weight="800" fill="#0c0a1c">TY</text></g>';
  h+='</g>'});
 return h};

// --- draw
SG.draw=function(ns){SG.clean();SG.save();
 SG.svg.innerHTML=SG.zonesSVG()+SG.edgesSVG()+SG.nodesSVG();SG.fresh=null;
 SG.$('un').disabled=!SG.H.length;SG.$('re').disabled=!SG.Rd.length;
 if(!ns){SG.renderPanel();SG.renderAddChips()}};
