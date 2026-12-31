const chat = document.getElementById("chat");
const telaInicial = document.getElementById("tela-inicial");
const inputFixo = document.getElementById("input-fixo");
const input = document.getElementById("mensagem");
const input2 = document.getElementById("mensagem2");

let conversaIniciada = false;

// transforma o texto do Gemini em HTML organizado
function formatarResposta(texto) {
    // proteção: impede que o texto vire HTML de verdade
    texto = texto.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

    // se vier tudo numa linha só, separa os itens "* **Título**"
    texto = texto.replace(/\s+\*\s+(?=\*\*)/g, "\n* ");

    // **negrito**
    texto = texto.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");

    const linhas = texto.split("\n");
    let html = "";
    let emLista = false;

    for (const linha of linhas) {
        const t = linha.trim();
        if (t.startsWith("* ") || t.startsWith("- ")) {
            if (!emLista) { html += "<ul>"; emLista = true; }
            html += "<li>" + t.slice(2) + "</li>";
        } else {
            if (emLista) { html += "</ul>"; emLista = false; }
            if (t !== "") html += "<p>" + t + "</p>";
        }
    }
    if (emLista) html += "</ul>";
    return html;
}

function rolarParaOFim() {
    window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
}

async function enviarMensagem() {
    const inputAtivo = conversaIniciada ? input2 : input;
    const texto = inputAtivo.value;
    if (texto == "") return;

    if (!conversaIniciada) {
        conversaIniciada = true;
        telaInicial.classList.add("escondido");
        chat.classList.remove("escondido");
        inputFixo.classList.remove("escondido");
    }

    const divUsuario = document.createElement("div");
    divUsuario.classList.add("mensagem", "mensagem-usuario");
    divUsuario.textContent = texto;
    chat.appendChild(divUsuario);
    inputAtivo.value = "";
    rolarParaOFim();

    const res = await fetch("http://localhost:3000/api/chat/message", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mensagem: texto })
    });

    const dados = await res.json();

    setTimeout(() => {
        const divBot = document.createElement("div");
        divBot.classList.add("mensagem", "mensagem-bot");
        divBot.innerHTML = formatarResposta(dados.resposta);
        chat.appendChild(divBot);
        rolarParaOFim();
    }, 1500);
}

async function criptografar() {
    const mensagens = [];
    document.querySelectorAll(".mensagem").forEach(item => {
        const quem = item.classList.contains("mensagem-usuario") ? "Você" : "CripCHAT";
        mensagens.push(quem + ": " + item.innerText);
    });

    const resposta = await fetch("http://localhost:3000/api/chat/criptografar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(mensagens)
    });

    if (!resposta.ok) {
        alert("Erro ao criptografar a conversa.");
        return;
    }

    const blob = await resposta.blob();
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "chat.aes";
    link.click();
}

input.addEventListener("keypress", (e) => { if (e.key === "Enter") enviarMensagem(); });
input2.addEventListener("keypress", (e) => { if (e.key === "Enter") enviarMensagem(); });