/* Minimal JS: product slider, cart, testimonials, audio control */
const products = [
  {id:1,name:"Gamis Aira - Navy",price:295000, img:"assets/svg/product1.svg"},
  {id:2,name:"Set Khimar Laila - Cream",price:225000,img:"assets/svg/product2.svg"},
  {id:3,name:"Tunik Farah - Sky Blue",price:175000,img:"assets/svg/product3.svg"},
  {id:4,name:"Khimar Modern - Copper",price:255000,img:"assets/svg/product4.svg"}
];

// inject slides to hero slider
const mainSlider = document.getElementById('mainSlider');
products.slice(0,3).forEach((p, i)=>{
  const slide = document.createElement('div');
  slide.className = 'slide';
  slide.style.position = 'absolute';
  slide.style.inset = 0;
  slide.style.display = i===0 ? 'block' : 'none';
  slide.innerHTML = `<div style="padding:20px;display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%">
    <img src="${p.img}" alt="${p.name}" style="width:70%;max-width:220px"/>
    <h4 style="margin:10px 0 0">${p.name}</h4>
    <p style="margin:6px 0 0;color:var(--copper)">Rp ${p.price.toLocaleString()}</p>
  </div>`;
  mainSlider.appendChild(slide);
});

let slideIndex = 0;
setInterval(()=>{
  const slides = document.querySelectorAll('#mainSlider .slide');
  slides.forEach(s=>s.style.display='none');
  slideIndex = (slideIndex+1)%slides.length;
  slides[slideIndex].style.display='block';
},3500);

// product cards
const productSlider = document.getElementById('productSlider');
products.forEach(p=>{
  const card = document.createElement('div');
  card.className='card';
  card.innerHTML = `<img src="${p.img}" alt="${p.name}"><div style="flex:1"><h4>${p.name}</h4><div class="price">Rp ${p.price.toLocaleString()}</div></div>
  <div style="display:flex;gap:8px; margin-top:8px"><button class="addBtn" data-id="${p.id}">Tambah</button><button class="buyBtn" data-id="${p.id}">Beli Sekarang</button></div>`;
  productSlider.appendChild(card);
});

// basic cart using localStorage
const cartKey = 'nish_cart_v1';
function getCart(){return JSON.parse(localStorage.getItem(cartKey)||'[]')}
function saveCart(c){localStorage.setItem(cartKey,JSON.stringify(c)); updateCartCount();}
function updateCartCount(){document.getElementById('cartCount').textContent = getCart().reduce((s,i)=>s+i.qty,0)}

document.addEventListener('click', (e)=>{
  if(e.target.matches('.addBtn')){
    const id = Number(e.target.dataset.id);
    addToCart(id,1);
    alert('Produk ditambahkan ke keranjang');
  }
  if(e.target.matches('.buyBtn')){
    const id = Number(e.target.dataset.id);
    addToCart(id,1);
    openCart();
  }
});

function addToCart(id, qty){
  const cart = getCart();
  const item = cart.find(x=>x.id===id);
  if(item) item.qty += qty; else cart.push({id,qty});
  saveCart(cart);
}

updateCartCount();

// cart UI
const cartBtn = document.getElementById('cartBtn');
const checkoutSection = document.getElementById('checkoutSection');
cartBtn.addEventListener('click', openCart);
function openCart(){
  renderCartItems();
  checkoutSection.style.display = 'block';
  checkoutSection.removeAttribute('aria-hidden');
  window.scrollTo({top:document.body.scrollHeight, behavior:'smooth'});
}

function renderCartItems(){
  const container = document.getElementById('cartItems');
  const cart = getCart();
  if(cart.length===0){ container.innerHTML = '<p>Keranjang kosong.</p>'; return; }
  container.innerHTML = '';
  cart.forEach(ci=>{
    const p = products.find(x=>x.id===ci.id);
    const el = document.createElement('div');
    el.style.display='flex';el.style.justifyContent='space-between';el.style.padding='8px 0';
    el.innerHTML = `<div><strong>${p.name}</strong><div>Rp ${p.price.toLocaleString()}</div></div>
      <div style="display:flex;gap:6px;align-items:center">
        <button class="dec" data-id="${p.id}">-</button><span>${ci.qty}</span><button class="inc" data-id="${p.id}">+</button>
      </div>`;
    container.appendChild(el);
  });
}

document.getElementById('clearCart').addEventListener('click', ()=>{ localStorage.removeItem(cartKey); renderCartItems(); updateCartCount(); });

document.getElementById('checkoutBtn').addEventListener('click', ()=>{
  const cart = getCart();
  if(cart.length===0){ alert('Keranjang kosong'); return; }
  // very simple checkout simulation
  const total = cart.reduce((s,c)=> s + c.qty * products.find(p=>p.id===c.id).price,0);
  const confirmed = confirm(`Total: Rp ${total.toLocaleString()}\nLanjutkan ke pembayaran?`);
  if(confirmed){
    localStorage.removeItem(cartKey);
    renderCartItems(); updateCartCount();
    alert('Terima kasih! Pesanan Anda akan diproses.');
  }
});

// simple inc/dec handler
document.addEventListener('click', (e)=>{
  if(e.target.matches('.inc')||e.target.matches('.dec')){
    const id = Number(e.target.dataset.id);
    const cart = getCart();
    const item = cart.find(x=>x.id===id);
    if(!item) return;
    if(e.target.matches('.inc')) item.qty++;
    else item.qty = Math.max(0,item.qty-1);
    const newCart = cart.filter(c=>c.qty>0);
    saveCart(newCart);
    renderCartItems();
  }
});

// testimonials: load from localStorage
const testiKey = 'nish_testi_v1';
function getTesti(){return JSON.parse(localStorage.getItem(testiKey)||'[]')}
function saveTesti(t){localStorage.setItem(testiKey,JSON.stringify(t));}
function renderTesti(){ const list = document.getElementById('testiList'); const t = getTesti(); if(t.length===0) list.innerHTML='<p>Belum ada testimoni. Jadilah yang pertama!</p>'; else list.innerHTML=''; t.slice().reverse().forEach(tt=>{ const el = document.createElement('div'); el.className='testi'; el.innerHTML=`<strong>${tt.name}</strong><p>${tt.msg}</p>`; list.appendChild(el); }); }
document.getElementById('testiForm').addEventListener('submit', (e)=>{
  e.preventDefault();
  const name = document.getElementById('nameInput').value || 'Anonim';
  const msg = document.getElementById('msgInput').value;
  const arr = getTesti(); arr.push({name,msg,at:Date.now()}); saveTesti(arr); renderTesti();
  e.target.reset();
  alert('Terima kasih atas testimoni!');
});
renderTesti();

// feedback form simple local save
document.getElementById('feedbackForm').addEventListener('submit', (e)=>{
  e.preventDefault();
  const name = document.getElementById('fbName').value || 'Anonim'; const msg = document.getElementById('fbMsg').value;
  console.log('Feedback:', name, msg);
  alert('Terima kasih. Kami menghargai masukan Anda.');
  e.target.reset();
});

// page year & audio control
document.getElementById('year').textContent = new Date().getFullYear();
const bg = document.getElementById('bgAudio');
// autoplay best-effort - start muted then unmute on user gesture
document.addEventListener('click', ()=>{ if(bg.paused){ bg.volume=0.15; bg.play().catch(()=>{}); } });
