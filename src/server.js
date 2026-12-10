const express = require("express");

const app = express();
const PORTA = 3000;

app.use(express.json());

let vagas = [];
let contagemRequisitos = {};
let proximoId = 1;

function normalizarRequisito(req) {
  return String(req || "").trim();
}

function somarRequisitos(requisitos) {
  for (const req of requisitos) {
    contagemRequisitos[req] = (contagemRequisitos[req] || 0) + 1;
  }
}

// 1. GET: listar todas as vagas e estatísticas básicas
app.get("/api/vagas", (req, res) => {
  res.json({
    total: vagas.length,
    vagas,
    contagem_requisitos: contagemRequisitos
  });
});

// 1b. GET por ID: buscar uma vaga específica
app.get("/api/vagas/:id", (req, res) => {
  const id = Number(req.params.id);
  const vaga = vagas.find((item) => item.id === id);

  if (!vaga) {
    return res.status(404).json({ erro: "Vaga não encontrada." });
  }

  res.json(vaga);
});

// 2. POST: criar uma nova vaga e somar requisitos
app.post("/api/vagas", (req, res) => {
  const { empresa, cargo, nivel, aderencia_percentual, veredito, requisitos_vaga } = req.body;

  if (!empresa || !cargo) {
    return res.status(400).json({ erro: "Os campos 'empresa' e 'cargo' são obrigatórios." });
  }

  const requisitosUnicos = Array.isArray(requisitos_vaga)
    ? [...new Set(requisitos_vaga.map(normalizarRequisito).filter(Boolean))]
    : [];

  somarRequisitos(requisitosUnicos);

  const novaVaga = {
    id: proximoId++,
    empresa: String(empresa).trim(),
    cargo: String(cargo).trim(),
    nivel: String(nivel || "Não informado").trim(),
    aderencia_percentual: Number(aderencia_percentual) || 0,
    veredito: String(veredito || "POSSO IR COM AJUSTES").trim(),
    requisitos_vaga: requisitosUnicos
  };

  vagas.unshift(novaVaga);

  return res.status(201).json({
    mensagem: "Vaga cadastrada com sucesso!",
    vaga: novaVaga
  });
});

// 3a. PATCH: atualizar parcialmente uma vaga (ex.: veredito ou aderência)
app.patch("/api/vagas/:id", (req, res) => {
  const id = Number(req.params.id);
  const vaga = vagas.find((item) => item.id === id);

  if (!vaga) {
    return res.status(404).json({ erro: "Vaga não encontrada." });
  }

  if (req.body.veredito !== undefined) {
    vaga.veredito = String(req.body.veredito).trim();
  }
  if (req.body.aderencia_percentual !== undefined) {
    vaga.aderencia_percentual = Number(req.body.aderencia_percentual) || 0;
  }
  if (req.body.nivel !== undefined) {
    vaga.nivel = String(req.body.nivel).trim();
  }

  res.json({ mensagem: "Vaga atualizada parcialmente.", vaga });
});

// 3b. PUT: substituir os dados principais da vaga
app.put("/api/vagas/:id", (req, res) => {
  const id = Number(req.params.id);
  const indice = vagas.findIndex((item) => item.id === id);

  if (indice === -1) {
    return res.status(404).json({ erro: "Vaga não encontrada." });
  }

  const { empresa, cargo, nivel, aderencia_percentual, veredito, requisitos_vaga } = req.body;

  if (!empresa || !cargo) {
    return res.status(400).json({ erro: "PUT exige 'empresa' e 'cargo'." });
  }

  const requisitosUnicos = Array.isArray(requisitos_vaga)
    ? [...new Set(requisitos_vaga.map(normalizarRequisito).filter(Boolean))]
    : [];

  const vagaAtualizada = {
    id,
    empresa: String(empresa).trim(),
    cargo: String(cargo).trim(),
    nivel: String(nivel || "Não informado").trim(),
    aderencia_percentual: Number(aderencia_percentual) || 0,
    veredito: String(veredito || "POSSO IR COM AJUSTES").trim(),
    requisitos_vaga: requisitosUnicos
  };

  vagas[indice] = vagaAtualizada;
  res.json({ mensagem: "Vaga substituída com sucesso.", vaga: vagaAtualizada });
});

// 4. DELETE: remover uma vaga específica pelo ID
app.delete("/api/vagas/:id", (req, res) => {
  const id = Number(req.params.id);
  const tamanhoAnterior = vagas.length;

  vagas = vagas.filter((item) => item.id !== id);

  if (vagas.length === tamanhoAnterior) {
    return res.status(404).json({ erro: "Vaga não encontrada." });
  }

  res.json({ mensagem: `Vaga ${id} removida.` });
});

app.listen(PORTA, () => {
  console.log(`API rodando em http://localhost:${PORTA}`);
});