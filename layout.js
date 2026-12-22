// UKŁAD: widok (zoom/pan), kształty osób, geometria stref folderów, rozmieszczanie

// --- view ---
SG.svg=document.getElementById('svg');
SG.view={x:0,y:0,w:1000,h:650};
SG.setView=function(){var v=SG.view;if(![v.x,v.y,v.w,v.h].every(isFinite)||v.w<=0)v=SG.view={x:0,y:0,w:1000,h:650};SG.svg.setAttribute('viewBox',v.x+' '+v.y+' '+v.w+' '+v.h)};
SG.pt=function(e){var m=SG.svg.getScreenCTM().inverse(),q=SG.svg.createSVGPoint();q.x=e.clientX;q.y=e.clientY;return q.matrixTransform(m)};
SG.zoom=function(f,q){var v=SG.view;q=q||{x:v.x+v.w/2,y:v.y+v.h/2};var w=Math.max(150,Math.min(8000,v.w*f));f=w/v.w;v.x=q.x-(q.x-v.x)*f;v.y=q.y-(q.y-v.y)*f;v.w*=f;v.h*=f;SG.setView()};
SG.bounds=function(){var p=SG.S.p;if(!p.length)return null;var xs=p.map(function(a){return a.x}),ys=p.map(function(a){return a.y}),x=Math.min.apply(0,xs),y=Math.min.apply(0,ys);return{x:x,y:y,w:Math.max.apply(0,xs)-x,h:Math.max.apply(0,ys)-y}};
SG.fitTo=function(b,pad){var w=Math.max(b.w+2*pad,(b.h+2*pad)*1000/650),h=w*650/1000;SG.view={x:b.x+b.w/2-w/2,y:b.y+b.h/2-h/2,w:w,h:h};SG.setView()};
SG.fit=function(){var b=SG.bounds();if(!b){SG.view={x:0,y:0,w:1000,h:650};SG.setView();return}SG.fitTo(b,70)};


// --- shapes ---
SG.shapePts=function(s,x,y,r){var n={hex:6,oct:8,dia:4,pen:5}[s]||6,rot=({hex:-90,oct:-67.5,dia:-90,pen:-90}[s]||-90)*Math.PI/180,k=s==='dia'?1.18:1,a=[];
 for(var i=0;i<n;i++){var t=rot+i/n*6.2832;a.push((x+Math.cos(t)*r*k).toFixed(1)+','+(y+Math.sin(t)*r*k).toFixed(1))}return a.join(' ')};


// --- geometry ---
SG.geo=function(f,ex){var m=SG.S.p.filter(function(p){return p.f===f.id&&p.id!==ex}),pts=[],i,k,a;
 if(m.length)m.forEach(function(p){for(k=0;k<14;k++){a=k/14*6.2832;pts.push({x:p.x+Math.cos(a)*84,y:p.y+Math.sin(a)*84})}});
 else{if(!isFinite(f.x)||!isFinite(f.y))return null;for(k=0;k<20;k++){a=k/20*6.2832;pts.push({x:f.x+Math.cos(a)*130,y:f.y+Math.sin(a)*130})}}
 pts.sort(function(a,b){return a.x-b.x||a.y-b.y});
 var cr=function(o,a,b){return(a.x-o.x)*(b.y-o.y)-(a.y-o.y)*(b.x-o.x)},lo=[],up=[],p;
 pts.forEach(function(p){while(lo.length>1&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p)});
 for(i=pts.length-1;i>=0;i--){p=pts[i];while(up.length>1&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p)}
 lo.pop();up.pop();var h=lo.concat(up),xs=h.map(function(p){return p.x}),ys=h.map(function(p){return p.y}),x0=Math.min.apply(0,xs),y0=Math.min.apply(0,ys);
 return{h:h,m:m,top:y0,bb:{x:x0,y:y0-40,w:Math.max.apply(0,xs)-x0,h:Math.max.apply(0,ys)-y0+40}}};
SG.smooth=function(h){var n=h.length,mid=function(a,b){return(a.x+b.x)/2+' '+(a.y+b.y)/2},d='M'+mid(h[0],h[1]);for(var i=1;i<=n;i++){var p=h[i%n],q=h[(i+1)%n];d+='Q'+p.x+' '+p.y+' '+mid(p,q)}return d+'Z'};
SG.inside=function(h,x,y){var c=false;for(var i=0,j=h.length-1;i<h.length;j=i++){if((h[i].y>y)!==(h[j].y>y)&&x<(h[j].x-h[i].x)*(y-h[i].y)/(h[j].y-h[i].y)+h[i].x)c=!c}return c};
SG.fr=function(fid,ex){var f=SG.FO(fid),g=f&&SG.geo(f,ex);return g?g.bb:null};


// --- place ---
SG.place=function(fid,ex){var S=SG.S,v=SG.view,r=fid?SG.fr(fid,ex||0):null,x0,y0,x1,y1;
 if(r){x0=r.x-40;y0=r.y;x1=r.x+r.w+40;y1=r.y+r.h+40}else{x0=v.x+90;y0=v.y+90;x1=v.x+v.w-90;y1=v.y+v.h-90}
 var best=null,bd=-1;
 for(var i=0;i<300;i++){var x=x0+Math.random()*(x1-x0),y=y0+Math.random()*(y1-y0),m=1e9;
  S.p.forEach(function(o){if(o.id!==ex)m=Math.min(m,Math.hypot(o.x-x,o.y-y))});
  if(!fid)S.f.forEach(function(f){if(isFinite(f.x)&&!S.p.some(function(p){return p.f===f.id}))m=Math.min(m,Math.hypot(f.x-x,f.y-y)-70)});
  if(!best||m>bd){bd=m;best={x:x,y:y}}}
 return best||{x:(x0+x1)/2,y:(y0+y1)/2}};


// --- arrange ---
SG.arrange=function(){var S=SG.S;if(!S.p.length)return;SG.push();
 var gs=S.f.map(function(f){return S.p.filter(function(p){return p.f===f.id})}).concat([S.p.filter(function(p){return !p.f})]).filter(function(g){return g.length}),
  k=gs.length,rs=gs.map(function(g){return Math.max(g.length>1?100:0,g.length*42)}),Rc=0;
 if(k>1){var tot=rs.reduce(function(a,b){return a+2*b+380},0);Rc=Math.max(tot/6.2832,Math.max.apply(0,rs)+380)}
 var a0=-1.5708;
 gs.forEach(function(g,gi){var arc=k>1?(2*rs[gi]+380)/Rc:0,am=a0+arc/2;a0+=arc;
  var cx=500+(k>1?Math.cos(am)*Rc:0),cy=325+(k>1?Math.sin(am)*Rc:0);
  g.forEach(function(p,i){var a=i/g.length*6.2832-1.5708,rr=g.length>1?rs[gi]:0;p.x=cx+Math.cos(a)*rr;p.y=cy+Math.sin(a)*rr})});
 SG.draw();SG.fit()};
