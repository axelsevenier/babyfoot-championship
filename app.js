'use strict';

const MOIS_NOMS = ['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'];
const MOIS_COURT = ['Jan','Fév','Mar','Avr','Mai','Juin','Jul','Août','Sep','Oct','Nov','Déc'];
const FIREBASE_URL = 'https://babyfoot-championship-default-rtdb.firebaseio.com';

const DEFAULT_JOUEURS = ['Alice','Axel','Mehdi','Mohamed','Thibaut'];
const DEFAULT_MATCHS_2V2 = [
  {mois:4,a1:'Axel',a2:'Mohamed',b1:'Alice',b2:'Mehdi',ba:10,bb:9,date:''},
  {mois:4,a1:'Axel',a2:'Alice',b1:'Mohamed',b2:'Mehdi',ba:4,bb:10,date:''},
  {mois:4,a1:'Axel',a2:'Mehdi',b1:'Alice',b2:'Mohamed',ba:10,bb:6,date:''},
  {mois:4,a1:'Mohamed',a2:'Axel',b1:'Thibaut',b2:'Mehdi',ba:9,bb:10,date:''},
  {mois:4,a1:'Axel',a2:'Thibaut',b1:'Alice',b2:'Mohamed',ba:10,bb:4,date:''},
  {mois:4,a1:'Alice',a2:'Thibaut',b1:'Mehdi',b2:'Mohamed',ba:6,bb:10,date:''},
  {mois:4,a1:'Thibaut',a2:'Mohamed',b1:'Alice',b2:'Mehdi',ba:10,bb:6,date:''},
  {mois:4,a1:'Thibaut',a2:'Mehdi',b1:'Alice',b2:'Mohamed',ba:10,bb:9,date:''},
  {mois:4,a1:'Axel',a2:'Thibaut',b1:'Mohamed',b2:'Mehdi',ba:10,bb:4,date:''},
  {mois:4,a1:'Axel',a2:'Mehdi',b1:'Mohamed',b2:'Thibaut',ba:8,bb:10,date:''},
  {mois:4,a1:'Axel',a2:'Mohamed',b1:'Thibaut',b2:'Mehdi',ba:10,bb:4,date:''},
  {mois:4,a1:'Axel',a2:'Thibaut',b1:'Mohamed',b2:'Mehdi',ba:10,bb:5,date:''},
  {mois:4,a1:'Axel',a2:'Mehdi',b1:'Thibaut',b2:'Mohamed',ba:9,bb:10,date:''},
  {mois:4,a1:'Axel',a2:'Alice',b1:'Mehdi',b2:'Thibaut',ba:3,bb:10,date:''},
  {mois:4,a1:'Axel',a2:'Mehdi',b1:'Alice',b2:'Thibaut',ba:10,bb:8,date:''},
  {mois:4,a1:'Thibaut',a2:'Axel',b1:'Alice',b2:'Mehdi',ba:10,bb:7,date:''},
  {mois:5,a1:'Alice',a2:'Thibaut',b1:'Mehdi',b2:'Mohamed',ba:10,bb:8,date:''},
  {mois:5,a1:'Mohamed',a2:'Axel',b1:'Alice',b2:'Mehdi',ba:10,bb:2,date:''},
  {mois:5,a1:'Alice',a2:'Axel',b1:'Mohamed',b2:'Thibaut',ba:10,bb:8,date:''},
  {mois:5,a1:'Alice',a2:'Mehdi',b1:'Axel',b2:'Thibaut',ba:8,bb:10,date:''},
  {mois:5,a1:'Mohamed',a2:'Alice',b1:'Thibaut',b2:'Mehdi',ba:7,bb:10,date:''},
  {mois:5,a1:'Mohamed',a2:'Thibaut',b1:'Mehdi',b2:'Alice',ba:10,bb:1,date:''},
  {mois:5,a1:'Mohamed',a2:'Mehdi',b1:'Thibaut',b2:'Alice',ba:3,bb:10,date:''},
  {mois:5,a1:'Mohamed',a2:'Alice',b1:'Thibaut',b2:'Mehdi',ba:4,bb:10,date:''},
  {mois:5,a1:'Mohamed',a2:'Thibaut',b1:'Axel',b2:'Alice',ba:10,bb:3,date:''},
  {mois:5,a1:'Mohamed',a2:'Axel',b1:'Thibaut',b2:'Alice',ba:10,bb:5,date:''},
  {mois:5,a1:'Axel',a2:'Thibaut',b1:'Mohamed',b2:'Alice',ba:10,bb:5,date:''},
  {mois:5,a1:'Alice',a2:'Axel',b1:'Mohamed',b2:'Thibaut',ba:10,bb:6,date:''},
  {mois:5,a1:'Mohamed',a2:'Axel',b1:'Alice',b2:'Thibaut',ba:10,bb:3,date:''},
];

// ─── State ────────────────────────────────────────────────────────────────────
let currentMode = '2v2'; // '2v2' ou '1v1'
let paused = []; // joueurs en pause (partagé entre les modes)
let state = {
  '2v2': { joueurs: [...DEFAULT_JOUEURS], matchs: [] },
  '1v1': { joueurs: [...DEFAULT_JOUEURS], matchs: [] }
};
// Période = année × 12 + mois (ex. mai 2026 → 2026*12+4). Les matchs enregistrés avant l'arrivée
// des années n'ont pas de champ « annee » : ils sont rattachés à 2026, année de lancement du championnat.
const ANNEE_DEPART = 2026;
const periode = (annee, mois) => annee * 12 + mois;
const anneeDe = p => Math.floor(p / 12);
const moisDe = p => p % 12;
const periodeCourante = () => periode(new Date().getFullYear(), new Date().getMonth());
function normaliserMatchs(raw) {
  return raw ? Object.entries(raw).map(([id, m]) => {
    const annee = m.annee || ANNEE_DEPART;
    return { ...m, _id: id, annee, p: periode(annee, m.mois) };
  }) : [];
}
// Années proposées : celles qui ont des matchs (2v2 ou 1v1) + l'année en cours
function anneesConnues() {
  const set = new Set([new Date().getFullYear()]);
  ['2v2', '1v1'].forEach(md => state[md].matchs.forEach(m => set.add(m.annee)));
  return [...set].sort((a, b) => a - b);
}
const plusieursAnnees = () => anneesConnues().length > 1;
// Libellés : l'année n'est ajoutée que lorsqu'il y en a plusieurs (inutile tant qu'on est en 2026)
const libMois = p => MOIS_NOMS[moisDe(p)] + (plusieursAnnees() ? ' ' + anneeDe(p) : '');
const libMoisCourt = p => MOIS_COURT[moisDe(p)] + (plusieursAnnees() ? ' ’' + String(anneeDe(p)).slice(2) : '');
const periodesAvecMatchs = () => [...new Set(S().matchs.map(m => m.p))].sort((a, b) => a - b);
// Sélecteur de mois (saisie, modification) : 12 mois par année, l'année la plus récente en premier
function optionsPeriodes() {
  const annees = anneesConnues().slice().reverse();
  const opts = a => MOIS_NOMS.map((n, i) => `<option value="${periode(a, i)}">${n}${annees.length > 1 ? ' ' + a : ''}</option>`).join('');
  return annees.length > 1 ? annees.map(a => `<optgroup label="${a}">${opts(a)}</optgroup>`).join('') : opts(annees[0]);
}

// Onglet Classement : année affichée + vue ('annee' ou numéro du mois 0-11). Par défaut : le mois en cours.
let classAnnee = new Date().getFullYear();
let classVue = new Date().getMonth();
let currentSort = 'ratio';
let sortDir = 1;
let lastMatchCount = { '2v2': 0, '1v1': 0 };

// Raccourcis vers le state du mode actif
function S() { return state[currentMode]; }
function fbPath(path) { return `/${currentMode}${path}`; }

// ─── Firebase ─────────────────────────────────────────────────────────────────
// Toutes les requêtes ont un délai max (15 s) et lèvent une erreur explicite en cas d'échec
async function fbRequest(path, options = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 15000);
  let r;
  try {
    r = await fetch(`${FIREBASE_URL}${path}.json`, { ...options, signal: ctrl.signal });
  } catch (e) {
    throw new Error(e.name === 'AbortError' ? 'la base de données ne répond pas (délai dépassé)' : 'connexion impossible à la base de données');
  } finally {
    clearTimeout(timer);
  }
  if (!r.ok) {
    let detail = '';
    try { detail = (await r.json()).error || ''; } catch (e) {}
    throw new Error(`refus de la base de données (code ${r.status}${detail ? ' : ' + detail : ''})`);
  }
  return r.json();
}
async function fbGet(path) { return fbRequest(path); }
async function fbSet(path, data) { return fbRequest(path, { method: 'PUT', body: JSON.stringify(data) }); }
async function fbPush(path, data) { return fbRequest(path, { method: 'POST', body: JSON.stringify(data) }); }
async function fbDelete(path) { return fbRequest(path, { method: 'DELETE' }); }
// Écoute temps réel de toute la base sur UNE seule connexion, puis aiguillage selon la partie modifiée.
// (L'offre gratuite Firebase limite à 100 connexions simultanées : 1 par appareil au lieu de 6.)
function fbListenAll(handlers) {
  let premier = true;
  const pending = new Set();
  let timer = null;
  const flush = () => { const keys = [...pending]; pending.clear(); keys.forEach(k => handlers[k] && handlers[k]()); };
  const onEvent = e => {
    const d = JSON.parse(e.data);
    const path = d.path || '/';
    if (path === '/') {
      // Envoi complet : à la connexion (déjà chargé) ou après une reconnexion (on recharge tout)
      if (premier) { premier = false; return; }
      Object.keys(handlers).forEach(k => pending.add(k));
    } else {
      const k = Object.keys(handlers).find(h => path === h || path.startsWith(h + '/'));
      if (k) pending.add(k);
    }
    clearTimeout(timer);
    timer = setTimeout(flush, 250);
  };
  const es = new EventSource(`${FIREBASE_URL}/.json`);
  es.addEventListener('put', onEvent);
  es.addEventListener('patch', onEvent);
  return es;
}

function fbListen(path, callback) {
  const es = new EventSource(`${FIREBASE_URL}${path}.json`);
  es.addEventListener('put', e => { const d = JSON.parse(e.data); callback(d.data); });
  es.addEventListener('patch', e => { const d = JSON.parse(e.data); callback(null, d.data); });
  return es;
}

// ─── Init ─────────────────────────────────────────────────────────────────────
async function initFirebase() {
  showLoading(true);
  try {
    // Charger les deux modes
    for (const mode of ['2v2', '1v1']) {
      let joueurs = await fbGet(`/${mode}/joueurs`);
      if (!joueurs) {
        await fbSet(`/${mode}/joueurs`, DEFAULT_JOUEURS);
        joueurs = DEFAULT_JOUEURS;
      }
      state[mode].joueurs = Array.isArray(joueurs) ? joueurs : Object.values(joueurs);

      let matchsRaw = await fbGet(`/${mode}/matchs`);
      if (!matchsRaw && mode === '2v2') {
        for (const m of DEFAULT_MATCHS_2V2) await fbPush(`/${mode}/matchs`, m);
        matchsRaw = await fbGet(`/${mode}/matchs`);
      }
      state[mode].matchs = normaliserMatchs(matchsRaw);
      lastMatchCount[mode] = state[mode].matchs.length;
    }

    // Charger les joueurs en pause
    try { seuilsParMois = (await fbGet('/seuils')) || {}; } catch (e) { seuilsParMois = {}; }
    const pausedRaw = await fbGet('/paused');
    paused = Array.isArray(pausedRaw) ? pausedRaw : Object.values(pausedRaw || {});

    showLoading(false);
    const sl = document.getElementById('season-label');
    if (sl) sl.textContent = `Saison ${new Date().getFullYear()}`;
    renderClassement();
    renderSaisie();

    // Écoute temps réel pour les deux modes
    fbListenAll({
      '/paused': async () => {
        try { const d = await fbGet('/paused'); paused = Array.isArray(d) ? d.filter(Boolean) : Object.values(d || {}); } catch (e) { return; }
        if (document.querySelector('.page.active')?.id === 'page-duos') renderDuos();
        renderPresence();
      },
      '/seuils': () => reloadSeuils().catch(() => {}),
      '/2v2/matchs': () => reloadMatchs('2v2', true).catch(() => {}),
      '/1v1/matchs': () => reloadMatchs('1v1', true).catch(() => {}),
      '/2v2/joueurs': () => reloadJoueurs('2v2').catch(() => {}),
      '/1v1/joueurs': () => reloadJoueurs('1v1').catch(() => {}),
    });
  } catch(e) {
    console.error(e);
    showLoading(false);
    document.getElementById('loading-error').style.display = 'block';
  }
}

async function reloadMatchs(mode, notify = false) {
  const matchsRaw = await fbGet(`/${mode}/matchs`);
  state[mode].matchs = normaliserMatchs(matchsRaw);

  if (notify && state[mode].matchs.length > lastMatchCount[mode]) {
    const last = state[mode].matchs[state[mode].matchs.length - 1];
    if (last && mode === currentMode) {
      const winner = mode === '1v1'
        ? (last.ba > last.bb ? last.a1 : last.b1)
        : (last.ba > last.bb ? `${last.a1} & ${last.a2}` : `${last.b1} & ${last.b2}`);
      showNotif(`🏆 ${winner} ${mode === '1v1' ? 'vient' : 'viennent'} de gagner !`);
    }
  }
  lastMatchCount[mode] = state[mode].matchs.length;

  if (mode !== currentMode) return;
  const activePage = document.querySelector('.page.active')?.id?.replace('page-','');
  if (activePage === 'classement') renderClassement();
  if (activePage === 'palmares') renderPalmares();
  if (activePage === 'matchs') renderHistory();
  if (activePage === 'duos') renderDuos();
}

async function reloadJoueurs(mode) {
  const joueurs = await fbGet(`/${mode}/joueurs`);
  state[mode].joueurs = Array.isArray(joueurs) ? joueurs : Object.values(joueurs || {});
  if (mode !== currentMode) return;
  const activePage = document.querySelector('.page.active')?.id?.replace('page-','');
  if (activePage === 'joueurs') renderJoueurs();
  if (activePage === 'saisie') renderSaisie();
}

function showLoading(show) {
  document.getElementById('loading-overlay').style.display = show ? 'flex' : 'none';
}

function showNotif(msg) {
  const el = document.getElementById('notif-banner');
  el.textContent = msg;
  el.style.display = 'block';
  setTimeout(() => { el.style.display = 'none'; }, 4000);
}

// ─── Changement de mode ───────────────────────────────────────────────────────
function setMode(mode) {
  currentMode = mode;

  // Boutons header
  document.getElementById('mode-btn-2v2').classList.toggle('active', mode === '2v2');
  document.getElementById('mode-btn-1v1').classList.toggle('active', mode === '1v1');

  // Bandeau
  const banner = document.getElementById('mode-banner');
  banner.className = `mode-banner mode-banner-${mode}`;
  banner.innerHTML = mode === '2v2' ? '⚽ Mode <strong>2 vs 2</strong>' : '🎯 Mode <strong>1 vs 1</strong>';

  // Label onglet Duos
  document.getElementById('nav-duos-label').textContent = mode === '1v1' ? 'Face-à-face' : 'Duos';
  document.getElementById('duos-title').textContent = mode === '1v1' ? 'Face-à-face' : 'Analyse des duos';
  document.getElementById('duos-sub').textContent = mode === '1v1' ? 'Résultats directs entre joueurs' : 'Équilibrage des coéquipiers';
  document.getElementById('duos-th-col1').textContent = mode === '1v1' ? 'Confrontation' : 'Duo';
  document.getElementById('duos-th-col3').textContent = mode === '1v1' ? 'Ratio A gagne' : 'Écart moy.';
  document.getElementById('saisie-sub').textContent = mode === '2v2' ? 'Match 2 contre 2' : 'Match 1 contre 1';
  document.getElementById('th-joueur').textContent = 'Joueur';

  // Formulaire saisie
  document.getElementById('form-2v2').style.display = mode === '2v2' ? '' : 'none';
  document.getElementById('form-1v1').style.display = mode === '1v1' ? '' : 'none';

  // Re-render la page active
  const activePage = document.querySelector('.page.active')?.id?.replace('page-','');
  renders[activePage] && renders[activePage]();
  renderSaisie(true);
}
window.setMode = setMode;

