/* ============ SETTINGS (edit here) ============ */
var PRODUCTS = [
  {name:"Luxury Perfume", price:99,  img:"https://images.unsplash.com/photo-1541643600914-78b084683601?w=600"},
  {name:"Smart Watch",    price:149, img:"https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600"}
];
var WHATSAPP = "923463604853";
var PAYONEER = "abrehman16241@gmail.com";
var ADMIN_EMAIL = "adrehman2038@gmail.com";
var DEFAULT_BANNER = "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800";

var FIREBASE_CONFIG = {
  apiKey: "AIzaSyAc6PuYy9CD5LcDAuM_Exl_WDFS4c_LEDA",
  authDomain: "ms-trader-6d3ed.firebaseapp.com",
  projectId: "ms-trader-6d3ed",
  appId: "1:160511447025:web:d80fcfbfcfe4c8758bfe50"
};
/* ============================================== */

function $(id){ return document.getElementById(id); }
function esc(s){ return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];}); }

var db=null, auth=null;
var fbOn = typeof firebase!=="undefined" && !/^PASTE/.test(FIREBASE_CONFIG.apiKey);
if(fbOn){ try{ firebase.initializeApp(FIREBASE_CONFIG); db=firebase.firestore(); auth=firebase.auth(); }catch(e){ fbOn=false; } }

/* ---------- Banner slider ---------- */
var idx=0, timer=null, bannerDocs=[];
function renderSlider(urls){
  if(!urls.length) urls=[DEFAULT_BANNER];
  var h="", d="";
  urls.forEach(function(u,i){ h+='<img src="'+esc(u)+'" alt="Banner" class="'+(i===0?'on':'')+'">'; d+='<span class="'+(i===0?'on':'')+'" data-i="'+i+'"></span>'; });
  $("slider").innerHTML = h + (urls.length>1 ? '<div class="dots">'+d+'</div>' : '');
  idx=0; clearInterval(timer);
  var dots=$("slider").querySelectorAll(".dots span");
  for(var k=0;k<dots.length;k++) dots[k].onclick=function(){ show(+this.getAttribute("data-i")); restart(); };
  if(urls.length>1) restart();
}
function show(i){
  var im=$("slider").querySelectorAll("img"), dt=$("slider").querySelectorAll(".dots span");
  idx=(i+im.length)%im.length;
  for(var k=0;k<im.length;k++){ im[k].className = k===idx?"on":""; if(dt[k]) dt[k].className = k===idx?"on":""; }
}
function restart(){ clearInterval(timer); timer=setInterval(function(){ show(idx+1); },5000); }

renderSlider([]);
if(fbOn){
  db.collection("banners").orderBy("order").onSnapshot(function(snap){
    bannerDocs=[]; snap.forEach(function(d){ bannerDocs.push({id:d.id, img:d.data().img}); });
    renderSlider(bannerDocs.map(function(b){return b.img;}));
    renderBannerList();
  }, function(){});
}

/* ---------- Products ---------- */
var storeProducts=null, shown=PRODUCTS;
function renderProducts(){
  if(fbOn && storeProducts===null){ $("products").innerHTML='<p class="muted" style="text-align:center">Loading...</p>'; return; }
  shown=(storeProducts&&storeProducts.length)?storeProducts:PRODUCTS;
  var html="";
  shown.forEach(function(p,i){
    html+='<div class="card"><img src="'+esc(p.img)+'" alt="'+esc(p.name)+'"><h3>'+esc(p.name)+'</h3><p>AED '+esc(p.price)+(p.oldPrice?'<span class="old">AED '+esc(p.oldPrice)+'</span>':'')+'</p>'+(p.desc?'<p class="desc">'+esc(p.desc)+'</p>':'')+'<button class="btn" data-i="'+i+'">Order Now</button></div>';
  });
  $("products").innerHTML=html;
  var b=$("products").querySelectorAll("button");
  for(var k=0;k<b.length;k++) b[k].onclick=function(){ startOrder(shown[+this.getAttribute("data-i")]); };
}
if(fbOn){
  db.collection("storeProducts").orderBy("createdAt","desc").onSnapshot(function(s){
    storeProducts=[]; s.forEach(function(d){ var x=d.data(); x.id=d.id; storeProducts.push(x); });
    renderProducts(); renderAdminProducts();
  }, function(){ storeProducts=[]; renderProducts(); });
}

