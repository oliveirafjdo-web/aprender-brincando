"use strict";
/* =========================================================
   Aprender Brincando — jogo educativo para crianças
   ========================================================= */

const $ = (s, el = document) => el.querySelector(s);
const PALETA = ["#ff6b6b", "#ffa94d", "#f59f00", "#51cf66", "#20c997", "#339af0", "#5c7cfa", "#cc5de8", "#f06595"];
const cor = i => PALETA[i % PALETA.length];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const embaralhar = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
const sortear = a => a[Math.floor(Math.random() * a.length)];
const semAcento = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "");

let idioma = localStorage.getItem("idioma") === "en" ? "en" : "pt";
let modoGravar = false;
let geracao = 0; // muda a cada troca de tela, para cancelar timers antigos

/* ---------------- Textos da interface ---------------- */
const UI = {
  pt: {
    titulo: "Aprender Brincando", aprender: "Aprender", jogar: "Jogar",
    letras: "Letras", silabas: "Sílabas", numeros: "Números", cores: "Cores", formas: "Formas",
    animais: "Animais", frutas: "Frutas", corpo: "Corpo", transportes: "Transportes",
    desafio: "Desafio", memoria: "Memória", nome: "Meu nome", tracar: "Traçar", frases: "Frases",
    ouvir: "🔊 Ouvir de novo", outra: "🔁 De novo", qualNome: "Qual é o seu nome?", salvar: "Salvar",
    limpar: "🧽", letraFigura: "Letra + figura", numQtd: "Número + quantidade",
  },
  en: {
    titulo: "Learn & Play", aprender: "Learn", jogar: "Play",
    letras: "Letters", silabas: "Syllables", numeros: "Numbers", cores: "Colors", formas: "Shapes",
    animais: "Animals", frutas: "Fruits", corpo: "Body", transportes: "Vehicles",
    desafio: "Challenge", memoria: "Memory", nome: "My name", tracar: "Trace", frases: "Phrases",
    ouvir: "🔊 Listen again", outra: "🔁 Again", qualNome: "What is your name?", salvar: "Save",
    limpar: "🧽", letraFigura: "Letter + picture", numQtd: "Number + amount",
  },
};
const t = k => UI[idioma][k];

const FRASES = {
  pt: {
    muitoBem: "Muito bem!", parabens: "Parabéns!", issoAi: "Isso aí!", acertou: "Você acertou!",
    tenteDeNovo: "Tente de novo!", ondeEsta: "Onde está...", achouPar: "Achou o par!",
    nomeCrianca: "", nomePronto: "Você escreveu seu nome!", tracoPronto: "Que lindo! Você conseguiu!",
  },
  en: {
    muitoBem: "Very good!", parabens: "Congratulations!", issoAi: "That's it!", acertou: "You got it!",
    tenteDeNovo: "Try again!", ondeEsta: "Where is...", achouPar: "You found a pair!",
    nomeCrianca: "", nomePronto: "You wrote your name!", tracoPronto: "Beautiful! You did it!",
  },
};
const ELOGIOS = ["muitoBem", "parabens", "issoAi", "acertou"];