// ─── Stats ────────────────────────────────────────────────────────────────────
function calcStats(matchs, joueur) {
  let v = 0, d = 0, diff = 0;
  matchs.forEach(m => {
    const is1v1 = !m.a2;
    const inA = is1v1 ? m.a1 === joueur : [m.a1,m.a2].includes(joueur);
    const inB = is1v1 ? m.b1 === joueur : [m.b1,m.b2].includes(joueur);
    if (!inA && !inB) return;
    const vA = m.ba > m.bb;
    if (inA) { v += vA?1:0; d += vA?0:1; diff += (m.ba-m.bb); }
    else      { v += vA?0:1; d += vA?1:0; diff += (m.bb-m.ba); }
  });
  const total = v + d;
  return { v, d, matchs: total, diff, ratio: total > 0 ? Math.round(v/total*100) : 0 };
}

function defaultRanking(matchs, joueurs, minMatchs = 0) {
  return joueurs
    .map(j => ({ j, ...calcStats(matchs, j) }))
    .filter(r => r.matchs >= minMatchs)
    .sort((a, b) => (b.ratio - a.ratio) || (b.diff - a.diff) || (b.v - a.v));
}

function getStreak(matchs, joueur) {
  let streak = 0;
  for (let i = matchs.length - 1; i >= 0; i--) {
    const m = matchs[i];
    const is1v1 = !m.a2;
    const inA = is1v1 ? m.a1 === joueur : [m.a1,m.a2].includes(joueur);
    const inB = is1v1 ? m.b1 === joueur : [m.b1,m.b2].includes(joueur);
    if (!inA && !inB) continue;
    const won = inA ? m.ba > m.bb : m.bb > m.ba;
    if (won) streak++;
    else break;
  }
  return streak;
}

function getLossStreak(matchs, joueur) {
  let streak = 0;
  for (let i = matchs.length - 1; i >= 0; i--) {
    const m = matchs[i];
    const is1v1 = !m.a2;
    const inA = is1v1 ? m.a1 === joueur : [m.a1,m.a2].includes(joueur);
    const inB = is1v1 ? m.b1 === joueur : [m.b1,m.b2].includes(joueur);
    if (!inA && !inB) continue;
    const lost = inA ? m.ba < m.bb : m.bb < m.ba;
    if (lost) streak++;
    else break;
  }
  return streak;
}

function getMaxStreak(matchs, joueur) {
  let max = 0, cur = 0;
  matchs.forEach(m => {
    const is1v1 = !m.a2;
    const inA = is1v1 ? m.a1 === joueur : [m.a1,m.a2].includes(joueur);
    const inB = is1v1 ? m.b1 === joueur : [m.b1,m.b2].includes(joueur);
    if (!inA && !inB) return;
    const won = inA ? m.ba > m.bb : m.bb > m.ba;
    if (won) { cur++; max = Math.max(max, cur); }
    else cur = 0;
  });
  return max;
}

// Évolution du rang : compare avec le classement avant le dernier jour joué
function getRankEvolution(matchs, joueurs) {
  const current = defaultRanking(matchs, joueurs, 0);
  const dates = matchs.map(m => m.date).filter(Boolean);
  let prevMatchs;
  if (dates.length) {
    const lastDay = dates.sort()[dates.length - 1];
    prevMatchs = matchs.filter(m => m.date !== lastDay);
  } else {
    // Fallback si aucun match n'a de date : on retire les 5 derniers
    prevMatchs = matchs.slice(0, Math.max(0, matchs.length - 5));
  }
  const previous = defaultRanking(prevMatchs, joueurs, 0);
  const evo = {};
  current.forEach((r, i) => {
    const prevIdx = previous.findIndex(p => p.j === r.j);
    if (prevIdx === -1) { evo[r.j] = 0; return; }
    evo[r.j] = prevIdx - i; // positif = monte
  });
  return evo;
}

// Seuil de classement (en % des matchs du joueur médian), réglable dans l'onglet Mois, mémorisé sur l'appareil
// Un pourcentage par mois (et par mode 2v2 / 1v1), 50 % par défaut.
// Stocké dans Firebase (/seuils) : le même réglage s'applique à tout le monde.
const SEUIL_PCT_DEFAUT = 50;
let seuilsParMois = {};
// Clés Firebase : 2026 garde ses clés d'origine (« 2v2_m4 », « 2v2_general ») ; les années suivantes ont la leur (« 2v2_2027_m0 »).
const cleSeuil = p => anneeDe(p) === ANNEE_DEPART ? `${currentMode}_m${moisDe(p)}` : `${currentMode}_${anneeDe(p)}_m${moisDe(p)}`;
function getSeuilPct(p) {
  const v = seuilsParMois[cleSeuil(p)];
  return typeof v === 'number' ? v : SEUIL_PCT_DEFAUT;
}

async function reloadSeuils() {
  try { seuilsParMois = (await fbGet('/seuils')) || {}; } catch (e) {}
  const activePage = document.querySelector('.page.active')?.id?.replace('page-', '');
  if (activePage === 'classement') renderClassement();
  if (activePage === 'palmares') renderPalmares();
}

// Les joueurs à 3 matchs ou moins ne comptent pas dans la médiane : il faut au moins 4 matchs.
const MIN_MATCHS_MEDIANE = 4;
function seuilDynamique(matchs, pourcent) {
  const joueursM = [...new Set(matchs.flatMap(m => m.a2 ? [m.a1, m.a2, m.b1, m.b2] : [m.a1, m.b1]))];
  const n = joueursM.map(j => calcStats(matchs, j).matchs).filter(x => x >= MIN_MATCHS_MEDIANE).sort((a, b) => a - b);
  if (!n.length) return { seuil: 3, mediane: 0 };
  const mi = Math.floor(n.length / 2);
  const mediane = n.length % 2 ? n[mi] : (n[mi - 1] + n[mi]) / 2;
  return { seuil: Math.max(3, Math.ceil(pourcent / 100 * mediane)), mediane };
}

function matchsAvantDernierJour(matchs) {
  const dates = matchs.map(m => m.date).filter(Boolean).sort();
  if (dates.length) return matchs.filter(m => m.date !== dates[dates.length - 1]);
  return matchs.slice(0, Math.max(0, matchs.length - 5));
}

// Évolution du rang depuis le dernier jour joué, UNIQUEMENT parmi les joueurs classés (au-dessus du seuil).
// seuilDe(matchs) donne le seuil à appliquer sur un ensemble de matchs. Un joueur qui vient d'entrer dans le haut du tableau = ▲.
function evolutionClasses(matchs, joueurs, seuilDe) {
  const cur = defaultRanking(matchs, joueurs, seuilDe(matchs)).map(r => r.j);
  const prevM = matchsAvantDernierJour(matchs);
  if (!prevM.length || !cur.length) return {};
  // Rang de la veille recalculé UNIQUEMENT entre les joueurs classés aujourd'hui :
  // un joueur qui entre ou sort du haut du tableau ne fait plus bouger les flèches des autres.
  const prev = defaultRanking(prevM, cur, 0).map(r => r.j);
  const evo = {};
  cur.forEach((j, i) => {
    const k = prev.indexOf(j);
    evo[j] = k === -1 ? 0 : k - i;
  });
  return evo;
}

async function setSeuilPourcent(v) {
  const n = Math.max(0, Math.min(100, parseInt(v)));
  if (isNaN(n)) return;
  const cle = cleSeuil(periode(classAnnee, classVue));
  seuilsParMois[cle] = n;
  renderClassement();
  try { await fbSet(`/seuils/${cle}`, n); } catch (e) { console.error(e); }
}
window.setSeuilPourcent = setSeuilPourcent;

// Seuil du classement général (2v2 uniquement) : même principe et même stockage Firebase (/seuils) que les mois.
const cleSeuilGeneral = (a = classAnnee) => a === ANNEE_DEPART ? `${currentMode}_general` : `${currentMode}_${a}_general`;
function getSeuilPctGeneral() {
  const v = seuilsParMois[cleSeuilGeneral()];
  return typeof v === 'number' ? v : SEUIL_PCT_DEFAUT;
}
async function setSeuilPourcentGeneral(v) {
  if (currentMode !== '2v2') return;
  const n = Math.max(0, Math.min(100, parseInt(v)));
  if (isNaN(n)) return;
  const cle = cleSeuilGeneral();
  seuilsParMois[cle] = n;
  renderClassement();
  try { await fbSet(`/seuils/${cle}`, n); } catch (e) { console.error(e); }
}
window.setSeuilPourcentGeneral = setSeuilPourcentGeneral;

function sortedRanking(matchs, joueurs, minMatchs = 0) {
  return joueurs
    .map(j => ({ j, ...calcStats(matchs, j) }))
    .filter(r => r.matchs >= minMatchs)
    .sort((a, b) => {
      const val = (b[currentSort] - a[currentSort]) * sortDir;
      if (val !== 0) return val;
      return (b.ratio - a.ratio) || (b.diff - a.diff);
    });
}

// ─── Navigation ───────────────────────────────────────────────────────────────
const PAGE_ORDER = ['classement','saisie','palmares','matchs','duos','joueurs'];

function showPage(id) {
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const btn = document.querySelector(`.nav-btn[data-page="${id}"]`);
  if (btn) btn.classList.add('active');
  const page = document.getElementById('page-' + id);
  if (page) page.classList.add('active');
  renders[id] && renders[id]();
}
window.showPage = showPage;

document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => showPage(btn.dataset.page));
});



// Tri
function sortBy(col) {
  if (currentSort === col) sortDir *= -1;
  else { currentSort = col; sortDir = 1; }
  document.querySelectorAll('.sortable').forEach(th => th.classList.remove('active-sort'));
  document.querySelector(`.sortable[data-sort="${col}"]`)?.classList.add('active-sort');
  renderClassement();
}
window.sortBy = sortBy;

// ─── Render: Classement général ───────────────────────────────────────────────
// 2v2 : seuil dynamique (même principe que les classements mensuels, réglable et partagé via Firebase).
// 1v1 : seuil fixe de 10 matchs, inchangé.
const SEUIL_GEN_FIXE = 10;
const subGenFixe = () => `Cumul de l’année ${classAnnee} · min. 10 matchs pour figurer dans le haut du tableau`;

function renderAnnuel() {
  const matchsAn = S().matchs.filter(m => m.annee === classAnnee);
  const dynamique = currentMode === '2v2';
  const seuilPourcent = getSeuilPctGeneral();
  let SEUIL_GEN = SEUIL_GEN_FIXE, mediane = 0;
  if (dynamique) { const sd = seuilDynamique(matchsAn, seuilPourcent); SEUIL_GEN = sd.seuil; mediane = sd.mediane; }

  const ctrlGen = document.getElementById('seuil-control-gen');
  if (ctrlGen) ctrlGen.style.display = dynamique ? '' : 'none';
  const inputGen = document.getElementById('seuil-pct-gen');
  if (inputGen && dynamique && document.activeElement !== inputGen) inputGen.value = seuilPourcent;
  const resGen = document.getElementById('seuil-result-gen');
  if (resGen) resGen.textContent = dynamique ? `→ ${SEUIL_GEN} matchs minimum` : '';
  const subGen = document.getElementById('classement-sub');
  if (subGen) subGen.textContent = dynamique
    ? `Cumul de l’année ${classAnnee} · seuil actuel : ${SEUIL_GEN} matchs (${seuilPourcent} % de la médiane, ${String(mediane).replace('.', ',')} matchs · joueurs à 4 matchs ou plus)`
    : subGenFixe();

  if (!matchsAn.length) {
    if (subGen) subGen.textContent = `Aucun match en ${classAnnee} pour l’instant`;
    document.getElementById('podium-row').innerHTML = '';
    document.getElementById('tbody-general').innerHTML = `<tr><td colspan="7"><div class="empty-state"><div class="empty-icon">📭</div><p>Aucun match en ${classAnnee}.</p></div></td></tr>`;
    return;
  }
  let qualifies = sortedRanking(matchsAn, S().joueurs, SEUIL_GEN);
  let nonQualifies = S().joueurs
    .map(j => ({ j, ...calcStats(matchsAn, j) }))
    .filter(r => r.matchs > 0 && r.matchs < SEUIL_GEN)
    .sort((a, b) => b.v - a.v || b.ratio - a.ratio || b.diff - a.diff);
  // Tout début d'année : personne n'a encore atteint le seuil → classement provisoire de tout le monde
  if (dynamique && !qualifies.length && matchsAn.length) {
    qualifies = sortedRanking(matchsAn, S().joueurs, 1);
    nonQualifies = [];
    if (subGen) subGen.textContent = `Classement provisoire : personne n'a encore ${SEUIL_GEN} matchs`;
  }
  derniersClasses = qualifies.map(r => r.j);
  const rows = [...qualifies, ...nonQualifies];
  const top3 = qualifies.slice(0, 3);
  const medals = ['🥇','🥈','🥉'];
  const rankClasses = ['rank-1','rank-2','rank-3'];

  const places = ['1ER', '2E', '3E'];
  document.getElementById('podium-row').innerHTML = top3.map((r, i) =>
    `<div class="podium-card pos-${i+1}" data-place="${places[i]}">
      <div class="podium-medal">${medals[i]}</div>
      <div class="podium-name">${r.j}</div>
      <div class="podium-ratio" data-target="${r.ratio}">0%</div>
      <div class="podium-stats">${r.v}V · ${r.d}D · ${r.matchs} matchs</div>
    </div>`
  ).join('');
  animateCounters();

  const seuilDeGen = dynamique
    ? m => { const s = seuilDynamique(m, seuilPourcent).seuil; return defaultRanking(m, S().joueurs, s).length ? s : 1; }
    : () => SEUIL_GEN_FIXE;
  const evo = evolutionClasses(matchsAn, S().joueurs, seuilDeGen);
  document.getElementById('tbody-general').innerHTML = rows.map((r, i) => {
    const estClasse = i < qualifies.length;
    const medal = (estClasse && i < 3) ? medals[i] : (i + 1);
    const diffClass = r.diff > 0 ? 'diff-pos' : r.diff < 0 ? 'diff-neg' : '';
    const diffStr = r.diff > 0 ? '+' + r.diff : r.diff;
    const e = evo[r.j] || 0;
    const evoIcon = !estClasse ? '' : e > 0 ? '<span style="color:#16a34a;font-size:11px">▲</span>' : e < 0 ? '<span style="color:#dc2626;font-size:11px">▼</span>' : '<span style="color:var(--gray-300);font-size:11px">–</span>';
    const streak = getStreak(matchsAn, r.j);
    const streakBadge = streak >= 3 ? ` <span style="font-size:11px;background:#fef3c7;color:#92400e;padding:1px 6px;border-radius:100px;font-weight:600">🔥${streak}</span>` : '';
    const divider = (i === qualifies.length && nonQualifies.length)
      ? `<tr><td colspan="7" style="font-size:11px;color:var(--text-soft);padding:8px 12px;background:var(--surface-2);border-top:1px dashed var(--border);font-weight:600">Moins de ${SEUIL_GEN} matchs joués — classés par nombre de victoires</td></tr>`
      : '';
    return `${divider}<tr>
      <td class="col-rank">${medal} ${evoIcon}</td>
      <td style="font-weight:600;cursor:pointer" onclick="showPlayerDetail('${r.j}')">${r.j}${streakBadge} <span style="font-size:10px;color:var(--gray-400)">↗</span></td>
      <td class="col-num">${r.v}</td>
      <td class="col-num">${r.d}</td>
      <td class="col-num">${r.matchs}</td>
      <td class="col-num ${diffClass}">${diffStr}</td>
      <td class="col-num" style="font-weight:600">${r.ratio}%</td>
    </tr>`;
  }).join('');
}

