(() => {
  const KEY = "elora-cart";
  const readCart = () => {
    try { const data = JSON.parse(localStorage.getItem(KEY) || "[]"); return Array.isArray(data) ? data.filter(item => item && item.id && Number(item.quantity) > 0) : []; }
    catch { return []; }
  };
  const saveCart = cart => { localStorage.setItem(KEY, JSON.stringify(cart)); render(); };
  const money = amount => "€" + Number(amount || 0).toFixed(2);
  const host = document.querySelector("#cart-items");
  const subtotalNode = document.querySelector("#cart-subtotal");
  const totalNode = document.querySelector("#cart-total");
  const checkout = document.querySelector("#checkout-link");
  function render() {
    const cart = readCart();
    host.replaceChildren();
    const count = cart.reduce((sum,item) => sum + Number(item.quantity || 0),0);
    document.querySelectorAll(".bag-count").forEach(node => node.textContent = count);
    if (!cart.length) {
      const empty = document.createElement("p"); empty.className="cart-empty";
      empty.textContent="Your bag is currently empty. Discover the collection and find a little something for your everyday ritual.";
      host.append(empty);
    }
    cart.forEach(item => {
      const row=document.createElement("article");row.className="cart-item";
      const img=document.createElement("img");img.className="cart-item-image";img.src=item.image||"";img.alt=item.name||"Elora product";
      const info=document.createElement("div");info.className="cart-item-info";
      const name=document.createElement("h3");name.textContent=item.name||"Elora product";
      const price=document.createElement("p");price.textContent=money(item.price);
      const remove=document.createElement("button");remove.type="button";remove.className="cart-item-remove";remove.textContent="REMOVE";
      remove.addEventListener("click",()=>saveCart(readCart().filter(entry=>entry.id!==item.id)));
      info.append(name,price,remove);
      const qty=document.createElement("div");qty.className="cart-item-quantity";
      const minus=document.createElement("button");minus.type="button";minus.textContent="−";minus.setAttribute("aria-label","Decrease quantity");
      const value=document.createElement("span");value.textContent=item.quantity;
      const plus=document.createElement("button");plus.type="button";plus.textContent="+";plus.setAttribute("aria-label","Increase quantity");
      minus.addEventListener("click",()=>change(item.id,-1));plus.addEventListener("click",()=>change(item.id,1));
      qty.append(minus,value,plus);
      const line=document.createElement("strong");line.className="cart-item-total";line.textContent=money(Number(item.price)*Number(item.quantity));
      row.append(img,info,qty,line);host.append(row);
    });
    const total=cart.reduce((sum,item)=>sum+Number(item.price||0)*Number(item.quantity||0),0);
    subtotalNode.textContent=money(total);totalNode.textContent=money(total);
    checkout.classList.toggle("is-disabled",!cart.length);
    checkout.setAttribute("aria-disabled",String(!cart.length));
    if(!cart.length) checkout.href="shop.html";
    else checkout.href="checkout.html";
  }
  function change(id,delta){const cart=readCart();const item=cart.find(entry=>entry.id===id);if(!item)return;item.quantity=Math.max(1,Math.min(99,Number(item.quantity)+delta));saveCart(cart);}
  const menuToggle=document.querySelector(".menu-toggle"),nav=document.querySelector(".main-nav");
  if(menuToggle&&nav){menuToggle.addEventListener("click",()=>{const open=menuToggle.getAttribute("aria-expanded")==="true";menuToggle.setAttribute("aria-expanded",String(!open));menuToggle.setAttribute("aria-label",open?"Open navigation":"Close navigation");nav.classList.toggle("is-open",!open);});nav.querySelectorAll("a").forEach(link=>link.addEventListener("click",()=>{menuToggle.setAttribute("aria-expanded","false");menuToggle.setAttribute("aria-label","Open navigation");nav.classList.remove("is-open");}));}
  const year=document.querySelector("#year");if(year)year.textContent=new Date().getFullYear();
  render();
})();