/* ---------------- Dados ---------------- */
// [letra, nome PT, palavra PT, emoji PT, nome EN, palavra EN, emoji EN]
const LETRAS = [
  ["A", "á", "Abelha", "🐝", "ay", "Apple", "🍎"], ["B", "bê", "Bola", "⚽", "bee", "Ball", "⚽"],
  ["C", "cê", "Casa", "🏠", "see", "Cat", "🐱"], ["D", "dê", "Dado", "🎲", "dee", "Dog", "🐶"],
  ["E", "é", "Elefante", "🐘", "ee", "Elephant", "🐘"], ["F", "éfe", "Foguete", "🚀", "ef", "Fish", "🐟"],
  ["G", "gê", "Gato", "🐱", "jee", "Grapes", "🍇"], ["H", "agá", "Hipopótamo", "🦛", "aitch", "House", "🏠"],
  ["I", "i", "Ilha", "🏝️", "eye", "Ice cream", "🍦"], ["J", "jota", "Jacaré", "🐊", "jay", "Juice", "🧃"],
  ["K", "cá", "Kiwi", "🥝", "kay", "Kite", "🪁"], ["L", "éle", "Leão", "🦁", "el", "Lion", "🦁"],
  ["M", "ême", "Maçã", "🍎", "em", "Moon", "🌙"], ["N", "êne", "Navio", "🚢", "en", "Nose", "👃"],
  ["O", "ó", "Ovo", "🥚", "oh", "Orange", "🍊"], ["P", "pê", "Pato", "🦆", "pee", "Pig", "🐷"],
  ["Q", "quê", "Queijo", "🧀", "cue", "Queen", "👸"], ["R", "érre", "Rato", "🐭", "ar", "Rabbit", "🐰"],
  ["S", "ésse", "Sol", "☀️", "ess", "Sun", "☀️"], ["T", "tê", "Tartaruga", "🐢", "tee", "Turtle", "🐢"],
  ["U", "u", "Uva", "🍇", "you", "Umbrella", "☂️"], ["V", "vê", "Vaca", "🐮", "vee", "Violin", "🎻"],
  ["W", "dáblio", "Waffle", "🧇", "double you", "Whale", "🐳"], ["X", "xis", "Xícara", "☕", "ex", "Xylophone", "🎶"],
  ["Y", "ípsilon", "Yoga", "🧘", "why", "Yo-yo", "🪀"], ["Z", "zê", "Zebra", "🦓", "zee", "Zebra", "🦓"],
];
const NUMEROS = {
  pt: ["zero", "um", "dois", "três", "quatro", "cinco", "seis", "sete", "oito", "nove", "dez"],
  en: ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"],
};
// [PT, EN, cor]
const CORES = [
  ["vermelho", "red", "#e03131"], ["azul", "blue", "#1c7ed6"], ["amarelo", "yellow", "#fcc419"], ["verde", "green", "#2f9e44"],
  ["laranja", "orange", "#fd7e14"], ["roxo", "purple", "#7048e8"], ["rosa", "pink", "#f06595"], ["marrom", "brown", "#8d5524"],
  ["preto", "black", "#212529"], ["branco", "white", "#f8f9fa"], ["cinza", "gray", "#868e96"],
];
// [PT, artigo, som PT, EN, som EN, emoji]
const ANIMAIS = [
  ["cachorro", "o", "au au au", "dog", "woof woof", "🐶"], ["gato", "o", "miau", "cat", "meow", "🐱"],
  ["vaca", "a", "muuuu", "cow", "moo", "🐮"], ["pato", "o", "quá quá", "duck", "quack quack", "🦆"],
  ["porco", "o", "óinc óinc", "pig", "oink oink", "🐷"], ["galinha", "a", "có có có", "chicken", "cluck cluck", "🐔"],
  ["ovelha", "a", "méééé", "sheep", "baa", "🐑"], ["cavalo", "o", "iirrííí", "horse", "neigh", "🐴"],
  ["leão", "o", "roooaar", "lion", "roar", "🦁"], ["sapo", "o", "croac croac", "frog", "ribbit", "🐸"],
  ["passarinho", "o", "piu piu", "bird", "tweet tweet", "🐦"], ["abelha", "a", "zzzzz", "bee", "buzz", "🐝"],
];
// [PT, artigo, EN, emoji]
const FORMAS = [
  ["círculo", "o", "circle", "🔴"], ["quadrado", "o", "square", "🟦"], ["triângulo", "o", "triangle", "🔺"],
  ["estrela", "a", "star", "⭐"], ["coração", "o", "heart", "❤️"], ["losango", "o", "diamond", "🔷"],
];
const FRUTAS = [
  ["maçã", "a", "apple", "🍎"], ["banana", "a", "banana", "🍌"], ["uva", "a", "grape", "🍇"], ["morango", "o", "strawberry", "🍓"],
  ["melancia", "a", "watermelon", "🍉"], ["abacaxi", "o", "pineapple", "🍍"], ["laranja", "a", "orange", "🍊"], ["pera", "a", "pear", "🍐"],
  ["cereja", "a", "cherry", "🍒"], ["limão", "o", "lemon", "🍋"], ["pêssego", "o", "peach", "🍑"], ["manga", "a", "mango", "🥭"],
];
const CORPO = [
  ["olho", "o", "eye", "👁️"], ["nariz", "o", "nose", "👃"], ["boca", "a", "mouth", "👄"], ["orelha", "a", "ear", "👂"],
  ["mão", "a", "hand", "✋"], ["pé", "o", "foot", "🦶"], ["cabelo", "o", "hair", "💇"], ["dente", "o", "tooth", "🦷"],
  ["perna", "a", "leg", "🦵"], ["braço", "o", "arm", "💪"], ["língua", "a", "tongue", "👅"],
];
const TRANSPORTES = [
  ["carro", "o", "car", "🚗"], ["ônibus", "o", "bus", "🚌"], ["avião", "o", "airplane", "✈️"], ["barco", "o", "boat", "⛵"],
  ["trem", "o", "train", "🚂"], ["bicicleta", "a", "bicycle", "🚲"], ["moto", "a", "motorcycle", "🏍️"], ["caminhão", "o", "truck", "🚚"],
  ["helicóptero", "o", "helicopter", "🚁"], ["foguete", "o", "rocket", "🚀"], ["ambulância", "a", "ambulance", "🚑"],
  ["caminhão de bombeiros", "o", "fire truck", "🚒"],
];
const CONSOANTES = "BCDFGJLMNPRSTV".split("");
const VOGAIS = [["A", "á"], ["E", "é"], ["I", "í"], ["O", "ó"], ["U", "ú"]];

const SECOES = [
  { id: "letras", icone: "🔤" }, { id: "silabas", icone: "🅱️", soPt: true }, { id: "numeros", icone: "🔢" },
  { id: "cores", icone: "🎨" }, { id: "formas", icone: "🔷" }, { id: "animais", icone: "🐾" },
  { id: "frutas", icone: "🍓" }, { id: "corpo", icone: "🙂" }, { id: "transportes", icone: "🚗" },
  { id: "desafio", icone: "🎯", jogo: true }, { id: "memoria", icone: "🃏", jogo: true },
  { id: "nome", icone: "✍️", jogo: true }, { id: "tracar", icone: "✏️", jogo: true },
  { id: "frases", icone: "💬", soGravar: true },
];
const secaoVisivel = s => (!s.soPt || idioma === "pt") && (!s.soGravar || modoGravar);
const CATEGORIAS = () => SECOES.filter(s => !s.jogo && !s.soGravar && secaoVisivel(s)).map(s => s.id);

/* ---------------- Pedaços de HTML do destaque ---------------- */
const hG = s => `<div class="dg">${esc(s)}</div>`;
const hE = s => `<div class="de">${s}</div>`;
const hT = s => `<div class="dt">${esc(s)}</div>`;
const hEstrelas = n => n === 0 ? hE("🫥") :
  `<div class="estrelas">${Array.from({ length: n }, (_, k) => `<span style="animation-delay:${k * 0.15}s">⭐</span>`).join("")}</div>`;