// ─── Render: Saisie ───────────────────────────────────────────────────────────
// reset = true : on repart d'un formulaire vierge (changement de mode 2v2/1v1).
// Sinon (changement d'onglet, ajout/retrait d'un joueur, mise à jour Firebase) on conserve la saisie en cours :
// joueurs choisis, mois, et texte de la proposition affichée.
function renderSaisie(reset = false) {
  const moisSel = document.getElementById('s-mois');
  const moisPrecedent = moisSel.options.length ? moisSel.value : '';
  moisSel.innerHTML = optionsPeriodes();
  moisSel.value = (!reset && moisPrecedent !== '') ? moisPrecedent : periodeCourante();
  const opts = '<option value="">— Choisir —</option>' + S().joueurs.map(j => `<option>${j}</option>`).join('');

  const ids = currentMode === '2v2' ? ['s-a1','s-a2','s-b1','s-b2'] : ['s-1a','s-1b'];
  let selectionPerdue = false;
  ids.forEach(id => {
    const el = document.getElementById(id);
    const precedent = reset ? '' : el.value;
    el.innerHTML = opts;
    el.value = precedent;
    // Joueur retiré entre-temps : la liste ne le contient plus, la proposition affichée n'est plus valable
    if (precedent && el.value !== precedent) selectionPerdue = true;
  });
  const dateEl = document.getElementById('s-date');
  if (!dateEl.value) dateEl.value = new Date().toISOString().split('T')[0];
  if (reset || selectionPerdue) showSuggestInfo('');
  loadPresence();
  updateWinnerPreview();
}

function adjustScore(id, delta) {
  const el = document.getElementById(id);
  el.value = Math.max(0, Math.min(20, parseInt(el.value || 0) + delta));
  updateWinnerPreview();
}
window.adjustScore = adjustScore;

function syncChips() {
  document.querySelectorAll('.score-chip').forEach(chip => {
    const input = document.getElementById(chip.dataset.for);
    chip.classList.toggle('active', !!input && String(parseInt(input.value) || 0) === chip.dataset.val);
  });
}

function setScore(id, val) {
  document.getElementById(id).value = val;
  updateWinnerPreview();
}
window.setScore = setScore;

// ─── Suggestion d'équipes équilibrées ─────────────────────────────────────────
function duoCount(matchs, j1, j2) {
  return matchs.filter(m =>
    ([m.a1,m.a2].includes(j1) && [m.a1,m.a2].includes(j2)) ||
    ([m.b1,m.b2].includes(j1) && [m.b1,m.b2].includes(j2))
  ).length;
}

function confrontCount(matchs, j1, j2) {
  return matchs.filter(m => (m.a1===j1&&m.b1===j2)||(m.a1===j2&&m.b1===j1)).length;
}

// Nombre de fois où j1 et j2 se sont affrontés (camps opposés) en 2v2
function oppCount(matchs, j1, j2) {
  return matchs.filter(m => {
    const aSide = [m.a1, m.a2], bSide = [m.b1, m.b2];
    return (aSide.includes(j1) && bSide.includes(j2)) || (bSide.includes(j1) && aSide.includes(j2));
  }).length;
}

function showSuggestInfo(txt) {
  const el = document.getElementById('suggest-info');
  if (!el) return;
  el.textContent = txt;
  el.style.display = txt ? 'block' : 'none';
}

// ─── Présents du jour ─────────────────────────────────────────────────────────
let absentsJour = { date: null, list: [] };

function currentJour() {
  return document.getElementById('s-date')?.value || new Date().toISOString().split('T')[0];
}

async function loadPresence() {
  const jour = currentJour();
  try {
    const raw = await fbGet(`/absents/${jour}`);
    absentsJour = { date: jour, list: Array.isArray(raw) ? raw.filter(Boolean) : Object.values(raw || {}) };
  } catch (e) {
    absentsJour = { date: jour, list: [] };
  }
  renderPresence();
}
window.loadPresence = loadPresence;

function renderPresence() {
  const el = document.getElementById('presence-chips');
  if (!el) return;
  const joueurs = S().joueurs.filter(j => !paused.includes(j));
  el.innerHTML = joueurs.map(j => {
    const present = !absentsJour.list.includes(j);
    return `<button type="button" class="presence-chip ${present ? 'active' : ''}" onclick="togglePresence('${j}')">${present ? '✓ ' : ''}${j}</button>`;
  }).join('');
  const nb = joueurs.filter(j => !absentsJour.list.includes(j)).length;
  const cnt = document.getElementById('presence-count');
  if (cnt) cnt.textContent = `${nb} présent${nb > 1 ? 's' : ''} sur ${joueurs.length}`;
}

async function togglePresence(j) {
  const jour = currentJour();
  if (absentsJour.date !== jour) await loadPresence();
  absentsJour.list = absentsJour.list.includes(j)
    ? absentsJour.list.filter(x => x !== j)
    : [...absentsJour.list, j];
  renderPresence();
  showSuggestInfo('');
  await fbSet(`/absents/${jour}`, absentsJour.list);
}
window.togglePresence = togglePresence;

// Index de la proposition affichée (-1 = aucune encore, réinitialisé quand le contexte change)
let suggestIdx = -1;
let suggestKey = '';

async function suggestMatch(dir = 1) {
  if (absentsJour.date !== currentJour()) await loadPresence();
  // Joueurs proposables : ni en pause, ni absents aujourd'hui
  const actifs = S().joueurs.filter(j => !paused.includes(j) && !absentsJour.list.includes(j));
  // Équilibrage basé sur le mois sélectionné dans le formulaire de saisie
  const moisCible = parseInt(document.getElementById('s-mois')?.value || periodeCourante());
  const matchsMois = S().matchs.filter(m => m.p === moisCible);
  // Équilibrage du nombre de matchs par joueur sur la journée (date du formulaire)
  const jour = document.getElementById('s-date')?.value || new Date().toISOString().split('T')[0];
  const matchsJour = S().matchs.filter(m => m.date === jour);
  const nbJour = {}, nbMois = {};
  const joue = (m, j) => (currentMode === '1v1' ? [m.a1, m.b1] : [m.a1, m.a2, m.b1, m.b2]).includes(j);
  actifs.forEach(j => {
    nbJour[j] = matchsJour.filter(m => joue(m, j)).length;
    nbMois[j] = matchsMois.filter(m => joue(m, j)).length;
  });

  // Si le contexte change (mode, mois, jour, joueurs, nb matchs), on repart de la proposition n°1
  const key = `${currentMode}|${moisCible}|${jour}|${actifs.join(',')}|${matchsMois.length}|${matchsJour.length}`;
  if (key !== suggestKey) { suggestKey = key; suggestIdx = -1; }
  // Navigation : 1er clic = proposition n°1, puis ◀ / ▶ pour reculer ou avancer
  const nav = (n) => { suggestIdx = suggestIdx < 0 ? 0 : (suggestIdx + dir + n) % n; return suggestIdx; };

  if (currentMode === '2v2') {
    if (actifs.length < 4) { alert('Il faut au moins 4 joueurs présents (hors pause) pour proposer un match.'); return; }
    // Énumérer toutes les répartitions possibles et les classer par priorité
    const options = [];
    for (let a = 0; a < actifs.length; a++)
    for (let b = a+1; b < actifs.length; b++)
    for (let c = b+1; c < actifs.length; c++)
    for (let d = c+1; d < actifs.length; d++) {
      const quad = [actifs[a], actifs[b], actifs[c], actifs[d]];
      const splits = [
        [[quad[0],quad[1]],[quad[2],quad[3]]],
        [[quad[0],quad[2]],[quad[1],quad[3]]],
        [[quad[0],quad[3]],[quad[1],quad[2]]],
      ];
      splits.forEach(([tA, tB]) => {
        // 2 paires de coéquipiers
        const duos = [duoCount(matchsMois, tA[0], tA[1]), duoCount(matchsMois, tB[0], tB[1])];
        // 4 paires d'adversaires
        const opps = [
          oppCount(matchsMois, tA[0], tB[0]), oppCount(matchsMois, tA[0], tB[1]),
          oppCount(matchsMois, tA[1], tB[0]), oppCount(matchsMois, tA[1], tB[1]),
        ];
        const duoSum = duos[0] + duos[1];
        const oppSum = opps.reduce((s, n) => s + n, 0);
        // Coéquipiers et adversaires pèsent autant (2 paires duo vs 4 paires adverses)
        const score = 2 * duoSum + oppSum;
        // Départage : éviter de reformer la paire la plus déjà vue
        const maxRepeat = Math.max(...duos, ...opps);
        const newPairs = duos.filter(n => n === 0).length + opps.filter(n => n === 0).length;
        // Charge du jour : on fait jouer en priorité ceux qui ont le moins joué aujourd'hui
        const dayLoad = quad.reduce((s, j) => s + nbJour[j], 0);
        const dayMax = Math.max(...quad.map(j => nbJour[j]));
        // Retard sur le mois : on fait jouer en priorité ceux qui ont le moins de matchs ce mois-ci
        const monthLoad = quad.reduce((s, j) => s + nbMois[j], 0);
        // Ne pas mettre ensemble les joueurs qui ont le plus d'avance : écart de total du mois entre les 2 équipes
        const ecartEquipes = Math.abs((nbMois[tA[0]] + nbMois[tA[1]]) - (nbMois[tB[0]] + nbMois[tB[1]]));
        // Variété dans la journée : éviter de refaire les mêmes duos / les mêmes affrontements aujourd'hui
        const duosJour = [duoCount(matchsJour, tA[0], tA[1]), duoCount(matchsJour, tB[0], tB[1])];
        const oppsJour = [
          oppCount(matchsJour, tA[0], tB[0]), oppCount(matchsJour, tA[0], tB[1]),
          oppCount(matchsJour, tA[1], tB[0]), oppCount(matchsJour, tA[1], tB[1]),
        ];
        const repetJourMax = Math.max(...duosJour, ...oppsJour);
        const repetJourSum = duosJour.reduce((s, n) => s + n, 0) + oppsJour.reduce((s, n) => s + n, 0);
        const duoMax = Math.max(...duos);
        const oppMax = Math.max(...opps);
        options.push({ tA, tB, score, maxRepeat, newPairs, duos, opps, dayLoad, dayMax, monthLoad, duoMax, duoSum, oppMax, oppSum, ecartEquipes, repetJourMax, repetJourSum });
      });
    }
    // Ordre de priorité (pas de rattrapage du total du mois) :
    //  1. qui a le moins joué aujourd'hui                          (dayLoad, puis dayMax)
    //  1b. ne pas refaire aujourd'hui les mêmes duos / affrontements (repetJourMax, puis repetJourSum)
    //  2. le duo le moins formé ce mois                            (duoMax, puis duoSum)
    //     puis ne pas associer les joueurs qui ont le plus d'avance (ecartEquipes)
    //  3. les adversaires les moins affrontés                      (oppMax, puis oppSum)
    //  4. le plus d'associations inédites                          (newPairs)
    options.sort((x, y) =>
      x.dayLoad - y.dayLoad || x.dayMax - y.dayMax ||
      x.repetJourMax - y.repetJourMax || x.repetJourSum - y.repetJourSum ||
      x.duoMax - y.duoMax || x.duoSum - y.duoSum ||
      x.ecartEquipes - y.ecartEquipes ||
      x.oppMax - y.oppMax || x.oppSum - y.oppSum ||
      y.newPairs - x.newPairs);
    const pick = options[nav(options.length)];
    const rank = suggestIdx + 1;
    document.getElementById('s-a1').value = pick.tA[0];
    document.getElementById('s-a2').value = pick.tA[1];
    document.getElementById('s-b1').value = pick.tB[0];
    document.getElementById('s-b2').value = pick.tB[1];
    const repos = actifs.filter(j => ![...pick.tA, ...pick.tB].includes(j));
    showSuggestInfo(`Proposition ${rank}/${options.length} · ce mois : ${pick.tA[0]} & ${pick.tA[1]} ensemble ${pick.duos[0]}×, ${pick.tB[0]} & ${pick.tB[1]} ensemble ${pick.duos[1]}× · ${pick.newPairs} nouvelle(s) association(s) sur 6
Aujourd'hui : ${actifs.map(j => `${j} ${nbJour[j]}`).join(' · ')}${repos.length ? ` — au repos : ${repos.join(', ')}` : ''}
Ce mois : ${actifs.map(j => `${j} ${nbMois[j]}`).join(' · ')}`);
  } else {
    if (actifs.length < 2) { alert('Il faut au moins 2 joueurs présents (hors pause) pour proposer un match.'); return; }
    const options = [];
    for (let i = 0; i < actifs.length; i++)
    for (let k = i+1; k < actifs.length; k++) {
      const dayLoad = nbJour[actifs[i]] + nbJour[actifs[k]];
      const dayMax = Math.max(nbJour[actifs[i]], nbJour[actifs[k]]);
      const monthLoad = nbMois[actifs[i]] + nbMois[actifs[k]];
      options.push({ j1: actifs[i], j2: actifs[k], n: confrontCount(matchsMois, actifs[i], actifs[k]), dayLoad, dayMax, monthLoad });
    }
    options.forEach(o => { o.nJour = confrontCount(matchsJour, o.j1, o.j2); });
    options.sort((x, y) => x.dayLoad - y.dayLoad || x.dayMax - y.dayMax || x.nJour - y.nJour || x.n - y.n);
    const pick = options[nav(options.length)];
    const rank = suggestIdx + 1;
    document.getElementById('s-1a').value = pick.j1;
    document.getElementById('s-1b').value = pick.j2;
    showSuggestInfo(`Proposition ${rank}/${options.length} · ${pick.j1} vs ${pick.j2} : ${pick.n} confrontation(s) ce mois
Aujourd'hui : ${actifs.map(j => `${j} ${nbJour[j]}`).join(' · ')}
Ce mois : ${actifs.map(j => `${j} ${nbMois[j]}`).join(' · ')}`);
  }
  updateWinnerPreview();
}
window.suggestMatch = suggestMatch;

// Règles de priorité des propositions (bouton ⓘ), dans l'ordre exact du tri de suggestMatch
function ouvrirReglesSuggestion() {
  const regles = currentMode === '2v2' ? [
    ['Ceux qui ont le moins joué aujourd’hui', 'Total des matchs du jour des 4 joueurs, puis celui qui en a le plus joué.'],
    ['Pas de répétition dans la journée', 'On évite de reformer un duo ou un affrontement déjà joué aujourd’hui.'],
    ['Les duos les moins formés ce mois-ci', 'On fait jouer ensemble ceux qui ont le moins fait équipe sur le mois.'],
    ['Des équipes équilibrées', 'On n’associe pas les joueurs qui ont le plus de matchs sur le mois : les deux équipes doivent avoir un total proche.'],
    ['Les adversaires les moins affrontés ce mois-ci', 'On oppose ceux qui se sont le moins rencontrés sur le mois.'],
    ['Le plus d’associations inédites', 'À égalité, on privilégie les duos et affrontements jamais vus ce mois-ci.'],
  ] : [
    ['Ceux qui ont le moins joué aujourd’hui', 'Total des matchs du jour des 2 joueurs, puis celui qui en a le plus joué.'],
    ['Pas de répétition dans la journée', 'On évite une confrontation déjà jouée aujourd’hui.'],
    ['Les confrontations les moins jouées ce mois-ci', 'On oppose ceux qui se sont le moins affrontés sur le mois.'],
  ];
  const corps = `<ol class="regles-liste">${regles.map(([t, d]) => `<li><strong>${t}</strong><span>${d}</span></li>`).join('')}</ol>` +
    `<p class="regles-note">Seuls les joueurs présents et hors pause sont proposés. Le mois et la date pris en compte sont ceux du formulaire. ◀ ▶ font défiler les propositions suivantes dans cet ordre.</p>`;
  ouvrirMiniModal('Comment les matchs sont proposés', currentMode === '2v2' ? 'Mode 2 vs 2 · par ordre de priorité' : 'Mode 1 vs 1 · par ordre de priorité', corps);
}
window.ouvrirReglesSuggestion = ouvrirReglesSuggestion;

// ─── Cotes façon paris sportifs (2v2 uniquement) ──────────────────────────────
// Niveau Elo rejoué sur tout l'historique + forme récente + historique de l'affiche exacte, marge 6 %
const COTE_MARGE = 1.06, COTE_MIN = 1.05, COTE_MAX = 15;
const ELO_K = 24, FORME_N = 10, FORME_DECROISSANCE = 0.85, FORME_POIDS = 200, AFFICHE_POIDS = 6;
let eloCache = { key: '', R: {}, hist: {} };

