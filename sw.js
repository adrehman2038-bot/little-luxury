const slides = document.querySelectorAll(".slide");
let si = 0;
setInterval(() => {
  slides[si].classList.remove("on");
  si = (si + 1) % slides.length;
  slides[si].classList.add("on");
}, 3500);