const maiuscula = s => s.charAt(0).toUpperCase() + s.slice(1);

/* ---------------- Itens de cada categoria ---------------- */
function itensDe(cat) {
  const en = idioma === "en";
  let lista = [];
  const simples = tabela => tabela.map(([pt, art, enNome, emo], i) => {
    const nome = en ? enNome : pt;
    return {
      id: pt, emoji: emo, rotulo: nome, cor: cor(i), fala: nome, curto: nome, combina: true,
      pergunta: en ? `Where is the ${nome}?` : `Onde está ${art} ${nome}?`, destaque: hE(emo) + hT(nome),
    };
  });

  switch (cat) {
    case "letras":
      lista = LETRAS.map(([L, pn, pw, pe, enn, ew, ee], i) => {
        const nome = en ? enn : pn, pal = en ? ew : pw, emo = en ? ee : pe;
        return {
          id: L, grande: L + L.toLowerCase(), emoji: emo, rotulo: pal, cor: cor(i), curto: nome, combina: true,
          fala: en ? `${nome}. ${nome} is for ${pal}` : `${nome}. ${nome} de ${pal}`,
          pergunta: en ? `Where is the letter ${nome}?` : `Onde está a letra ${nome}?`,
          destaque: hG(`${L} ${L.toLowerCase()}`) + hE(emo) + hT(pal),
        };
      });
      break;
    case "silabas":
      CONSOANTES.forEach((c, ci) => VOGAIS.forEach(([V, som]) => {
        const s = c + V, fala = c.toLowerCase() + som;
        lista.push({
          id: s, familia: c, grande: s, rotulo: s.toLowerCase(), cor: cor(ci), fala, curto: fala, combina: true,
          pergunta: `Onde está ${fala}?`, destaque: hG(s) + hT(s.toLowerCase()),
        });
      }));
      break;
    case "numeros":
      lista = NUMEROS[idioma].map((n, i) => ({
        id: String(i), grande: String(i), rotulo: n, cor: cor(i), fala: n, curto: n, combina: true,
        pergunta: en ? `Where is number ${n}?` : `Onde está o número ${n}?`,
        destaque: hG(String(i)) + hEstrelas(i) + hT(n), tempo: 2200 + i * 150,
      }));
      break;
    case "cores":
      lista = CORES.map(([pt, enNome, hex]) => {
        const nome = en ? enNome : pt;
        return {
          id: pt, rotulo: nome, cor: hex, escuro: pt === "branco" || pt === "amarelo", fala: nome, curto: nome, combina: true,
          pergunta: en ? `Where is the color ${nome}?` : `Onde está a cor ${nome}?`,
          destaque: `<div class="amostra" style="background:${hex}"></div>` + hT(nome),
        };
      });
      break;
    case "animais":
      lista = ANIMAIS.map(([pt, art, somPt, enNome, somEn, emo], i) => {
        const nome = en ? enNome : pt, som = en ? somEn : somPt;
        return {
          id: pt, emoji: emo, rotulo: nome, cor: cor(i), curto: nome, combina: false,
          fala: en ? `The ${nome} says: ${som}!` : `${maiuscula(art)} ${nome} faz: ${som}!`,
          pergunta: en ? `Who says ${som}?` : `Quem faz ${som}?`, destaque: hE(emo) + hT(nome),
        };
      });
      break;
    case "formas": lista = simples(FORMAS); break;
    case "frutas": lista = simples(FRUTAS); break;
    case "corpo": lista = simples(CORPO); break;
    case "transportes": lista = simples(TRANSPORTES); break;
    case "frases": {
      const nome = localStorage.getItem("nome") || "";
      lista = Object.entries(FRASES[idioma]).map(([id, texto], i) => {
        const ehNome = id === "nomeCrianca";
        return {
          id, emoji: ehNome ? "👶" : "💬", rotulo: ehNome ? (nome || (en ? "Name" : "Nome")) : texto, cor: cor(i),
          fala: ehNome ? nome : texto, curto: ehNome ? nome : texto,
          dica: ehNome ? (en ? "The child's name" : "O nome da criança") + (nome ? ` (${nome})` : "") : texto,
          destaque: hE(ehNome ? "👶" : "💬") + hT(ehNome ? nome : texto),
        };
      });
      break;
    }
  }
  return lista.map(it => ({ ...it, cat, chave: `${cat}:${it.id}` }));
}
const itemDaLetra = ch => itensDe("letras").find(i => i.id === semAcento(ch).toUpperCase());

/* =========================================================
   Gravações (IndexedDB) e fala
   ========================================================= */
const gravacoes = new Map(); // chaveCompleta -> URL do áudio
let banco = null;

