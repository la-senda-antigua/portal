// Animaciones de la landing de los 50 años. Sin dependencias.
// Si este archivo no carga, todo el contenido sigue visible.
document.documentElement.classList.add('js');

// 1. Mostrar hitos y bloques al entrar en pantalla.
const observer = new IntersectionObserver(
  (entradas) => {
    for (const entrada of entradas) {
      if (entrada.isIntersecting) {
        entrada.target.classList.add('visible');
        observer.unobserve(entrada.target);
      }
    }
  },
  { rootMargin: '0px 0px -20% 0px', threshold: 0.15 }
);
document.querySelectorAll('.hito, .revelar').forEach((el) => observer.observe(el));

// 2. Rellenar la línea de tiempo según avanza el scroll,
//    y volver sólida la barra superior al salir de la portada.
const timeline = document.querySelector('.timeline');
const relleno = document.querySelector('.riel-relleno');
const barra = document.querySelector('.barra');
const portada = document.querySelector('.portada');
const seccionesOscuras = document.querySelectorAll('.celebracion, .pie');

let pendiente = false;
function actualizar() {
  pendiente = false;

  const caja = timeline.getBoundingClientRect();
  const recorrido = window.innerHeight / 2 - caja.top;
  const pct = Math.min(100, Math.max(0, (recorrido / caja.height) * 100));
  relleno.style.height = pct + '%';

  const finPortada = portada.getBoundingClientRect().bottom;
  barra.classList.toggle('solida', finPortada < 80);

  // Sobre las secciones corinto, el vidrio pasa a oscuro.
  const altoBarra = barra.offsetHeight;
  const sobreOscura = [...seccionesOscuras].some((sec) => {
    const r = sec.getBoundingClientRect();
    return r.top < altoBarra && r.bottom > 0;
  });
  barra.classList.toggle('oscura', sobreOscura);
}

function alScroll() {
  if (!pendiente) {
    pendiente = true;
    requestAnimationFrame(actualizar);
  }
}

window.addEventListener('scroll', alScroll, { passive: true });
window.addEventListener('resize', alScroll, { passive: true });
actualizar();
