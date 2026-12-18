// TOOLRENT — sodda Vanilla JavaScript funksiyalari
const products=[
{id:1,short:"Makita drel HP1630",category:"drill",cat:"Drel / perforator",price:45000,tag:"TOP TANLOV",img:"https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=800&q=80"},
{id:2,short:"Bosch perforator GBH",category:"drill",cat:"Drel / perforator",price:65000,tag:"PROFESSIONAL",img:"https://images.unsplash.com/photo-1581147036324-c1c89c2c8b5c?auto=format&fit=crop&w=800&q=80"},
{id:3,short:"Bolgarka 125 mm",category:"grinder",cat:"Bolgarka",price:35000,tag:"OMMABOP",img:"https://images.unsplash.com/photo-1621905251918-48416bd8575a?auto=format&fit=crop&w=800&q=80"},
{id:4,short:"Beton aralashtirgich",category:"mixer",cat:"Beton uskunalari",price:120000,tag:"KUCHLI",img:"https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=800&q=80"},
{id:5,short:"Benzin generator 3 kW",category:"power",cat:"Generator",price:150000,tag:"ISHONCHLI",img:"https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&w=800&q=80"},
{id:6,short:"Payvandlash apparati",category:"other",cat:"Boshqa uskunalar",price:90000,tag:"USTALAR UCHUN",img:"https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&w=800&q=80"},
{id:7,short:"Lazerli nivelir",category:"other",cat:"O‘lchov uskunalari",price:55000,tag:"ANIQ O‘LCHOV",img:"https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=800&q=80"},
{id:8,short:"Shtroborez",category:"grinder",cat:"Kesish uskunalari",price:85000,tag:"PRO",img:"https://images.unsplash.com/photo-1586864387967-d02ef85d93e8?auto=format&fit=crop&w=800&q=80"},
{id:9,short:"Suv nasosi",category:"other",cat:"Boshqa uskunalar",price:70000,tag:"FOYDALI",img:"https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80"}];
const money=n=>new Intl.NumberFormat("uz-UZ").format(n)+" so‘m";
const getCart=()=>JSON.parse(localStorage.getItem("toolrentCart")||"[]");
function saveCart(cart){localStorage.setItem("toolrentCart",JSON.stringify(cart));updateCount();}
function updateCount(){let count=getCart().reduce((s,x)=>s+x.qty,0);document.querySelectorAll(".cart-count").forEach(x=>x.textContent=count);}
function toast(msg){let box=document.getElementById("toast");if(!box)return;box.textContent=msg;box.classList.add("show");setTimeout(()=>box.classList.remove("show"),2500);}
function card(p){return `<article class="product glass"><div class="product-img"><img src="${p.img}" alt="${p.short}" loading="lazy"><span class="tag">${p.tag}</span></div><div class="product-body"><div class="product-cat">${p.cat}</div><div class="product-title">${p.short}</div><div class="product-bottom"><div class="price"><b>${money(p.price)}</b><small> / kun</small></div><button class="add" data-add="${p.id}">+ Ijaraga</button></div></div></article>`;}
function addItem(id){let cart=getCart(),found=cart.find(x=>x.id===id);if(found)found.qty++;else cart.push({id,qty:1});saveCart(cart);toast("Uskuna ijara ro‘yxatiga qo‘shildi.");}
document.addEventListener("click",e=>{let add=e.target.closest("[data-add]");if(add)addItem(Number(add.dataset.add));let remove=e.target.closest("[data-remove]");if(remove){saveCart(getCart().filter(x=>x.id!==Number(remove.dataset.remove)));renderBooking();}});
document.querySelectorAll(".menu").forEach(b=>b.addEventListener("click",()=>document.querySelector(".header nav")?.classList.toggle("open")));
updateCount();
const featured=document.getElementById("featured-products");if(featured)featured.innerHTML=products.slice(0,3).map(card).join("");

// Katalog qidiruvi, filtr va saralash
const catalog=document.getElementById("catalog-products");
if(catalog){
 let category=new URLSearchParams(location.search).get("category")||"all";
 const search=document.getElementById("search-input"),sort=document.getElementById("sort-select");
 function render(){
  let list=products.filter(p=>(category==="all"||p.category===category)&&p.short.toLowerCase().includes(search.value.toLowerCase()));
  if(sort.value==="low")list.sort((a,b)=>a.price-b.price);if(sort.value==="high")list.sort((a,b)=>b.price-a.price);
  catalog.innerHTML=list.map(card).join("");document.getElementById("result-count").textContent=list.length+" ta uskuna topildi";
  document.getElementById("empty-state").classList.toggle("hidden",list.length>0);
  document.querySelectorAll(".chip").forEach(x=>x.classList.toggle("active",x.dataset.category===category));
 }
 document.querySelectorAll(".chip").forEach(x=>x.addEventListener("click",()=>{category=x.dataset.category;render();}));
 search.addEventListener("input",render);sort.addEventListener("change",render);
 document.getElementById("reset-filters").addEventListener("click",()=>{category="all";search.value="";sort.value="default";render();});
 render();
}