function abrirBanco() {
  return new Promise((ok, erro) => {
    const r = indexedDB.open("aprender-voz", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("gravacoes");
    r.onsuccess = () => ok(r.result);
    r.onerror = () => erro(r.error);
  });
}
function transacao(modo, fn) {
  return new Promise((ok, erro) => {
    const tx = banco.transaction("gravacoes", modo);
    const res = fn(tx.objectStore("gravacoes"));
    tx.oncomplete = () => ok(res && res.result);
    tx.onerror = () => erro(tx.error);
  });
}
async function carregarGravacoes() {
  banco = await abrirBanco();
  const store = banco.transaction("gravacoes").objectStore("gravacoes");
  await new Promise(ok => {
    const r = store.openCursor();
    r.onsuccess = () => {
      const c = r.result;
      if (!c) return ok();
      const v = c.value;
      gravacoes.set(c.key, URL.createObjectURL(new Blob([v.dados], { type: v.tipo })));
      c.continue();
    };
    r.onerror = () => ok();
  });
}
const chaveCompleta = chave => `${idioma}:${chave}`;
const temGravacao = chave => gravacoes.has(chaveCompleta(chave));

async function salvarGravacao(chave, blob) {
  const k = chaveCompleta(chave);
  const dados = await blob.arrayBuffer();
  await transacao("readwrite", s => s.put({ tipo: blob.type, dados }, k));
  if (gravacoes.has(k)) URL.revokeObjectURL(gravacoes.get(k));
  gravacoes.set(k, URL.createObjectURL(blob));
}
async function apagarGravacao(chave, completa = false) {
  const k = completa ? chave : chaveCompleta(chave);
  await transacao("readwrite", s => s.delete(k));
  if (gravacoes.has(k)) URL.revokeObjectURL(gravacoes.get(k));
  gravacoes.delete(k);
}

// ---- Voz do navegador ----
let vozes = { pt: null, en: null };
function escolherVozes() {
  const vs = speechSynthesis.getVoices();
  const achar = (lang, pref) => vs.find(v => v.lang.replace("_", "-") === lang && pref.test(v.name))
    || vs.find(v => v.lang.replace("_", "-") === lang) || vs.find(v => v.lang.startsWith(lang.slice(0, 2))) || null;
  vozes.pt = achar("pt-BR", /google|luciana|francisca|maria|thalita/i);
  vozes.en = achar("en-US", /google|samantha|aria|jenny/i);
}
const temTTS = "speechSynthesis" in window;
if (temTTS) { escolherVozes(); speechSynthesis.onvoiceschanged = escolherVozes; }

let tokenFala = 0, audioAtual = null;
function pararTudo() {
  tokenFala++;
  if (temTTS) speechSynthesis.cancel();
  if (audioAtual) { audioAtual.pause(); audioAtual = null; }
}
function tocarAudio(url) {
  return new Promise(ok => {
    const a = new Audio(url);
    audioAtual = a;
    a.onended = a.onerror = () => ok();
    a.play().catch(() => ok());
  });
}
function tts(texto) {
  return new Promise(ok => {
    if (!temTTS || !texto) return ok();
    const u = new SpeechSynthesisUtterance(texto);
    u.lang = idioma === "en" ? "en-US" : "pt-BR";
    u.rate = 0.85; u.pitch = 1.15;
    if (vozes[idioma]) u.voice = vozes[idioma];
    let feito = false;
    const fim = () => { if (!feito) { feito = true; ok(); } };
    u.onend = u.onerror = fim;
    setTimeout(fim, 1500 + texto.length * 130); // segurança: alguns aparelhos não avisam o fim
    speechSynthesis.speak(u);
  });
}
// partes: [{chave, texto}] — usa a gravação se existir, senão a voz do navegador
async function dizer(partes) {
  pararTudo();
  const meu = tokenFala;
  for (const p of partes) {
    if (meu !== tokenFala) return;
    if (p.chave && temGravacao(p.chave)) await tocarAudio(gravacoes.get(chaveCompleta(p.chave)));
    else await tts(p.texto);
  }
}
const falarItem = item => dizer([{ chave: item.chave, texto: item.fala }]);
const falarCurto = item => dizer([{ chave: item.chave, texto: item.curto }]);
const falarFrase = id => dizer([{ chave: "frase:" + id, texto: FRASES[idioma][id] }]);
function elogiar() {
  const gravados = ELOGIOS.filter(id => temGravacao("frase:" + id));
  falarFrase(sortear(gravados.length ? gravados : ELOGIOS));
}

/* =========================================================
   Componentes visuais
   ========================================================= */
function animar(el, classe) { el.classList.remove(classe); void el.offsetWidth; el.classList.add(classe); }

function confete() {
  const simbolos = ["🎉", "⭐", "🎈", "✨", "🌟"];
  for (let i = 0; i < 20; i++) {
    const s = document.createElement("div");
    s.className = "confete";
    s.textContent = simbolos[i % simbolos.length];
    s.style.left = Math.random() * 100 + "vw";
    s.style.animationDelay = Math.random() * 0.4 + "s";
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 2200);
  }
}

let timerDestaque;
function mostrarDestaque(item) {
  $("#caixaDestaque").innerHTML = item.destaque;
  const d = $("#destaque");
  d.classList.add("mostrar");
  clearTimeout(timerDestaque);
  timerDestaque = setTimeout(() => d.classList.remove("mostrar"), item.tempo || 2500);
}
$("#destaque").onclick = () => $("#destaque").classList.remove("mostrar");

function abrirModal(html) {
  $("#caixaModal").innerHTML = html;
  $("#modal").classList.add("mostrar");
  return $("#caixaModal");
}
function fecharModal() { $("#modal").classList.remove("mostrar"); }

