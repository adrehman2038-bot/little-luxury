/* Banner (purane banners Firebase se) */
async function loadBanners() {
  const box = document.querySelector(".banner");
  try {
    const snap = await getDocs(query(collection(db, "banners"), orderBy("order")));
    const imgs = [];
    snap.forEach(d => { if (d.data().img) imgs.push(d.data().img); });
    if (!imgs.length) return;
    box.innerHTML = "";
    imgs.forEach((src, i) => {
      const s = document.createElement("div");
      s.className = "slide" + (i ? "" : " on");
      s.style.cssText = `padding:0;background:url("${src}") center/cover no-repeat`;
      box.append(s);
    });
  } catch (e) { console.error(e); }
}
let si = 0;
setInterval(() => {
  const slides = document.querySelectorAll(".slide");
  if (slides.length < 2) return;
  slides[si % slides.length].classList.remove("on");
  si = (si + 1) % slides.length;
  slides[si].classList.add("on");
}, 3500);
loadBanners();
