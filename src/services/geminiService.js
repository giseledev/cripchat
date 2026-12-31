// API do Gemini com IA real para o chat. Teremos o limite de 20 requisições por dia do tier gratuito do Gemini, para esse modelo 
require("dotenv").config();
const { GoogleGenAI } = require("@google/genai");
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Aqui guardaremos o histórico da conversa (reseta quando o servidor reinicia):
let historico = [];

async function responder(mensagem) {

    // Adiciona a mensagem do usuário no histórico:
    historico.push({ role: "user", parts: [{text: mensagem}] });

    const result = await ai.models.generateContent ({
        model: "gemini-2.5-flash",
        contents: historico,
        config: {
            systemInstruction: "Você é o CripCHAT, uma pequena IA que ensina sobre criptografia e AES de forma simples e simpática, criada pela desenvolvedora Gisele. Responda de forma curta, em parágrafos pequenos separados por linha em branco. Use listas com '* ' só quando precisar comparar itens."
        }
    });

    // Adiciona a resposta do bot no histórico também:
    historico.push({ role: "model", parts: [{text: result.text }] });

    return result.text;
};

module.exports = { responder };