/* ---------- Admin: product manager ---------- */
var editPid=null;
function renderAdminProducts(){
  var el=$("prList"); if(!el) return;
  var l=storeProducts||[];
  $("prCount").textContent=l.length?"("+l.length+")":"";
  if(!l.length){ el.innerHTML='<p class="muted">No products added yet. The sample products are showing on the store.</p>'; return; }
  el.innerHTML=l.map(function(p){ return '<div class="prow"><img src="'+esc(p.thumb||p.img)+'" alt=""><div style="flex:1"><b>'+esc(p.name)+'</b><br>AED '+esc(p.price)+'</div><button class="small ok" data-pe="'+p.id+'">Edit</button> <button class="small" data-pd="'+p.id+'">Delete</button></div>'; }).join("");
}
function resetPrForm(){
  editPid=null; $("prFormT").textContent="Add product"; $("prCancel").style.display="none";
  $("prName").value=""; $("prPrice").value=""; $("prOld").value=""; $("prDesc").value=""; $("prFile").value="";
  $("prErr").style.color="#16a34a"; $("prErr").textContent="Saved.";
  setTimeout(function(){ $("prErr").textContent=""; $("prErr").style.color=""; },2000);
}
$("prList").onclick=function(e){
  var b=e.target.closest("button"); if(!b) return;
  var id=b.getAttribute("data-pe")||b.getAttribute("data-pd");
  if(b.getAttribute("data-pd")){ if(confirm("Delete this product?")) db.collection("storeProducts").doc(id).delete(); return; }
  (storeProducts||[]).forEach(function(p){ if(p.id===id){
    editPid=id; $("prFormT").textContent="Edit product (choose a new image only if you want to change it)";
    $("prName").value=p.name||""; $("prPrice").value=p.price; $("prOld").value=p.oldPrice||""; $("prDesc").value=p.desc||"";
    $("prCancel").style.display="block"; $("prName").focus();
  }});
};
$("prCancel").onclick=function(){ resetPrForm(); $("prErr").textContent=""; };
$("prSave").onclick=function(){
  var err=$("prErr"); err.style.color=""; err.textContent="";
  var name=$("prName").value.trim(), price=parseFloat($("prPrice").value), old=$("prOld").value?parseFloat($("prOld").value):0, desc=$("prDesc").value.trim(), f=$("prFile").files[0];
  if(!fbOn){ err.textContent="Firebase is not set up."; return; }
  if(!name){ err.textContent="Please enter the product name."; return; }
  if(isNaN(price)||price<0){ err.textContent="Please enter a valid price."; return; }
  var cur=null; (storeProducts||[]).forEach(function(p){ if(p.id===editPid) cur=p; });
  if(!f && !cur){ err.textContent="Please choose a product image."; return; }
  function save(img,thumb){
    var data={name:name,price:price,oldPrice:old,desc:desc}, op;
    if(img){ data.img=img; data.thumb=thumb; }
    if(editPid){ op=db.collection("storeProducts").doc(editPid).set(data,{merge:true}); }
    else { data.createdAt=firebase.firestore.FieldValue.serverTimestamp(); op=db.collection("storeProducts").add(data); }
    op.then(resetPrForm).catch(function(){ err.textContent="Save failed. Check Firestore rules."; });
  }
  if(f){
    err.textContent="Saving...";
    compress(f,function(img){
      compress(f,function(th){
        if(!img||img.length>700000){ err.textContent="Image could not be used. Try a smaller image."; return; }
        save(img,th);
      },140,0.7);
    },700,0.72);
  } else save(null,null);
};

