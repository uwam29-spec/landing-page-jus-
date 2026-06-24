// script.js for Wahjoe Jus 'n Burger

const STORE_WA = '628988835226'; // nomor toko dalam format internasional tanpa +

const PRODUCTS = [
  // Jus & Minuman (sesuai permintaan harga)
  {id:'j1',cat:'jus',emoji:'🥑',name:'Jus Alpukat',desc:'Kaya rasa, lembut',price:12000},
  {id:'j2',cat:'jus',emoji:'🍍',name:'Jus Nanas',desc:'Segar & asam manis',price:10000},
  {id:'j3',cat:'jus',emoji:'🍊',name:'Jus Jeruk',desc:'Segar natural',price:6000},

  // Burger
  {id:'b1',cat:'burger',emoji:'🍔',name:'Burger Biasa',desc:'Patty, selada, saus',price:8000},
  {id:'b2',cat:'burger',emoji:'🍟',name:"Burger + Kentang",desc:'Burger dengan kentang goreng',price:10000},
  {id:'b3',cat:'burger',emoji:'🌟',name:'Burger Special',desc:'Daging spesial & saus istimewa',price:15000},

  // Roti Bakar
  {id:'r1',cat:'roti',emoji:'🍫',name:'Roti Bakar Rasa Coklat',desc:'Manis & hangat',price:6000},
  {id:'r2',cat:'roti',emoji:'🧀',name:'Roti Bakar Coklat Keju',desc:'Coklat + keju',price:8000},
  {id:'r3',cat:'roti',emoji:'🥜',name:'Roti Bakar Coklat Kacang Keju',desc:'Kombinasi renyah & gurih',price:10000},
];

let cart = {};

