(() => {
  const $ = s => document.querySelector(s);
  const money = n => new Intl.NumberFormat("th-TH", { style: "currency", currency: "THB", maximumFractionDigits: 0 }).format(n);
  const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
  let products = read("zenya_products", window.ZENYA_DEFAULT_PRODUCTS);
  let cart = read("zenya_cart", []);
  const grid = $("#productGrid");

  function saveCart(){ localStorage.setItem("zenya_cart", JSON.stringify(cart)); updateCart(); }
  function renderProducts(){
    const q = $("#searchInput").value.trim().toLowerCase(), category = $("#categoryFilter").value;
    const shown = products.filter(p => (category === "all" || p.category === category) && `${p.name} ${p.description} ${p.category}`.toLowerCase().includes(q));
    grid.innerHTML = shown.map(p => `<article class="product-card"><div class="product-top"><span class="category-tag">${esc(p.category)}</span>${p.badge ? `<span class="product-badge">${esc(p.badge)}</span>` : ""}</div><div class="product-icon">${p.category === "VPS" ? "▣" : "◈"}</div><h3>${esc(p.name)}</h3><p>${esc(p.description)}</p><ul>${(p.features || []).map(f => `<li>${esc(f)}</li>`).join("")}</ul><div class="product-bottom"><div class="price">${money(Number(p.price))}<small>${esc(p.period || "")}</small></div><button class="button primary add-button" data-add="${esc(p.id)}">เพิ่มลงตะกร้า +</button></div></article>`).join("");
    $("#emptyState").classList.toggle("hidden", shown.length !== 0);
  }
  function esc(s){ return String(s ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c])); }
  function updateCart(){
    const count = cart.reduce((n,x)=>n+x.qty,0), total = cart.reduce((n,x)=>n+x.price*x.qty,0);
    $("#cartCount").textContent = count; $("#cartTotal").textContent = money(total);
    $("#cartItems").innerHTML = cart.length ? cart.map(x=>`<div class="cart-row"><div><b>${esc(x.name)}</b><small>${money(x.price)} × ${x.qty}</small></div><div class="qty-controls"><button data-qty="${esc(x.id)}" data-delta="-1">−</button><span>${x.qty}</span><button data-qty="${esc(x.id)}" data-delta="1">+</button><button class="remove" data-remove="${esc(x.id)}">×</button></div></div>`).join("") : `<div class="cart-empty">ยังไม่มีสินค้าในตะกร้า<br><small>เลือกแพ็กเกจที่ต้องการได้เลย</small></div>`;
    $("#checkoutButton").disabled = !cart.length;
    $("#checkoutTotal").textContent = money(total);
  }
  function openCart(){ $("#overlay").classList.add("show"); $("#cartDrawer").classList.add("show"); }
  function closeCart(){ $("#overlay").classList.remove("show"); $("#cartDrawer").classList.remove("show"); }
  grid.addEventListener("click", e => {
    const btn=e.target.closest("[data-add]"); if(!btn) return;
    const p=products.find(x=>x.id===btn.dataset.add); if(!p) return;
    const item=cart.find(x=>x.id===p.id);
    if(item) item.qty++; else cart.push({id:p.id,name:p.name,price:Number(p.price),qty:1});
    saveCart(); btn.textContent="เพิ่มแล้ว ✓"; setTimeout(()=>btn.textContent="เพิ่มลงตะกร้า +",900);
  });
  $("#cartItems").addEventListener("click", e=>{
    const q=e.target.closest("[data-qty]"), r=e.target.closest("[data-remove]");
    if(q){ const item=cart.find(x=>x.id===q.dataset.qty); if(item){ item.qty+=Number(q.dataset.delta); if(item.qty<=0) cart=cart.filter(x=>x.id!==item.id); } saveCart(); }
    if(r){ cart=cart.filter(x=>x.id!==r.dataset.remove); saveCart(); }
  });
  $("#openCart").onclick=openCart; $("#closeCart").onclick=closeCart; $("#overlay").onclick=closeCart;
  $("#searchInput").addEventListener("input",renderProducts); $("#categoryFilter").addEventListener("change",renderProducts);
  $("#contactLink").href=window.ZENYA_CONFIG.contactUrl || "mailto:hello@example.com";
  $("#paymentInstructions").textContent=window.ZENYA_CONFIG.paymentInstructions || "โปรดติดต่อร้านเพื่อสอบถามช่องทางชำระเงิน";
  $("#year").textContent=new Date().getFullYear();

  $("#checkoutButton").onclick=()=>{
    if(!cart.length) return;
    closeCart(); $("#checkoutModal").classList.remove("hidden"); $("#checkoutForm").classList.remove("hidden"); $("#orderResult").classList.add("hidden");
  };
  $("#closeCheckout").onclick=()=>$("#checkoutModal").classList.add("hidden");
  $("#checkoutModal").addEventListener("click",e=>{if(e.target.id==="checkoutModal") $("#checkoutModal").classList.add("hidden");});
  $("#checkoutForm").addEventListener("submit",e=>{
    e.preventDefault(); if(!cart.length) return;
    const data=new FormData(e.currentTarget), total=cart.reduce((n,x)=>n+x.price*x.qty,0);
    const order={code:"ZY"+Date.now().toString().slice(-8),customer:data.get("customer"),contact:data.get("contact"),note:data.get("note"),items:cart.map(x=>({...x})),total,createdAt:new Date().toISOString(),status:"รอติดต่อยืนยัน"};
    const orders=read("zenya_orders",[]); orders.unshift(order); localStorage.setItem("zenya_orders",JSON.stringify(orders));
    cart=[]; saveCart(); e.currentTarget.classList.add("hidden");
    $("#orderResult").classList.remove("hidden");
    $("#orderResult").innerHTML=`<div class="success-mark">✓</div><h3>สร้างรายการเรียบร้อย</h3><p>รหัสรายการของคุณ</p><strong class="order-code">${esc(order.code)}</strong><p>ยอดรวม <b>${money(total)}</b></p><p class="muted">กรุณาติดต่อร้านพร้อมแจ้งรหัสรายการนี้ เพื่อยืนยันคำสั่งซื้อและการชำระเงิน</p><button class="button primary full" id="copyOrder">คัดลอกรหัสรายการ</button>`;
    $("#copyOrder").onclick=()=>navigator.clipboard?.writeText(order.code).then(()=>$("#copyOrder").textContent="คัดลอกแล้ว ✓").catch(()=>{});
  });
  renderProducts(); updateCart();
})();