// Ijara: savat, muddat, validatsiya va demo biznes qoidasi
const itemsBox=document.getElementById("booking-items");
function renderBooking(){
 if(!itemsBox)return;let cart=getCart();
 if(!cart.length){itemsBox.innerHTML='<div class="empty-cart">🧰<p>Hozircha tanlangan uskuna yo‘q.</p><a class="btn ghost" href="catalog.html">Katalogga qaytish</a></div>';document.getElementById("booking-total").textContent=money(0);return;}
 itemsBox.innerHTML=cart.map(x=>{let p=products.find(p=>p.id===x.id);return `<div class="booking-item"><img src="${p.img}" alt="${p.short}"><div><b>${p.short}</b><small>${money(p.price)} / kun · Soni: ${x.qty}</small></div><button class="remove" data-remove="${p.id}" aria-label="O‘chirish">×</button></div>`;}).join("");updateTotal();
}
function updateTotal(){let days=Math.max(1,Number(document.getElementById("rental-days")?.value)||1);let sum=getCart().reduce((s,x)=>s+(products.find(p=>p.id===x.id)?.price||0)*x.qty*days,0);let total=document.getElementById("booking-total");if(total)total.textContent=money(sum);}
async function renderOrders(){
 let box=document.getElementById("order-history");if(!box)return;
 let orders=JSON.parse(localStorage.getItem("toolrentMyOrders")||"[]");
 if(!orders.length){box.innerHTML='<p class="muted">Hozircha buyurtmalar mavjud emas.</p>';return;}
 try{
  const params=new URLSearchParams();orders.slice(0,8).forEach(o=>params.append("id",o.id));
  const response=await fetch("/.netlify/functions/orders?"+params.toString());
  const raw=await response.text();const result=raw?JSON.parse(raw):{};
  if(response.ok){const statuses=new Map((result.orders||[]).map(o=>[o.id,o.status]));orders=orders.map(o=>({...o,status:statuses.get(o.id)||o.status}));localStorage.setItem("toolrentMyOrders",JSON.stringify(orders));}
 }catch(error){/* Buyurtmalar ro‘yxati brauzerda saqlangan ma’lumot bilan ham ko‘rsatiladi. */}
 box.innerHTML=orders.slice(0,8).map(o=>`<div class="order-row"><div><b>${o.id}</b><small>${o.date} · ${o.days} kun · ${money(o.total)}</small></div><span class="status ${o.status==="Rad etildi"?"rejected":o.status==="Kutilmoqda"?"pending":""}">${o.status}</span></div>`).join("");
}
if(itemsBox){
 const startDate=document.getElementById("start-date"),days=document.getElementById("rental-days");startDate.min=new Date().toISOString().slice(0,10);
 days.addEventListener("input",updateTotal);
 document.getElementById("booking-form").addEventListener("submit",async e=>{
  e.preventDefault();let cart=getCart();if(!cart.length){toast("Avval katalogdan uskuna tanlang.");return;}
  let form=new FormData(e.currentTarget),count=Number(form.get("days"));if(count<1||count>90){toast("Ijara muddati 1–90 kun bo‘lishi kerak.");return;}
  const submit=e.currentTarget.querySelector('button[type="submit"]');submit.disabled=true;submit.textContent="Yuborilmoqda...";
  const payload={name:form.get("name"),phone:form.get("phone"),date:form.get("startDate"),days:count,note:form.get("note"),items:cart.map(x=>({id:x.id,qty:x.qty}))};
  try{
   const response=await fetch("/.netlify/functions/orders",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
   const raw=await response.text();let result={};try{result=raw?JSON.parse(raw):{};}catch{throw new Error(`Server JSON qaytarmadi (HTTP ${response.status}). Netlify Functions deploy qilinganini tekshiring.`);}
   if(!response.ok)throw new Error(result.error||"Buyurtma yuborilmadi.");
   const order={id:result.order.id,date:payload.date,days:count,total:result.order.total,status:result.order.status};
   const mine=JSON.parse(localStorage.getItem("toolrentMyOrders")||"[]");mine.unshift(order);localStorage.setItem("toolrentMyOrders",JSON.stringify(mine.slice(0,8)));
   saveCart([]);e.currentTarget.reset();days.value=1;toast("Buyurtma yuborildi. Admin tasdig‘ini kuting.");renderBooking();renderOrders();
  }catch(error){toast(error.message||"Buyurtma yuborishda xatolik.");}
  finally{submit.disabled=false;submit.textContent="Buyurtma so‘rovini yuborish →";}
 });
 renderBooking();renderOrders();
}
const contact=document.getElementById("contact-form");if(contact)contact.addEventListener("submit",e=>{e.preventDefault();document.getElementById("contact-feedback").textContent="Rahmat! Xabaringiz demo rejimida qabul qilindi.";contact.reset();});
