
// ELEMENTOS PRINCIPAIS

const envelopes = document.getElementById("envelopes");
const janela = document.getElementById("janelaCarta");

const chaveMemoria = "enquantoDistantes_cartasLidas_v2";

let cartasLidas = [];
let abrindoCarta = false;


// RECUPERAR PROGRESSO

try {

    cartasLidas = JSON.parse(
        localStorage.getItem(chaveMemoria) || "[]"
    );

    if (!Array.isArray(cartasLidas)) {
        cartasLidas = [];
    }

} catch {

    cartasLidas = [];

}


// VERIFICAR DESBLOQUEIO DA CARTA SECRETA

function cartaSecretaLiberada() {

    return cartas
        .filter(carta => !carta.secreta)
        .every(carta => cartasLidas.includes(carta.id));

}


// GERAR OS ENVELOPES

function renderizarCartas() {

    envelopes.innerHTML = "";

    cartas.forEach(carta => {

        const secreta = carta.secreta === true;

        if (secreta && !cartaSecretaLiberada()) {
            return;
        }

        const item = document.createElement("button");

        item.className = "itemCarta";
        item.type = "button";

        const lida = cartasLidas.includes(carta.id);

        if (lida) {
            item.classList.add("lida");
        }

        if (secreta) {
            item.classList.add("cartaSecreta");
        }

        item.innerHTML = `

            <div class="envelope">

                <div class="miniCarta">
                    <span></span>
                    <span></span>
                    <span></span>
                </div>

                <div class="aba"></div>

                <div class="selo">
                    ${secreta ? "✦" : "♡"}
                </div>

            </div>

            <h3></h3>

            <span class="estadoCarta">

                ${secreta
                    ? "Uma última surpresa..."
                    : lida
                        ? "Carta lida"
                        : "Carta fechada"}

            </span>

        `;

        item.querySelector("h3").textContent =
            carta.titulo;

        item.addEventListener("click", () => {
            abrirCarta(carta, item);
        });

        envelopes.appendChild(item);

    });

    atualizarProgresso();

}


// ABRIR CARTA

function abrirCarta(carta, item) {

    if (abrindoCarta || janela.open) {
        return;
    }

    abrindoCarta = true;

    const envelope =
        item.querySelector(".envelope");

    envelope.classList.add("aberto");

    const movimentoReduzido = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    setTimeout(() => {

        document.getElementById("numeroCarta")
            .textContent = carta.secreta
                ? "A ÚLTIMA CORRESPONDÊNCIA"
                : `CARTA ${String(carta.id).padStart(2, "0")}`;

        document.getElementById("tituloCarta")
            .textContent = carta.titulo;

        document.getElementById("textoCarta")
            .textContent = carta.texto;

        const assinatura =
            janela.querySelector(".assinatura");

        assinatura.textContent =
            carta.secreta ? "" : "Com amor, seu poeta.";

        janela.showModal();

        janela.scrollTop = 0;

        marcarComoLida(carta.id);

        abrindoCarta = false;

    }, movimentoReduzido ? 0 : 750);

}


// FECHAR CARTA

function fecharCarta() {

    if (janela.open) {
        janela.close();
    }

}

janela.addEventListener("close", () => {

    renderizarCartas();

});


// FECHAR AO CLICAR FORA

janela.addEventListener("click", evento => {

    if (evento.target === janela) {

        const limites = janela.getBoundingClientRect();

        const fora =
            evento.clientX < limites.left ||
            evento.clientX > limites.right ||
            evento.clientY < limites.top ||
            evento.clientY > limites.bottom;

        if (fora) {
            fecharCarta();
        }

    }

});


// SALVAR CARTAS LIDAS

function marcarComoLida(id) {

    if (!cartasLidas.includes(id)) {

        cartasLidas.push(id);

        try {

            localStorage.setItem(
                chaveMemoria,
                JSON.stringify(cartasLidas)
            );

        } catch {

            // Continua funcionando sem armazenamento.

        }

    }

    atualizarProgresso();

}


// CONTADOR DE CARTAS

function atualizarProgresso() {

    const normais = cartas.filter(
        carta => !carta.secreta
    );

    const totalLidas = normais.filter(
        carta => cartasLidas.includes(carta.id)
    ).length;

    const progresso =
        document.getElementById("progresso");

    const secretas = cartas.filter(
        carta => carta.secreta
    );

    const todasSecretasLidas = secretas.every(
        carta => cartasLidas.includes(carta.id)
    );

    if (cartaSecretaLiberada()) {

        if (todasSecretasLidas) {

            progresso.textContent =
                "Todas as cartas foram abertas. ♡";

        } else {

            progresso.textContent =
                "Há mais uma correspondência esperando por você...";

        }

    } else {

        progresso.textContent =
            `${totalLidas} de ${normais.length} cartas abertas`;

    }

}


// BOTÕES

document.getElementById("fecharCarta")
    .addEventListener("click", fecharCarta);

document.getElementById("guardarCarta")
    .addEventListener("click", fecharCarta);


// INICIAR SITE

renderizarCartas();


// TELA DE ENTRADA

const telaEntrada =
    document.getElementById("telaEntrada");

const botaoEntrada =
    document.getElementById("botaoEntrada");

const correspondencia =
    document.getElementById("abrirCorrespondencia");

let entrando = false;

if (telaEntrada && botaoEntrada && correspondencia) {

    document.body.classList.add("aguardandoEntrada");

    botaoEntrada.addEventListener(
        "click", entrarNoSite
    );

    correspondencia.addEventListener(
        "click", entrarNoSite
    );

}

function entrarNoSite() {

    if (entrando) return;

    entrando = true;

    const envelope =
        correspondencia.querySelector(".envelope");

    envelope.classList.add("aberto");

    const movimentoReduzido = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    setTimeout(() => {

        telaEntrada.classList.add("saindo");

        document.body.classList.remove(
            "aguardandoEntrada"
        );

        window.scrollTo(0, 0);

        setTimeout(() => {

            telaEntrada.remove();

        }, movimentoReduzido ? 0 : 900);

    }, movimentoReduzido ? 0 : 750);

}



