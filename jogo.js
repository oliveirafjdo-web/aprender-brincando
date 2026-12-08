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
    pintar: "Pintar", corrida: "Corrida", livre: "Livre", apagarTudo: "🗑️ Apagar tudo", apagarPergunta: "Apagar tudo?",
    turbo: "Turbo", acelerar: "Acelerar", carro: "Carro", moto: "Moto",
  },
  en: {
    titulo: "Learn & Play", aprender: "Learn", jogar: "Play",
    letras: "Letters", silabas: "Syllables", numeros: "Numbers", cores: "Colors", formas: "Shapes",
    animais: "Animals", frutas: "Fruits", corpo: "Body", transportes: "Vehicles",
    desafio: "Challenge", memoria: "Memory", nome: "My name", tracar: "Trace", frases: "Phrases",
    ouvir: "🔊 Listen again", outra: "🔁 Again", qualNome: "What is your name?", salvar: "Save",
    limpar: "🧽", letraFigura: "Letter + picture", numQtd: "Number + amount",
    pintar: "Paint", corrida: "Race", livre: "Free", apagarTudo: "🗑️ Clear all", apagarPergunta: "Clear everything?",
    turbo: "Turbo", acelerar: "Gas", carro: "Car", moto: "Motorcycle",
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
  { id: "pintar", icone: "🖌️", jogo: true }, { id: "corrida", icone: "🏁", jogo: true },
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
  ({ silabas: telaSilabas, desafio: telaDesafio, memoria: telaMemoria, nome: telaNome, tracar: telaTracar, pintar: telaPintar, corrida: telaCorrida }[id] || telaCategoria)(id);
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

// ---------- Pintar ----------
const pC = (cx, cy, r) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const pE = (cx, cy, rx, ry) => `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;
const pR = (x, y, w, h, r = 0) => r
  ? `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}Z`
  : `M${x} ${y}h${w}v${h}h${-w}Z`;
const pPoli = pts => "M" + pts.map(q => q.map(n => +n.toFixed(2)).join(" ")).join("L") + "Z";
const pEstrela = (cx, cy, R, r, n) => pPoli(Array.from({ length: n * 2 }, (_, i) => {
  const a = -Math.PI / 2 + i * Math.PI / n, d = i % 2 ? r : R;
  return [cx + d * Math.cos(a), cy + d * Math.sin(a)];
}));

// Desenhos para colorir (coordenadas de 0 a 100). As regiões de baixo vêm primeiro.
const DESENHOS = [
  { id: "carro", emoji: "🚗", pt: "carro", en: "car", regioes: [
    "M8 62 L8 50 Q8 44 16 43 L28 42 L38 28 Q40 25 45 25 L66 25 Q71 25 74 29 L82 42 L90 44 Q94 46 94 52 L94 62 Z",
    "M33 41 L42 30 L54 30 L54 41 Z", "M58 41 L58 30 L68 30 Q70 30 71 32 L77 41 Z", pC(90, 50, 2.5),
    pC(26, 64, 10), pC(26, 64, 4.5), pC(76, 64, 10), pC(76, 64, 4.5)], linhas: "M56 43V60M60 48H64" },
  { id: "moto", emoji: "🏍️", pt: "moto", en: "motorcycle", regioes: [
    pR(12, 56, 28, 5, 2.5), pC(22, 68, 14), pC(22, 68, 6), pC(80, 68, 14), pC(80, 68, 6),
    "M68 30 L74 30 L83 68 L77 68 Z", "M24 62 L36 48 L70 46 L76 58 L62 66 L34 68 Z",
    "M26 50 Q26 42 34 42 L52 42 Q55 42 55 46 L55 50 Z", "M50 48 Q52 38 62 38 L70 40 L72 48 Z",
    pR(60, 26, 22, 5, 2.5), pC(84, 44, 5)] },
  { id: "casa", emoji: "🏠", pt: "casa", en: "house", regioes: [
    pR(64, 18, 10, 22), pR(18, 48, 64, 44), "M8 50 L50 14 L92 50 Z", pR(42, 64, 16, 28, 3),
    pR(24, 58, 13, 13, 2), pR(63, 58, 13, 13, 2), pC(54, 79, 1.5)],
    linhas: "M30.5 58V71M24 64.5H37M69.5 58V71M63 64.5H76" },
  { id: "sol", emoji: "☀️", pt: "sol", en: "sun", regioes: [
    pEstrela(50, 50, 48, 30, 12), pC(50, 50, 26), pC(41, 45, 3), pC(59, 45, 3), pC(35, 55, 4), pC(65, 55, 4)],
    linhas: "M40 57 Q50 66 60 57" },
  { id: "flor", emoji: "🌸", pt: "flor", en: "flower", regioes: [
    pR(47, 50, 6, 46, 2), "M50 78 Q30 62 22 72 Q34 86 50 82 Z", "M50 70 Q70 54 78 64 Q66 78 50 74 Z",
    ...[0, 1, 2, 3, 4, 5].map(i => pC(50 + 16 * Math.cos(i * Math.PI / 3), 34 + 16 * Math.sin(i * Math.PI / 3), 11)),
    pC(50, 34, 10)] },
  { id: "peixe", emoji: "🐟", pt: "peixe", en: "fish", regioes: [
    "M44 30 Q54 12 66 30 Z", "M24 50 L4 32 L10 50 L4 68 Z", pE(52, 50, 34, 22),
    "M38 32 Q44 50 38 68 L46 70 Q52 50 46 30 Z", pC(72, 44, 5), pC(73, 44, 2)], linhas: "M85 54 L79 55" },
  { id: "borboleta", emoji: "🦋", pt: "borboleta", en: "butterfly", regioes: [
    pE(32, 36, 20, 18), pE(68, 36, 20, 18), pE(34, 66, 15, 14), pE(66, 66, 15, 14),
    pC(30, 34, 6), pC(70, 34, 6), pC(34, 68, 5), pC(66, 68, 5), pE(50, 52, 5, 28), pC(50, 21, 6)],
    linhas: "M48 16 Q42 6 36 7M52 16 Q58 6 64 7" },
  { id: "foguete", emoji: "🚀", pt: "foguete", en: "rocket", regioes: [
    "M40 80 Q50 100 60 80 Z", "M37 60 L20 84 L37 80 Z", "M63 60 L80 84 L63 80 Z",
    "M36 82 L36 40 Q36 20 50 6 Q64 20 64 40 L64 82 Z", "M40 24 Q44 14 50 6 Q56 14 60 24 Z",
    pR(36, 64, 28, 6), pC(50, 44, 9), pC(50, 44, 5)] },
  { id: "estrela", emoji: "⭐", pt: "estrela", en: "star", regioes: [
    pEstrela(50, 54, 46, 19, 5), pC(43, 50, 3), pC(57, 50, 3)], linhas: "M44 60 Q50 65 56 60" },
  { id: "coracao", emoji: "❤️", pt: "coração", en: "heart", regioes: [
    "M50 88 C20 66 6 48 10 30 C14 12 40 10 50 28 C60 10 86 12 90 30 C94 48 80 66 50 88 Z",
    "M50 72 C32 60 24 50 26 40 C28 30 42 30 50 40 C58 30 72 30 74 40 C76 50 68 60 50 72 Z"] },
  { id: "arvore", emoji: "🌳", pt: "árvore", en: "tree", regioes: [
    pR(43, 58, 14, 38, 2), pC(30, 50, 18), pC(70, 50, 18), pC(50, 34, 24),
    pC(40, 40, 4), pC(60, 28, 4), pC(64, 52, 4), pC(30, 54, 4), pC(50, 50, 4)] },
  { id: "gato", emoji: "🐱", pt: "gato", en: "cat", regioes: [
    "M22 40 L26 8 L46 26 Z", "M78 40 L74 8 L54 26 Z", "M28 30 L29 16 L39 25 Z", "M72 30 L71 16 L61 25 Z",
    pC(50, 54, 32), pE(38, 48, 5, 7), pE(62, 48, 5, 7), "M45 60 L55 60 L50 65 Z"],
    linhas: "M18 56 L36 60M18 64 L36 63M82 56 L64 60M82 64 L64 63M50 65V69M50 69 Q44 74 40 69M50 69 Q56 74 60 69" },
];

const CORES_SOLIDAS = ["#e03131", "#fd7e14", "#fcc419", "#94d82d", "#2f9e44", "#4dabf7", "#1c7ed6", "#7048e8",
  "#f06595", "#f3c9a5", "#8d5524", "#868e96", "#212529", "#ffffff"].map(hex => ({ hex }));
// [escuro, médio, claro, brilho]
const CORES_METAL = [
  ["#9c7a00", "#d4af37", "#f5d76e", "#fff6c8"], ["#707b86", "#aab4be", "#dde3e8", "#ffffff"],
  ["#6e3f12", "#b0702a", "#d9a066", "#f6d2a8"], ["#7a2e12", "#b8572e", "#e3895f", "#ffc9a8"],
  ["#7a0f14", "#d0242e", "#ff6b72", "#ffd6d8"], ["#9c2b63", "#e0679f", "#f7a8cc", "#ffe3f0"],
  ["#123a8a", "#2f6fe0", "#7fb0ff", "#dcebff"], ["#145c2c", "#2fa352", "#7fe0a0", "#e0ffe9"],
  ["#3f1a7a", "#7a44d0", "#b593f5", "#eee0ff"], ["#1b1e22", "#3b4148", "#6e7782", "#c9d1d9"],
].map(metal => ({ metal }));
const cssCor = c => c.hex || `linear-gradient(135deg, ${c.metal[0]}, ${c.metal[2]} 30%, ${c.metal[3]} 45%, ${c.metal[1]} 65%, ${c.metal[0]})`;
function estiloCor(ctx, c, tam) {
  if (c.hex) return c.hex;
  const [d, m, l, w] = c.metal, seq = [m, l, w, l, m, d], n = 18;
  const gr = ctx.createLinearGradient(0, 0, tam, tam);
  for (let i = 0; i <= n; i++) gr.addColorStop(i / n, seq[i % seq.length]);
  return gr;
}

let ptObj = "livre", ptFerr = "pincel", ptTam = 1, ptCor = CORES_SOLIDAS[0];
const PT_TAMANHOS = [0.015, 0.035, 0.07];
function telaPintar() {
  geracao++;
  const S = Math.round(Math.max(240, Math.min(window.innerWidth - 24, window.innerHeight - 340, 560)));
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const des = DESENHOS.find(d => d.id === ptObj);
  conteudo.innerHTML = `<div class="chips" id="pObj"></div>
    <div class="tela" style="width:${S}px;height:${S}px"><canvas id="pFundo"></canvas><canvas id="pPinc"></canvas><canvas id="pLinhas"></canvas></div>
    <div class="ferramentas" id="pFerr"></div><div class="paleta" id="pSol"></div><div class="paleta" id="pMet"></div>`;
  chips($("#pObj"), [["livre", "✨ " + t("livre")], ...DESENHOS.map(d => [d.id, d.emoji])], ptObj, v => {
    ptObj = v;
    ptFerr = v === "livre" ? "pincel" : "balde";
    telaPintar();
    const d = DESENHOS.find(x => x.id === v);
    dizer([{ texto: d ? (idioma === "en" ? d.en : d.pt) : t("livre") }]);
  });

  const prep = id => {
    const c = $("#" + id);
    c.width = c.height = Math.round(S * dpr);
    c.style.width = c.style.height = S + "px";
    return c.getContext("2d");
  };
  const cf = prep("pFundo"), cp = prep("pPinc"), cl = prep("pLinhas");
  $("#pLinhas").style.pointerEvents = "none";
  const e100 = S * dpr / 100;
  const regioes = [{ d: "M0 0H100V100H0Z", fundo: true }, ...(des ? des.regioes.map(d => ({ d })) : [])]
    .map(r => ({ ...r, p: new Path2D(r.d), cor: null }));

  const desenharFundo = () => {
    cf.setTransform(e100, 0, 0, e100, 0, 0);
    regioes.forEach(r => { cf.fillStyle = r.cor ? estiloCor(cf, r.cor, 100) : "#fff"; cf.fill(r.p); });
  };
  cl.setTransform(e100, 0, 0, e100, 0, 0);
  cl.lineWidth = 1.3; cl.lineJoin = cl.lineCap = "round"; cl.strokeStyle = "#2b2b2b";
  regioes.forEach(r => { if (!r.fundo) cl.stroke(r.p); });
  if (des && des.linhas) cl.stroke(new Path2D(des.linhas));
  desenharFundo();
  cp.setTransform(dpr, 0, 0, dpr, 0, 0);
  cp.lineCap = cp.lineJoin = "round";

  // Pintura com o dedo / balde
  const cv = $("#pPinc"), teste = document.createElement("canvas").getContext("2d");
  const ponto = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * S / r.width, (e.clientY - r.top) * S / r.height]; };
  let ultimo = null;
  cv.onpointerdown = e => {
    const [x, y] = ponto(e);
    if (ptFerr === "balde") {
      const r = [...regioes].reverse().find(r => teste.isPointInPath(r.p, x * 100 / S, y * 100 / S));
      if (r) { r.cor = ptCor; desenharFundo(); }
      return;
    }
    cv.setPointerCapture(e.pointerId);
    const borracha = ptFerr === "borracha";
    cp.globalCompositeOperation = borracha ? "destination-out" : "source-over";
    cp.strokeStyle = estiloCor(cp, ptCor, S);
    cp.lineWidth = PT_TAMANHOS[ptTam] * S * (borracha ? 1.8 : 1);
    ultimo = [x, y];
    cp.beginPath(); cp.moveTo(x, y); cp.lineTo(x + 0.1, y); cp.stroke();
  };
  cv.onpointermove = e => {
    if (!ultimo) return;
    const [x, y] = ponto(e);
    cp.beginPath(); cp.moveTo(ultimo[0], ultimo[1]); cp.lineTo(x, y); cp.stroke();
    ultimo = [x, y];
  };
  cv.onpointerup = cv.onpointercancel = () => { ultimo = null; };

  const apagarTudo = () => {
    abrirModal(`<div class="de">🗑️</div><p class="dica">${t("apagarPergunta")}</p>
      <button class="btn vermelho grandeBtn" id="aSim">✅</button><button class="btn grandeBtn" id="aNao">❌</button>`);
    $("#aSim").onclick = () => {
      fecharModal();
      cp.save(); cp.setTransform(1, 0, 0, 1, 0, 0); cp.clearRect(0, 0, cv.width, cv.height); cp.restore();
      regioes.forEach(r => { r.cor = null; });
      desenharFundo();
    };
    $("#aNao").onclick = fecharModal;
  };

  const ferramentas = () => {
    const f = $("#pFerr");
    f.innerHTML = "";
    const add = (html, ativo, fn, extra = "") => {
      const b = document.createElement("button");
      b.className = "ferr" + extra + (ativo ? " ativo" : "");
      b.innerHTML = html;
      b.onclick = fn;
      f.appendChild(b);
    };
    PT_TAMANHOS.forEach((_, i) => add(`<span class="ponto" style="width:${8 + i * 9}px;height:${8 + i * 9}px;background:${cssCor(ptCor)}"></span>`,
      ptFerr === "pincel" && ptTam === i, () => { ptFerr = "pincel"; ptTam = i; ferramentas(); }));
    add("🪣", ptFerr === "balde", () => { ptFerr = "balde"; ferramentas(); });
    add("🧽", ptFerr === "borracha", () => { ptFerr = "borracha"; ferramentas(); });
    add(t("apagarTudo"), false, apagarTudo, " apagar");
  };
  const paletas = () => {
    [["#pSol", CORES_SOLIDAS, "🎨"], ["#pMet", CORES_METAL, "✨"]].forEach(([sel, lista, rot]) => {
      const el = $(sel);
      el.innerHTML = `<span class="rot">${rot}</span>`;
      lista.forEach(c => {
        const b = document.createElement("button");
        b.className = "amostraCor" + (c === ptCor ? " ativo" : "");
        b.style.background = cssCor(c);
        b.onclick = () => { ptCor = c; if (ptFerr === "borracha") ptFerr = "pincel"; paletas(); ferramentas(); };
        el.appendChild(b);
      });
    });
  };
  ferramentas();
  paletas();
}

// ---------- Corrida ----------
let crVeiculo = "carro";
function caminhoArred(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function telaCorrida() {
  const g = ++geracao;
  const W = Math.round(Math.min(window.innerWidth - 20, 520));
  const H = Math.round(Math.max(300, Math.min(window.innerHeight - 300, W * 1.6)));
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  conteudo.innerHTML = `<div class="chips" id="cVeic"></div>
    <canvas class="pista" id="cPista" style="width:${W}px;height:${H}px"></canvas>
    <div class="controles">
      <div class="grupo"><button class="ctl" id="cEsq">⬅️</button><button class="ctl" id="cDir">➡️</button></div>
      <div class="grupo"><button class="ctl turbo" id="cTurbo">🔥<small>${t("turbo")}</small></button>
        <button class="ctl acel" id="cAcel">⬆️<small>${t("acelerar")}</small></button></div>
    </div>`;
  chips($("#cVeic"), [["carro", "🚗 " + t("carro")], ["moto", "🏍️ " + t("moto")], ["denovo", t("outra")]], crVeiculo,
    v => { if (v !== "denovo") crVeiculo = v; telaCorrida(); });

  const cv = $("#cPista"), ctx = cv.getContext("2d");
  cv.width = W * dpr; cv.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const FAIXAS = 3, margem = W * 0.13, larg = W - 2 * margem, lf = larg / FAIXAS;
  const k = H / 9; // pixels por unidade de pista
  const xFaixa = f => margem + lf * (f + 0.5);
  const CHEGADA = 320, YJ = H * 0.74, VMIN = 3.5, VMAX = 8.5, VTURBO = 13;
  const eu = { p: 0, f: 1, x: xFaixa(1), v: 0, tipo: crVeiculo, cor: "#4f7cff", eu: true, giro: 0 };
  const CORES_RIVAIS = ["#e03131", "#f59f00", "#2f9e44", "#cc5de8", "#f06595"];
  const rivais = [[0, 1.8], [2, 1.8], [1, 3.6], [0, 5.4], [2, 5.4]].map(([f, p], i) => ({
    p, f, x: xFaixa(f), v: 0, vBase: 5.2 + i * 0.5 + Math.random() * 0.6,
    tipo: i % 2 ? "moto" : "carro", cor: CORES_RIVAIS[i], troca: 2 + Math.random() * 3, giro: 0,
  }));
  const todos = [eu, ...rivais];
  const raios = [];
  for (let p = 25; p < CHEGADA - 10; p += 35 + Math.random() * 15) raios.push({ p, f: Math.floor(Math.random() * FAIXAS), pego: false });
  const efeitos = [];
  let estado = "contagem", tCont = 3.5, numFalado = 0, acelerando = false, turboT = 0, cargas = 2, bateuT = 0, lugarFinal = 0;
  const Y = p => YJ - (p - eu.p) * k;

  const numeroFala = n => NUMEROS[idioma][n];
  const mudar = d => { if (estado === "correndo") eu.f = Math.max(0, Math.min(FAIXAS - 1, eu.f + d)); };
  const turbo = () => {
    if (estado !== "correndo" || cargas <= 0 || turboT > 0) return;
    cargas--; turboT = 2.5;
  };

  function terminar() {
    estado = "fim";
    lugarFinal = 1 + rivais.filter(r => r.p >= CHEGADA).length;
    const ord = (idioma === "en" ? ["first", "second", "third", "fourth", "fifth", "sixth"] : ["primeiro", "segundo", "terceiro", "quarto", "quinto", "sexto"])[lugarFinal - 1];
    const ganhou = lugarFinal === 1;
    if (lugarFinal <= 3) confete();
    dizer([{ texto: idioma === "en" ? `You finished ${ord}!${ganhou ? " You won!" : ""}` : `Você chegou em ${ord} lugar!${ganhou ? " Você ganhou!" : ""}` }]);
  }

  function atualizar(dt) {
    if (estado === "contagem") {
      tCont -= dt;
      const n = Math.ceil(tCont);
      if (n !== numFalado && n >= 1 && n <= 3) { numFalado = n; dizer([{ texto: numeroFala(n) }]); }
      if (tCont <= 0) { estado = "correndo"; dizer([{ texto: idioma === "en" ? "Go!" : "Já!" }]); }
      return;
    }
    if (estado === "fim") { eu.v = Math.max(0, eu.v - 6 * dt); eu.p += eu.v * dt; }
    else {
      turboT = Math.max(0, turboT - dt);
      bateuT = Math.max(0, bateuT - dt);
      const alvo = turboT > 0 ? VTURBO : acelerando ? VMAX : VMIN;
      const taxa = alvo > eu.v ? (turboT > 0 ? 12 : 4) : 3;
      eu.v += Math.sign(alvo - eu.v) * Math.min(Math.abs(alvo - eu.v), taxa * dt);
      eu.p += eu.v * dt;
    }
    eu.x += (xFaixa(eu.f) - eu.x) * Math.min(1, dt * 10);

    rivais.forEach(r => {
      r.giro = Math.max(0, r.giro - dt);
      r.troca -= dt;
      const ocupada = f => todos.some(o => o !== r && o.f === f && Math.abs(o.p - r.p) < 2.2);
      const frente = todos.filter(o => o !== r && Math.abs(o.x - r.x) < lf * 0.7 && o.p > r.p && o.p - r.p < 2.8);
      const opcoes = [r.f - 1, r.f + 1].filter(f => f >= 0 && f < FAIXAS && !ocupada(f));
      let alvo = r.giro > 0 ? 1.5 : r.vBase;
      // quem ficou muito para trás corre mais para alcançar
      if (!r.giro && estado === "correndo" && eu.p - r.p > 2.5) alvo = Math.max(alvo, Math.min(VTURBO, eu.v + 1.5));
      if (frente.length) {
        const lento = Math.min(...frente.map(o => o.v));
        if (lento < alvo && opcoes.length && r.troca <= 0) { r.f = sortear(opcoes); r.troca = 1.2; }
        else alvo = Math.min(alvo, lento);
      } else if (r.troca <= 0) {
        if (opcoes.length && Math.random() < 0.4) r.f = sortear(opcoes);
        r.troca = 2 + Math.random() * 3;
      }
      r.v += (alvo - r.v) * Math.min(1, dt * 2);
      r.p += r.v * dt;
      r.x += (xFaixa(r.f) - r.x) * Math.min(1, dt * 4);

      // Batida com o jogador
      if (estado === "correndo" && bateuT <= 0 && Math.abs(r.x - eu.x) < lf * 0.6 && Math.abs(r.p - eu.p) < 1.5) {
        bateuT = 1;
        efeitos.push({ x: (r.x + eu.x) / 2, p: (r.p + eu.p) / 2, t: 0.7, e: "💥" });
        if (turboT > 0) { r.giro = 1.2; r.v = 1; }
        else if (r.p > eu.p) { eu.v = r.v * 0.4; eu.p = r.p - 1.6; }
        else { r.v = eu.v * 0.5; r.p = eu.p - 1.6; }
      }
    });

    if (estado === "correndo") {
      raios.forEach(r => {
        if (!r.pego && Math.abs(xFaixa(r.f) - eu.x) < lf * 0.6 && Math.abs(r.p - eu.p) < 1.2) {
          r.pego = true;
          cargas = Math.min(3, cargas + 1);
          efeitos.push({ x: xFaixa(r.f), p: r.p, t: 0.7, e: "⚡" });
        }
      });
      if (eu.p >= CHEGADA) terminar();
    }
    efeitos.forEach(e => { e.t -= dt; });
    for (let i = efeitos.length - 1; i >= 0; i--) if (efeitos[i].t <= 0) efeitos.splice(i, 1);
  }

  function carro(c) {
    const w = lf * 0.5, h = w * 1.85;
    ctx.fillStyle = "#222";
    [[-1, -0.32], [1, -0.32], [-1, 0.3], [1, 0.3]].forEach(([sx, sy]) => {
      caminhoArred(ctx, sx * w / 2 - w * 0.12, sy * h - h * 0.1, w * 0.24, h * 0.2, 3); ctx.fill();
    });
    ctx.fillStyle = c; caminhoArred(ctx, -w / 2, -h / 2, w, h, w * 0.3); ctx.fill();
    ctx.fillStyle = "#ffffff66"; ctx.fillRect(-w * 0.08, -h / 2 + 2, w * 0.16, h - 4);
    ctx.fillStyle = "#bfe3ff"; caminhoArred(ctx, -w * 0.38, -h * 0.22, w * 0.76, h * 0.18, 4); ctx.fill();
    ctx.fillStyle = "#9cc9ee"; caminhoArred(ctx, -w * 0.36, h * 0.24, w * 0.72, h * 0.12, 4); ctx.fill();
    ctx.fillStyle = "#fff7a8";
    [-1, 1].forEach(sx => { ctx.beginPath(); ctx.arc(sx * w * 0.3, -h * 0.44, w * 0.08, 0, 7); ctx.fill(); });
  }
  function moto(c) {
    const w = lf * 0.2, h = lf * 0.9;
    ctx.fillStyle = "#222";
    caminhoArred(ctx, -w * 0.35, -h / 2, w * 0.7, h * 0.28, 4); ctx.fill();
    caminhoArred(ctx, -w * 0.35, h * 0.22, w * 0.7, h * 0.28, 4); ctx.fill();
    ctx.fillStyle = c; caminhoArred(ctx, -w / 2, -h * 0.3, w, h * 0.6, w * 0.4); ctx.fill();
    ctx.fillStyle = "#333"; ctx.fillRect(-w * 1.2, -h * 0.27, w * 2.4, h * 0.05);
    ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(0, h * 0.04, w * 1.05, h * 0.1, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(0, -h * 0.04, w * 0.62, 0, 7); ctx.fill();
    ctx.fillStyle = "#333"; ctx.beginPath(); ctx.arc(0, -h * 0.04, w * 0.62, Math.PI * 1.15, Math.PI * 1.85); ctx.fill();
  }
  function veiculo(o) {
    const y = Y(o.p);
    if (y < -80 || y > H + 80) return;
    ctx.save();
    ctx.translate(o.x, y);
    if (o.eu && turboT > 0) {
      const tam = lf * (0.25 + Math.random() * 0.15), base = o.tipo === "carro" ? lf * 0.46 : lf * 0.45;
      ctx.fillStyle = "#ff922b"; ctx.beginPath(); ctx.moveTo(-lf * 0.12, base); ctx.lineTo(lf * 0.12, base); ctx.lineTo(0, base + tam); ctx.fill();
      ctx.fillStyle = "#ffd43b"; ctx.beginPath(); ctx.moveTo(-lf * 0.06, base); ctx.lineTo(lf * 0.06, base); ctx.lineTo(0, base + tam * 0.6); ctx.fill();
    }
    let ang = (xFaixa(o.f) - o.x) / lf * 0.35;
    if (o.giro > 0) ang += o.giro * 6;
    if (o.eu && bateuT > 0.5) ang += Math.sin(bateuT * 40) * 0.15;
    ctx.rotate(ang);
    (o.tipo === "carro" ? carro : moto)(o.cor);
    ctx.restore();
    if (o.eu) {
      ctx.fillStyle = "#fff";
      const topo = y - lf * 0.62;
      ctx.beginPath(); ctx.moveTo(o.x - 8, topo - 12); ctx.lineTo(o.x + 8, topo - 12); ctx.lineTo(o.x, topo); ctx.fill();
    }
  }
  function linhaXadrez(p) {
    const y = Y(p), q = lf / 6;
    if (y < -q * 2 || y > H + q * 2) return;
    for (let i = 0; i * q < larg; i++) for (let j = 0; j < 2; j++) {
      ctx.fillStyle = (i + j) % 2 ? "#111" : "#fff";
      ctx.fillRect(margem + i * q, y - q * (j + 1), q + 0.5, q + 0.5);
    }
  }

  function desenhar() {
    ctx.fillStyle = "#7bc96f"; ctx.fillRect(0, 0, W, H);
    const pBase = eu.p - (H - YJ) / k - 2, pTopo = eu.p + YJ / k + 2;
    for (let n = Math.floor(pBase); n <= Math.ceil(pTopo); n++) {
      const y = Y(n);
      if (n % 2 === 0) { ctx.fillStyle = "#6dbb61"; ctx.fillRect(0, y - k, margem, k); ctx.fillRect(W - margem, y - k, margem, k); }
      if (n % 4 === 0) {
        ctx.font = `${Math.round(margem * 0.7)}px sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(n % 8 === 0 ? "🌳" : "🌲", n % 8 === 0 ? margem * 0.45 : W - margem * 0.45, y);
      }
    }
    ctx.fillStyle = "#5c636a"; ctx.fillRect(margem, 0, larg, H);
    const zw = margem * 0.16;
    for (let n = Math.floor(pBase); n <= Math.ceil(pTopo); n++) {
      const y = Y(n);
      ctx.fillStyle = n % 2 ? "#fff" : "#e03131";
      ctx.fillRect(margem - zw, y - k, zw, k + 0.5); ctx.fillRect(margem + larg, y - k, zw, k + 0.5);
      ctx.fillStyle = "#ffffffcc";
      for (let i = 1; i < FAIXAS; i++) ctx.fillRect(margem + lf * i - 2, y - k * 0.55, 4, k * 0.5);
    }
    linhaXadrez(0);
    linhaXadrez(CHEGADA);
    ctx.font = `${Math.round(lf * 0.42)}px sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    raios.forEach(r => { if (!r.pego) { const y = Y(r.p); if (y > -40 && y < H + 40) ctx.fillText("⚡", xFaixa(r.f), y); } });
    rivais.forEach(veiculo);
    veiculo(eu);
    efeitos.forEach(e => { ctx.globalAlpha = Math.min(1, e.t / 0.4); ctx.font = `${Math.round(lf * 0.55)}px sans-serif`; ctx.fillText(e.e, e.x, Y(e.p)); });
    ctx.globalAlpha = 1;

    // Placar
    ctx.fillStyle = "#0006"; caminhoArred(ctx, 10, 10, W - 20, 10, 5); ctx.fill();
    ctx.fillStyle = "#ffd23f"; caminhoArred(ctx, 10, 10, Math.max(10, (W - 20) * Math.min(1, eu.p / CHEGADA)), 10, 5); ctx.fill();
    rivais.forEach(r => {
      ctx.fillStyle = r.cor; ctx.beginPath();
      ctx.arc(10 + (W - 20) * Math.max(0, Math.min(1, r.p / CHEGADA)), 15, 5, 0, 7); ctx.fill();
    });
    const lugar = estado === "fim" ? lugarFinal : 1 + rivais.filter(r => r.p > eu.p).length;
    ctx.font = `bold ${Math.round(Math.max(22, W * 0.07))}px sans-serif`; ctx.textBaseline = "top";
    ctx.textAlign = "left"; ctx.fillStyle = "#fff"; ctx.strokeStyle = "#0008"; ctx.lineWidth = 4;
    ctx.strokeText(`${lugar}º`, 14, 28); ctx.fillText(`${lugar}º`, 14, 28);
    ctx.textAlign = "right"; ctx.font = `${Math.round(Math.max(20, W * 0.06))}px sans-serif`;
    ctx.fillText(cargas ? "⚡".repeat(cargas) : "·", W - 14, 30);

    // Contagem e chegada
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    if (estado === "contagem" || (estado === "correndo" && tCont > -0.8)) {
      const txt = estado === "contagem" ? String(Math.min(3, Math.max(1, Math.ceil(tCont)))) : (idioma === "en" ? "GO!" : "JÁ!");
      ctx.font = `bold ${Math.round(W * 0.3)}px sans-serif`;
      ctx.lineWidth = 10; ctx.strokeStyle = "#0007"; ctx.fillStyle = estado === "contagem" ? "#ffd23f" : "#51cf66";
      ctx.strokeText(txt, W / 2, H * 0.4); ctx.fillText(txt, W / 2, H * 0.4);
    }
    if (estado === "fim") {
      ctx.fillStyle = "#0008"; caminhoArred(ctx, W * 0.1, H * 0.25, W * 0.8, H * 0.3, 24); ctx.fill();
      ctx.font = `${Math.round(W * 0.16)}px sans-serif`;
      ctx.fillText(["🏆", "🥈", "🥉"][lugarFinal - 1] || "🏁", W / 2, H * 0.34);
      ctx.font = `bold ${Math.round(W * 0.1)}px sans-serif`; ctx.fillStyle = "#fff";
      ctx.fillText(`${lugarFinal}º ${idioma === "en" ? "place" : "lugar"}!`, W / 2, H * 0.47);
    }
  }

  // Controles
  const segurar = (el, on, off) => {
    el.onpointerdown = e => { e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (_) {} el.classList.add("ativo"); on(); };
    el.onpointerup = el.onpointercancel = el.onlostpointercapture = () => { el.classList.remove("ativo"); if (off) off(); };
    el.oncontextmenu = e => e.preventDefault();
  };
  segurar($("#cAcel"), () => { acelerando = true; }, () => { acelerando = false; });
  segurar($("#cEsq"), () => mudar(-1));
  segurar($("#cDir"), () => mudar(1));
  segurar($("#cTurbo"), turbo);
  cv.onpointerdown = e => { const r = cv.getBoundingClientRect(); mudar(e.clientX - r.left < r.width / 2 ? -1 : 1); };
  const teclas = e => {
    if (g !== geracao) { window.removeEventListener("keydown", teclas); window.removeEventListener("keyup", teclas); return; }
    const baixo = e.type === "keydown";
    if (e.key === "ArrowUp") { acelerando = baixo; e.preventDefault(); }
    else if (baixo && e.key === "ArrowLeft") { mudar(-1); e.preventDefault(); }
    else if (baixo && e.key === "ArrowRight") { mudar(1); e.preventDefault(); }
    else if (baixo && e.key === " ") { turbo(); e.preventDefault(); }
  };
  window.addEventListener("keydown", teclas);
  window.addEventListener("keyup", teclas);

  const btnTurbo = $("#cTurbo");
  let antes = performance.now();
  const passo = agora => {
    if (g !== geracao) return;
    const dt = Math.min(0.05, (agora - antes) / 1000);
    antes = agora;
    atualizar(dt);
    if (estado === "correndo" && tCont > -0.8) tCont -= dt;
    desenhar();
    btnTurbo.classList.toggle("vazio", cargas === 0);
    requestAnimationFrame(passo);
  };
  requestAnimationFrame(passo);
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