function formatRp(n){
  return 'Rp ' + n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function renderProducts(filter='all'){
  const grid = document.getElementById('productGrid');
  grid.innerHTML = '';
  const list = PRODUCTS.filter(p => filter==='all' ? true : p.cat===filter);
  list.forEach(p => {
    const card = document.createElement('div');
    card.className = 'product';
    card.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:flex-start">
        <div class="emoji">${p.emoji}</div>
        <div style="flex:1;margin-left:8px">
          <h4>${p.name}</h4>
          <p>${p.desc}</p>
          <div style="margin-top:8px">
            <span class="price">${formatRp(p.price)}</span>
          </div>
        </div>
      </div>
      <div class="product-footer">
        <div style="font-size:12px;color:var(--muted)">${p.cat === 'jus' ? 'Jus & Minuman' : p.cat === 'burger' ? 'Burger' : 'Roti Bakar'}</div>
        <button class="btn" onclick="addToCart('${p.id}')">Tambah</button>
      </div>
    `;
    grid.appendChild(card);
  });
}

function filterCategory(cat){
  renderProducts(cat==='all' ? 'all' : cat);
  const el = document.getElementById('menu');
  window.scrollTo({top: el.offsetTop - 70, behavior:'smooth'});
}

function addToCart(id, qty=1){
  cart[id] = (cart[id]||0) + qty;
  showToast('Ditambahkan ke keranjang');
  updateCartUI();
}

function updateCartUI(){
  const count = Object.values(cart).reduce((s,n)=>s+n,0);
  const total = Object.entries(cart).reduce((s,[id,q])=>{ const p = PRODUCTS.find(x=>x.id===id); return s + (p?p.price*q:0); },0);
  document.getElementById('cartCount').textContent = count;
  document.getElementById('cartSummary').textContent = count>0 ? `${count} item` : 'Belum ada pesanan';
  document.getElementById('cartTotalTxt').textContent = formatRp(total);
  const bar = document.getElementById('cartBar');
  if(count>0) bar.classList.add('show'); else bar.classList.remove('show');
  renderCartModal();
}

function clearCart(){ if(!confirm('Kosongkan keranjang?')) return; cart={}; updateCartUI(); }

let toastTimer = null;
function showToast(msg){ const t = document.getElementById('toast'); t.textContent = msg; t.classList.add('show'); if(toastTimer) clearTimeout(toastTimer); toastTimer = setTimeout(()=>t.classList.remove('show'),2000); }

function openCartModal(){ document.getElementById('overlay').classList.add('show'); renderCartModal(); }
function closeCartModal(){ document.getElementById('overlay').classList.remove('show'); }

function renderCartModal(){
  const listEl = document.getElementById('cartList'); listEl.innerHTML = '';
  const entries = Object.entries(cart);
  if(entries.length===0){ listEl.innerHTML = `<div class="muted">Keranjang kosong. Tambahkan beberapa menu terlebih dahulu.</div>`; document.getElementById('modalTotal').textContent = 'Rp 0'; return; }
  entries.forEach(([id,qty])=>{
    const p = PRODUCTS.find(x=>x.id===id); if(!p) return;
    const em = document.createElement('div'); em.className = 'cart-em';
    em.innerHTML = `
      <div style="font-size:22px">${p.emoji}</div>
      <div style="flex:1">
        <div style="font-weight:700">${p.name}</div>
        <div style="font-size:13px;color:var(--muted)">${formatRp(p.price)} x <span id="qty-${id}">${qty}</span></div>
      </div>
      <div style="text-align:right">
        <div style="font-weight:800;color:var(--accent)">${formatRp(p.price * qty)}</div>
        <div class="qty-controls" style="margin-top:8px">
          <button onclick="changeQty('${id}', -1)">−</button>
          <div style="min-width:28px;text-align:center">${qty}</div>
          <button onclick="changeQty('${id}', 1)">+</button>
          <button style="margin-left:8px;background:transparent;border:0;color:#d00;cursor:pointer" onclick="removeItem('${id}')">Hapus</button>
        </div>
      </div>
    `;
    listEl.appendChild(em);
  });
  const total = Object.entries(cart).reduce((s,[id,q])=>{ const p = PRODUCTS.find(x=>x.id===id); return s + (p?p.price*q:0); },0);
  document.getElementById('modalTotal').textContent = formatRp(total);
  document.getElementById('cartCount').textContent = Object.values(cart).reduce((s,n)=>s+n,0);
  document.getElementById('cartTotalTxt').textContent = formatRp(total);
}

function changeQty(id,delta){ if(!cart[id]) return; cart[id]+=delta; if(cart[id]<=0) delete cart[id]; updateCartUI(); }
function removeItem(id){ delete cart[id]; updateCartUI(); }

function sendOrder(){
  const entries = Object.entries(cart);
  if(entries.length===0){ alert('Keranjang kosong.'); return; }
  const name = document.getElementById('custName').value.trim();
  const phone = document.getElementById('custWA').value.trim();
  const note = document.getElementById('custNote').value.trim();
  if(!name || !phone){ alert('Mohon isi nama dan nomor WhatsApp.'); return; }

  let message = `Halo Wahjoe Jus 'n Burger.%0ASaya ingin memesan:%0A`;
  entries.forEach(([id,qty])=>{ const p = PRODUCTS.find(x=>x.id===id); if(p){ message += `- ${p.name} x ${qty} = ${formatRp(p.price * qty)}%0A`; } });
  const total = Object.entries(cart).reduce((s,[id,q])=>{ const p = PRODUCTS.find(x=>x.id===id); return s + (p?p.price*q:0); },0);
  message += `%0ATotal: ${formatRp(total)}%0A`;
  message += `%0ANama: ${encodeURIComponent(name)}%0ANo WA: ${encodeURIComponent(phone)}%0ANote: ${encodeURIComponent(note)}`;

  const waLink = `https://wa.me/${STORE_WA}?text=${message}`;
  window.open(waLink, '_blank');
}

function openWhatsApp(){ const text = encodeURIComponent('Halo Wahjoe, saya ingin memesan. Mohon info menu dan pengambilan.'); window.open(`https://wa.me/${STORE_WA}?text=${text}`, '_blank'); }

function scrollToMenu(){ const el = document.getElementById('menu'); window.scrollTo({top: el.offsetTop - 70, behavior:'smooth'}); }

// Init
document.getElementById('year').textContent = new Date().getFullYear();
renderProducts('all');
updateCartUI();

// Accessibility: esc close modal
window.addEventListener('keydown', e=>{ if(e.key==='Escape') closeCartModal(); });

// Simple session persistence
window.addEventListener('beforeunload', ()=>{ sessionStorage.setItem('wj_cart', JSON.stringify(cart)); });
window.addEventListener('load', ()=>{ try{ const saved = JSON.parse(sessionStorage.getItem('wj_cart')||'{}'); if(saved && typeof saved === 'object'){ cart = saved; updateCartUI(); } }catch(e){} });
