//Lógica:
const geminiService = require('../services/geminiService');
const aesModule = require('../crypto/aes');

exports.sendMessage = async (req, res) => {
    try {
        const { mensagem } = req.body;
        const resposta = await geminiService.responder(mensagem);

        // descriptografar com aes.js, chamar gemeniService, criptografar resposta

        res.json({ resposta });
    } catch (error) {
        console.error(error);
        res.json({ resposta: "Desculpa, tive um problema para responder 😅" });
    }
};

exports.criptografar = (req, res) => {
    try {
        const mensagens = req.body;
        const texto = mensagens.join("\n");

        const blocos = aesModule.dividirEmBlocos(texto);

        const bytesCriptografados = [];
        for (const bloco of blocos) {
            const estado = aesModule.criptografarBloco(bloco, process.env.AES_KEY);
            const bytes = aesModule.estadoParaBytes(estado);
            bytesCriptografados.push(...bytes);
        }

        const criptografado = bytesCriptografados.map(b => b.toString(16).padStart(2, '0')).join('');

        res.setHeader("Content-Type", "test/plain");
        res.send(criptografado);
    } catch (error) {
        console.error(error);
        res.status(500).json({ erro: 'Erro ao criptografar' });
    }
};