function calculerElo() {
  const matchs = state['2v2'].matchs;
  const key = `${matchs.length}|${matchs.map(m => `${m._id}:${m.ba}-${m.bb}:${m.a1}${m.a2}${m.b1}${m.b2}`).join(',')}`;
  if (eloCache.key === key) return eloCache;
  const R = {}, hist = {};
  const r = j => (R[j] ??= 1500);
  // Ordre chronologique : les identifiants Firebase (push) sont croissants dans le temps
  [...matchs].sort((x, y) => (x._id < y._id ? -1 : x._id > y._id ? 1 : 0)).forEach(m => {
    const A = [m.a1, m.a2], B = [m.b1, m.b2];
    if (A.concat(B).some(j => !j)) return;
    const ra = (r(A[0]) + r(A[1])) / 2, rb = (r(B[0]) + r(B[1])) / 2;
    const attendu = 1 / (1 + Math.pow(10, (rb - ra) / 400));
    const gagneA = m.ba > m.bb ? 1 : 0;
    // Plus l'écart de buts est grand, plus le match compte (5 buts d'écart ≈ coefficient 1)
    const ecart = Math.log(Math.abs(m.ba - m.bb) + 1) / Math.log(6);
    const delta = ELO_K * ecart * (gagneA - attendu);
    A.forEach(j => { R[j] += delta; (hist[j] ??= []).push(gagneA); });
    B.forEach(j => { R[j] -= delta; (hist[j] ??= []).push(1 - gagneA); });
  });
  eloCache = { key, R, hist };
  return eloCache;
}

function formeJoueur(hist, j) {
  const h = (hist[j] || []).slice(-FORME_N);
  if (!h.length) return 0.5;
  let s = 0, w = 0;
  h.forEach((v, i) => { const p = Math.pow(FORME_DECROISSANCE, h.length - 1 - i); s += v * p; w += p; });
  return s / w;
}

function calculerCotes(tA, tB) {
  const { R, hist } = calculerElo();
  const elo = j => R[j] ?? 1500;
  const niveauA = (elo(tA[0]) + elo(tA[1])) / 2, niveauB = (elo(tB[0]) + elo(tB[1])) / 2;
  const formeA = (formeJoueur(hist, tA[0]) + formeJoueur(hist, tA[1])) / 2;
  const formeB = (formeJoueur(hist, tB[0]) + formeJoueur(hist, tB[1])) / 2;
  const diff = (niveauA - niveauB) + FORME_POIDS * (formeA - formeB);
  const pModele = 1 / (1 + Math.pow(10, -diff / 400));
  // Historique de l'affiche exacte (mêmes équipes, quel que soit le côté)
  const memes = (x, y) => x.length === y.length && x.every(j => y.includes(j));
  let vA = 0, n = 0;
  state['2v2'].matchs.forEach(m => {
    const X = [m.a1, m.a2], Y = [m.b1, m.b2];
    if (memes(X, tA) && memes(Y, tB)) { n++; if (m.ba > m.bb) vA++; }
    else if (memes(X, tB) && memes(Y, tA)) { n++; if (m.bb > m.ba) vA++; }
  });
  const pA = (pModele * AFFICHE_POIDS + vA) / (AFFICHE_POIDS + n);
  const cote = p => Math.min(COTE_MAX, Math.max(COTE_MIN, 1 / (p * COTE_MARGE)));
  return { pA, coteA: cote(pA), coteB: cote(1 - pA), vA, n, niveauA, niveauB, hist };
}

function renderCotes() {
  const el = document.getElementById('cotes-match');
  if (!el) return;
  const ids = ['s-a1', 's-a2', 's-b1', 's-b2'];
  const [a1, a2, b1, b2] = ids.map(id => document.getElementById(id)?.value || '');
  const tous = [a1, a2, b1, b2];
  if (currentMode !== '2v2' || tous.some(j => !j) || new Set(tous).size < 4) { el.style.display = 'none'; return; }
  const tA = [a1, a2], tB = [b1, b2];
  const c = calculerCotes(tA, tB);
  const pctA = Math.round(c.pA * 100), pctB = 100 - pctA;
  const favA = c.pA >= 0.5;
  const chips = j => {
    const h = (c.hist[j] || []).slice(-5);
    if (!h.length) return '<span class="cote-nouveau">aucun match</span>';
    return h.map(v => `<i class="cote-chip ${v ? 'v' : 'd'}">${v ? 'V' : 'D'}</i>`).join('');
  };
  const ligne = j => `<div class="cote-forme-ligne"><span>${j}</span><span>${chips(j)}</span></div>`;
  const tag = fav => fav ? '<span class="cote-tag fav">Favori</span>' : '<span class="cote-tag">Outsider</span>';
  const affiche = c.n
    ? `Cette affiche : <b>${c.vA} V – ${c.n - c.vA} D</b> pour A (${c.n} match${c.n > 1 ? 's' : ''})`
    : 'Affiche inédite';
  el.innerHTML = `
    <div class="cotes-tete"><span>Cotes · vainqueur du match</span></div>
    <div class="cotes-corps">
      <div class="cotes-duel">
        <div class="cote-bloc cote-a ${favA ? 'favori' : ''}">
          <div class="cote-haut"><span class="cote-equipe">Équipe A</span>${tag(favA)}</div>
          <div class="cote-noms">${a1} &amp; ${a2}</div>
          <div class="cote-valeur">${c.coteA.toFixed(2)}</div>
        </div>
        <div class="cotes-vs">VS</div>
        <div class="cote-bloc cote-b ${!favA ? 'favori' : ''}">
          <div class="cote-haut"><span class="cote-equipe">Équipe B</span>${tag(!favA)}</div>
          <div class="cote-noms">${b1} &amp; ${b2}</div>
          <div class="cote-valeur">${c.coteB.toFixed(2)}</div>
        </div>
      </div>
      <div class="cotes-barre"><div class="a" style="width:${pctA}%"></div><div class="b" style="width:${pctB}%"></div></div>
      <div class="cotes-pct"><span>${pctA} % de chances</span><span>${pctB} % de chances</span></div>
      <div class="cotes-forme">
        <div>${ligne(a1)}${ligne(a2)}</div>
        <div>${ligne(b1)}${ligne(b2)}</div>
      </div>
      <div class="cotes-pied">
        <span>${affiche}</span>
        <span>Niveau : <b>${Math.round(c.niveauA)}</b> vs <b>${Math.round(c.niveauB)}</b></span>
      </div>
    </div>
    <div class="cotes-note">5 derniers matchs, le plus récent à droite</div>`;
  el.style.display = 'block';
}

function updateWinnerPreview() {
  syncChips();
  renderCotes();
  const preview = document.getElementById('winner-preview');
  if (!preview) return;
  let ba, bb, labelA, labelB;
  if (currentMode === '2v2') {
    ba = parseInt(document.getElementById('s-ba')?.value) || 0;
    bb = parseInt(document.getElementById('s-bb')?.value) || 0;
    const a1 = document.getElementById('s-a1')?.value || '';
    const a2 = document.getElementById('s-a2')?.value || '';
    const b1 = document.getElementById('s-b1')?.value || '';
    const b2 = document.getElementById('s-b2')?.value || '';
    labelA = `${a1} & ${a2}`; labelB = `${b1} & ${b2}`;
  } else {
    ba = parseInt(document.getElementById('s-1ba')?.value) || 0;
    bb = parseInt(document.getElementById('s-1bb')?.value) || 0;
    labelA = document.getElementById('s-1a')?.value || '';
    labelB = document.getElementById('s-1b')?.value || '';
  }
  if (ba === bb) { preview.style.display = 'none'; return; }
  preview.style.display = 'block';
  if (ba > bb) {
    preview.className = 'winner-a';
    preview.textContent = `🏆 ${labelA} gagne (${ba} – ${bb})`;
  } else {
    preview.className = 'winner-b';
    preview.textContent = `🏆 ${labelB} gagne (${bb} – ${ba})`;
  }
}
window.updateWinnerPreview = updateWinnerPreview;

async function saveMatch() {
  const pSaisie = parseInt(document.getElementById('s-mois').value);
  const mois = moisDe(pSaisie), annee = anneeDe(pSaisie);
  const date = document.getElementById('s-date').value;
  const msg = document.getElementById('s-msg');
  let matchData;

  if (currentMode === '2v2') {
    const a1 = document.getElementById('s-a1').value;
    const a2 = document.getElementById('s-a2').value;
    const b1 = document.getElementById('s-b1').value;
    const b2 = document.getElementById('s-b2').value;
    const ba = parseInt(document.getElementById('s-ba').value) || 0;
    const bb = parseInt(document.getElementById('s-bb').value) || 0;
    if (new Set([a1,a2,b1,b2]).size < 4) { msg.textContent = '⚠ 4 joueurs différents requis.'; msg.className = 'save-msg error'; return; }
    if (ba === bb) { msg.textContent = '⚠ Pas de match nul.'; msg.className = 'save-msg error'; return; }
    matchData = { mois, annee, a1, a2, b1, b2, ba, bb, date };
  } else {
    const a1 = document.getElementById('s-1a').value;
    const b1 = document.getElementById('s-1b').value;
    const ba = parseInt(document.getElementById('s-1ba').value) || 0;
    const bb = parseInt(document.getElementById('s-1bb').value) || 0;
    if (a1 === b1) { msg.textContent = '⚠ 2 joueurs différents requis.'; msg.className = 'save-msg error'; return; }
    if (ba === bb) { msg.textContent = '⚠ Pas de match nul.'; msg.className = 'save-msg error'; return; }
    matchData = { mois, annee, a1, b1, ba, bb, date };
  }

  const btn = document.querySelector('#page-saisie .form-actions .btn-primary');
  btn.disabled = true; btn.textContent = 'Enregistrement...';
  msg.textContent = ''; msg.className = 'save-msg';
  try {
    await fbPush(`/${currentMode}/matchs`, matchData);
  } catch (e) {
    console.error(e);
    btn.disabled = false; btn.textContent = 'Enregistrer le match';
    msg.textContent = `⚠ Match non enregistré : ${e.message}. Vérifie ta connexion puis réessaie (et regarde l'historique pour éviter un doublon).`;
    msg.className = 'save-msg error';
    return;
  }
  try { await reloadMatchs(currentMode, false); } catch (e) { console.error(e); }

  // Reset scores
  if (currentMode === '2v2') { document.getElementById('s-ba').value = 0; document.getElementById('s-bb').value = 0; }
  else { document.getElementById('s-1ba').value = 0; document.getElementById('s-1bb').value = 0; }
  updateWinnerPreview();
  msg.textContent = '✓ Match enregistré !'; msg.className = 'save-msg';
  btn.disabled = false; btn.textContent = 'Enregistrer le match';
  launchConfetti();
  setTimeout(() => { msg.textContent = ''; }, 3000);
}
window.saveMatch = saveMatch;

// ─── Render: Classement (onglets année + mois) ────────────────────────────────
function renderClassement() {
  const annees = anneesConnues();
  if (!annees.includes(classAnnee)) classAnnee = annees[annees.length - 1];
  document.getElementById('year-tabs').innerHTML = annees.map(a =>
    `<button class="year-tab ${a === classAnnee ? 'active' : ''}" role="tab" aria-selected="${a === classAnnee}" onclick="setClassAnnee(${a})">${a}</button>`
  ).join('');
  const aDesMatchs = i => S().matchs.some(x => x.p === periode(classAnnee, i));
  document.getElementById('month-pills').innerHTML =
    `<button class="month-pill year-pill ${classVue === 'annee' ? 'active' : ''}" role="tab" aria-selected="${classVue === 'annee'}" onclick="setClassVue('annee')">Année ${classAnnee}</button>` +
    MOIS_NOMS.map((m, i) =>
      `<button class="month-pill ${i === classVue ? 'active' : ''} ${!aDesMatchs(i) ? 'empty' : ''}" role="tab" aria-selected="${i === classVue}" onclick="setClassVue(${i})">${m}</button>`
    ).join('');
  const annuel = classVue === 'annee';
  document.getElementById('vue-annee').style.display = annuel ? '' : 'none';
  document.getElementById('vue-mois').style.display = annuel ? 'none' : '';
  document.getElementById('classement-title').textContent = annuel
    ? `Classement ${classAnnee}`
    : `${MOIS_NOMS[classVue]} ${classAnnee}`;
  derniersClasses = [];
  if (annuel) renderAnnuel(); else renderMensuel(periode(classAnnee, classVue));
  renderStatsPeriode();
}
window.renderClassement = renderClassement;
function setClassAnnee(a) { classAnnee = a; renderClassement(); }
function setClassVue(v) { classVue = v; renderClassement(); }
window.setClassAnnee = setClassAnnee;
window.setClassVue = setClassVue;

// ─── Render: Mensuel ──────────────────────────────────────────────────────────
function renderMensuel(p) {
  const matchsMois = S().matchs.filter(m => m.p === p);
  const content = document.getElementById('mensuel-content');
  const seuilPourcent = getSeuilPct(p);
  const inputPct = document.getElementById('seuil-pct');
  if (inputPct && document.activeElement !== inputPct) inputPct.value = seuilPourcent;
  const labelPct = document.getElementById('seuil-label');
  const nomMois = MOIS_NOMS[moisDe(p)].toLowerCase();
  if (labelPct) labelPct.textContent = `Seuil ${/^[aeiouyàâéèêîôû]/.test(nomMois) ? 'd’' : 'de '}${nomMois}`;
  const seuilRes0 = document.getElementById('seuil-result');
  if (seuilRes0) seuilRes0.textContent = '';
  if (!matchsMois.length) {
    const subLabel0 = document.getElementById('classement-sub');
    if (subLabel0) subLabel0.textContent = `Seuil : ${seuilPourcent} % des matchs du joueur médian du mois (3 minimum)`;
    content.innerHTML = `<div class="empty-state"><div class="empty-icon">📭</div><p>Aucun match en ${MOIS_NOMS[moisDe(p)].toLowerCase()} ${anneeDe(p)}.</p></div>`;
    return;
  }

  // Seuil dynamique : X % du nombre de matchs du joueur médian du mois, arrondi au supérieur, 3 minimum
  const joueursMoisAll = [...new Set(matchsMois.flatMap(m => currentMode === '1v1' ? [m.a1,m.b1] : [m.a1,m.a2,m.b1,m.b2]))];
  const { seuil: SEUIL_MOIS, mediane } = seuilDynamique(matchsMois, seuilPourcent);
  const subLabel = document.getElementById('classement-sub');
  if (subLabel) subLabel.textContent =
    `Seuil actuel : ${SEUIL_MOIS} matchs (${seuilPourcent} % de la médiane du mois, ${String(mediane).replace('.', ',')} matchs · joueurs à 4 matchs ou plus)`;
  const seuilRes = document.getElementById('seuil-result');
  if (seuilRes) seuilRes.textContent = `→ ${SEUIL_MOIS} matchs minimum`;

  let qualifies = sortedRanking(matchsMois, S().joueurs, SEUIL_MOIS);
  let nonQualifies = S().joueurs
    .map(j => ({ j, ...calcStats(matchsMois, j) }))
    .filter(r => r.matchs > 0 && r.matchs < SEUIL_MOIS)
    .sort((a, b) => b.v - a.v || b.ratio - a.ratio || b.diff - a.diff);
  // Tout début de mois : personne n'a encore atteint le seuil → classement provisoire de tout le monde
  if (!qualifies.length) {
    qualifies = sortedRanking(matchsMois, S().joueurs, 1);
    nonQualifies = [];
    if (subLabel) subLabel.textContent = `Classement provisoire : personne n'a encore ${SEUIL_MOIS} matchs`;
  }
  derniersClasses = qualifies.map(r => r.j);
  const ranked = [...qualifies, ...nonQualifies];
  const medals = ['🥇','🥈','🥉'];
  const joueursMois = joueursMoisAll;

  content.innerHTML = `
    <div style="display:flex;gap:.75rem;margin-bottom:1rem;flex-wrap:wrap">
      <div class="duo-stat-card" style="flex:1;min-width:100px"><div class="duo-stat-label">Matchs joués</div><div class="duo-stat-value">${matchsMois.length}</div></div>
      <div class="duo-stat-card" style="flex:1;min-width:100px"><div class="duo-stat-label">Joueurs actifs</div><div class="duo-stat-value">${joueursMois.length}</div></div>
      <div class="duo-stat-card" style="flex:1;min-width:100px"><div class="duo-stat-label">Classés</div><div class="duo-stat-value">${qualifies.length}</div></div>
    </div>
    <div class="card">
      <table class="ranking-table"><thead><tr><th class="col-rank">Rang</th><th>Joueur</th><th class="col-num">V</th><th class="col-num">D</th><th class="col-num">Matchs</th><th class="col-num">Diff.</th><th class="col-num">Ratio</th></tr></thead>
      <tbody>
        ${(() => {
          const seuilDe = m => { const s = seuilDynamique(m, seuilPourcent).seuil; return defaultRanking(m, S().joueurs, s).length ? s : 1; };
          const evoM = evolutionClasses(matchsMois, S().joueurs, seuilDe);
          return ranked.map((r, i) => {
          const estClasse = i < qualifies.length;
          const medal = (estClasse && i < 3) ? medals[i] : (i+1);
          const diffClass = r.diff > 0 ? 'diff-pos' : r.diff < 0 ? 'diff-neg' : '';
          const diffStr = r.diff > 0 ? '+'+r.diff : r.diff;
          const e = evoM[r.j] || 0;
          const evoIcon = !estClasse ? '' : e > 0 ? '<span style="color:#16a34a;font-size:10px">▲</span>' : e < 0 ? '<span style="color:#dc2626;font-size:10px">▼</span>' : '';
          const streakM = getStreak(matchsMois, r.j);
          const lossM = getLossStreak(matchsMois, r.j);
          const flamme = streakM >= 3
            ? ` <span style="font-size:11px;background:#fef3c7;color:#92400e;padding:1px 6px;border-radius:100px;font-weight:600" title="${streakM} victoires d’affilée">🔥${streakM}</span>`
            : lossM >= 3
              ? ` <span style="font-size:11px;background:#e0f2fe;color:#075985;padding:1px 6px;border-radius:100px;font-weight:600" title="${lossM} défaites d’affilée">❄️${lossM}</span>`
              : '';
          const divider = (i === qualifies.length && nonQualifies.length)
            ? `<tr><td colspan="7" style="font-size:11px;color:var(--text-soft);padding:8px 12px;background:var(--surface-2);border-top:1px dashed var(--border);font-weight:600">Moins de ${SEUIL_MOIS} matchs joués — classés par nombre de victoires</td></tr>`
            : '';
          return `${divider}<tr><td class="col-rank">${medal}${evoIcon}</td><td style="font-weight:600">${r.j}${flamme}</td><td class="col-num">${r.v}</td><td class="col-num">${r.d}</td><td class="col-num">${r.matchs}</td><td class="col-num ${diffClass}">${diffStr}</td><td class="col-num" style="font-weight:600">${r.ratio}%</td></tr>`;
        }).join(''); })()}
      </tbody></table>
    </div>`;
}
window.renderMensuel = renderMensuel;