function criarCartao(item, { semRotulo = false, semEmoji = false } = {}) {
  const b = document.createElement("button");
  b.className = "card" + (item.escuro ? " escuro" : "");
  b.style.background = item.cor;
  let h = "";
  if (item.grande) h += `<div class="grande">${esc(item.grande)}</div>`;
  if (item.emoji && !semEmoji) h += `<div class="${item.grande ? "emoji" : "grande"}">${item.emoji}</div>`;
  if (!semRotulo) h += `<div class="peq">${esc(item.rotulo)}</div>`;
  if (modoGravar) h += `<span class="selo">${temGravacao(item.chave) ? "✅" : "🎙️"}</span>`;
  b.innerHTML = h;
  return b;
}
// Cartão das telas de aprender: toca o som, ou abre o gravador no modo gravação
function cartaoAprender(item) {
  const b = criarCartao(item);
  b.onclick = () => {
    if (modoGravar) return abrirGravador(item, () => b.replaceWith(cartaoAprender(item)));
    falarItem(item);
    animar(b, "pula");
    mostrarDestaque(item);
  };
  return b;
}
function chips(el, opcoes, atual, aoEscolher) {
  el.innerHTML = "";
  opcoes.forEach(([valor, texto]) => {
    const b = document.createElement("button");
    b.className = "chip" + (valor === atual ? " ativo" : "");
    b.textContent = texto;
    b.onclick = () => aoEscolher(valor);
    el.appendChild(b);
  });
}

/* =========================================================
   Telas
   ========================================================= */
const conteudo = $("#conteudo");

function render() {
  geracao++;
  pararTudo();
  fecharModal();
  $("#destaque").classList.remove("mostrar");
  const id = location.hash.slice(1);
  const secao = SECOES.find(s => s.id === id && secaoVisivel(s));
  $("#bInicio").classList.toggle("oculto", !secao);
  $("#titulo").textContent = secao ? `${secao.icone} ${t(secao.id)}` : `🌈 ${t("titulo")}`;
  $("#bIdioma").textContent = idioma === "pt" ? "PT" : "EN";
  document.documentElement.lang = idioma === "pt" ? "pt-BR" : "en";
  atualizarFaixa();
  conteudo.innerHTML = "";
  window.scrollTo(0, 0);
  if (!secao) return telaInicio();
  ({ silabas: telaSilabas, desafio: telaDesafio, memoria: telaMemoria, nome: telaNome, tracar: telaTracar }[id] || telaCategoria)(id);
}
const ir = id => { location.hash = id; };
window.addEventListener("hashchange", render);

// ---------- Início ----------
function telaInicio() {
  const el = document.createElement("div");
  el.className = "inicio";
  const grupo = (titulo, lista) => {
    el.insertAdjacentHTML("beforeend", `<h2>${titulo}</h2>`);
    lista.forEach((s, i) => {
      const b = document.createElement("button");
      b.className = "bloco";
      b.style.background = cor(i * 2 + (titulo === t("jogar") ? 1 : 0));
      b.innerHTML = `<span class="i">${s.icone}</span><span class="n">${t(s.id)}</span>`;
      b.onclick = () => ir(s.id);
      el.appendChild(b);
    });
  };
  const vis = SECOES.filter(secaoVisivel);
  grupo("📚 " + t("aprender"), vis.filter(s => !s.jogo));
  grupo("🎮 " + t("jogar"), vis.filter(s => s.jogo));
  conteudo.appendChild(el);
}

// ---------- Categorias simples ----------
function telaCategoria(cat) {
  const g = document.createElement("div");
  g.className = "grade";
  itensDe(cat).forEach(item => g.appendChild(cartaoAprender(item)));
  conteudo.appendChild(g);
}

// ---------- Sílabas ----------
let familiaAtual = "B";
function telaSilabas() {
  conteudo.innerHTML = `<div class="chips" id="sFam"></div><div class="grade" id="sGrade"></div>
    <div class="centro"><button class="btn amarelo" id="sLer">🔊 ${familiaAtual}A ${familiaAtual}E ${familiaAtual}I ${familiaAtual}O ${familiaAtual}U</button></div>`;
  chips($("#sFam"), CONSOANTES.map(c => [c, c]), familiaAtual, c => { familiaAtual = c; telaSilabas(); });
  const itens = itensDe("silabas").filter(i => i.familia === familiaAtual);
  itens.forEach(item => $("#sGrade").appendChild(cartaoAprender(item)));
  $("#sLer").onclick = () => dizer(itens.map(i => ({ chave: i.chave, texto: i.fala })));
}

// ---------- Desafio ----------
let pontos = 0, perguntaAtual = null;
function telaDesafio() {
  conteudo.innerHTML = `<div class="quiz">
      <div class="placar">⭐ <span id="pontos">${pontos}</span></div>
      <div class="pergunta" id="pergunta"></div>
      <button class="btn amarelo" id="repetir">${t("ouvir")}</button>
      <div class="opcoes" id="opcoes"></div></div>`;
  $("#repetir").onclick = falarPergunta;
  novaPergunta();
}
function falarPergunta() {
  const p = perguntaAtual;
  if (!p) return;
  if (p.combina && temGravacao("frase:ondeEsta") && temGravacao(p.chave))
    dizer([{ chave: "frase:ondeEsta" }, { chave: p.chave }]);
  else dizer([{ texto: p.pergunta }]);
}
function novaPergunta() {
  const g = geracao;
  const cat = sortear(CATEGORIAS());
  const opcoes = embaralhar(itensDe(cat)).slice(0, 4);
  perguntaAtual = sortear(opcoes);
  $("#pergunta").textContent = perguntaAtual.pergunta;
  const box = $("#opcoes");
  box.innerHTML = "";
  let respondeu = false;
  opcoes.forEach(item => {
    const b = criarCartao(item, { semRotulo: true, semEmoji: cat === "letras" });
    b.querySelector(".selo")?.remove();
    b.onclick = () => {
      if (respondeu) return;
      if (item.chave === perguntaAtual.chave) {
        respondeu = true;
        pontos++;
        $("#pontos").textContent = pontos;
        animar(b, "pula");
        confete();
        elogiar();
        setTimeout(() => { if (g === geracao) novaPergunta(); }, 2000);
      } else {
        animar(b, "treme");
        falarFrase("tenteDeNovo");
      }
    };
    box.appendChild(b);
  });
  setTimeout(() => { if (g === geracao) falarPergunta(); }, 300);
}

