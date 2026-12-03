(() => {
 const $=s=>document.querySelector(s), read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}}, esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 let products=read("zenya_products",window.ZENYA_DEFAULT_PRODUCTS);
 const orders=read("zenya_orders",[]);
 function renderOrders(){
  $("#adminOrders").innerHTML=orders.length?orders.map(o=>`<article class="admin-order"><div><b>${esc(o.code)}</b><small>${esc(o.customer)} · ${esc(o.contact)} · ${new Date(o.createdAt).toLocaleString("th-TH")}</small><small>${o.items.map(i=>`${esc(i.name)} × ${i.qty}`).join(", ")}</small></div><div class="order-side"><b>฿${Number(o.total).toLocaleString("th-TH")}</b><span>${esc(o.status)}</span></div></article>`).join(""):"<p class='muted'>ยังไม่มีรายการสั่งซื้อในเบราว์เซอร์นี้</p>";
 }
 function renderProducts(){
  $("#adminProducts").innerHTML=products.map((p,i)=>`<div class="edit-product"><label>ชื่อสินค้า<input data-field="name" data-i="${i}" value="${esc(p.name)}"></label><label>หมวดหมู่<select data-field="category" data-i="${i}"><option ${p.category==="VPS"?"selected":""}>VPS</option><option ${p.category==="VPN"?"selected":""}>VPN</option></select></label><label>ราคา (บาท)<input type="number" min="0" data-field="price" data-i="${i}" value="${Number(p.price)}"></label><label>รายละเอียด<input data-field="description" data-i="${i}" value="${esc(p.description)}"></label></div>`).join("");
 }
 $("#adminProducts").addEventListener("input",e=>{const el=e.target;if(!el.dataset.field)return;const p=products[Number(el.dataset.i)];p[el.dataset.field]=el.dataset.field==="price"?Number(el.value):el.value;});
 $("#saveProducts").onclick=()=>{localStorage.setItem("zenya_products",JSON.stringify(products));alert("บันทึกข้อมูลในเบราว์เซอร์นี้แล้ว");};
 $("#resetProducts").onclick=()=>{products=JSON.parse(JSON.stringify(window.ZENYA_DEFAULT_PRODUCTS));localStorage.removeItem("zenya_products");renderProducts();};
 $("#exportOrders").onclick=()=>{const blob=new Blob([JSON.stringify(orders,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="zenya-orders-local.json";a.click();URL.revokeObjectURL(url);};
 renderOrders();renderProducts();
})();