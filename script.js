const card = document.getElementById("card");
const sim = document.getElementById("sim");
const nao = document.getElementById("nao");
const dica = document.getElementById("dica");
const audio = document.getElementById("trilha");
const botaoSom = document.getElementById("som");
const icoSom = botaoSom.querySelector(".som-ico");

/* ---------- Trilha sonora ----------
   Os navegadores costumam bloquear som automático.
   Tentamos tocar ao abrir; se bloquear, toca no primeiro toque/clique. */
audio.volume = 1;
const AudioContext = window.AudioContext || window.webkitAudioContext;
const contextoAudio = AudioContext ? new AudioContext() : null;
const ganhoAudio = contextoAudio ? contextoAudio.createGain() : null;

if (ganhoAudio) {
  ganhoAudio.gain.value = 2.0;
  contextoAudio.createMediaElementSource(audio).connect(ganhoAudio).connect(contextoAudio.destination);
}

let pausadoPeloUsuario = false;
const eventos = ["pointerdown", "touchstart", "click", "keydown"];

function atualizarIcone() {
  const tocando = !audio.paused;
  icoSom.textContent = tocando ? "🔊" : "🔇";
  botaoSom.setAttribute("aria-label", tocando ? "Pausar música" : "Tocar música");
}

function retomarContextoAudio() {
  if (contextoAudio?.state === "suspended") {
    contextoAudio.resume().catch(error => {
      console.error("Não foi possível ativar o áudio.", error);
    });
  }
}

function iniciarMusica(e) {
  if (pausadoPeloUsuario) return;
  if (e && botaoSom.contains(e.target)) return; // o botão de som cuida de si
  retomarContextoAudio();
  audio.play().then(() => {
    eventos.forEach(ev => document.removeEventListener(ev, iniciarMusica));
    atualizarIcone();
  }).catch(() => { /* aguarda a primeira interação */ });
}
iniciarMusica();
eventos.forEach(ev => document.addEventListener(ev, iniciarMusica));
audio.addEventListener("play", atualizarIcone);
audio.addEventListener("pause", atualizarIcone);

botaoSom.addEventListener("click", () => {
  if (audio.paused) {
    pausadoPeloUsuario = false;
    retomarContextoAudio();
    audio.play().then(() => {
      eventos.forEach(ev => document.removeEventListener(ev, iniciarMusica));
      atualizarIcone();
    }).catch(error => {
      console.error("Não foi possível iniciar a música.", error);
      atualizarIcone();
    });
  } else {
    pausadoPeloUsuario = true;
    audio.pause();
  }
});
atualizarIcone();

/* ---------- Corações flutuando ao fundo ---------- */
(function ambiente() {
  const caixa = document.getElementById("ambiente");
  const emojis = ["💗", "💕", "🤍", "💖"];
  for (let i = 0; i < 14; i++) {
    const c = document.createElement("span");
    c.className = "flutuante";
    c.textContent = emojis[i % emojis.length];
    c.style.left = Math.random() * 100 + "%";
    c.style.fontSize = 14 + Math.random() * 18 + "px";
    c.style.animationDuration = 12 + Math.random() * 12 + "s";
    c.style.animationDelay = -Math.random() * 20 + "s";
    caixa.appendChild(c);
  }
})();

/* ---------- Botão "Não" que foge ---------- */
const DISTANCIA_FUGA = 130; // px de distância do cursor que dispara a fuga
const frases = [
  "",
  "Tem certeza? 🥺",
  "Ops, escorregou...",
  "O botão não quer ser clicado 😅",
  "Que tal tentar o Sim? 💖",
  "Esse aí não vai rolar, hein 😏",
  "Só o Sim funciona hoje 💕",
];
let fugas = 0;
let ultimo = { x: -999, y: -999 };

function fugir() {
  const r = nao.getBoundingClientRect();
  const margem = 16;
  const maxX = window.innerWidth - r.width - margem;
  const maxY = window.innerHeight - r.height - margem;
  let x, y, tentativas = 0;

  do {
    x = margem + Math.random() * Math.max(0, maxX - margem);
    y = margem + Math.random() * Math.max(0, maxY - margem);
    tentativas++;
  } while (
    tentativas < 30 &&
    Math.hypot(x + r.width / 2 - ultimo.x, y + r.height / 2 - ultimo.y) < 220
  );

  document.body.appendChild(nao);
  nao.style.position = "fixed";
  nao.style.left = x + "px";
  nao.style.top = y + "px";
  nao.style.zIndex = 15;

  // cada fuga: o Sim cresce um pouquinho e aparece uma frase
  fugas++;
  sim.style.setProperty("--escala", Math.min(1 + fugas * 0.06, 1.5));
  dica.textContent = frases[Math.min(fugas, frases.length - 1)];
}

document.addEventListener("pointermove", (e) => {
  ultimo = { x: e.clientX, y: e.clientY };
  const r = nao.getBoundingClientRect();
  const cx = r.left + r.width / 2;
  const cy = r.top + r.height / 2;
  if (Math.hypot(e.clientX - cx, e.clientY - cy) < DISTANCIA_FUGA) fugir();
});

// No celular (toque), foge assim que o dedo encosta
["pointerdown", "touchstart", "click"].forEach(ev =>
  nao.addEventListener(ev, (e) => {
    e.preventDefault();
    ultimo = { x: e.clientX ?? -999, y: e.clientY ?? -999 };
    fugir();
  }, { passive: false })
);

/* ---------- Resposta "Sim" ---------- */
sim.addEventListener("click", () => {
  nao.remove();
  card.classList.add("final");
  card.innerHTML = `
    <h2>Eu sabia! 💖</h2>
    <p class="mensagem">Você acabou de me deixar a pessoa mais feliz do mundo.</p>
    <p class="assinatura">agora é oficial ♥</p>
  `;
  chuvaDeCoracoes();
  setTimeout(chuvaDeCoracoes, 2500);
});

function chuvaDeCoracoes() {
  const emojis = ["💖", "💕", "❤️", "💗", "💘"];
  for (let i = 0; i < 40; i++) {
    const c = document.createElement("span");
    c.className = "coracao";
    c.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    c.style.left = Math.random() * 100 + "vw";
    c.style.fontSize = 18 + Math.random() * 28 + "px";
    c.style.animationDuration = 3 + Math.random() * 3 + "s";
    c.style.animationDelay = Math.random() * 1.5 + "s";
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 8000);
  }
}