// ---------- Memória ----------
let memModo = "letras", memPares = 4;
function telaMemoria() {
  conteudo.innerHTML = `<div class="chips" id="mModo"></div><div class="chips" id="mPares"></div>
    <div class="memoria" id="mGrade"></div><div class="centro"><button class="btn amarelo" id="mDeNovo">${t("outra")}</button></div>`;
  chips($("#mModo"), [["letras", "🔤 " + t("letraFigura")], ["numeros", "🔢 " + t("numQtd")]], memModo, v => { memModo = v; telaMemoria(); });
  chips($("#mPares"), [3, 4, 6, 8].map(n => [n, "🃏 " + n]), memPares, v => { memPares = v; telaMemoria(); });
  $("#mDeNovo").onclick = telaMemoria;
  const g = ++geracao;
  const base = embaralhar(itensDe(memModo).filter(i => i.id !== "0")).slice(0, memPares);
  const cartas = embaralhar(base.flatMap(it => [{ it, lado: "a" }, { it, lado: "b" }]));
  const grade = $("#mGrade");
  grade.style.gridTemplateColumns = `repeat(${memPares === 3 ? 3 : 4}, 1fr)`;
  let abertas = [], travado = false, achados = 0;
  cartas.forEach(c => {
    const b = document.createElement("button");
    b.className = "mcarta";
    const frente = c.lado === "a" ? `<span class="mg">${esc(c.it.id)}</span>`
      : memModo === "letras" ? `<span class="me">${c.it.emoji}</span>`
        : `<span class="ms">${"⭐".repeat(+c.it.id)}</span>`;
    b.innerHTML = `<div class="verso">❓</div><div class="frente" style="background:${c.it.cor}">${frente}</div>`;
    b.onclick = () => {
      if (travado || b.classList.contains("aberta")) return;
      b.classList.add("aberta");
      c.lado === "a" ? falarCurto(c.it) : falarItem(c.it);
      abertas.push({ b, c });
      if (abertas.length < 2) return;
      const [x, y] = abertas;
      abertas = [];
      travado = true;
      if (x.c.it.id === y.c.it.id) {
        achados++;
        setTimeout(() => {
          if (g !== geracao) return;
          x.b.classList.add("feita"); y.b.classList.add("feita");
          travado = false;
          if (achados === memPares) { confete(); falarFrase("parabens"); }
          else falarFrase("achouPar");
        }, 1200);
      } else {
        setTimeout(() => {
          if (g !== geracao) return;
          x.b.classList.remove("aberta"); y.b.classList.remove("aberta");
          travado = false;
        }, 1500);
      }
    };
    grade.appendChild(b);
  });
}

// ---------- Meu nome ----------
function telaNome() {
  const nomeOriginal = localStorage.getItem("nome") || "";
  if (!nomeOriginal) {
    conteudo.innerHTML = `<div class="centro"><p class="pergunta">${t("qualNome")}</p>
      <input id="nNome" class="campo" maxlength="12" autocomplete="off"><br><br>
      <button class="btn azul" id="nSalvar">${t("salvar")}</button></div>`;
    $("#nSalvar").onclick = () => {
      const v = $("#nNome").value.trim().split(/\s+/)[0] || "";
      if (v) { localStorage.setItem("nome", v); render(); }
    };
    return;
  }
  const letras = [...nomeOriginal.toUpperCase()];
  conteudo.innerHTML = `<div class="centro">
      <div class="slots" id="nSlots">${letras.map(l => `<span class="slot">${esc(l)}</span>`).join("")}</div>
      <div class="pecas" id="nPecas"></div>
      <button class="btn amarelo" id="nDeNovo">${t("outra")}</button></div>`;
  $("#nDeNovo").onclick = telaNome;
  let pos = 0;
  embaralhar(letras.map((l, i) => ({ l, i }))).forEach((p, k) => {
    const b = document.createElement("button");
    b.className = "peca";
    b.style.background = cor(k);
    b.textContent = p.l;
    b.onclick = () => {
      if (pos >= letras.length) return;
      if (p.l !== letras[pos]) { animar(b, "treme"); falarFrase("tenteDeNovo"); return; }
      const slot = $("#nSlots").children[pos];
      slot.classList.add("cheio");
      slot.style.background = b.style.background;
      b.style.visibility = "hidden";
      pos++;
      if (pos === letras.length) {
        confete();
        dizer([{ chave: "frase:nomeCrianca", texto: nomeOriginal }, { chave: "frase:nomePronto", texto: FRASES[idioma].nomePronto }]);
      } else {
        const it = itemDaLetra(p.l);
        if (it) falarCurto(it);
      }
    };
    $("#nPecas").appendChild(b);
  });
}

