'use strict';
/* Cuisto · site : barre du haut, téléphone qui se redresse, écrans qui changent, révélations. */

const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
const nav = document.getElementById('nav');
const telHeros = document.getElementById('tel-heros');

// Barre du haut qui prend un fond, et téléphone du héros qui monte un peu en défilant
let attente = false;
function auDefilement() {
  attente = false;
  const y = window.scrollY;
  nav.classList.toggle('colle', y > 12);
  if (!calme && telHeros) {
    const p = Math.min(1, Math.max(0, y / (window.innerHeight * 0.55)));
    telHeros.style.setProperty('--p', p.toFixed(3));
  }
}
addEventListener('scroll', () => { if (!attente) { attente = true; requestAnimationFrame(auDefilement); } }, { passive: true });
auDefilement();

// Le téléphone fixe montre l'écran de l'étape au centre de l'écran
const etapes = [...document.querySelectorAll('.etape')];
const vues = [...document.querySelectorAll('#tel-fixe .vue')];
const observeEtape = new IntersectionObserver((entrees) => {
  for (const e of entrees) {
    if (!e.isIntersecting) continue;
    const n = e.target.dataset.vue;
    etapes.forEach((x) => x.classList.toggle('actif', x === e.target));
    vues.forEach((v) => v.classList.toggle('actif', v.dataset.vue === n));
  }
}, { rootMargin: '-45% 0px -45% 0px' });
etapes.forEach((x) => observeEtape.observe(x));
if (etapes[0]) etapes[0].classList.add('actif');

// Les chiffres du thermomètre comptent jusqu'à leur valeur
function compter(el) {
  const fin = Number(el.dataset.compte);
  const debut = 0;
  const duree = 1400;
  const t0 = performance.now();
  const pas = (t) => {
    const k = Math.min(1, (t - t0) / duree);
    const lisse = 1 - Math.pow(1 - k, 4);
    el.textContent = Math.round(debut + (fin - debut) * lisse);
    if (k < 1) requestAnimationFrame(pas);
  };
  requestAnimationFrame(pas);
  setTimeout(() => { el.textContent = fin; }, duree + 200);   // au cas où l'onglet passe en arrière-plan
}

// Révélations au défilement (une seule fois)
const observeVu = new IntersectionObserver((entrees) => {
  for (const e of entrees) {
    if (!e.isIntersecting) continue;
    e.target.classList.add('vu');
    if ((e.target.id === 'thermo' || e.target.id === 'plage-vue') && !calme) {
      e.target.querySelectorAll('[data-compte]').forEach((b, i) => setTimeout(() => compter(b), 300 + i * 140));
    }
    observeVu.unobserve(e.target);
  }
}, { rootMargin: '0px 0px -12% 0px', threshold: 0.15 });
document.querySelectorAll('.revele, #thermo, #plage-vue, #feuilles').forEach((el) => observeVu.observe(el));
