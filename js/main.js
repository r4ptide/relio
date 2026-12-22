// START: uruchomienie aplikacji i obsługa logowania
(function(){
 SG.buildDefs();SG.bindPanel();SG.bindAdd();SG.bindLegend();SG.bindTools();SG.bindPointer();SG.bindGate();
 SG.renderLegend();SG.draw();
 if(!SG.fbInit()){SG.gateConfig();return}
 SG.auth.onAuthStateChanged(function(u){var c=SG.cloud;c.user=u||null;SG.renderCloudBar();
  if(!u){SG.gateLogin();return}
  var h=SG.cleanCode(location.hash.slice(1));
  if(SG.CODE_RE.test(h)&&!c.code)SG.openSocjogram(h).catch(function(){SG.gateLobby('Nie znaleziono socjogramu o kodzie '+h)});
  else if(!c.code)SG.gateLobby()})})();
