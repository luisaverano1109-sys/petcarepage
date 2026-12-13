const categories = [
  {name:"Veterinaria",icon:"🩺",description:"Consulta y atención para tu mascota."},
  {name:"Peluquería y baño",icon:"🛁",description:"Higiene y cuidado del pelaje."},
  {name:"Paseadores",icon:"🦮",description:"Paseos y actividad al aire libre."},
  {name:"Cuidado temporal",icon:"🏡",description:"Acompañamiento cuando lo necesitas."},
  {name:"Adiestramiento",icon:"🎾",description:"Aprendizaje y comportamiento."}
];
const providers = [
  {id:1,name:"Veterinaria Huellas",category:"Veterinaria",location:"Cúcuta",zone:"Centro",icon:"🐾",description:"Atención general y orientación para el bienestar de perros y gatos.",services:["Consulta general","Vacunación","Control preventivo"],hours:"Lunes a sábado, 8:00 a. m. – 6:00 p. m.",contact:"Contacto demostrativo"},
  {id:2,name:"Estética Patitas",category:"Peluquería y baño",location:"Cúcuta",zone:"La Riviera",icon:"🫧",description:"Baño, corte y cuidado higiénico para mascotas.",services:["Baño y corte","Cepillado","Limpieza básica"],hours:"Lunes a sábado, 9:00 a. m. – 5:00 p. m.",contact:"Contacto demostrativo"},
  {id:3,name:"Paseos con Luna",category:"Paseadores",location:"Cúcuta",zone:"Caobos",icon:"🦮",description:"Paseos programados y acompañamiento al aire libre.",services:["Paseo individual","Paseo grupal"],hours:"Lunes a domingo, horario por acordar",contact:"Contacto demostrativo"},
  {id:4,name:"Hogar Mascotero",category:"Cuidado temporal",location:"Villa del Rosario",zone:"Centro",icon:"🏡",description:"Cuidado temporal en un ambiente familiar.",services:["Cuidado por día","Alojamiento temporal"],hours:"Con cita previa",contact:"Contacto demostrativo"},
  {id:5,name:"Aprende con Toby",category:"Adiestramiento",location:"Cúcuta",zone:"Prados del Este",icon:"🎾",description:"Acompañamiento básico para hábitos y obediencia.",services:["Obediencia básica","Orientación de comportamiento"],hours:"Lunes a viernes, con cita",contact:"Contacto demostrativo"}
];
const $ = id => document.getElementById(id);
const read = key => {try{return JSON.parse(localStorage.getItem(key))||[]}catch{return []}};
const write = (key,value) => localStorage.setItem(key,JSON.stringify(value));
let selectedProvider = null;
function toast(message){const el=$("toast");el.textContent=message;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2600)}
function fillCategorySelects(){
  ["homeCategory","filterCategory"].forEach(id=>categories.forEach(c=>{const o=document.createElement("option");o.value=c.name;o.textContent=c.name;$(id).appendChild(o)}));
}
function renderCategories(){
  $("categoryGrid").innerHTML=categories.map(c=>`<button class="category-card" data-category="${c.name}"><span class="category-icon">${c.icon}</span><strong>${c.name}</strong><small>${c.description}</small></button>`).join("");
  document.querySelectorAll(".category-card").forEach(btn=>btn.addEventListener("click",()=>{$("filterCategory").value=btn.dataset.category;renderProviders();document.querySelector("#proveedores").scrollIntoView()}));
}
function renderProviders(){
  const name=$("searchName").value.trim().toLowerCase(),cat=$("filterCategory").value,loc=$("filterLocation").value.trim().toLowerCase();
  const list=providers.filter(p=>(!name||p.name.toLowerCase().includes(name))&&(!cat||p.category===cat)&&(!loc||(p.location+" "+p.zone).toLowerCase().includes(loc)));
  $("providerGrid").innerHTML=list.map(p=>`<article class="provider-card"><div class="provider-top"><div class="provider-avatar" aria-hidden="true">${p.icon}</div><div><span class="tag">${p.category}</span><h3>${p.name}</h3><p>📍 ${p.zone}, ${p.location}</p></div></div><div class="provider-meta"><small>${p.description}</small><button class="btn btn-outline" data-profile="${p.id}">Ver perfil</button></div></article>`).join("");
  $("resultCount").textContent=`${list.length} proveedor(es) encontrado(s).`;
  $("noProviders").classList.toggle("hidden",list.length!==0);
  document.querySelectorAll("[data-profile]").forEach(b=>b.addEventListener("click",()=>showProvider(Number(b.dataset.profile))));
}
function showProvider(id){
  selectedProvider=providers.find(p=>p.id===id);const p=selectedProvider;
  $("providerDetail").innerHTML=`<div class="detail-head"><div class="provider-avatar">${p.icon}</div><div><span class="tag">${p.category}</span><h2>${p.name}</h2><p>📍 ${p.zone}, ${p.location}</p></div></div><p>${p.description}</p><div class="detail-list"><div class="detail-box"><strong>Servicios disponibles</strong>${p.services.map(s=>`<small>• ${s}</small>`).join("")}</div><div class="detail-box"><strong>Horarios registrados</strong><small>${p.hours}</small><br><strong>Contacto</strong><small>${p.contact}</small></div></div><button class="btn btn-primary" id="startRequest">Solicitar servicio</button><p class="form-foot">Los datos de proveedores de esta demostración son ilustrativos.</p>`;
  $("providerDialog").showModal();$("startRequest").addEventListener("click",()=>{ $("providerDialog").close();showRequestForm(p);});
}
function showRequestForm(p){
  $("requestContent").innerHTML=`<h2>Solicitar un servicio</h2><p class="modal-sub">Completa los datos para registrar tu solicitud a ${p.name}.</p><form id="requestForm" class="form-stack"><label class="form-field">Nombre del propietario<input name="owner" required maxlength="70" placeholder="Tu nombre"></label><label class="form-field">Nombre de la mascota<input name="pet" required maxlength="50" placeholder="Nombre de tu mascota"></label><label class="form-field">Servicio<select name="service" required>${p.services.map(s=>`<option>${s}</option>`).join("")}</select></label><label class="form-field">Fecha preferida<input name="date" type="date" required min="${new Date().toISOString().slice(0,10)}"></label><label class="form-field">Observaciones<textarea name="notes" maxlength="300" placeholder="Información adicional (opcional)"></textarea></label><button class="btn btn-primary" type="submit">Enviar solicitud</button></form>`;
  $("requestDialog").showModal();
  $("requestForm").addEventListener("submit",e=>{e.preventDefault();const f=new FormData(e.target);const items=read("petcare_requests");items.unshift({id:Date.now(),provider:p.name,providerId:p.id,owner:f.get("owner"),pet:f.get("pet"),service:f.get("service"),date:f.get("date"),notes:f.get("notes"),status:"Pendiente",created:new Date().toLocaleDateString("es-CO")});write("petcare_requests",items);$("requestDialog").close();renderRequests();toast("Tu solicitud se registró correctamente.");$("mis-solicitudes").scrollIntoView();});
}
function renderRequests(){
  const items=read("petcare_requests");
  $("requestList").innerHTML=items.length?items.map(r=>`<article class="request-card"><div><h3>${escapeHtml(r.service)} · ${escapeHtml(r.provider)}</h3><p>Mascota: ${escapeHtml(r.pet)} · Fecha preferida: ${escapeHtml(r.date)} · Registrada: ${escapeHtml(r.created)}</p></div><span class="status ${r.status.toLowerCase()}">${r.status}</span></article>`).join(""):`<div class="empty-state">Todavía no tienes solicitudes. Explora los proveedores y registra tu primera solicitud.</div>`;
}
function escapeHtml(value){return String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function showAuth(type){
  const register=type==="register";
  $("authContent").innerHTML=`<h2>${register?"Crear cuenta PetCare":"Bienvenido nuevamente"}</h2><p class="modal-sub">${register?"Regístrate para organizar el cuidado de tu mascota.":"Ingresa tus datos para continuar."}</p><form id="authForm" class="form-stack">${register?'<label class="form-field">Nombre completo<input name="name" required maxlength="70"></label>':""}<label class="form-field">Correo electrónico<input name="email" type="email" required></label><label class="form-field">Contraseña<input name="password" type="password" minlength="6" required></label>${register?'<label class="form-field">Confirmar contraseña<input name="confirm" type="password" minlength="6" required></label>':""}<button class="btn btn-primary" type="submit">${register?"Crear cuenta":"Iniciar sesión"}</button></form><p class="form-foot">Demostración académica: el acceso se almacena únicamente en este navegador y no sustituye un sistema seguro de autenticación.</p>`;
  $("authDialog").showModal();
  $("authForm").addEventListener("submit",e=>{e.preventDefault();const f=new FormData(e.target),email=f.get("email").trim().toLowerCase();if(register){if(f.get("password")!==f.get("confirm")){toast("Las contraseñas no coinciden.");return}const users=read("petcare_users");if(users.some(u=>u.email===email)){toast("Este correo ya está registrado.");return}users.push({name:f.get("name"),email,password:f.get("password")});write("petcare_users",users);toast("Cuenta de demostración creada.");}else{const user=read("petcare_users").find(u=>u.email===email&&u.password===f.get("password"));if(!user){toast("No encontramos una cuenta con esos datos.");return}write("petcare_session",{name:user.name,email:user.email});toast(`Bienvenido/a, ${user.name}.`)}$("authDialog").close();});
}
$("homeSearch").addEventListener("click",()=>{$("filterCategory").value=$("homeCategory").value;$("filterLocation").value=$("homeLocation").value;renderProviders();$("proveedores").scrollIntoView()});
$("applyFilters").addEventListener("click",renderProviders);
$("clearFilters").addEventListener("click",()=>{$("searchName").value="";$("filterCategory").value="";$("filterLocation").value="";renderProviders()});
$("searchName").addEventListener("input",renderProviders);
$("loginOpen").addEventListener("click",()=>showAuth("login"));
$("registerOpen").addEventListener("click",()=>showAuth("register"));
$("exportRequests").addEventListener("click",()=>{const data=read("petcare_requests");if(!data.length){toast("No hay solicitudes para exportar.");return}const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"});const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="petcare-solicitudes.json";a.click();URL.revokeObjectURL(url);});
$("menuToggle").addEventListener("click",()=>{const nav=$("mainNav"),open=nav.classList.toggle("open");$("menuToggle").setAttribute("aria-expanded",String(open))});
document.querySelectorAll(".main-nav a").forEach(a=>a.addEventListener("click",()=>$("mainNav").classList.remove("open")));
fillCategorySelects();renderCategories();renderProviders();renderRequests();
