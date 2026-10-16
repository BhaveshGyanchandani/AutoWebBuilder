/**
 * Tiny dependency-free cart + checkout for published ecommerce sites. It only talks to the
 * public checkout endpoint; prices are re-derived server-side, so nothing here is trusted.
 * All DOM writes use textContent (no innerHTML) so product names can't inject markup.
 */
export const STORE_SCRIPT = `
(function(){
  var el=document.getElementById('site-data'); if(!el) return;
  var site=JSON.parse(el.textContent); var KEY='cart:'+site.websiteId;
  var byId={}; site.products.forEach(function(p){byId[p.id]=p;});
  var cart={}; try{cart=JSON.parse(localStorage.getItem(KEY)||'{}')||{};}catch(e){cart={};}
  var $=function(id){return document.getElementById(id);};
  var fmt=function(n){try{return new Intl.NumberFormat('en',{style:'currency',currency:site.currency}).format(n);}catch(e){return site.currency+' '+n.toFixed(2);}};
  var unit=function(p){return Number(p.discountPrice||p.price);};
  function save(){try{localStorage.setItem(KEY,JSON.stringify(cart));}catch(e){}}
  function render(){
    var ids=Object.keys(cart).filter(function(id){return byId[id]&&cart[id]>0;});
    var section=$('cart'); var ul=$('cart-items'); ul.textContent='';
    var total=0;
    ids.forEach(function(id){
      var p=byId[id],q=cart[id]; total+=unit(p)*q;
      var li=document.createElement('li'); var label=document.createElement('span'); label.textContent=p.name+' \\u00d7 '+q+' \\u2014 '+fmt(unit(p)*q);
      var minus=document.createElement('button'); minus.type='button'; minus.className='btn small'; minus.textContent='\\u2212'; minus.onclick=function(){cart[id]--; if(cart[id]<=0) delete cart[id]; save(); render();};
      var plus=document.createElement('button'); plus.type='button'; plus.className='btn small'; plus.textContent='+'; plus.onclick=function(){cart[id]=Math.min((cart[id]||0)+1,100); save(); render();};
      li.appendChild(label); var box=document.createElement('span'); box.appendChild(minus); box.appendChild(plus); li.appendChild(box); ul.appendChild(li);
    });
    $('cart-total').textContent=fmt(total);
    section.hidden=ids.length===0;
  }
  document.addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest('[data-add]'); if(!b) return;
    var id=b.getAttribute('data-add'); cart[id]=Math.min((cart[id]||0)+1,100); save(); render();
    $('cart').scrollIntoView({behavior:'smooth'});
  });
  var form=$('checkout');
  form.addEventListener('submit',function(e){
    e.preventDefault(); var msg=$('checkout-msg'); msg.textContent='';
    var f=new FormData(form); var items=Object.keys(cart).map(function(id){return {productId:id,quantity:cart[id]};});
    if(!items.length){msg.textContent='Your cart is empty.';return;}
    var customer={name:String(f.get('name')||'').trim(),email:String(f.get('email')||'').trim()}; var phone=String(f.get('phone')||'').trim(); if(phone) customer.phone=phone;
    var body={customer:customer,items:items,shippingAddress:{line1:String(f.get('line1')||'').trim(),city:String(f.get('city')||'').trim(),postalCode:String(f.get('postalCode')||'').trim(),country:String(f.get('country')||'').trim()}};
    var btn=form.querySelector('button[type=submit]'); btn.disabled=true;
    fetch(site.apiUrl.replace(/\\/$/,'')+'/api/public/sites/'+encodeURIComponent(site.websiteId)+'/orders',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)})
      .then(function(r){return r.json().then(function(j){return {ok:r.ok,j:j};});})
      .then(function(r){
        if(r.ok){cart={};save();render();msg.textContent='Thank you! Order '+r.j.orderId+' received. Total '+r.j.total+' '+r.j.currency+'.'; $('cart').hidden=false; form.reset();}
        else{msg.textContent=(r.j&&r.j.message)||'Could not place the order.';}
      })
      .catch(function(){msg.textContent='Network error. Please try again.';})
      .then(function(){btn.disabled=false;});
  });
  render();
})();
`;
