// RDZEŃ: konfiguracja, narzędzia, stan danych, historia (cofnij/ponów)
var SG={};
SG.T=[
 {k:'vgood',n:'bardzo dobra',c:'#00ff9c',w:5},
 {k:'good',n:'dobra',c:'#8cff2e',w:3.5},
 {k:'mid',n:'średnia',c:'#ffe600',w:3},
 {k:'neu',n:'neutralna',c:'#19d3ff',w:3},
 {k:'bad',n:'zła',c:'#ff8a00',w:3.5},
 {k:'awful',n:'okropna',c:'#ff2e63',w:5},
 {k:'love',n:'związek',c:'#ff5fd2',w:4},
 {k:'oth',n:'inna',c:'#8b8fa8',w:2}
];
SG.PAL=['#b967ff','#ff3cac','#00f0ff','#4d7cff','#ff9a3c','#39ff14','#ff4ecd','#7df9ff'];
SG.FP=['#00f0ff','#ff3cac','#b967ff','#39ff14','#ff9a3c','#ffe600','#4d7cff','#ff4ecd'];
SG.SHAPES=['hex','oct','dia','pen'];

// --- narzędzia
SG.K=100003;
SG.rid=function(a,b){return a*SG.K+b};                       // id opinii a -> b
SG.pk=function(a,b){return Math.min(a,b)*SG.K+Math.max(a,b)}; // klucz pary (jedna linia na mapie)
SG.pairOf=function(k){return[Math.floor(k/SG.K),k%SG.K]};
SG.$=function(i){return document.getElementById(i)};
SG.esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
SG.P=function(id){return SG.S.p.find(function(x){return x.id===id})};
SG.FO=function(id){return SG.S.f.find(function(x){return x.id===id})};
SG.TY=function(k){return SG.T.find(function(t){return t.k===k})||SG.T[SG.T.length-1]};
SG.col=function(p){return p.c||SG.PAL[p.id%SG.PAL.length]};
SG.shape=function(p){var f=SG.FO(p.f);return f?f.s:'hex'};
SG.getRel=function(a,b){return SG.S.r.find(function(r){return r.a===a&&r.b===b})};
SG.hasLink=function(a,b){return !!(SG.getRel(a,b)||SG.getRel(b,a))};
SG.isAdmin=function(){var c=SG.cloud;return !(c&&c.meta&&c.user)||c.meta.owner===c.user.uid};

// --- stan. r = opinie "a o b" (widoczne tylko tyle, na ile pozwala rola), me = osoba zalogowanego
SG.S={p:[],r:[],f:[],n:1,sel:null,se:null,sf:null,me:null};
SG.hid={};SG.addSel=0;SG.fresh=null;SG.onChange=null;
SG.save=function(){if(SG.onChange)SG.onChange()};
SG.readLocal=function(){var o=null;
 try{var raw=localStorage.getItem('socjogram2');
  if(raw)o=JSON.parse(raw);
  else{var old=localStorage.getItem('socjogram');
   if(old){o=JSON.parse(old);var r=[];(o.r||[]).forEach(function(x){r.push({a:x.a,b:x.b,t:x.t,l:x.l||''});r.push({a:x.b,b:x.a,t:x.t,l:x.l||''})});o.r=r}}
 }catch(e){o=null}
 return o&&o.p&&o.p.length?o:null};
SG.setData=function(o){var S=SG.S;S.p=(o&&o.p)||[];S.r=(o&&o.r)||[];S.f=(o&&o.f)||[];S.n=(o&&o.n)||1;SG.clean()};
SG.setMain=function(o){var S=SG.S;S.p=(o&&o.p)||[];S.f=(o&&o.f)||[];S.n=(o&&o.n)||1;SG.clean()};
SG.resetData=function(){var S=SG.S;SG.setData(null);S.sel=S.se=S.sf=S.me=null;SG.H.length=0;SG.Rd.length=0;SG.hid={};SG.addSel=0};
SG.clean=function(){var S=SG.S,ids={},mx=0,seen={};
 S.p.forEach(function(p){ids[p.id]=1;mx=Math.max(mx,p.id);p.name=String(p.name||'?');if(!isFinite(p.x))p.x=500;if(!isFinite(p.y))p.y=325;p.f=p.f||0});
 S.f.forEach(function(f,i){mx=Math.max(mx,f.id);f.s=f.s||SG.SHAPES[i%SG.SHAPES.length];f.c=f.c||SG.FP[i%SG.FP.length]});
 S.r=S.r.filter(function(r){var k=r.a+'>'+r.b;if(!ids[r.a]||!ids[r.b]||r.a===r.b||seen[k])return false;seen[k]=1;r.id=SG.rid(r.a,r.b);return true});
 S.p.forEach(function(p){if(p.f&&!SG.FO(p.f))p.f=0});
 S.f.forEach(function(f){if(!isFinite(f.x)||!isFinite(f.y)){var m=S.p.filter(function(p){return p.f===f.id});f.x=m.length?m.reduce(function(a,p){return a+p.x},0)/m.length:500;f.y=m.length?m.reduce(function(a,p){return a+p.y},0)/m.length:325}});
 S.n=Math.max(S.n||1,mx+1);
 if(S.sel&&!ids[S.sel])S.sel=null;
 if(S.se){var q=SG.pairOf(S.se);if(!ids[q[0]]||!ids[q[1]]||q[0]===q[1])S.se=null}
 if(S.sf&&!SG.FO(S.sf))S.sf=null;if(S.me&&!ids[S.me])S.me=null};

// --- historia (tylko administrator)
SG.H=[];SG.Rd=[];
SG.snap=function(){var S=SG.S;return JSON.stringify({p:S.p,r:S.r,f:S.f,n:S.n})};
SG.push=function(x){SG.H.push(x||SG.snap());if(SG.H.length>100)SG.H.shift();SG.Rd.length=0};
SG.restore=function(str){var o=JSON.parse(str),S=SG.S;S.p=o.p;S.r=o.r;S.f=o.f||[];S.n=o.n;SG.draw()};
SG.undo=function(){if(!SG.isAdmin()||!SG.H.length)return;SG.Rd.push(SG.snap());SG.restore(SG.H.pop())};
SG.redo=function(){if(!SG.isAdmin()||!SG.Rd.length)return;SG.H.push(SG.snap());SG.restore(SG.Rd.pop())};