// ---------- Traçar ----------
let trModo = "ABC", trIdx = 0;
const TR_LISTAS = { ABC: "ABCDEFGHIJKLMNOPQRSTUVWXYZ", abc: "abcdefghijklmnopqrstuvwxyz", 123: "0123456789" };
function telaTracar() {
  const lista = TR_LISTAS[trModo];
  trIdx = (trIdx + lista.length) % lista.length;
  const ch = lista[trIdx];
  const S = Math.max(220, Math.min(window.innerWidth - 32, window.innerHeight - 250, 440));
  conteudo.innerHTML = `<div class="chips" id="tModo"></div>
    <div class="tela" id="tTela" style="width:${S}px;height:${S}px">
      <canvas id="cGuia" width="${S}" height="${S}"></canvas><canvas id="cDes" width="${S}" height="${S}"></canvas></div>
    <div class="centro">
      <button class="btn" id="tAnt">◀</button><button class="btn" id="tLimpar">${t("limpar")}</button>
      <button class="btn amarelo" id="tOuvir">🔊</button><button class="btn" id="tProx">▶</button></div>`;
  chips($("#tModo"), [["ABC", "ABC"], ["abc", "abc"], ["123", "123"]], trModo, v => { trModo = v; trIdx = 0; telaTracar(); });
  $("#tAnt").onclick = () => { trIdx--; telaTracar(); };
  $("#tProx").onclick = () => { trIdx++; telaTracar(); };

  const item = trModo === "123" ? itensDe("numeros")[+ch] : itemDaLetra(ch);
  $("#tOuvir").onclick = () => falarItem(item);
  falarItem(item);

  // Letra-guia
  const fonte = `bold ${Math.round(S * 0.78)}px "Arial Rounded MT Bold", Arial, sans-serif`;
  const desenharLetra = (ctx, preencher, tracejar) => {
    ctx.font = fonte; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
    const m = ctx.measureText(ch);
    const y = S / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
    ctx.fillStyle = preencher; ctx.fillText(ch, S / 2, y);
    if (tracejar) { ctx.setLineDash([10, 10]); ctx.lineWidth = 3; ctx.strokeStyle = tracejar; ctx.strokeText(ch, S / 2, y); }
  };
  desenharLetra($("#cGuia").getContext("2d"), "#e9ecef", "#adb5bd");
  const mascara = document.createElement("canvas");
  mascara.width = mascara.height = S;
  desenharLetra(mascara.getContext("2d"), "#000");
  const dm = mascara.getContext("2d").getImageData(0, 0, S, S).data;

  // Desenho com o dedo
  const cv = $("#cDes"), ctx = cv.getContext("2d");
  ctx.lineCap = ctx.lineJoin = "round";
  ctx.lineWidth = S * 0.1;
  ctx.strokeStyle = cor(trIdx);
  let desenhando = false, terminado = false;
  const g = ++geracao;
  const ponto = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.onpointerdown = e => {
    if (terminado) return;
    desenhando = true; cv.setPointerCapture(e.pointerId);
    const [x, y] = ponto(e);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 0.1, y); ctx.stroke();
  };
  cv.onpointermove = e => { if (!desenhando) return; const [x, y] = ponto(e); ctx.lineTo(x, y); ctx.stroke(); };
  cv.onpointerup = cv.onpointercancel = () => {
    if (!desenhando) return;
    desenhando = false;
    // Confere quanto da letra foi coberto
    const dd = ctx.getImageData(0, 0, S, S).data;
    let M = 0, C = 0, F = 0;
    for (let y = 0; y < S; y += 3) for (let x = 0; x < S; x += 3) {
      const i = (y * S + x) * 4 + 3;
      const naLetra = dm[i] > 0, pintado = dd[i] > 0;
      if (naLetra) { M++; if (pintado) C++; } else if (pintado) F++;
    }
    if (M && C / M > 0.6 && F < C * 1.3) {
      terminado = true;
      confete();
      falarFrase("tracoPronto");
      setTimeout(() => { if (g === geracao) { trIdx++; telaTracar(); } }, 2800);
    }
  };
  $("#tLimpar").onclick = () => { ctx.clearRect(0, 0, S, S); terminado = false; };
}

/* =========================================================
   Gravador (modo gravação)
   ========================================================= */
let microfone = null, gravador = null;
const TIPOS_AUDIO = ["audio/webm;codecs=opus", "audio/mp4", "audio/webm", "audio/ogg;codecs=opus", "audio/aac"];

function abrirGravador(item, aoMudar) {
  pararTudo();
  abrirModal(`
    <div>${item.destaque}</div>
    <p class="dica">${idioma === "pt" ? "Diga" : "Say"}: <b>${esc(item.dica || item.fala)}</b></p>
    <p class="status" id="gStatus"></p>
    <div><button class="btn vermelho" id="gRec">⏺ Gravar</button>
      <button class="btn" id="gPlay">▶️ Ouvir</button><button class="btn" id="gDel">🗑️</button></div>
    <button class="btn azul" id="gFechar">Fechar</button>`);
  const status = () => {
    $("#gStatus").textContent = temGravacao(item.chave) ? "✅ Já tem sua voz gravada" : "Ainda sem gravação (usa a voz do celular)";
    $("#gDel").style.display = temGravacao(item.chave) ? "" : "none";
  };
  status();
  let pedacos = [], timer = null;

  const parar = () => { clearTimeout(timer); if (gravador && gravador.state === "recording") gravador.stop(); };
  $("#gRec").onclick = async () => {
    if (gravador && gravador.state === "recording") return parar();
    try {
      if (!microfone) microfone = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    } catch (e) {
      $("#gStatus").textContent = "⚠️ Não consegui usar o microfone. Permita o acesso ao microfone (o site precisa estar em https).";
      return;
    }
    const tipo = window.MediaRecorder && MediaRecorder.isTypeSupported ? TIPOS_AUDIO.find(x => MediaRecorder.isTypeSupported(x)) : "";
    gravador = new MediaRecorder(microfone, tipo ? { mimeType: tipo } : undefined);
    pedacos = [];
    gravador.ondataavailable = e => e.data.size && pedacos.push(e.data);
    gravador.onstop = async () => {
      $("#gRec").classList.remove("gravando");
      $("#gRec").textContent = "⏺ Gravar de novo";
      const blob = new Blob(pedacos, { type: gravador.mimeType || tipo || "audio/webm" });
      if (blob.size < 500) { $("#gStatus").textContent = "Gravação muito curta, tente de novo."; return; }
      await salvarGravacao(item.chave, blob);
      status();
      aoMudar && aoMudar();
      tocarAudio(gravacoes.get(chaveCompleta(item.chave)));
    };
    gravador.start();
    $("#gRec").classList.add("gravando");
    $("#gRec").textContent = "⏹ Parar";
    $("#gStatus").textContent = "🔴 Gravando... fale agora e toque em Parar";
    timer = setTimeout(parar, 7000);
  };
  $("#gPlay").onclick = () => { parar(); falarItem(item); };
  $("#gDel").onclick = async () => { parar(); await apagarGravacao(item.chave); status(); aoMudar && aoMudar(); };
  $("#gFechar").onclick = () => { parar(); fecharModal(); };
}
function desligarMicrofone() {
  if (microfone) { microfone.getTracks().forEach(tr => tr.stop()); microfone = null; }
}