// ─── Statistiques de la période (sous le classement) ──────────────────────────
// Reprennent la période affichée : un mois, ou l'année entière.
let derniersClasses = [];   // joueurs classés (au-dessus du seuil) dans le classement affiché
let courbeMasquee = new Set(); // joueurs masqués sur la courbe (puces cliquables)
let courbeCle = '';         // période + mode de la courbe : on réinitialise les puces quand elle change
let courbeData = null;

const stEsc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const joueursDe = m => m.a2 ? [m.a1, m.a2, m.b1, m.b2] : [m.a1, m.b1];
const equipesDe = m => m.a2 ? [[m.a1, m.a2], [m.b1, m.b2]] : [[m.a1], [m.b1]];
const equipeDe = (m, j) => equipesDe(m).findIndex(e => e.includes(j));
const gagneur = m => m.ba > m.bb ? 0 : 1;
const fr1 = x => String(Math.round(x * 10) / 10).replace('.', ',');
const pctDe = (v, n) => n ? Math.round(v / n * 100) : 0;
const rangFr = n => n === 1 ? '1er' : n + 'e';
const jourCourt = d => { try { return new Date(d + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }); } catch (e) { return d; } };

// Minimum de matchs pour qu'un duo (ou un adversaire) compte dans un « meilleur / pire » :
// la moitié de la médiane de ceux qui ont au moins 4 matchs, et jamais moins de 4.
// Évite qu'un duo à 2-3 matchs, forcément plus facile à garder à 100 %, passe devant des duos à 15 matchs.
const MIN_MATCHS_STAT = 4;
function minimumRelatif(counts) {
  const n = counts.filter(x => x >= MIN_MATCHS_STAT).sort((a, b) => a - b);
  if (!n.length) return MIN_MATCHS_STAT;
  const mi = Math.floor(n.length / 2);
  const med = n.length % 2 ? n[mi] : (n[mi - 1] + n[mi]) / 2;
  return Math.max(MIN_MATCHS_STAT, Math.ceil(med / 2));
}

const stTitre = t => `<h3 class="stats-titre">${t}</h3>`;
const stCarte = (label, valeur, sous = '', o = {}) =>
  `<div class="duo-stat-card stat-card${o.cle ? ' stat-clic' : ''}"${o.titre ? ` title="${stEsc(o.titre)}"` : ''}` +
  (o.cle ? ` role="button" tabindex="0" onclick="ouvrirListeMatchs('${o.cle}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();ouvrirListeMatchs('${o.cle}')}"` : '') +
  `><div class="duo-stat-label">${label}</div>` +
  `<div class="${o.texte ? 'stat-text' : 'duo-stat-value'}">${valeur}</div>${sous ? `<div class="stat-sub">${sous}</div>` : ''}</div>`;

// ── Activité
function blocActivite(ms) {
  const buts = ms.reduce((s, m) => s + m.ba + m.bb, 0);
  return `<div class="duo-stats-grid">` +
    stCarte('Matchs joués', ms.length) +
    stCarte('Buts marqués', buts, `${fr1(buts / ms.length)} par match`) +
    `</div>`;
}

// ── Matchs marquants : cartes cliquables qui ouvrent la liste des matchs concernés sur la période
let listesStats = {};
// Du plus récent au plus ancien (mois, puis date, puis ordre de saisie)
const plusRecentsDabord = ms => ms.map((m, i) => ({ m, i }))
  .sort((x, y) => y.m.p - x.m.p || (y.m.date || '').localeCompare(x.m.date || '') || y.i - x.i)
  .map(x => x.m);

function blocMarquants(ms, libelle) {
  const dixZero = ms.filter(m => Math.max(m.ba, m.bb) === 10 && Math.min(m.ba, m.bb) === 0);
  const serres = ms.filter(m => Math.abs(m.ba - m.bb) === 1);
  listesStats = {
    dixZero: { titre: 'Matchs à 10-0', periode: libelle, ms: plusRecentsDabord(dixZero) },
    serres: { titre: 'Matchs à 1 but d’écart', periode: libelle, ms: plusRecentsDabord(serres) },
  };
  const carte = (cle, label, liste) => liste.length
    ? stCarte(label, liste.length, '<span class="stat-lien">Voir les matchs ›</span>', { cle })
    : stCarte(label, 0, 'Aucun sur la période');
  return `<div class="duo-stats-grid">` +
    carte('dixZero', 'Matchs à 10-0', dixZero) +
    carte('serres', 'Matchs à 1 but d’écart', serres) +
    `</div>`;
}

// ── Petite fenêtre (liste de matchs, règles de suggestion)
function ouvrirMiniModal(titre, sousTitre, corpsHTML) {
  document.getElementById('mini-modal-titre').textContent = titre;
  const st = document.getElementById('mini-modal-sous');
  st.textContent = sousTitre || '';
  st.style.display = sousTitre ? '' : 'none';
  document.getElementById('mini-modal-corps').innerHTML = corpsHTML;
  document.getElementById('mini-modal').style.display = 'flex';
  document.body.style.overflow = 'hidden';
  document.getElementById('mini-modal-fermer').focus();
}
function fermerMiniModal() {
  const el = document.getElementById('mini-modal');
  if (el.style.display === 'none') return;
  el.style.display = 'none';
  document.body.style.overflow = '';
}
window.fermerMiniModal = fermerMiniModal;
document.addEventListener('keydown', e => { if (e.key === 'Escape') fermerMiniModal(); });

function ouvrirListeMatchs(cle) {
  const l = listesStats[cle];
  if (!l || !l.ms.length) return;
  const lignes = l.ms.map(m => {
    const w = gagneur(m), eq = equipesDe(m);
    const sg = w === 0 ? m.ba : m.bb, sp = w === 0 ? m.bb : m.ba;
    return `<div class="mm-ligne">` +
      `<span class="mm-date">${m.date ? jourCourt(m.date) : libMoisCourt(m.p)}</span>` +
      `<span class="mm-equipe mm-gagnant">${stEsc(eq[w].join(' & '))}</span>` +
      `<span class="mm-score">${sg} – ${sp}</span>` +
      `<span class="mm-equipe">${stEsc(eq[1 - w].join(' & '))}</span></div>`;
  }).join('');
  ouvrirMiniModal(l.titre, `${l.ms.length} match${l.ms.length > 1 ? 's' : ''} · ${l.periode}`, `<div class="mm-liste">${lignes}</div>`);
}
window.ouvrirListeMatchs = ouvrirListeMatchs;

// ── Séries de victoires et de défaites
function blocJoueurs(ms) {
  const actifs = [...new Set(ms.flatMap(joueursDe))];
  // Séries les plus longues de la période
  const series = {};
  actifs.forEach(j => {
    let w = 0, l = 0, mw = 0, ml = 0;
    ms.forEach(m => {
      const e = equipeDe(m, j); if (e < 0) return;
      if (gagneur(m) === e) { w++; l = 0; if (w > mw) mw = w; } else { l++; w = 0; if (l > ml) ml = l; }
    });
    series[j] = { mw, ml };
  });
  const serieMax = cle => { const max = Math.max(0, ...actifs.map(j => series[j][cle])); return { max, js: actifs.filter(j => series[j][cle] === max) }; };
  const sv = serieMax('mw'), sd = serieMax('ml');
  const noms = a => a.length > 3 ? a.slice(0, 3).map(stEsc).join(', ') + '…' : a.map(stEsc).join(', ');
  return `<div class="duo-stats-grid">` +
    stCarte('Série de victoires', sv.max >= 2 ? sv.max : '—', sv.max >= 2 ? noms(sv.js) : '') +
    stCarte('Série de défaites', sd.max >= 2 ? sd.max : '—', sd.max >= 2 ? noms(sd.js) : '') +
    `</div>`;
}

// ── Duos (2v2) / face-à-face (1v1) + bête noire de chaque joueur
function blocDuos(ms) {
  const duo = {};
  ms.forEach(m => {
    if (m.a2) {
      equipesDe(m).forEach((e, i) => {
        const cle = [...e].sort().join('|');
        const x = duo[cle] = duo[cle] || { a: [...e].sort()[0], b: [...e].sort()[1], v: 0, d: 0, diff: 0, n: 0 };
        x.n++; if (gagneur(m) === i) x.v++; else x.d++;
        x.diff += i === 0 ? m.ba - m.bb : m.bb - m.ba;
      });
    } else {
      const [p, q] = [m.a1, m.b1].sort();
      const x = duo[p + '|' + q] = duo[p + '|' + q] || { a: p, b: q, va: 0, vb: 0, n: 0 };
      x.n++;
      const gagnant = gagneur(m) === 0 ? m.a1 : m.b1;
      if (gagnant === p) x.va++; else x.vb++;
    }
  });
  const liste = Object.values(duo);
  let html = '';

  if (currentMode === '2v2') {
    const minDuo = minimumRelatif(liste.map(x => x.n));
    const eligibles = liste.filter(x => x.n >= minDuo).map(x => ({ ...x, ratio: pctDe(x.v, x.n) }))
      .sort((a, b) => b.ratio - a.ratio || b.diff - a.diff || b.n - a.n);
    // 5 meilleurs et 5 pires ; avec moins de 10 duos éligibles on coupe en deux pour qu'aucun duo ne figure dans les deux listes.
    // Un duo au-dessus de 50 % de victoires n'est jamais affiché parmi les pires.
    const nb = eligibles.length;
    const nbMeilleurs = Math.min(5, Math.ceil(nb / 2));
    const meilleurs = eligibles.slice(0, nbMeilleurs);
    const pires = eligibles.slice(nbMeilleurs).filter(x => x.ratio <= 50).reverse().slice(0, 5); // le pire en premier
    const ligneDuo = (x, rang) => `<div class="stats-ligne"><span class="stats-rang">${rang}</span><span class="stats-nom">${stEsc(x.a)} & ${stEsc(x.b)}<small class="stats-detail">${x.v}V – ${x.d}D · ${x.n} matchs</small></span><strong>${x.ratio} %</strong></div>`;
    const listeDuos = (titre, items, rangs, vide) =>
      `<div class="card stats-liste"><div class="stats-liste-tete"><strong>${titre}</strong><span>au moins ${minDuo} matchs ensemble</span></div>` +
      (items.length ? items.map((x, i) => ligneDuo(x, rangs[i])).join('') : `<div class="stats-vide">${vide}</div>`) + `</div>`;
    const vide = `Aucun duo n’a encore ${minDuo} matchs ensemble sur cette période.`;
    html += listeDuos('Meilleurs duos', meilleurs, ['🥇', '🥈', '🥉', '4', '5'], vide);
    html += listeDuos('Pires duos', pires, ['1', '2', '3', '4', '5'],
      nb > nbMeilleurs ? 'Aucun duo à 50 % de victoires ou moins sur cette période.' : vide);
  } else {
    const plusJoue = [...liste].sort((a, b) => b.n - a.n)[0];
    if (plusJoue) html += `<div class="duo-stats-grid">` +
      stCarte('Duel le plus disputé', `${stEsc(plusJoue.a)} – ${stEsc(plusJoue.b)}`, `${plusJoue.n} matchs · ${plusJoue.va} – ${plusJoue.vb}`, { texte: true }) + `</div>`;
  }

  // Bête noire : l'adversaire contre qui le joueur gagne le moins, avec un minimum de matchs face à face
  const vs = {};
  const ajoute = (j, o, gagne) => {
    const e = ((vs[j] = vs[j] || {})[o] = vs[j][o] || { v: 0, d: 0, n: 0 });
    e.n++; if (gagne) e.v++; else e.d++;
  };
  ms.forEach(m => {
    const [eA, eB] = equipesDe(m), w = gagneur(m);
    eA.forEach(j => eB.forEach(o => { ajoute(j, o, w === 0); ajoute(o, j, w === 1); }));
  });
  const tousN = []; Object.values(vs).forEach(o => Object.values(o).forEach(e => tousN.push(e.n)));
  const minOpp = minimumRelatif(tousN);
  const ordre = defaultRanking(ms, [...new Set(ms.flatMap(joueursDe))], 1).map(r => r.j);
  const lignes = ordre.map(j => {
    const cands = Object.entries(vs[j] || {}).filter(([, e]) => e.n >= minOpp && e.v < e.d)
      .map(([o, e]) => ({ o, ...e, ratio: pctDe(e.v, e.n) }))
      .sort((a, b) => a.ratio - b.ratio || b.d - a.d || b.n - a.n);
    return cands.length ? { j, ...cands[0] } : null;
  }).filter(Boolean);
  html += `<div class="card stats-liste"><div class="stats-liste-tete"><strong>Bête noire de chaque joueur</strong><span>au moins ${minOpp} matchs face à face</span></div>` +
    (lignes.length
      ? `<table class="ranking-table"><thead><tr><th>Joueur</th><th>Bête noire</th><th class="col-num">Bilan</th><th class="col-num">Victoires</th></tr></thead><tbody>` +
        lignes.map(l => `<tr><td style="font-weight:600">${stEsc(l.j)}</td><td>${stEsc(l.o)}</td><td class="col-num">${l.v}V – ${l.d}D</td><td class="col-num" style="font-weight:600">${l.ratio} %</td></tr>`).join('') +
        `</tbody></table>`
      : `<div class="stats-vide">Aucun joueur n’a de bilan négatif face à un adversaire sur au moins ${minOpp} matchs.</div>`) +
    `</div>`;
  return html;
}

