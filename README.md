# CripCHAT

Chat com IA que ensina sobre criptografia e AES. A criptografia AES-128 foi implementada do zero em JavaScript, sem bibliotecas prontas, e as respostas vêm da API do Gemini.

Projeto desenvolvido por Gisele.

## Funcionalidades

- Chat com IA (Gemini) especializada em criptografia e AES
- Memória da conversa durante a sessão
- Botão 🔒 que criptografa o histórico do chat com AES-128 e baixa o arquivo `chat.aes`

## Como o AES foi implementado

O algoritmo está em `src/crypto/aes.js` e inclui:

- S-Box
- Expansão de chave (Key Schedule)
- AddRoundKey, SubBytes, ShiftRows e MixColumns
- Multiplicação no campo de Galois GF(2⁸)
- 10 rodadas (AES-128) com padding em blocos de 16 bytes

> Nesta versão o projeto implementa apenas a **criptografia**. A descriptografia não foi implementada.

## Tecnologias

- Node.js e Express
- API do Google Gemini (`@google/genai`)
- HTML, CSS e JavaScript

## Estrutura

```
├── server.js
└── src/
    ├── app.js
    ├── routes/
    ├── controllers/
    ├── services/      # integração com o Gemini
    ├── crypto/        # algoritmo AES
    └── public/        # front-end
```

## Como rodar

1. Clone o repositório e entre na pasta:

```bash
git clone <url-do-repositorio>
cd <nome-da-pasta>
```

2. Instale as dependências:

```bash
npm install
```

3. Crie um arquivo `.env` na raiz, baseado no `.env.example`:

```
GEMINI_API_KEY=sua_chave_aqui
AES_KEY=sua_chave_de_16_caracteres
```

4. Inicie o servidor:

```bash
npm run dev
```

5. Abra `http://localhost:3000` no navegador.

## Observações

- A chave do Gemini pode ser gerada gratuitamente no Google AI Studio (o plano gratuito tem limite de requisições por dia).
- A chave do AES precisa ter exatamente 16 caracteres.