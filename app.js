const STORAGE_KEY = "nonoria-quests-v1";
const $ = (id) => document.getElementById(id);
const today = () => new Date().toISOString().slice(0,10);
let tasks = loadTasks();
let deferredInstall = null;

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(saved)) return saved;
  } catch (error) { console.warn("Sauvegarde illisible, démarrage avec un grimoire vierge.", error); }
  return [
    {id:crypto.randomUUID(),title:"Réviser les commandes Linux",description:"Revoir les permissions, les processus et les services.",category:"Formation",priority:"high",date:today(),done:false,created:Date.now()},
    {id:crypto.randomUUID(),title:"Documenter une configuration réseau",description:"Noter le plan d'adressage et les tests réalisés.",category:"Réseau",priority:"normal",date:today(),done:false,created:Date.now()},
    {id:crypto.randomUUID(),title:"Faire une sauvegarde de mes fichiers",description:"Vérifier que la copie est exploitable.",category:"Administration système",priority:"normal",date:today(),done:true,created:Date.now()}
  ];
}
function save() { localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)); render(); }
function xpTotal() { return tasks.filter(t=>t.done).length * 25; }
function levelInfo() {
  const xp=xpTotal(), level=Math.floor(xp/100)+1;
  const names=["Gueuse débutante","Écuyère du royaume","Gardienne des grimoires","Chevalière de Nonoria","Légende du royaume"];
  return {xp,level,name:names[Math.min(level-1,names.length-1)],progress:xp%100};
}
function escapeHTML(s="") { return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function formatDate(value) { if(!value) return "Sans échéance"; return new Date(value+"T12:00:00").toLocaleDateString("fr-FR",{day:"2-digit",month:"short"}); }
function taskMarkup(t) {
  return `<article class="task-item ${t.done?"completed":""}">
    <button class="check ${t.done?"done":""}" data-action="toggle" data-id="${t.id}" aria-label="${t.done?"Marquer à faire":"Terminer la quête"}">${t.done?"✓":""}</button>
    <div class="task-info"><strong>${escapeHTML(t.title)}</strong><small>${escapeHTML(t.description||t.category)} · ${formatDate(t.date)}</small></div>
    <span class="tag">${escapeHTML(t.category)}</span>${t.priority==="high"?'<span class="priority">Urgent</span>':""}
    <div class="item-actions"><button class="icon-btn" data-action="edit" data-id="${t.id}" aria-label="Modifier">✎</button><button class="icon-btn" data-action="delete" data-id="${t.id}" aria-label="Supprimer">⌫</button></div>
  </article>`;
}
function renderList(target, list, empty) {
  $(target).innerHTML=list.map(taskMarkup).join("");
  $(empty).style.display=list.length?"none":"block";
}
function render() {
  const done=tasks.filter(t=>t.done).length, total=tasks.length, pct=total?Math.round(done/total*100):0, level=levelInfo();
  $("totalCount").textContent=total-done; $("doneCount").textContent=done; $("xpCount").textContent=level.xp+" XP";
  $("progressText").textContent=pct+"%"; $("progressBar").style.width=pct+"%";
  $("rankName").textContent=level.name; $("xpToNext").textContent=level.xp+" XP accumulés · Niveau "+level.level;
  $("levelBar").style.width=level.progress+"%"; $("levelHint").textContent=(100-level.progress)+" XP avant le prochain rang";
  renderList("homeTaskList",tasks.filter(t=>!t.done).slice(0,5),"emptyHome");
  const q=$("searchInput").value.toLocaleLowerCase("fr"), cat=$("filterCategory").value, status=$("filterStatus").value;
  const filtered=tasks.filter(t=>(t.title+" "+t.description).toLocaleLowerCase("fr").includes(q)&&(cat==="all"||t.category===cat)&&(status==="all"||(status==="done"?t.done:!t.done))).sort((a,b)=>Number(a.done)-Number(b.done));
  renderList("taskList",filtered,"emptyTasks");
  $("statTotal").textContent=total; $("statRate").textContent=pct+"%"; $("statXP").textContent=level.xp;
  const cats=["Formation","Administration système","Réseau","Personnel","Maison"];
  $("categoryStats").innerHTML=cats.map(c=>{const n=tasks.filter(t=>t.category===c).length;return `<div class="cat-row"><span>${escapeHTML(c)}</span><div class="progress"><span style="width:${total?n/total*100:0}%"></span></div><b>${n}</b></div>`}).join("");
}
function toast(message){const el=$("toast");el.textContent=message;el.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove("show"),2300);}
function openDialog(task=null){
  $("taskForm").reset(); $("taskId").value=task?.id||""; $("dialogTitle").textContent=task?"Modifier la quête":"Nouvelle quête";
  $("taskTitle").value=task?.title||""; $("taskDescription").value=task?.description||""; $("taskCategory").value=task?.category||"Formation"; $("taskPriority").value=task?.priority||"normal"; $("taskDate").value=task?.date||today();
  $("taskDialog").showModal(); $("taskTitle").focus();
}
function navigate(view){
  document.querySelectorAll(".view").forEach(v=>v.classList.remove("active"));
  $(view+"View").classList.add("active");
  document.querySelectorAll(".nav-link[data-view]").forEach(b=>b.classList.toggle("active",b.dataset.view===view));
  const titles={home:"Bienvenue au royaume",tasks:"Le registre des quêtes",stats:"Les chroniques du royaume",about:"À propos de Nonoria"};
  $("pageTitle").textContent=titles[view]; $("sidebar").classList.remove("open");
  if(view==="tasks") render();
}
document.querySelectorAll("[data-view]").forEach(b=>b.addEventListener("click",()=>navigate(b.dataset.view)));
document.querySelectorAll("[data-goto]").forEach(b=>b.addEventListener("click",()=>navigate(b.dataset.goto)));
$("heroAdd").addEventListener("click",()=>openDialog()); $("addTaskBtn").addEventListener("click",()=>openDialog());
$("cancelDialog").addEventListener("click",()=>$("taskDialog").close());
$("taskForm").addEventListener("submit",e=>{
  e.preventDefault(); const id=$("taskId").value;
  const data={title:$("taskTitle").value.trim(),description:$("taskDescription").value.trim(),category:$("taskCategory").value,priority:$("taskPriority").value,date:$("taskDate").value};
  if(!data.title)return;
  if(id){tasks=tasks.map(t=>t.id===id?{...t,...data}:t);toast("Quête mise à jour dans le grimoire.");}
  else{tasks.unshift({id:crypto.randomUUID(),...data,done:false,created:Date.now()});toast("Nouvelle quête inscrite !");}
  $("taskDialog").close();save();
});
document.addEventListener("click",e=>{
  const b=e.target.closest("[data-action]");if(!b)return;
  const t=tasks.find(x=>x.id===b.dataset.id);if(!t)return;
  if(b.dataset.action==="toggle"){t.done=!t.done;toast(t.done?"Quête accomplie ! +25 XP":"Quête rouverte.");save();}
  if(b.dataset.action==="edit")openDialog(t);
  if(b.dataset.action==="delete"&&confirm("Abandonner définitivement cette quête ?")){tasks=tasks.filter(x=>x.id!==t.id);save();toast("Quête retirée du grimoire.");}
});
["searchInput","filterCategory","filterStatus"].forEach(id=>$(id).addEventListener("input",render));
$("themeBtn").addEventListener("click",()=>{document.body.classList.toggle("light");localStorage.setItem("nonoria-light",document.body.classList.contains("light")?"1":"0");});
if(localStorage.getItem("nonoria-light")==="1")document.body.classList.add("light");
$("menuBtn").addEventListener("click",()=>$("sidebar").classList.toggle("open"));
$("dateLabel").textContent=new Date().toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long",year:"numeric"}).toLocaleUpperCase("fr-FR");
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredInstall=e;$("installBtn").hidden=false;});
$("installBtn").addEventListener("click",async()=>{if(!deferredInstall)return;deferredInstall.prompt();await deferredInstall.userChoice;deferredInstall=null;$("installBtn").hidden=true;});
if("serviceWorker" in navigator && location.protocol!=="file:")window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(err=>console.warn("Service worker indisponible",err)));
render();