/* ---------- Customer registration ---------- */
function getUser(){ try{ return JSON.parse(localStorage.getItem("mstrader_user")); }catch(e){ return null; } }
function saveUser(u){ try{ localStorage.setItem("mstrader_user",JSON.stringify(u)); }catch(e){} window._user=u; }
function clearUser(){ try{ localStorage.removeItem("mstrader_user"); }catch(e){} window._user=null; }
window._user=getUser();

function renderUser(){
  var u=window._user, bar=$("userBar");
  if(u){ bar.style.display="block"; bar.innerHTML='Hi, '+esc(u.name)+' · <button id="logout">Logout</button>'; $("logout").onclick=function(){ clearUser(); renderUser(); }; }
  else bar.style.display="none";
}

var current=null, mode="phone";
function startOrder(p){ current=p; if(window._user) openOrder(); else openReg(); }
function setMode(m){
  mode=m; $("tabPhone").className=m==="phone"?"on":""; $("tabMail").className=m==="mail"?"on":"";
  var f=$("rContact"); f.value=""; f.type=m==="phone"?"tel":"email";
  f.placeholder=m==="phone"?"Phone number (e.g. 0501234567)":"Gmail (e.g. name@gmail.com)";
  $("rErr").textContent="";
}
function openReg(){ setMode("phone"); $("rName").value=""; $("regBox").className="overlay show"; }
function closeAll(){ $("regBox").className="overlay"; $("ordBox").className="overlay"; }
$("tabPhone").onclick=function(){ setMode("phone"); };
$("tabMail").onclick=function(){ setMode("mail"); };
$("rCancel").onclick=closeAll;
$("rGo").onclick=function(){
  var name=$("rName").value.trim(), val=$("rContact").value.trim(), err=$("rErr");
  if(name.length<2){ err.textContent="Please enter your name."; return; }
  if(mode==="phone"){
    if(!/^\d{9,15}$/.test(val.replace(/[\s\-\+\(\)]/g,""))){ err.textContent="Please enter a valid phone number."; return; }
    saveUser({name:name,phone:val});
  } else {
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)){ err.textContent="Please enter a valid Gmail/email."; return; }
    saveUser({name:name,email:val});
  }
  renderUser(); $("regBox").className="overlay"; openOrder();
};

/* ---------- Order ---------- */
function openOrder(){
  var u=window._user;
  $("ordSum").innerHTML="<b>"+esc(current.name)+"</b> - AED "+current.price;
  $("cName").value=u.name||""; $("cPhone").value=u.phone||""; $("cCity").value=u.city||""; $("cCountry").value=u.country||"UAE"; $("cAddr").value=u.address||"";
  $("cErr").textContent="";
  $("ordBox").className="overlay show";
}

/* ---------- Payoneer email (set by admin) ---------- */
var payInfo=null;
function payoneerEmail(){ return (payInfo&&payInfo.payoneer)||PAYONEER; }
function fillPayForm(){
  if(payInfo&&$("pPay")&&document.activeElement!==$("pPay")) $("pPay").value=payInfo.payoneer||"";
}
if(fbOn){
  db.collection("settings").doc("payment").onSnapshot(function(d){
    payInfo=d.exists?d.data():null;
    $("payLine").innerHTML="💳 Pay with Payoneer / Card<br>"+esc(payoneerEmail());
    fillPayForm();
  },function(){});
}
$("pSave").onclick=function(){
  var p=$("pPay").value.trim(), err=$("pErr");
  err.textContent="";
  if(!fbOn){ err.textContent="Firebase is not set up."; return; }
  if(p && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p)){ err.textContent="Please enter a valid Payoneer email."; return; }
  db.collection("settings").doc("payment").set({payoneer:p},{merge:true})
    .then(function(){ err.style.color="#16a34a"; err.textContent="Saved."; setTimeout(function(){ err.textContent=""; err.style.color=""; },2000); })
    .catch(function(){ err.textContent="Save failed. Check Firestore rules."; });
};