// ── Vainqueurs des mois (vue Année) : qui a gagné chaque mois, et combien de titres par joueur
function blocTitresMois(ms) {
  const periodes = [...new Set(ms.map(m => m.p))].sort((a, b) => a - b);
  const titres = {};
  const cartes = periodes.map(p => {
    const mm = ms.filter(m => m.p === p);
    const seuil = seuilDynamique(mm, getSeuilPct(p)).seuil;
    let ranked = defaultRanking(mm, S().joueurs, seuil);
    if (!ranked.length) ranked = defaultRanking(mm, S().joueurs, 1);
    if (!ranked.length) return '';
    const w = ranked[0], enCours = p === periodeCourante();
    if (!enCours) titres[w.j] = (titres[w.j] || 0) + 1;
    return `<div class="palmares-month-card"><span style="font-size:24px">${enCours ? '⏳' : '🥇'}</span><div>` +
      `<div class="palmares-mois">${MOIS_NOMS[moisDe(p)]}${enCours ? ' · en cours' : ''}</div>` +
      `<div class="palmares-winner">${stEsc(w.j)}</div>` +
      `<div class="palmares-stats">${w.v}V · ${w.d}D · ${w.ratio} %${enCours ? ' (provisoire)' : ''}</div></div></div>`;
  }).join('');
  const resume = Object.entries(titres).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))
    .map(([j, n]) => `<span class="titre-puce"><strong>${stEsc(j)}</strong> ${n} titre${n > 1 ? 's' : ''}</span>`).join('');
  return (resume ? `<div class="titres-resume">${resume}</div>` : '') + `<div class="titres-grid">${cartes}</div>`;
}

// ── Évolution : ratio cumulé de chaque joueur (match par match sur un mois, mois par mois sur l'année)
const COURBE_MIN_MATCHS = 3; // un ratio sur 1 ou 2 matchs ne veut rien dire : la courbe démarre au 3e match du joueur
function donneesCourbe(ms, annuel, classes) {
  const actifs = [...new Set(ms.flatMap(joueursDe))].filter(j => classes.includes(j)); // seulement les joueurs classés
  const xs = annuel ? [...new Set(ms.map(m => m.p))].sort((a, b) => a - b) : ms.map((m, i) => i);
  const labelX = annuel ? xs.map(p => MOIS_COURT[moisDe(p)]) : xs.map(i => String(i + 1));
  const series = actifs.map(j => {
    const val = new Array(xs.length).fill(null); // valeur reportée à chaque position
    const pts = []; // points réels (là où le joueur a joué / fin de mois)
    let v = 0, d = 0;
    xs.forEach((x, k) => {
      const groupe = annuel ? ms.filter(m => m.p === x) : [ms[x]];
      let joue = false;
      groupe.forEach(m => { const e = equipeDe(m, j); if (e < 0) return; joue = true; if (gagneur(m) === e) v++; else d++; });
      if (v + d >= COURBE_MIN_MATCHS) {
        val[k] = { r: pctDe(v, v + d), v, d };
        if (joue) pts.push(k);
      }
    });
    return { j, val, pts, n: v + d, fin: val[xs.length - 1] ? val[xs.length - 1].r : null };
  }).filter(s => s.pts.length > 0);
  // 8 couleurs au plus : on garde les joueurs les plus actifs, la couleur suit l'ordre fixe de la liste des joueurs
  const gardes = [...series].sort((a, b) => b.n - a.n).slice(0, 8).map(s => s.j);
  const ordre = S().joueurs.filter(j => gardes.includes(j));
  const finales = ordre.map((j, i) => ({ ...series.find(s => s.j === j), slot: i + 1 }));
  return { xs, labelX, annuel, series: finales, ignores: series.length - finales.length };
}

