// ALGORITMO AES (sem usar biblioteca pronta)

// Passo 1 - Definir a S-Box
sbox = [
  0x63, 0x7c, 0x77, 0x7b, 0xf2, 0x6b, 0x6f, 0xc5, 0x30, 0x01, 0x67, 0x2b, 0xfe, 0xd7, 0xab, 0x76,
  0xca, 0x82, 0xc9, 0x7d, 0xfa, 0x59, 0x47, 0xf0, 0xad, 0xd4, 0xa2, 0xaf, 0x9c, 0xa4, 0x72, 0xc0,
  0xb7, 0xfd, 0x93, 0x26, 0x36, 0x3f, 0xf7, 0xcc, 0x34, 0xa5, 0xe5, 0xf1, 0x71, 0xd8, 0x31, 0x15,
  0x04, 0xc7, 0x23, 0xc3, 0x18, 0x96, 0x05, 0x9a, 0x07, 0x12, 0x80, 0xe2, 0xeb, 0x27, 0xb2, 0x75,
  0x09, 0x83, 0x2c, 0x1a, 0x1b, 0x6e, 0x5a, 0xa0, 0x52, 0x3b, 0xd6, 0xb3, 0x29, 0xe3, 0x2f, 0x84,
  0x53, 0xd1, 0x00, 0xed, 0x20, 0xfc, 0xb1, 0x5b, 0x6a, 0xcb, 0xbe, 0x39, 0x4a, 0x4c, 0x58, 0xcf,
  0xd0, 0xef, 0xaa, 0xfb, 0x43, 0x4d, 0x33, 0x85, 0x45, 0xf9, 0x02, 0x7f, 0x50, 0x3c, 0x9f, 0xa8,
  0x51, 0xa3, 0x40, 0x8f, 0x92, 0x9d, 0x38, 0xf5, 0xbc, 0xb6, 0xda, 0x21, 0x10, 0xff, 0xf3, 0xd2,
  0xcd, 0x0c, 0x13, 0xec, 0x5f, 0x97, 0x44, 0x17, 0xc4, 0xa7, 0x7e, 0x3d, 0x64, 0x5d, 0x19, 0x73,
  0x60, 0x81, 0x4f, 0xdc, 0x22, 0x2a, 0x90, 0x88, 0x46, 0xee, 0xb8, 0x14, 0xde, 0x5e, 0x0b, 0xdb,
  0xe0, 0x32, 0x3a, 0x0a, 0x49, 0x06, 0x24, 0x5c, 0xc2, 0xd3, 0xac, 0x62, 0x91, 0x95, 0xe4, 0x79,
  0xe7, 0xc8, 0x37, 0x6d, 0x8d, 0xd5, 0x4e, 0xa9, 0x6c, 0x56, 0xf4, 0xea, 0x65, 0x7a, 0xae, 0x08,
  0xba, 0x78, 0x25, 0x2e, 0x1c, 0xa6, 0xb4, 0xc6, 0xe8, 0xdd, 0x74, 0x1f, 0x4b, 0xbd, 0x8b, 0x8a,
  0x70, 0x3e, 0xb5, 0x66, 0x48, 0x03, 0xf6, 0x0e, 0x61, 0x35, 0x57, 0xb9, 0x86, 0xc1, 0x1d, 0x9e,
  0xe1, 0xf8, 0x98, 0x11, 0x69, 0xd9, 0x8e, 0x94, 0x9b, 0x1e, 0x87, 0xe9, 0xce, 0x55, 0x28, 0xdf,
  0x8c, 0xa1, 0x89, 0x0d, 0xbf, 0xe6, 0x42, 0x68, 0x41, 0x99, 0x2d, 0x0f, 0xb0, 0x54, 0xbb, 0x16
];

// Passo 2 - Converter texto para bytes
function textoParaBytes(texto) {
    return Array.from(Buffer.from(texto, "utf8"));
}

// Passo 3 - Organizar em blocos de 16 bytes
function dividirEmBlocos(texto) {
    const bytes = textoParaBytes(texto);
    // aplicar padding
    const padding = 16 - (bytes.length % 16);
    for (let i = 0; i < padding; i++) {
        bytes.push(padding);
    }

    // dividir
    const blocos = [];
    for (let i = 0; i < bytes.length; i += 16) {
        blocos.push(bytes.slice(i, i + 16));
    }
    return blocos;
}

// Passo 4 - Montar a matriz (4x4) de estado (state): é nela que as operações vão acontecer. Cada estado é um bloco de 16 bytes
function montarEstadoMatriz(bloco) {
    const estado = [];
    for (let col = 0; col < 4; col++) {
        estado.push([
            bloco[col * 4],
            bloco[col * 4 + 1],
            bloco[col * 4 + 2],
            bloco[col * 4 + 3]
        ]);
    }
    return estado
}

// expandindo a chave: o resultado são 44 palavras de 4 bytes cada (que formam 11 subchaves de 16 bytes cada)
const rcon = [
    0x01, 0x02, 0x04, 0x08, 0x10,
    0x20, 0x40, 0x80, 0x1b, 0x36
];