function cust(){
  var c={name:$("cName").value.trim(),phone:$("cPhone").value.trim(),city:$("cCity").value.trim(),country:$("cCountry").value.trim(),address:$("cAddr").value.trim()};
  var err=$("cErr");
  if(c.name.length<2){ err.textContent="Please enter your name."; return null; }
  if(!/^\d{9,15}$/.test(c.phone.replace(/[\s\-\+\(\)]/g,""))){ err.textContent="Please enter a valid phone number."; return null; }
  if(!c.city){ err.textContent="Please enter your city."; return null; }
  if(!c.country){ err.textContent="Please enter your country."; return null; }
  if(c.address.length<6){ err.textContent="Please enter your full address."; return null; }
  err.textContent="";
  return c;
}
function sendOrder(method){
  var c=cust(); if(!c) return;
  var u=window._user||{};
  u.name=c.name; u.phone=c.phone; u.city=c.city; u.country=c.country; u.address=c.address;
  saveUser(u); renderUser();
  if(fbOn){
    db.collection("siteOrders").add({
      product:current.name, price:current.price, img:current.thumb||current.img||"", payment:method,
      name:c.name, phone:c.phone, email:u.email||"", city:c.city, country:c.country, address:c.address,
      status:"new", createdAt:firebase.firestore.FieldValue.serverTimestamp()
    }).catch(function(){});
  }
  var msg="Hello, I want to place an order:\nProduct: "+current.name+"\nPrice: AED "+current.price+"\nPayment: "+method+"\nName: "+c.name+"\nPhone: "+c.phone+"\nCity: "+c.city+"\nCountry: "+c.country+"\nAddress: "+c.address;
  closeAll();
  window.open("https://wa.me/"+WHATSAPP+"?text="+encodeURIComponent(msg),"_blank");
}
$("oCod").onclick=function(){ sendOrder("COD - Cash on Delivery"); };
$("oPay").onclick=function(){ if(!cust()) return; alert("Please send your payment to:\n"+payoneerEmail()+"\n\nThen send the payment screenshot on WhatsApp."); sendOrder("Payoneer / Card"); };
$("oBank").onclick=function(){ sendOrder("HBL Bank Transfer (please send me the account details)"); };
$("oCancel").onclick=closeAll;

/* ---------- Admin ---------- */
function route(){
  var admin = location.hash==="#admin";
  $("store").style.display=admin?"none":"block";
  $("admin").style.display=admin?"block":"none";
  if(admin && !fbOn){ $("loginPanel").innerHTML='<h3>Admin Login</h3><p class="muted">Firebase is not set up yet.</p>'; }
}
window.onhashchange=route; route();

function isAdmin(u){ return u && u.email && u.email.toLowerCase()===ADMIN_EMAIL.toLowerCase(); }
var unsubOrders=null;
if(fbOn){
  auth.onAuthStateChanged(function(u){
    var ok=isAdmin(u);
    $("loginPanel").style.display=ok?"none":"block";
    $("adminBody").style.display=ok?"block":"none";
    if(unsubOrders){ unsubOrders(); unsubOrders=null; }
    if(ok){
      renderBannerList();
      unsubOrders=db.collection("siteOrders").orderBy("createdAt","desc").onSnapshot(renderOrders,function(){ $("orderList").innerHTML='<p class="err">Could not load orders. Check Firestore rules.</p>'; });
    }
  });
  $("aGo").onclick=function(){
    $("aErr").textContent="";
    auth.signInWithEmailAndPassword($("aMail").value.trim(),$("aPass").value).catch(function(){ $("aErr").textContent="Wrong email or password."; });
  };
  $("aOut").onclick=function(){ auth.signOut(); };
}

