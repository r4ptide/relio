// MODEL: opinie (a o b), osoby, foldery
SG.setOpinion=function(from,to,t,l){if(from===to)return null;var r=SG.getRel(from,to);
 if(!r){r={id:SG.rid(from,to),a:from,b:to,t:t||'oth',l:l||''};SG.S.r.push(r)}
 else{if(t)r.t=t;if(l!==undefined)r.l=l}
 return r};
SG.removeOpinion=function(from,to){SG.S.r=SG.S.r.filter(function(r){return !(r.a===from&&r.b===to)})};
SG.connect=function(a,b){var S=SG.S;if(!SG.hasLink(a,b)){SG.push();SG.setOpinion(a,b,'oth')}S.se=SG.pk(a,b);S.sel=null;S.sf=null;SG.draw()};

SG.addPerson=function(name,fid){var S=SG.S;fid=fid||0;SG.push();
 var id=S.n++,pos=SG.place(fid);
 S.p.push({id:id,name:name,c:SG.PAL[S.p.length%SG.PAL.length],f:fid,x:pos.x,y:pos.y});
 SG.fresh=id;SG.draw()};
SG.removePerson=function(id){var S=SG.S;SG.push();S.r=S.r.filter(function(r){return r.a!==id&&r.b!==id});S.p=S.p.filter(function(p){return p.id!==id});S.sel=null;S.se=null;SG.draw()};
SG.renamePerson=function(id,name){var p=SG.P(id);if(p&&name&&name!==p.name){SG.push();p.name=name;SG.draw()}};
SG.setPersonFolder=function(id,fid){var p=SG.P(id);if(!p)return;SG.push();p.f=fid;if(fid){var np=SG.place(fid,id);p.x=np.x;p.y=np.y}SG.draw()};

SG.addFolder=function(name){var S=SG.S;SG.push();var id=S.n++,i=S.f.length,pp=SG.place(0);
 S.f.push({id:id,name:name,c:SG.FP[i%SG.FP.length],s:SG.SHAPES[i%SG.SHAPES.length],x:pp.x,y:pp.y});
 S.sf=id;S.sel=null;S.se=null;SG.addSel=id;SG.draw()};
SG.removeFolder=function(id){var S=SG.S;SG.push();S.p.forEach(function(p){if(p.f===id)p.f=0});S.f=S.f.filter(function(f){return f.id!==id});S.sf=null;SG.draw()};
SG.renameFolder=function(id,name){var f=SG.FO(id);if(f&&name&&name!==f.name){SG.push();f.name=name;SG.draw()}};
SG.recolorFolder=function(id,c){var f=SG.FO(id);if(f){SG.push();f.c=c;SG.draw()}};