// Passo 5 - Key Schedule
function expandirChave(chave) {
    const bytes = textoParaBytes(chave);
    const w = [];

    // primeiras 4 palavras (w)
    for (let i = 0; i < 4; i++) {
        w.push([bytes[i*4], bytes[i*4+1], bytes[i*4+2], bytes[i*4+3]]);
    }

    // gerar as outras 40 palavras
    for (let i = 4; i < 44; i++) {
        let temp = [...w[i-1]];
        // temp guarda uma cópia da palavra anterior

        // 1. rotaciona (move o primeiro byte para o final)
        // 2. SubBytes com a S-Box
        // 3. XOR com Rcon
        if (i % 4 === 0) {
            temp = [temp [1], temp [2], temp [3], temp [0]];
            temp = temp.map(b => sbox[b]);
            temp[0] ^= rcon[i/4 - 1];
        }

        // gerar a nova palavra, fazendo XOR com a palavra de 4 posições atrás
        w.push([
            w[i-4][0] ^ temp[0],
            w[i-4][1] ^ temp[1],
            w[i-4][2] ^ temp[2],
            w[i-4][3] ^ temp[3],
        ]);
    }
    return w;
}

// Passo 6 - AddRoundKey
function addRoundKey (estado, w, rodada) {
    for (let col = 0; col < 4; col++) {
        for (let linha = 0; linha < 4; linha++) {
            estado[col][linha] ^= w[rodada * 4 + col][linha];
  // byte específico na matriz      byte específico na subchave
        }
    }
    return estado;
}

// Passo 7 - SubBytes
function subBytes(estado) {
    for (let col = 0; col < 4; col++) {
        for (let linha = 0; linha < 4; linha++) {
        estado[col][linha] = sbox[estado[col][linha]];
        }
    }
    return estado;
};

// Passo 8 - ShiftRows
// deslocamento circular (embaralhar): o byte que sai pela esquerda entra pela direita
function shiftRows(estado) {
    for (let linha = 1; linha < 4; linha++) {
    for (let i = 0; i < linha; i++) {
        const primeiro = estado[0][linha];
        estado[0][linha] = estado[1][linha];
        estado[1][linha] = estado[2][linha];
        estado[2][linha] = estado[3][linha];
        estado[3][linha] = primeiro;
    }
}
    return estado;
}

// Passo 9 - MixColumns: operação mais complexa!

// a = valor fixo da matriz do MixColumns
// b = byte da coluna de estado

function gf_mult(a, b) {
    // multiplicação especial: garante que o resultado não ultrapassará 255, e se ultrapassar, corrige com 0x1b (padrão)

    let resultado = 0;
    for (let i = 0; i < 8; i++) {
        if (b & 1) resultado ^= a;
        const carry = a & 0x80;
        a <<= 1;
        if (carry) a ^= 0x1b;
        b >>= 1;
    }
    return resultado & 0xff
}

function mixColumns(estado) {
    for (let col = 0; col < 4; col++) {
        const a = estado[col]
        estado[col] = [

            // usamos a matriz fixa do MixColumns (encontrada no documento do NIST "FIPS 197 AES", pág. 15)
            gf_mult(0x02, a[0]) ^ gf_mult(0x03, a[1]) ^ a[2] ^ a[3],
            a[0] ^ gf_mult(0x02, a[1]) ^ gf_mult(0x03, a[2]) ^ a[3],
            a[0] ^ a[1] ^ gf_mult(0x02, a[2]) ^ gf_mult(0x03, a[3]),
            gf_mult(0x03, a[0]) ^ a[1] ^ a[2] ^ gf_mult(0x02, a[3])

            // cada coluna da matriz de estado, é multiplicada por todas as linhas da matriz fixa do MixColumns
            // durante a multiplicação, é feita a "soma" com XOR (^) para gerar o novo byte
        ];
    }
    return estado;
}

// Passo 8 - Loop das rodadas
function criptografarBloco(bloco, chave) {
    const w = expandirChave(chave);
    let estado = montarEstadoMatriz(bloco);

    // 1ª rodada:
    estado = addRoundKey(estado, w, 0);

    for (let rodada = 1; rodada < 10; rodada++) {
        estado = subBytes(estado);
        estado = shiftRows(estado);
        estado = mixColumns(estado);
        estado = addRoundKey(estado, w, rodada);
    }
    // última rodada
    estado = subBytes(estado);
    estado = shiftRows(estado);
    estado = addRoundKey(estado, w, 10);

    return estado;
}

// Passo 9 - Converter o resultado de volta para texto
function estadoParaBytes(estado) {
    const bytes = [];
    for (let col = 0; col < 4; col++) {
        for (let linha = 0; linha < 4; linha++) {
            bytes.push(estado[col][linha]);
        }
    }
    return bytes;
}
// FIM DO ALGORITMO AES }

module.exports = {
    dividirEmBlocos,
    criptografarBloco,
    estadoParaBytes
};