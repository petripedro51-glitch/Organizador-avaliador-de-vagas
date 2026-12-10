const CHAVE_STORAGE = "radar_carreira_banco_v1";

let banco = carregarBanco();
let graficos = {};

function carregarBanco() {
    const salvo = localStorage.getItem(CHAVE_STORAGE);
    if (salvo) {
        try {
            const parsed = JSON.parse(salvo);
            return {
                vagas: Array.isArray(parsed.vagas) ? parsed.vagas : [],
                contagem_requisitos: parsed.contagem_requisitos && typeof parsed.contagem_requisitos === "object"
                    ? parsed.contagem_requisitos
                    : {}
            };
        } catch {
            return { vagas: [], contagem_requisitos: {} };
        }
    }
    return { vagas: [], contagem_requisitos: {} };
}

function salvarBanco() {
    localStorage.setItem(CHAVE_STORAGE, JSON.stringify(banco));
}

function normalizarRequisito(req) {
    return String(req || "").trim();
}

function atualizarDados() {
    const textarea = document.getElementById("entrada-json-textarea");
    const msg = document.getElementById("mensagem-status");
    const bruto = textarea.value.trim();

    if (!bruto) {
        msg.textContent = "Cole um JSON válido antes de atualizar.";
        return;
    }

    try {
        const novaVaga = JSON.parse(bruto);
        if (!novaVaga.empresa || !novaVaga.cargo) {
            msg.textContent = "O JSON precisa conter pelo menos 'empresa' e 'cargo'.";
            return;
        }

        const requisitos = Array.isArray(novaVaga.requisitos_vaga)
            ? [...new Set(novaVaga.requisitos_vaga.map(normalizarRequisito).filter(Boolean))]
            : [];

        // Soma incremental O(k) no dicionário de requisitos
        for (const req of requisitos) {
            banco.contagem_requisitos[req] = (banco.contagem_requisitos[req] || 0) + 1;
        }

        banco.vagas.unshift({
            empresa: String(novaVaga.empresa).trim(),
            cargo: String(novaVaga.cargo).trim(),
            nivel: String(novaVaga.nivel || "Não informado").trim(),
            aderencia_percentual: Number(novaVaga.aderencia_percentual) || 0,
            veredito: String(novaVaga.veredito || "POSSO IR COM AJUSTES").trim(),
            requisitos_vaga: requisitos
        });

        salvarBanco();
        textarea.value = "";
        msg.textContent = `Vaga "${novaVaga.cargo}" (${novaVaga.empresa}) salva e requisitos atualizados!`;
        renderizarTudo();
    } catch {
        msg.textContent = "JSON inválido. Confira as aspas e vírgulas.";
    }
}

function limparBanco() {
    banco = { vagas: [], contagem_requisitos: {} };
    salvarBanco();
    document.getElementById("mensagem-status").textContent = "Base limpa.";
    renderizarTudo();
}

function renderizarTabela() {
    const corpo = document.getElementById("tabela-corpo");
    const textoFiltro = (document.getElementById("filtro-texto")?.value || "").toLowerCase().trim();
    const vereditoFiltro = document.getElementById("filtro-veredito")?.value || "";

    const filtradas = banco.vagas.filter((v) => {
        const bateTexto = !textoFiltro
            || v.cargo.toLowerCase().includes(textoFiltro)
            || v.empresa.toLowerCase().includes(textoFiltro);
        const bateVeredito = !vereditoFiltro || v.veredito === vereditoFiltro;
        return bateTexto && bateVeredito;
    });

    corpo.innerHTML = filtradas.map((v) => `
        <tr>
            <td>${v.cargo}</td>
            <td>${v.empresa}</td>
            <td>${v.aderencia_percentual}%</td>
            <td>${v.veredito}</td>
        </tr>
    `).join("");
}

function obterRankingRequisitos() {
    return Object.entries(banco.contagem_requisitos).sort(([, a], [, b]) => b - a);
}

function renderizarEstatisticas() {
    const total = banco.vagas.length;
    document.getElementById("total-vagas").textContent = total;

    const statusRanking = document.getElementById("status-ranking");
    const modaEl = document.getElementById("moda-vagas");
    const ranking = obterRankingRequisitos();

    if (total <= 10) {
        const faltam = 11 - total;
        statusRanking.textContent = `Faltam ${faltam} vaga(s) para liberar o ranking completo (ativa após 10 vagas).`;
    } else {
        statusRanking.textContent = "Ranking automático de requisitos ativo!";
    }

    if (ranking.length > 0) {
        const [topReq, topQtd] = ranking[0];
        modaEl.textContent = `${topReq} (${topQtd}x)`;
    } else {
        modaEl.textContent = "...";
    }

    atualizarGraficos(ranking);
}

function criarOuAtualizarGrafico(idCanvas, tipo, labels, dados, titulo) {
    const ctx = document.getElementById(idCanvas);
    if (!ctx || typeof Chart === "undefined") return;

    if (graficos[idCanvas]) {
        graficos[idCanvas].destroy();
    }

    graficos[idCanvas] = new Chart(ctx, {
        type: tipo,
        data: {
            labels,
            datasets: [{
                label: titulo,
                data: dados,
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { labels: { color: "#f8fafc" } }
            },
            scales: tipo === "bar" ? {
                x: { ticks: { color: "#cbd5e1" } },
                y: { beginAtZero: true, ticks: { color: "#cbd5e1", stepSize: 1 } }
            } : {}
        }
    });
}

function atualizarGraficos(ranking) {
    // 1. Tipos/níveis de vaga
    const porNivel = {};
    for (const v of banco.vagas) {
        porNivel[v.nivel] = (porNivel[v.nivel] || 0) + 1;
    }
    criarOuAtualizarGrafico(
        "grafico-tipos-vagas",
        "bar",
        Object.keys(porNivel),
        Object.values(porNivel),
        "Vagas por Nível"
    );

    // 2. Vereditos
    const porVeredito = {};
    for (const v of banco.vagas) {
        porVeredito[v.veredito] = (porVeredito[v.veredito] || 0) + 1;
    }
    criarOuAtualizarGrafico(
        "grafico-avaliacoes",
        "doughnut",
        Object.keys(porVeredito),
        Object.values(porVeredito),
        "Distribuição de Vereditos"
    );

    // 3. Top requisitos (moda)
    const top5 = ranking.slice(0, 5);
    criarOuAtualizarGrafico(
        "grafico-moda",
        "bar",
        top5.map(([req]) => req),
        top5.map(([, qtd]) => qtd),
        "Top Requisitos (Soma Direta)"
    );
}

function renderizarTudo() {
    renderizarTabela();
    renderizarEstatisticas();
}

document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("filtro-texto")?.addEventListener("input", renderizarTabela);
    document.getElementById("filtro-veredito")?.addEventListener("change", renderizarTabela);
    renderizarTudo();
});