function dessinerCourbe() {
  const D = courbeData, plot = document.getElementById('evo-plot'), leg = document.getElementById('evo-legend');
  if (!D || !plot) return;
  courbeLargeur = plot.clientWidth;
  const visibles = D.series.filter(s => !courbeMasquee.has(s.j));
  leg.innerHTML = D.series.map(s =>
    `<button type="button" class="evo-chip ${courbeMasquee.has(s.j) ? 'off' : ''}" data-j="${stEsc(s.j)}" aria-pressed="${!courbeMasquee.has(s.j)}">` +
    `<span class="evo-cle" style="background:var(--ec${s.slot})"></span>${stEsc(s.j)}${s.fin !== null ? ` <span class="evo-fin">${s.fin} %</span>` : ''}</button>`).join('') +
    (D.ignores ? `<span class="evo-note">+${D.ignores} joueur${D.ignores > 1 ? 's' : ''} classé${D.ignores > 1 ? 's' : ''} non affiché${D.ignores > 1 ? 's' : ''} (8 courbes au plus)</span>` : '');
  leg.querySelectorAll('.evo-chip').forEach(b => b.addEventListener('click', () => {
    const j = b.dataset.j; courbeMasquee.has(j) ? courbeMasquee.delete(j) : courbeMasquee.add(j); dessinerCourbe();
  }));

  const W = Math.max(300, (plot.clientWidth || 640) - 12), H = Math.round(Math.max(230, Math.min(300, W * 0.55))), ml = 40, mr = 14, mt = 12, mb = 28, nx = D.xs.length;
  const tous = D.series.flatMap(s => s.val.filter(Boolean).map(e => e.r));
  let ymin = Math.max(0, Math.floor((Math.min(...tous) - 5) / 10) * 10), ymax = Math.min(100, Math.ceil((Math.max(...tous) + 5) / 10) * 10);
  if (ymax - ymin < 30) { ymin = Math.max(0, ymin - 10); ymax = Math.min(100, ymax + 10); }
  const pas = (ymax - ymin) > 60 ? 20 : 10;
  const X = k => ml + (nx <= 1 ? 0 : k / (nx - 1) * (W - ml - mr));
  const Y = r => mt + (1 - (r - ymin) / (ymax - ymin)) * (H - mt - mb);
  let svg = `<svg viewBox="0 0 ${W} ${H}" class="evo-svg" role="img" tabindex="0" aria-label="Évolution du ratio de victoires de chaque joueur">`;
  for (let r = Math.ceil(ymin / pas) * pas; r <= ymax; r += pas) {
    svg += `<line x1="${ml}" x2="${W - mr}" y1="${Y(r)}" y2="${Y(r)}" class="${r === 50 ? 'evo-g50' : 'evo-grid'}"/><text x="${ml - 6}" y="${Y(r) + 4}" text-anchor="end" class="evo-tick">${r} %</text>`;
  }
  const nTicks = Math.min(nx, 6);
  const idxTicks = [...new Set(Array.from({ length: nTicks }, (_, i) => Math.round(i * (nx - 1) / Math.max(1, nTicks - 1))))];
  const idxAff = D.annuel ? D.xs.map((_, k) => k) : idxTicks;
  idxAff.forEach(k => { svg += `<text x="${X(k)}" y="${H - 8}" text-anchor="middle" class="evo-tick">${D.annuel ? '' : 'n° '}${stEsc(D.labelX[k])}</text>`; });
  visibles.forEach(s => {
    const col = `var(--ec${s.slot})`;
    const pts = s.pts.map(k => `${X(k).toFixed(1)},${Y(s.val[k].r).toFixed(1)}`).join(' ');
    svg += `<polyline points="${pts}" fill="none" stroke="${col}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
    const dk = s.pts[s.pts.length - 1];
    svg += `<circle cx="${X(dk)}" cy="${Y(s.val[dk].r)}" r="4" fill="${col}" class="evo-bague"/>`;
  });
  svg += `<g id="evo-cur" style="display:none"><line id="evo-cur-l" y1="${mt}" y2="${H - mb}" class="evo-croix"/>${visibles.map(s => `<circle data-j="${stEsc(s.j)}" r="4.5" fill="var(--ec${s.slot})" class="evo-bague" style="display:none"/>`).join('')}</g>`;
  svg += `<rect id="evo-hit" x="${ml}" y="${mt}" width="${W - ml - mr}" height="${H - mt - mb}" fill="transparent"/></svg>`;
  plot.innerHTML = svg + `<div class="evo-tip" id="evo-tip" hidden></div>`;

  const svgEl = plot.querySelector('svg'), tip = document.getElementById('evo-tip'), cur = document.getElementById('evo-cur');
  let idxCourant = null;
  const montre = k => {
    idxCourant = k;
    const lignes = visibles.filter(s => s.val[k]).sort((a, b) => b.val[k].r - a.val[k].r);
    if (!lignes.length) { cur.style.display = 'none'; tip.hidden = true; return; }
    cur.style.display = '';
    document.getElementById('evo-cur-l').setAttribute('x1', X(k)); document.getElementById('evo-cur-l').setAttribute('x2', X(k));
    cur.querySelectorAll('circle').forEach(c => {
      const s = visibles.find(v => v.j === c.dataset.j), e = s && s.val[k];
      if (e) { c.style.display = ''; c.setAttribute('cx', X(k)); c.setAttribute('cy', Y(e.r)); } else c.style.display = 'none';
    });
    tip.replaceChildren();
    const tete = document.createElement('div'); tete.className = 'evo-tip-tete';
    tete.textContent = D.annuel ? `Fin ${MOIS_NOMS[moisDe(D.xs[k])].toLowerCase()}` : `Après le match n° ${k + 1}`;
    tip.appendChild(tete);
    lignes.forEach(s => {
      const row = document.createElement('div'); row.className = 'evo-tip-row';
      const cle = document.createElement('span'); cle.className = 'evo-cle'; cle.style.background = `var(--ec${s.slot})`;
      const val = document.createElement('strong'); val.textContent = `${s.val[k].r} %`;
      const nom = document.createElement('span'); nom.className = 'evo-tip-nom'; nom.textContent = `${s.j} · ${s.val[k].v}V – ${s.val[k].d}D`;
      row.append(cle, val, nom); tip.appendChild(row);
    });
    tip.hidden = false;
    const wPlot = plot.clientWidth, px = X(k) / W * wPlot;
    tip.style.left = (px > wPlot / 2 ? Math.max(0, px - tip.offsetWidth - 12) : px + 12) + 'px';
  };
  const depuisPointeur = ev => {
    const r = svgEl.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width * W;
    return Math.max(0, Math.min(nx - 1, Math.round((x - ml) / (W - ml - mr) * (nx - 1))));
  };
  svgEl.addEventListener('pointermove', ev => montre(depuisPointeur(ev)));
  svgEl.addEventListener('pointerleave', () => { cur.style.display = 'none'; tip.hidden = true; });
  svgEl.addEventListener('keydown', ev => {
    if (ev.key !== 'ArrowLeft' && ev.key !== 'ArrowRight') return;
    ev.preventDefault();
    const base = idxCourant === null ? nx - 1 : idxCourant;
    montre(Math.max(0, Math.min(nx - 1, base + (ev.key === 'ArrowRight' ? 1 : -1))));
  });
  svgEl.addEventListener('blur', () => { cur.style.display = 'none'; tip.hidden = true; });
}
let courbeLargeur = 0, courbeTimer = null;
window.addEventListener('resize', () => {
  clearTimeout(courbeTimer);
  courbeTimer = setTimeout(() => {
    const p = document.getElementById('evo-plot');
    if (courbeData && p && p.clientWidth && Math.abs(p.clientWidth - courbeLargeur) > 8) { courbeLargeur = p.clientWidth; dessinerCourbe(); }
  }, 150);
});

function blocCourbe(ms, annuel, classes) {
  courbeData = donneesCourbe(ms, annuel, classes);
  if (courbeData.xs.length < 2 || !courbeData.series.length) {
    courbeData = null;
    return `<div class="card stats-liste"><div class="stats-vide">${annuel ? 'La courbe apparaîtra dès que deux mois auront été joués.' : 'La courbe apparaîtra dès que des joueurs auront 3 matchs et que la période comptera plusieurs matchs.'}</div></div>`;
  }
  return `<div class="card evo-wrap"><div class="stats-liste-tete"><strong>Ratio de victoires cumulé</strong><span>${annuel ? 'à la fin de chaque mois' : 'après chaque match'} · joueurs classés uniquement</span></div>` +
    `<div class="evo-legend" id="evo-legend"></div><div class="evo-plot" id="evo-plot"></div></div>`;
}

function renderStatsPeriode() {
  const box = document.getElementById('classement-stats');
  if (!box) return;
  const annuel = classVue === 'annee';
  let ms = annuel ? S().matchs.filter(m => m.annee === classAnnee) : S().matchs.filter(m => m.p === periode(classAnnee, classVue));
  if (annuel) ms = [...ms].sort((a, b) => a.p - b.p); // ordre chronologique même si un mois a été saisi après coup
  courbeData = null;
  if (!ms.length) { box.innerHTML = ''; return; }
  const cle = `${currentMode}|${annuel ? 'a' + classAnnee : periode(classAnnee, classVue)}`;
  if (cle !== courbeCle) { courbeCle = cle; courbeMasquee = new Set(); }
  const libelle = annuel ? `Année ${classAnnee}` : `${MOIS_NOMS[classVue]} ${classAnnee}`;
  box.innerHTML =
    `<div class="page-header stats-header"><h2>Statistiques</h2><span class="page-sub">${libelle}</span></div>` +
    stTitre('Activité') + blocActivite(ms) +
    (annuel ? stTitre('Vainqueurs des mois') + blocTitresMois(ms) : '') +
    stTitre('Matchs marquants') + blocMarquants(ms, libelle) +
    stTitre('Séries') + blocJoueurs(ms) +
    stTitre(currentMode === '2v2' ? 'Duos' : 'Face-à-face') + blocDuos(ms) +
    stTitre('Évolution') + blocCourbe(ms, annuel, derniersClasses);
  dessinerCourbe();
}

// ─── Render: Palmarès ────────────────────────────────────────────────────────
let palmaresMoisFilter = ''; // '' = toute la saison

function palmaresMatchs() {
  if (palmaresMoisFilter === '') return S().matchs;
  return S().matchs.filter(m => m.p === parseInt(palmaresMoisFilter));
}

function setPalmaresFilter(val) {
  palmaresMoisFilter = val;
  const j1 = document.getElementById('cmp-j1')?.value || '';
  const j2 = document.getElementById('cmp-j2')?.value || '';
  renderPalmares();
  // Restaurer la sélection du comparateur
  if (j1) document.getElementById('cmp-j1').value = j1;
  if (j2) document.getElementById('cmp-j2').value = j2;
  if (j1 && j2) renderComparateur();
}
window.setPalmaresFilter = setPalmaresFilter;

function renderPalmares() {
  const content = document.getElementById('palmares-content');
  const moisAvecData = periodesAvecMatchs();
  if (!moisAvecData.length) { content.innerHTML = '<div class="empty-state"><div class="empty-icon">🎖️</div><p>Aucune donnée.</p></div>'; return; }

  const fMatchs = palmaresMatchs(); // matchs filtrés pour records + comparateur

  const titresHTML = moisAvecData.map(mois => {
    const matchsMois = S().matchs.filter(m => m.p === mois);
    const seuilM = seuilDynamique(matchsMois, getSeuilPct(mois)).seuil;
    let ranked = defaultRanking(matchsMois, S().joueurs, seuilM);
    if (!ranked.length) ranked = defaultRanking(matchsMois, S().joueurs, 1);
    if (!ranked.length) return '';
    const winner = ranked[0];
    return `<div class="palmares-month-card">
      <span style="font-size:24px">🥇</span>
      <div><div class="palmares-mois">${libMois(mois)}</div>
      <div class="palmares-winner">${winner.j}</div>
      <div class="palmares-stats">${winner.v}V · ${winner.d}D · ${winner.ratio}% de réussite</div></div>
    </div>`;
  }).join('');

  const joueursHTML = S().joueurs.map(j => {
    const globalStats = calcStats(S().matchs, j);
    const monthlyRatios = moisAvecData.map(mois => {
      const mm = S().matchs.filter(m => m.p === mois);
      const s = calcStats(mm, j);
      return { mois, ...s };
    }).filter(s => s.matchs > 0);

    const meilleurDuo = currentMode === '2v2' ? getBestDuo(j) : null;
    const pireAdversaire = getWorstOpponent(j);

    const ratiosBars = monthlyRatios.map(s =>
      `<div class="month-ratio-row">
        <span class="month-ratio-label">${libMoisCourt(s.mois)}</span>
        <div style="flex:1"><div class="ratio-bar-wrap"><div class="ratio-bar" style="width:${s.ratio}%"></div></div></div>
        <span class="month-ratio-val">${s.ratio}%</span>
      </div>`
    ).join('');

    return `<div class="player-detail-card">
      <div class="player-detail-header" onclick="togglePlayerDetail('pd-${j}')">
        <div class="player-avatar" style="width:40px;height:40px;${avatarStyle(j)}">${j.slice(0,2).toUpperCase()}</div>
        <div style="flex:1">
          <div style="font-weight:700;font-size:15px">${j}</div>
          <div style="font-size:12px;color:var(--text-soft)">${globalStats.v}V · ${globalStats.d}D · ${globalStats.ratio}% au total</div>
        </div>
        <span style="color:var(--gray-400);font-size:18px">▸</span>
      </div>
      <div class="player-detail-body" id="pd-${j}">
        <div style="margin-bottom:1rem">
          <div style="font-size:11px;font-weight:600;color:var(--text-soft);text-transform:uppercase;letter-spacing:.04em;margin-bottom:.5rem">Évolution mensuelle</div>
          ${ratiosBars || '<p style="font-size:12px;color:var(--gray-400)">Pas assez de données.</p>'}
        </div>
        <div style="display:flex;gap:.75rem;flex-wrap:wrap">
          ${meilleurDuo ? `<div class="duo-stat-card" style="flex:1;min-width:120px"><div class="duo-stat-label">Meilleur duo</div><div style="font-size:15px;font-weight:700">${meilleurDuo.j} <span style="font-size:12px;color:var(--text-soft)">(${meilleurDuo.ratio}%)</span></div></div>` : ''}
          ${pireAdversaire ? `<div class="duo-stat-card" style="flex:1;min-width:120px"><div class="duo-stat-label">Adversaire difficile</div><div style="font-size:15px;font-weight:700">${pireAdversaire.j} <span style="font-size:12px;color:var(--text-soft)">(${pireAdversaire.ratio}%)</span></div></div>` : ''}
        </div>
      </div>
    </div>`;
  }).join('');

  // ── Homme en forme (meilleur ratio sur les 10 derniers matchs, min 5 joués) ──
  let enForme = null;
  S().joueurs.forEach(j => {
    const perso = fMatchs.filter(m => {
      const is1v1 = !m.a2;
      return is1v1 ? [m.a1,m.b1].includes(j) : [m.a1,m.a2,m.b1,m.b2].includes(j);
    }).slice(-10);
    if (perso.length < 5) return;
    const s = calcStats(perso, j);
    if (!enForme || s.ratio > enForme.ratio) enForme = { j, ratio: s.ratio, n: perso.length };
  });

  // ── Records ──
  let bigWin = null;
  fMatchs.forEach(m => {
    const gap = Math.abs(m.ba - m.bb);
    if (!bigWin || gap > bigWin.gap) bigWin = { ...m, gap };
  });
  let maxStreak = null;
  S().joueurs.forEach(j => {
    const ms = getMaxStreak(fMatchs, j);
    if (!maxStreak || ms > maxStreak.n) maxStreak = { j, n: ms };
  });
  const parMois = {};
  fMatchs.forEach(m => { parMois[m.p] = (parMois[m.p] || 0) + 1; });
  let moisActif = null;
  Object.entries(parMois).forEach(([mois, n]) => {
    if (!moisActif || n > moisActif.n) moisActif = { mois: parseInt(mois), n };
  });

  const is1v1BW = bigWin && !bigWin.a2;
  const bigWinLabel = bigWin ? `${is1v1BW ? bigWin.a1 : bigWin.a1+' & '+bigWin.a2} ${bigWin.ba} – ${bigWin.bb} ${is1v1BW ? bigWin.b1 : bigWin.b1+' & '+bigWin.b2}` : '—';

  // Sélecteur de mois pour records + comparateur
  const moisFilterOptions = '<option value="">Depuis le début</option>' + moisAvecData.map(mois =>
    `<option value="${mois}" ${String(mois) === palmaresMoisFilter ? 'selected' : ''}>${libMois(mois)}</option>`
  ).join('');
  const filterHTML = `
    <div style="display:flex;align-items:center;gap:.75rem;margin-bottom:1rem;flex-wrap:wrap">
      <label style="font-size:12px;font-weight:600;color:var(--text-soft);text-transform:uppercase;letter-spacing:.04em">Filtrer records & comparateur :</label>
      <select class="form-select" style="width:auto;min-width:160px" onchange="setPalmaresFilter(this.value)">${moisFilterOptions}</select>
    </div>`;

  const periodLabel = palmaresMoisFilter === '' ? '' : ` (${libMois(parseInt(palmaresMoisFilter))})`;

  const recordsHTML = `
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:.75rem;margin-bottom:1.5rem">
      ${enForme ? `<div class="duo-stat-card" style="border-top:3px solid #16a34a"><div class="duo-stat-label">💪 L'homme en forme${periodLabel}</div><div style="font-size:16px;font-weight:800">${enForme.j}</div><div style="font-size:11px;color:var(--text-soft)">${enForme.ratio}% sur ses ${enForme.n} derniers matchs</div></div>` : ''}
      ${bigWin ? `<div class="duo-stat-card" style="border-top:3px solid #f59e0b"><div class="duo-stat-label">💥 Plus grosse victoire${periodLabel}</div><div style="font-size:13px;font-weight:700">${bigWinLabel}</div><div style="font-size:11px;color:var(--text-soft)">Écart de ${bigWin.gap} buts</div></div>` : ''}
      ${maxStreak && maxStreak.n >= 2 ? `<div class="duo-stat-card" style="border-top:3px solid #dc2626"><div class="duo-stat-label">🔥 Plus longue série${periodLabel}</div><div style="font-size:16px;font-weight:800">${maxStreak.j}</div><div style="font-size:11px;color:var(--text-soft)">${maxStreak.n} victoires d'affilée</div></div>` : ''}
      ${moisActif && palmaresMoisFilter === '' ? `<div class="duo-stat-card" style="border-top:3px solid #2563eb"><div class="duo-stat-label">📅 Mois le plus actif</div><div style="font-size:16px;font-weight:800">${libMois(moisActif.mois)}</div><div style="font-size:11px;color:var(--text-soft)">${moisActif.n} matchs joués</div></div>` : ''}
      ${moisActif && palmaresMoisFilter !== '' ? `<div class="duo-stat-card" style="border-top:3px solid #2563eb"><div class="duo-stat-label">📅 Matchs joués${periodLabel}</div><div style="font-size:16px;font-weight:800">${moisActif.n}</div></div>` : ''}
    </div>`;

  // ── Comparateur ──
  const opts = '<option value="">— Joueur —</option>' + S().joueurs.map(j => `<option>${j}</option>`).join('');
  const comparateurHTML = `
    <div class="card form-card" style="margin-bottom:1.5rem">
      <h3 class="card-title">⚔️ Comparateur de joueurs</h3>
      <div style="display:flex;gap:.75rem;align-items:center;flex-wrap:wrap;margin-bottom:.75rem">
        <select id="cmp-j1" class="form-select" style="flex:1;min-width:120px" onchange="renderComparateur()">${opts}</select>
        <span style="font-weight:800;color:var(--gray-400)">VS</span>
        <select id="cmp-j2" class="form-select" style="flex:1;min-width:120px" onchange="renderComparateur()">${opts}</select>
      </div>
      <div id="cmp-result"></div>
    </div>`;

  content.innerHTML = `
    ${filterHTML}
    ${recordsHTML}
    ${comparateurHTML}
    <div style="margin-bottom:1.5rem">
      <h3 style="font-size:13px;font-weight:600;color:var(--text-soft);text-transform:uppercase;letter-spacing:.04em;margin-bottom:.75rem">Vainqueurs mensuels</h3>
      ${titresHTML || '<p style="color:var(--gray-400);font-size:13px">Pas encore de données.</p>'}
    </div>
    <div>
      <h3 style="font-size:13px;font-weight:600;color:var(--text-soft);text-transform:uppercase;letter-spacing:.04em;margin-bottom:.75rem">Fiche par joueur</h3>
      ${joueursHTML}
    </div>`;
}

function renderComparateur() {
  const j1 = document.getElementById('cmp-j1').value;
  const j2 = document.getElementById('cmp-j2').value;
  const res = document.getElementById('cmp-result');
  if (!j1 || !j2 || j1 === j2) { res.innerHTML = ''; return; }

  const cMatchs = palmaresMatchs();
  const s1 = calcStats(cMatchs, j1);
  const s2 = calcStats(cMatchs, j2);

  // Confrontations directes (camps opposés)
  const vs = cMatchs.filter(m => {
    const is1v1 = !m.a2;
    if (is1v1) return (m.a1===j1&&m.b1===j2)||(m.a1===j2&&m.b1===j1);
    const j1inA = [m.a1,m.a2].includes(j1);
    const j2inA = [m.a1,m.a2].includes(j2);
    const j1inB = [m.b1,m.b2].includes(j1);
    const j2inB = [m.b1,m.b2].includes(j2);
    return (j1inA||j1inB) && (j2inA||j2inB) && (j1inA !== j2inA);
  });
  const sVs = calcStats(vs, j1);

  // Ensemble (2v2 uniquement)
  const ensemble = currentMode === '2v2' ? cMatchs.filter(m =>
    ([m.a1,m.a2].includes(j1) && [m.a1,m.a2].includes(j2)) ||
    ([m.b1,m.b2].includes(j1) && [m.b1,m.b2].includes(j2))
  ) : [];
  const sEns = ensemble.length ? calcStats(ensemble, j1) : null;

  const bar = (v1, v2, label) => {
    const total = v1 + v2 || 1;
    const p1 = Math.round(v1/total*100);
    return `<div style="margin-bottom:.75rem">
      <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:600;margin-bottom:3px">
        <span style="color:#2563eb">${v1}</span><span style="color:var(--text-soft);font-size:11px">${label}</span><span style="color:#dc2626">${v2}</span>
      </div>
      <div style="display:flex;height:8px;border-radius:100px;overflow:hidden;background:var(--gray-100)">
        <div style="width:${p1}%;background:#3b82f6"></div>
        <div style="flex:1;background:#ef4444"></div>
      </div>
    </div>`;
  };

  res.innerHTML = `
    <div style="display:flex;justify-content:space-between;font-weight:800;font-size:15px;margin-bottom:1rem">
      <span style="color:#2563eb">${j1}</span><span style="color:#dc2626">${j2}</span>
    </div>
    ${bar(s1.v, s2.v, palmaresMoisFilter === '' ? 'Victoires (total)' : 'Victoires (' + libMois(parseInt(palmaresMoisFilter)) + ')')}
    ${bar(s1.ratio, s2.ratio, 'Ratio %')}
    ${vs.length ? bar(sVs.v, sVs.d, `Face-à-face (${vs.length} matchs)`) : '<p style="font-size:12px;color:var(--gray-400);text-align:center">Jamais affrontés directement.</p>'}
    ${sEns ? `<p style="font-size:12px;color:var(--text-soft);text-align:center;margin-top:.5rem">🤝 En duo ensemble : ${sEns.v}V – ${sEns.d}D (${sEns.ratio}%) sur ${ensemble.length} matchs</p>` : ''}
  `;
}
window.renderComparateur = renderComparateur;

function togglePlayerDetail(id) { const el = document.getElementById(id); if (el) el.classList.toggle('open'); }
window.togglePlayerDetail = togglePlayerDetail;

function getBestDuo(joueur) {
  let best = null;
  S().joueurs.filter(j => j !== joueur).forEach(p => {
    const together = S().matchs.filter(m =>
      ([m.a1,m.a2].includes(joueur) && [m.a1,m.a2].includes(p)) ||
      ([m.b1,m.b2].includes(joueur) && [m.b1,m.b2].includes(p))
    );
    if (together.length < 2) return;
    const s = calcStats(together, joueur);
    if (!best || s.ratio > best.ratio) best = { j: p, ratio: s.ratio };
  });
  return best;
}

function getWorstOpponent(joueur) {
  let worst = null;
  S().joueurs.filter(j => j !== joueur).forEach(o => {
    const vsMatches = S().matchs.filter(m => {
      const is1v1 = !m.a2;
      if (is1v1) return (m.a1 === joueur && m.b1 === o) || (m.b1 === joueur && m.a1 === o);
      const joueurInA = [m.a1,m.a2].includes(joueur);
      const opponentInA = [m.a1,m.a2].includes(o);
      return joueurInA !== opponentInA;
    });
    if (vsMatches.length < 2) return;
    const s = calcStats(vsMatches, joueur);
    if (!worst || s.ratio < worst.ratio) worst = { j: o, ratio: s.ratio };
  });
  return worst;
}

function showPlayerDetail(joueur) {
  showPage('palmares');
  setTimeout(() => {
    const el = document.getElementById(`pd-${joueur}`);
    if (el) { el.classList.add('open'); el.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
  }, 100);
}
window.showPlayerDetail = showPlayerDetail;

// ─── Filtre de période (Historique, Duos) ─────────────────────────────────────
// Regroupé par année (la plus récente en premier) : « Depuis le début », puis pour chaque année
// « Toute l'année » et ses mois joués. Valeurs : '' / 'a2026' (année) / 'p24323' (mois).
function remplirFiltrePeriode(sel) {
  const precedent = sel.value;
  const periodes = periodesAvecMatchs();
  const annees = [...new Set(periodes.map(anneeDe))].sort((a, b) => b - a);
  sel.innerHTML = '<option value="">Depuis le début</option>' + annees.map(a => {
    const mois = periodes.filter(p => anneeDe(p) === a).sort((x, y) => y - x)
      .map(p => `<option value="p${p}">${MOIS_NOMS[moisDe(p)]} ${a}</option>`).join('');
    return `<optgroup label="${a}"><option value="a${a}">Toute l’année ${a}</option>${mois}</optgroup>`;
  }).join('');
  sel.value = precedent;
  if (sel.value !== precedent) sel.value = '';
}
function filtrerPeriode(ms, v) {
  if (!v) return ms;
  const n = parseInt(v.slice(1));
  return v[0] === 'a' ? ms.filter(m => m.annee === n) : ms.filter(m => m.p === n);
}
function remplirFiltreJoueurs(sel, joueurs) {
  const precedent = sel.value;
  sel.innerHTML = '<option value="">Tous les joueurs</option>' + joueurs.map(j => `<option value="${stEsc(j)}">${stEsc(j)}</option>`).join('');
  sel.value = precedent;
  if (sel.value !== precedent) sel.value = '';
}

// ─── Render: Historique ───────────────────────────────────────────────────────
function renderHistory() {
  const hm = document.getElementById('h-mois');
  const hj = document.getElementById('h-joueur');
  const hr = document.getElementById('h-resultat');
  remplirFiltrePeriode(hm);
  remplirFiltreJoueurs(hj, S().joueurs);
  const joueurFilter = hj.value;
  // Le filtre Victoires / Défaites n'a de sens qu'avec un joueur sélectionné
  hr.style.display = joueurFilter ? '' : 'none';
  if (!joueurFilter) hr.value = '';

  let matchs = filtrerPeriode([...S().matchs], hm.value).reverse();
  let bilan = '';
  if (joueurFilter !== '') {
    matchs = matchs.filter(m => equipeDe(m, joueurFilter) >= 0);
    const v = matchs.filter(m => gagneur(m) === equipeDe(m, joueurFilter)).length;
    bilan = ` · ${joueurFilter} : ${v}V – ${matchs.length - v}D`;
    if (hr.value === 'v') matchs = matchs.filter(m => gagneur(m) === equipeDe(m, joueurFilter));
    if (hr.value === 'd') matchs = matchs.filter(m => gagneur(m) !== equipeDe(m, joueurFilter));
  }

  document.getElementById('match-count-label').textContent = matchs.length + ' match' + (matchs.length > 1 ? 's' : '') + bilan;

  const el = document.getElementById('history-list');
  if (!matchs.length) { el.innerHTML = `<div class="empty-state"><div class="empty-icon">🔍</div><p>Aucun match trouvé.</p></div>`; return; }

  el.innerHTML = matchs.map(m => {
    const vA = m.ba > m.bb;
    const is1v1 = !m.a2;
    const teamA = is1v1 ? m.a1 : `${m.a1} & ${m.a2}`;
    const teamB = is1v1 ? m.b1 : `${m.b1} & ${m.b2}`;
    const winner = vA ? teamA : teamB;
    const scoreA = vA ? `<strong>${m.ba}</strong>` : m.ba;
    const scoreB = !vA ? `<strong>${m.bb}</strong>` : m.bb;
    const actions = m._id ? `
      <div style="display:flex;gap:4px;margin-left:auto">
        <button onclick="openEditModal('${m._id}')" style="background:var(--blue-light);border:1px solid #bfdbfe;color:#2563eb;border-radius:6px;padding:3px 10px;font-size:11px;cursor:pointer;font-weight:500">✏️ Modifier</button>
        <button onclick="deleteMatch('${m._id}')" style="background:var(--red-light);border:1px solid #fecaca;color:#dc2626;border-radius:6px;padding:3px 8px;font-size:13px;cursor:pointer">×</button>
      </div>` : '';
    return `<div class="match-card">
      <span class="match-month">${libMoisCourt(m.p)}</span>
      <div class="match-teams">
        <span class="team-names">${teamA}</span>
        <span class="match-score">${scoreA} – ${scoreB}</span>
        <span class="match-vs">vs</span>
        <span class="team-names">${teamB}</span>
      </div>
      <span class="winner-pill">🏆 ${winner}</span>
      ${m.date ? `<span class="match-date">${m.date}</span>` : ''}
      ${actions}
    </div>`;
  }).join('');
}
window.renderHistory = renderHistory;

async function deleteMatch(id) {
  if (!confirm('Supprimer ce match ?')) return;
  try {
    await fbDelete(`/${currentMode}/matchs/${id}`);
  } catch (e) {
    alert(`Suppression impossible : ${e.message}. Réessaie.`);
    return;
  }
  await reloadMatchs(currentMode, false);
}
window.deleteMatch = deleteMatch;

// ─── Modal modification ────────────────────────────────────────────────────────
let editingId = null;
function openEditModal(id) {
  const m = S().matchs.find(x => x._id === id);
  if (!m) return;
  editingId = id;
  const is1v1 = !m.a2;

  document.getElementById('edit-form-2v2').style.display = is1v1 ? 'none' : '';
  document.getElementById('edit-form-1v1').style.display = is1v1 ? '' : 'none';

  const moisSel = document.getElementById('e-mois');
  moisSel.innerHTML = optionsPeriodes();
  moisSel.value = m.p;
  const opts = S().joueurs.map(j => `<option>${j}</option>`).join('');

  if (!is1v1) {
    ['e-a1','e-a2','e-b1','e-b2'].forEach(id => { document.getElementById(id).innerHTML = opts; });
    document.getElementById('e-a1').value = m.a1;
    document.getElementById('e-a2').value = m.a2;
    document.getElementById('e-b1').value = m.b1;
    document.getElementById('e-b2').value = m.b2;
    document.getElementById('e-ba').value = m.ba;
    document.getElementById('e-bb').value = m.bb;
  } else {
    ['e-1a','e-1b'].forEach(id => { document.getElementById(id).innerHTML = opts; });
    document.getElementById('e-1a').value = m.a1;
    document.getElementById('e-1b').value = m.b1;
    document.getElementById('e-1ba').value = m.ba;
    document.getElementById('e-1bb').value = m.bb;
  }
  document.getElementById('e-date').value = m.date || '';
  document.getElementById('e-msg').textContent = '';
  syncChips();
  document.getElementById('edit-modal').style.display = 'flex';
  document.body.style.overflow = 'hidden';
}

function closeEditModal() {
  document.getElementById('edit-modal').style.display = 'none';
  document.body.style.overflow = '';
  editingId = null;
}

async function saveEditMatch() {
  const m = S().matchs.find(x => x._id === editingId);
  const is1v1 = m && !m.a2;
  const pEdit = parseInt(document.getElementById('e-mois').value);
  const mois = moisDe(pEdit), annee = anneeDe(pEdit);
  const date = document.getElementById('e-date').value;
  const msg = document.getElementById('e-msg');
  let matchData;

  if (!is1v1) {
    const a1=document.getElementById('e-a1').value, a2=document.getElementById('e-a2').value;
    const b1=document.getElementById('e-b1').value, b2=document.getElementById('e-b2').value;
    const ba=parseInt(document.getElementById('e-ba').value)||0, bb=parseInt(document.getElementById('e-bb').value)||0;
    if (new Set([a1,a2,b1,b2]).size < 4) { msg.textContent='⚠ 4 joueurs différents requis.'; msg.className='save-msg error'; return; }
    if (ba===bb) { msg.textContent='⚠ Pas de match nul.'; msg.className='save-msg error'; return; }
    matchData = { mois, annee, a1, a2, b1, b2, ba, bb, date };
  } else {
    const a1=document.getElementById('e-1a').value, b1=document.getElementById('e-1b').value;
    const ba=parseInt(document.getElementById('e-1ba').value)||0, bb=parseInt(document.getElementById('e-1bb').value)||0;
    if (a1===b1) { msg.textContent='⚠ 2 joueurs différents requis.'; msg.className='save-msg error'; return; }
    if (ba===bb) { msg.textContent='⚠ Pas de match nul.'; msg.className='save-msg error'; return; }
    matchData = { mois, annee, a1, b1, ba, bb, date };
  }

  const btn = document.getElementById('e-save-btn');
  btn.disabled = true; btn.textContent = 'Enregistrement...';
  try {
    await fbSet(`/${currentMode}/matchs/${editingId}`, matchData);
  } catch (e) {
    console.error(e);
    btn.disabled = false; btn.textContent = 'Enregistrer';
    msg.textContent = `⚠ Modification non enregistrée : ${e.message}. Réessaie.`;
    msg.className = 'save-msg error';
    return;
  }
  await reloadMatchs(currentMode, false);
  btn.disabled = false; btn.textContent = 'Enregistrer';
  closeEditModal();
}

document.getElementById('edit-modal').addEventListener('click', function(e) { if (e.target === this) closeEditModal(); });
window.openEditModal = openEditModal;
window.closeEditModal = closeEditModal;
window.saveEditMatch = saveEditMatch;

// ─── Render: Duos / Face-à-face ───────────────────────────────────────────────
// Les joueurs en pause ne sont pas affichés ; on peut filtrer sur un joueur.
function renderDuos() {
  const ds = document.getElementById('duo-mois');
  const dj = document.getElementById('duo-joueur');
  remplirFiltrePeriode(ds);
  const actifs = S().joueurs.filter(j => !paused.includes(j));
  remplirFiltreJoueurs(dj, actifs);
  const matchs = filtrerPeriode(S().matchs, ds.value);
  if (currentMode === '1v1') renderFaceAFace(matchs, actifs, dj.value);
  else renderDuos2v2(matchs, actifs, dj.value);
}
window.renderDuos = renderDuos;

function renderDuos2v2(matchs, joueurs, filtre) {
  const tous = [];
  for (let i = 0; i < joueurs.length; i++) {
    for (let k = i + 1; k < joueurs.length; k++) {
      const j1 = joueurs[i], j2 = joueurs[k];
      const n = matchs.filter(m =>
        ([m.a1, m.a2].includes(j1) && [m.a1, m.a2].includes(j2)) ||
        ([m.b1, m.b2].includes(j1) && [m.b1, m.b2].includes(j2))
      ).length;
      tous.push({ j1, j2, n });
    }
  }
  // Écart à la moyenne de tous les duos affichables (hors joueurs en pause), indépendant du filtre joueur
  const moyTous = tous.length ? tous.reduce((s, d) => s + d.n, 0) / tous.length : 0;
  tous.forEach(d => { d.ecart = Math.round((d.n - moyTous) * 10) / 10; });
  const duos = (filtre ? tous.filter(d => d.j1 === filtre || d.j2 === filtre) : tous).sort((a, b) => a.n - b.n);
  const totalDuos = duos.length, duos0 = duos.filter(d => d.n === 0).length;
  const avgMatchs = totalDuos ? Math.round(duos.reduce((s, d) => s + d.n, 0) / totalDuos * 10) / 10 : 0;

  document.getElementById('duo-stats-grid').innerHTML = `
    <div class="duo-stat-card"><div class="duo-stat-label">${filtre ? 'Duos de ' + stEsc(filtre) : 'Total duos'}</div><div class="duo-stat-value">${totalDuos}</div></div>
    <div class="duo-stat-card"><div class="duo-stat-label">Duos à 0 match</div><div class="duo-stat-value" style="${duos0 > 0 ? 'color:#dc2626' : ''}">${duos0}</div></div>
    <div class="duo-stat-card"><div class="duo-stat-label">Moy. matchs/duo</div><div class="duo-stat-value">${String(avgMatchs).replace('.', ',')}</div></div>`;

  document.getElementById('tbody-duos').innerHTML = duos.length ? duos.map(d => {
    const prio = d.n === 0 ? `<span class="badge-urgent">URGENT</span>` : d.ecart < -0.5 ? `<span class="badge-rattraper">Rattraper</span>` : '—';
    return `<tr><td><strong>${stEsc(d.j1)}</strong> & <strong>${stEsc(d.j2)}</strong></td><td class="col-num">${d.n}</td><td class="col-num">${d.ecart > 0 ? '+' : ''}${String(d.ecart).replace('.', ',')}</td><td>${prio}</td></tr>`;
  }).join('') : `<tr><td colspan="4"><div class="stats-vide">Pas assez de joueurs actifs pour former des duos.</div></td></tr>`;
}

function renderFaceAFace(matchs, joueurs, filtre) {
  const tous = [];
  for (let i = 0; i < joueurs.length; i++) {
    for (let k = i + 1; k < joueurs.length; k++) {
      const j1 = joueurs[i], j2 = joueurs[k];
      const vs = matchs.filter(m => !m.a2 && ((m.a1 === j1 && m.b1 === j2) || (m.a1 === j2 && m.b1 === j1)));
      const n = vs.length;
      tous.push({ j1, j2, n, ratioJ1: n ? calcStats(vs, j1).ratio : 0 });
    }
  }
  const confrontations = (filtre ? tous.filter(c => c.j1 === filtre || c.j2 === filtre) : tous).sort((a, b) => b.n - a.n);
  // Avec un filtre, le joueur filtré est toujours affiché en premier
  if (filtre) confrontations.forEach(c => { if (c.j2 === filtre) { [c.j1, c.j2] = [c.j2, c.j1]; c.ratioJ1 = c.n ? 100 - c.ratioJ1 : 0; } });

  const totalConf = confrontations.length;
  const jamais = confrontations.filter(c => c.n === 0).length;
  const totalMatchs = filtre ? confrontations.reduce((s, c) => s + c.n, 0) : matchs.length;

  document.getElementById('duo-stats-grid').innerHTML = `
    <div class="duo-stat-card"><div class="duo-stat-label">Confrontations</div><div class="duo-stat-value">${totalConf}</div></div>
    <div class="duo-stat-card"><div class="duo-stat-label">Jamais joué</div><div class="duo-stat-value" style="${jamais > 0 ? 'color:#dc2626' : ''}">${jamais}</div></div>
    <div class="duo-stat-card"><div class="duo-stat-label">${filtre ? 'Matchs de ' + stEsc(filtre) : 'Total matchs'}</div><div class="duo-stat-value">${totalMatchs}</div></div>`;

  document.getElementById('tbody-duos').innerHTML = confrontations.length ? confrontations.map(c => {
    const prio = c.n === 0 ? `<span class="badge-urgent">Jamais joué</span>` : '—';
    const ratioTd = c.n > 0 ? `${c.ratioJ1}% pour ${stEsc(c.j1)}` : '—';
    return `<tr><td><strong>${stEsc(c.j1)}</strong> vs <strong>${stEsc(c.j2)}</strong></td><td class="col-num">${c.n}</td><td class="col-num">${ratioTd}</td><td>${prio}</td></tr>`;
  }).join('') : `<tr><td colspan="4"><div class="stats-vide">Pas assez de joueurs actifs pour former des confrontations.</div></td></tr>`;
}

// ─── Render: Joueurs ──────────────────────────────────────────────────────────
function renderJoueurs() {
  document.getElementById('players-grid').innerHTML = S().joueurs.map((j, i) => {
    const stats = calcStats(S().matchs, j);
    const isPaused = paused.includes(j);
    return `<div class="player-card" style="${isPaused ? 'opacity:.55' : ''}">
      <div class="player-avatar" style="${avatarStyle(j)}">${j.slice(0,2).toUpperCase()}</div>
      <div class="player-info">
        <div class="player-name">${j} ${isPaused ? '<span style="font-size:10px;background:var(--gray-100);color:var(--text-soft);padding:1px 7px;border-radius:100px;font-weight:600">⏸ EN PAUSE</span>' : ''}</div>
        <div class="player-matchs">${stats.matchs} matchs · ${stats.ratio}%</div>
      </div>
      <button onclick="togglePause('${j}')" title="${isPaused ? 'Réactiver' : 'Mettre en pause'}" style="background:none;border:1px solid var(--gray-200);border-radius:6px;cursor:pointer;font-size:13px;padding:4px 8px;flex-shrink:0">${isPaused ? '▶️' : '⏸'}</button>
      <button class="player-remove" onclick="removeJoueur(${i})" title="Retirer ${j}">×</button>
    </div>`;
  }).join('');
}

async function togglePause(nom) {
  if (paused.includes(nom)) paused = paused.filter(p => p !== nom);
  else paused.push(nom);
  await fbSet('/paused', paused);
  renderJoueurs();
  renderPresence();
}
window.togglePause = togglePause;

async function addJoueur() {
  const inp = document.getElementById('new-joueur');
  const nom = inp.value.trim();
  if (!nom) return;
  if (S().joueurs.includes(nom)) { alert('Ce joueur existe déjà.'); return; }
  // Ajouter dans les deux modes
  for (const mode of ['2v2','1v1']) {
    state[mode].joueurs.push(nom);
    await fbSet(`/${mode}/joueurs`, state[mode].joueurs);
  }
  inp.value = '';
  renderJoueurs(); renderSaisie();
}

async function removeJoueur(i) {
  const nom = S().joueurs[i];
  if (!confirm(`Retirer ${nom} des deux championnats ?`)) return;
  for (const mode of ['2v2','1v1']) {
    state[mode].joueurs = state[mode].joueurs.filter(j => j !== nom);
    await fbSet(`/${mode}/joueurs`, state[mode].joueurs);
  }
  renderJoueurs(); renderSaisie();
}
window.addJoueur = addJoueur;
window.removeJoueur = removeJoueur;

// ─── Render map ───────────────────────────────────────────────────────────────
const renders = {
  classement: renderClassement,
  saisie: renderSaisie,
  palmares: renderPalmares,
  matchs: renderHistory,
  duos: renderDuos,
  joueurs: renderJoueurs,
};

// ─── Thème sombre ─────────────────────────────────────────────────────────────
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const btn = document.getElementById('theme-toggle');
  if (btn) btn.textContent = theme === 'dark' ? '☀️' : '🌙';
}

function toggleTheme() {
  const cur = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(cur);
  try { localStorage.setItem('bf_theme', cur); } catch(e) {}
}
window.toggleTheme = toggleTheme;

try { applyTheme(localStorage.getItem('bf_theme') || 'light'); } catch(e) {}

// ─── Confettis ────────────────────────────────────────────────────────────────
function launchConfetti() {
  const colors = ['#f5b301','#16a34a','#2563eb','#dc2626','#a855f7','#f97316'];
  for (let i = 0; i < 60; i++) {
    const c = document.createElement('div');
    c.className = 'confetti';
    c.style.left = Math.random() * 100 + 'vw';
    c.style.background = colors[Math.floor(Math.random() * colors.length)];
    c.style.animationDuration = (1.6 + Math.random() * 1.6) + 's';
    c.style.animationDelay = (Math.random() * .4) + 's';
    c.style.borderRadius = Math.random() < .5 ? '50%' : '2px';
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 3800);
  }
}

// ─── Avatars colorés par joueur ───────────────────────────────────────────────
function avatarStyle(nom) {
  let hash = 0;
  for (let i = 0; i < nom.length; i++) hash = nom.charCodeAt(i) + ((hash << 5) - hash);
  const hue = Math.abs(hash) % 360;
  return `background:hsl(${hue},62%,88%);color:hsl(${hue},55%,28%)`;
}

// ─── Compteurs animés ─────────────────────────────────────────────────────────
function animateCounters() {
  document.querySelectorAll('.podium-ratio[data-target]').forEach(el => {
    const target = parseInt(el.dataset.target);
    const start = performance.now();
    const dur = 900;
    function tick(now) {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + '%';
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });
}

// ─── Boot ─────────────────────────────────────────────────────────────────────
initFirebase();
