const loginView=document.getElementById("login-view");
const dashboard=document.getElementById("dashboard-view");
let token=sessionStorage.getItem("toolrentAdminToken")||"";

async function api(url,options={}){
  const response=await fetch(url,{
    ...options,
    headers:{"Content-Type":"application/json",...(token?{Authorization:"Bearer "+token}:{}),...(options.headers||{})}
  });
  const raw=await response.text();
  let data={};
  try{data=raw?JSON.parse(raw):{};}
  catch{throw new Error(`Server JSON qaytarmadi (HTTP ${response.status}). Netlify Functions deploy holatini tekshiring.`);}
  if(!response.ok)throw new Error(data.error||`HTTP ${response.status}`);
  return data;
}
function esc(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function money(v){return new Intl.NumberFormat("uz-UZ").format(Number(v)||0)+" so‘m";}
function toast(msg){const el=document.getElementById("toast");el.textContent=msg;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2400);}
function showLogin(){dashboard.classList.add("hidden");loginView.classList.remove("hidden");}
function showDashboard(){loginView.classList.add("hidden");dashboard.classList.remove("hidden");loadOrders();}

document.getElementById("login-form").addEventListener("submit",async e=>{
  e.preventDefault();
  const form=new FormData(e.currentTarget);
  const error=document.getElementById("login-error");
  const button=e.currentTarget.querySelector("button");
  error.textContent="";button.disabled=true;button.textContent="Kirilmoqda…";
  try{
    const result=await api("/.netlify/functions/admin-login",{method:"POST",body:JSON.stringify({username:form.get("username"),password:form.get("password")})});
    token=result.token;sessionStorage.setItem("toolrentAdminToken",token);showDashboard();
  }catch(err){error.textContent=err.message;}
  finally{button.disabled=false;button.innerHTML='Sign in <span>→</span>';}
});

function renderOrders(orders){
  const box=document.getElementById("admin-orders");
  document.getElementById("stat-total").textContent=orders.length;
  document.getElementById("stat-pending").textContent=orders.filter(o=>o.status==="Kutilmoqda").length;
  document.getElementById("stat-approved").textContent=orders.filter(o=>o.status==="Tasdiqlandi").length;
  document.getElementById("stat-rejected").textContent=orders.filter(o=>o.status==="Rad etildi").length;
  document.getElementById("side-pending").textContent=orders.filter(o=>o.status==="Kutilmoqda").length;
  document.getElementById("orders-count").textContent=orders.length+" records";
  if(!orders.length){box.innerHTML='<div class="empty-state">Hozircha buyurtmalar yo‘q. Yangi buyurtmalar shu yerda ko‘rinadi.</div>';return;}
  box.innerHTML=orders.map(o=>{
    const statusClass=o.status==="Tasdiqlandi"?"approved":o.status==="Rad etildi"?"rejected":"pending";
    const items=(o.items||[]).map(x=>`${esc(x.name)} × ${Number(x.qty)||1}`).join("<br>");
    return `<article class="order-row">
      <div class="customer"><div class="order-id">${esc(o.id)}</div><b>${esc(o.name)}</b><small>${esc(o.phone)}</small></div>
      <div class="rental"><b>${items||"—"}</b><small>${esc(o.date)} · ${Number(o.days)} kun</small></div>
      <div class="amount"><b>${money(o.total)}</b><small>Ijara summasi</small></div>
      <div class="status-actions"><span class="order-status ${statusClass}">${esc(o.status)}</span>
        ${o.status==="Kutilmoqda"?`<div class="action-row"><button class="approve" data-id="${esc(o.id)}" data-status="Tasdiqlandi">✓ Ma’qullash</button><button class="decline" data-id="${esc(o.id)}" data-status="Rad etildi">Rad etish</button></div>`:""}
      </div>
    </article>`;
  }).join("");
}
async function loadOrders(){
  const box=document.getElementById("admin-orders");box.innerHTML='<div class="loading">Buyurtmalar yuklanmoqda…</div>';
  try{const result=await api("/.netlify/functions/admin-orders");renderOrders(result.orders||[]);}
  catch(err){
    box.innerHTML=`<div class="empty-state">${esc(err.message)}</div>`;
    if(/401|qayta tizimga/i.test(err.message)){token="";sessionStorage.removeItem("toolrentAdminToken");showLogin();}
  }
}
document.getElementById("admin-orders").addEventListener("click",async e=>{
  const button=e.target.closest("[data-status]");if(!button)return;
  button.disabled=true;
  try{
    await api("/.netlify/functions/admin-orders",{method:"PATCH",body:JSON.stringify({id:button.dataset.id,status:button.dataset.status})});
    toast("Buyurtma holati yangilandi.");await loadOrders();
  }catch(err){toast(err.message);button.disabled=false;}
});
document.getElementById("refresh-btn").addEventListener("click",loadOrders);
document.getElementById("logout-btn").addEventListener("click",async()=>{
  try{await api("/.netlify/functions/admin-logout",{method:"POST"});}catch{}
  token="";sessionStorage.removeItem("toolrentAdminToken");showLogin();
});
const today=new Date();
document.getElementById("today-label").textContent=today.toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"});
if(token)showDashboard();
