// Ajoute à organisateurs.html : QR de présence + volet « présences réelles » + simulation basée sur les présents.
(function(){
if(typeof API_URL==="undefined"||!API_URL)return;
let D=[],pc="";
const key=()=>{try{return sessionStorage.getItem("ak")||""}catch(e){return""}};
const link=()=>new URL("presence.html?c="+encodeURIComponent(pc),location.href).href;
const tc=document.querySelector("#stats .card");
tc.querySelector(".lbl").textContent="inscrit(s) au total";
tc.insertAdjacentHTML("afterend",'<section class="card" id="prc"><h2>Présences réelles</h2><input id="ps" type="search" placeholder="Rechercher un nom pour confirmer sa présence…" aria-label="Rechercher un donneur" style="width:100%;margin-bottom:6px"><p id="pst" role="status" style="margin:0 0 8px;font-weight:600;color:var(--red);min-height:1.3em"></p><div id="prb"></div></section>');
$("toggle").closest(".card").insertAdjacentHTML("afterend",'<section class="card" id="qrc" hidden><h2>QR code de présence</h2><p class="lbl" style="margin:0 0 12px">À afficher sur place : chaque donneur le scanne pour confirmer sa présence.</p><div style="display:flex;gap:16px;align-items:center;justify-content:center;flex-wrap:wrap"><div id="qrs" style="background:#fff;padding:10px;border-radius:10px;min-width:60px;min-height:60px"></div><div class="btns" style="flex-direction:column"><button class="primary" id="qrBig" type="button">Afficher en grand</button><button id="qrCp" type="button">Copier le lien</button></div></div><p id="qrl" class="lbl" style="word-break:break-all;font-size:.85rem;text-align:center;margin:10px 0 0"></p></section>');
document.querySelector("#sim h2").textContent="Simulation : cœurs remplis par les présences confirmées";
function qr(el,size){el.innerHTML="";if(window.QRCode&&pc)new QRCode(el,{text:link(),width:size,height:size,correctLevel:QRCode.CorrectLevel.M})}
function qrDraw(){$("qrc").hidden=!pc;if(!pc)return;$("qrl").textContent=link();qr($("qrs"),180)}
$("qrBig").onclick=()=>{const o=document.createElement("div");o.className="ov";const s=Math.min(innerWidth-80,innerHeight-220,420);
o.innerHTML='<div class="thx"><h3>Scannez pour confirmer</h3><div id="qrb" style="background:#fff;padding:14px;border-radius:12px;display:inline-block"></div><p style="margin-top:12px">Don de sang · EMI Khayr</p><button class="primary" type="button">Fermer</button></div>';
document.body.appendChild(o);qr(o.querySelector("#qrb"),Math.max(160,s));
o.onclick=e=>{if(e.target===o||e.target.tagName==="BUTTON")o.remove()}};
$("qrCp").onclick=async()=>{try{await navigator.clipboard.writeText(link());$("qrCp").textContent="Lien copié ✓"}catch(e){$("qrCp").textContent="Copie impossible"}setTimeout(()=>{$("qrCp").textContent="Copier le lien"},2000)};
const s=document.createElement("script");s.src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js";s.onload=qrDraw;document.head.appendChild(s);
const row=(l,f)=>{const a=D.filter(f),b=a.filter(d=>d.present).length;return"<tr><td>"+l+"</td><td>"+a.length+"</td><td><b>"+b+"</b></td></tr>"};
const lst=(t,a,btn)=>'<h3 style="margin:16px 0 4px;font-size:1.1rem">'+t+" ("+a.length+")</h3>"+(a.length?'<div class="scroll"><table style="min-width:0"><tbody>'+a.map(d=>"<tr><td>"+(d.nom?esc(d.nom):"Anonyme")+'<br><small class="lbl">'+AN[d.annee]+" · "+esc(d.fil)+(d.present?" · arrivé à "+esc(d.present):"")+'</small></td><td style="text-align:right"><button class="pt" data-id="'+esc(d.id)+'" data-v="'+(d.present?0:1)+'">'+btn+"</button></td></tr>").join("")+"</tbody></table></div>":'<p class="lbl" style="margin:4px 0">Personne.</p>');
function draw(){
const qt=($("ps").value||"").split(/\s+/).map(norm).filter(Boolean),mt=d=>!qt.length||qt.every(t=>norm(d.nom||"").includes(t));
const n=D.length,p=D.filter(d=>d.present).length,pct=n?Math.round(p/n*100):0;
$("prb").innerHTML='<div class="years"><div class="y"><b>'+n+"</b><span>Inscrits</span></div><div class=\"y\"><b>"+p+"</b><span>Réellement venus</span></div><div class=\"y\"><b>"+(n-p)+"</b><span>Pas encore venus</span></div></div>"
+'<div class="fil" style="grid-template-columns:90px 1fr 64px"><span>Présence</span><div class="track"><i style="width:'+pct+'%"></i></div><em>'+pct+" %</em></div>"
+'<div class="scroll"><table style="min-width:0"><thead><tr><th>Année / filière</th><th>Inscrits</th><th>Venus</th></tr></thead><tbody>'
+[1,2,3].map(a=>row(AN[a],d=>d.annee===a)).join("")+FILS.map(f=>row(f,d=>d.fil===f)).join("")+"</tbody></table></div>"
+lst("Venus",D.filter(d=>d.present&&mt(d)),"Annuler")+lst("Inscrits, pas encore venus",D.filter(d=>!d.present&&mt(d)),"✓ Confirmer présent")}
$("ps").oninput=draw;
$("prb").onclick=async e=>{const b=e.target.closest(".pt");if(!b)return;b.disabled=true;$("pst").textContent="";
const u=new URL(API_URL);u.searchParams.set("action","setpresent");u.searchParams.set("key",key());u.searchParams.set("id",b.dataset.id);u.searchParams.set("v",b.dataset.v);
try{const j=await (await fetch(u.toString())).json();
$("pst").textContent=j.error?"Code incorrect : reconnectez-vous.":(j.donors&&j.donors.length&&!("present" in j.donors[0]))?"Le script Google n’est pas à jour : redéployez Code.gs (Nouvelle version).":(b.dataset.v==="1"?"Présence confirmée ✓":"Présence annulée")}
catch(err){$("pst").textContent="Échec de l’enregistrement. Vérifiez la connexion et réessayez."}
b.disabled=false};
const sd=simDraw;simDraw=function(a){const all=S.donors,ok={};D.forEach(d=>{if(d.present)ok[d.id]=1});S.donors=all.filter(d=>ok[d.id]);try{sd(a)}finally{S.donors=all}};
const of=window.fetch;
window.fetch=function(){const p=of.apply(this,arguments);
p.then(r=>r.clone().json()).then(j=>{if(!j||!j.donors)return;
D=j.donors.map(d=>({id:String(d.id),nom:String(d.nom||"").trim(),annee:+d.annee,fil:String(d.fil),present:String(d.present||"")}));
if(j.pcode&&j.pcode!==pc){pc=j.pcode;qrDraw()}
draw();if(!$("sim").hidden)simDraw(false)}).catch(()=>{});return p};
draw();
if(key())setTimeout(()=>$("rf").click(),0);
})();