function renderBannerList(){
  var el=$("bannerList"); if(!el) return;
  if(!bannerDocs.length){ el.innerHTML='<p class="muted">No banners added yet. The default banner is showing.</p>'; return; }
  el.innerHTML=bannerDocs.map(function(b){ return '<div class="brow"><img src="'+esc(b.img)+'" alt=""><button class="small" data-del="'+b.id+'">Delete</button></div>'; }).join("");
  var bs=el.querySelectorAll("[data-del]");
  for(var k=0;k<bs.length;k++) bs[k].onclick=function(){ if(confirm("Delete this banner?")) db.collection("banners").doc(this.getAttribute("data-del")).delete(); };
}

function compress(file,cb,maxW,q){
  maxW=maxW||1200; q=q||0.7;
  var r=new FileReader();
  r.onload=function(){
    var im=new Image();
    im.onload=function(){
      var w=Math.min(maxW,im.width), h=Math.round(im.height*w/im.width);
      var c=document.createElement("canvas"); c.width=w; c.height=h;
      c.getContext("2d").drawImage(im,0,0,w,h);
      cb(c.toDataURL("image/jpeg",q));
    };
    im.onerror=function(){ cb(null); };
    im.src=r.result;
  };
  r.readAsDataURL(file);
}
$("bAdd").onclick=function(){
  var f=$("bFile").files[0], err=$("bErr"); err.textContent="";
  if(!fbOn){ err.textContent="Firebase is not set up."; return; }
  if(!f){ err.textContent="Please choose an image first."; return; }
  err.textContent="Uploading...";
  compress(f,function(data){
    if(!data || data.length>900000){ err.textContent="Image could not be used. Try a smaller image."; return; }
    db.collection("banners").add({img:data,order:Date.now()}).then(function(){ err.textContent=""; $("bFile").value=""; }).catch(function(){ err.textContent="Upload failed. Check Firestore rules."; });
  });
};

function renderOrders(snap){
  var out=[], n=0;
  snap.forEach(function(d){
    var o=d.data(); n++;
    var t=o.createdAt&&o.createdAt.toDate?o.createdAt.toDate().toLocaleString():"just now";
    var done=o.status==="done";
    out.push('<div class="order">'+(o.img?'<img src="'+esc(o.img)+'" alt="" style="float:right;width:64px;height:64px;object-fit:cover;border-radius:6px;margin-left:8px">':'')+'<b>'+esc(o.product)+'</b> - AED '+esc(o.price)+' <span class="tag'+(done?' done':'')+'">'+(done?'Done':'New')+'</span><br>'+
      esc(o.name)+' · '+esc(o.phone||o.email)+'<br>'+(o.address?esc(o.address)+', '+esc(o.city)+', '+esc(o.country)+'<br>':'')+esc(o.payment)+' · '+esc(t)+'<br>'+
      '<button class="small ok" data-st="'+d.id+'" data-v="'+(done?'new':'done')+'">'+(done?'Mark as new':'Mark as done')+'</button> '+
      '<button class="small" data-od="'+d.id+'">Delete</button></div>');
  });
  $("ordCount").textContent=n?"("+n+")":"";
  $("orderList").innerHTML=out.length?out.join(""):'<p class="muted">No orders yet.</p>';
  var s=$("orderList").querySelectorAll("[data-st]");
  for(var k=0;k<s.length;k++) s[k].onclick=function(){ db.collection("siteOrders").doc(this.getAttribute("data-st")).update({status:this.getAttribute("data-v")}); };
  var x=$("orderList").querySelectorAll("[data-od]");
  for(var j=0;j<x.length;j++) x[j].onclick=function(){ if(confirm("Delete this order?")) db.collection("siteOrders").doc(this.getAttribute("data-od")).delete(); };
}

renderUser();
renderProducts();
      