function atualizarFaixa() {
  const f = $("#faixa");
  f.classList.toggle("mostrar", modoGravar);
  f.innerHTML = modoGravar ? `🎙️ Modo gravação: toque num cartão para gravar sua voz <button class="btn" id="fDesligar">Desligar</button>` : "";
  if (modoGravar) $("#fDesligar").onclick = () => { modoGravar = false; desligarMicrofone(); render(); };
}

/* =========================================================
   Área dos pais
   ========================================================= */
function confirmarAdulto() {
  const a = 3 + Math.floor(Math.random() * 7), b = 3 + Math.floor(Math.random() * 7);
  const r = prompt(`Área dos pais 🔒\nQuanto é ${a} + ${b}?`);
  return r !== null && parseInt(r, 10) === a + b;
}
function contarTotal() {
  const cats = [...CATEGORIAS(), "frases"];
  let total = 0, feitas = 0;
  cats.forEach(c => itensDe(c).forEach(i => { total++; if (temGravacao(i.chave)) feitas++; }));
  return { total, feitas };
}
function abrirPais() {
  if (!confirmarAdulto()) return;
  const { total, feitas } = contarTotal();
  abrirModal(`
    <h2>⚙️ Área dos pais</h2>
    <label>Nome da criança<br><input id="pNome" class="campo" maxlength="12" value="${esc(localStorage.getItem("nome") || "")}"></label>
    <label class="linha"><input type="checkbox" id="pGravar" ${modoGravar ? "checked" : ""}> 🎙️ Modo gravação (gravar minha voz)</label>
    <p>Gravações em ${idioma === "pt" ? "Português" : "Inglês"}: <b>${feitas}</b> de ${total}</p>
    <div><button class="btn" id="pExp">⬇️ Exportar</button><button class="btn" id="pImp">⬆️ Importar</button>
      <button class="btn" id="pApagar">🗑️ Apagar todas</button></div>
    <p class="mini">As gravações ficam salvas neste aparelho/navegador. Para levar para outro celular, use Exportar aqui e Importar lá.</p>
    <input type="file" id="pArquivo" accept=".json,application/json" hidden>
    <button class="btn azul" id="pOk">Pronto</button>`);
  $("#pOk").onclick = () => {
    const nome = $("#pNome").value.trim().split(/\s+/)[0] || "";
    nome ? localStorage.setItem("nome", nome) : localStorage.removeItem("nome");
    modoGravar = $("#pGravar").checked;
    if (!modoGravar) desligarMicrofone();
    render();
  };
  $("#pExp").onclick = exportar;
  $("#pImp").onclick = () => $("#pArquivo").click();
  $("#pArquivo").onchange = async e => {
    const arq = e.target.files[0];
    if (!arq) return;
    try {
      const n = await importar(arq);
      alert(`${n} gravações importadas!`);
      fecharModal(); render();
    } catch (err) { alert("Arquivo inválido."); }
  };
  $("#pApagar").onclick = async () => {
    if (!confirm("Apagar TODAS as gravações deste aparelho?")) return;
    for (const k of [...gravacoes.keys()]) await apagarGravacao(k, true);
    fecharModal(); render();
  };
}
function blobParaDataURL(blob) {
  return new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(blob); });
}
async function exportar() {
  const saida = {};
  for (const [k, url] of gravacoes) saida[k] = await blobParaDataURL(await (await fetch(url)).blob());
  const blob = new Blob([JSON.stringify({ app: "aprender-brincando", versao: 1, gravacoes: saida })], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "minha-voz.json";
  document.body.appendChild(a); a.click(); a.remove();
}
async function importar(arquivo) {
  const dados = JSON.parse(await arquivo.text());
  if (!dados.gravacoes) throw new Error("formato");
  let n = 0;
  for (const [k, dataURL] of Object.entries(dados.gravacoes)) {
    const blob = await (await fetch(dataURL)).blob();
    const [lang, ...resto] = k.split(":");
    const anterior = idioma;
    idioma = lang; // salva no idioma original da gravação
    await salvarGravacao(resto.join(":"), blob);
    idioma = anterior;
    n++;
  }
  return n;
}

/* =========================================================
   Início
   ========================================================= */
$("#bInicio").onclick = () => ir("");
$("#bPais").onclick = abrirPais;
$("#bIdioma").onclick = () => {
  idioma = idioma === "pt" ? "en" : "pt";
  localStorage.setItem("idioma", idioma);
  render();
};

render();
carregarGravacoes().catch(e => console.warn("Sem gravações:", e));

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
