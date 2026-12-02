import Servico from "./models/Servico.js";
import {
    filtrarPorCategoria,
    ordenarServicos,
    calcularTotalOrcamento,
    listarNomesSelecionados
} from "./services/OrcamentoService.js";
import {
    aplicarMascaraTelefone,
    aplicarMascaraCNPJ,
    validarCNPJ,
    mostrarErroCampo,
    removerErroCampo
} from "./utils/validacoes.js";

// Catálogo de serviços da Valoriza Local Mídia instanciados via Classe
const catalogoServicos = [
    new Servico(1, "Otimização Completa Google Maps", "maps", "Configuração de SEO local, palavras-chave, fotos e categorias.", 350.00),
    new Servico(2, "Kit 3 Placas NFC + QR Code Personalizadas", "hardware", "Placas de balcão com aproximação NFC para avaliação instantânea.", 240.00),
    new Servico(3, "Workshop de Atendimento 5 Estrelas", "treinamento", "Treinamento presencial de 3h para equipe de atendimento em Rondonópolis.", 450.00),
    new Servico(4, "Gestão Mensal de Reputação e Respostas", "maps", "Monitoramento semanal de avaliações, respostas estratégicas e relatório.", 300.00)
];

let idsSelecionados = [];

document.addEventListener("DOMContentLoaded", () => {
    const containerServicos = document.getElementById("lista-servicos");
    const selectCategoria = document.getElementById("filtro-categoria");
    const selectOrdenar = document.getElementById("ordenar-preco");
    const textoItens = document.getElementById("itens-selecionados");
    const textoTotal = document.getElementById("total-orcamento");

    const inputTelefone = document.getElementById("telefone");
    const inputCnpj = document.getElementById("cnpj");
    const formDiagnostico = document.getElementById("form-diagnostico");
    const feedbackEnvio = document.getElementById("feedback-envio");

    function atualizarResumo() {
        const selecionados = catalogoServicos.filter(s => idsSelecionados.includes(s.id));
        const total = calcularTotalOrcamento(selecionados);
        const nomes = listarNomesSelecionados(selecionados);

        textoItens.innerText = nomes.length > 0
            ? `Selecionados: ${nomes.join(" + ")}`
            : "Nenhum serviço selecionado ainda.";

        textoTotal.innerText = total.toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });
    }

    function renderizarServicos() {
        const filtrados = filtrarPorCategoria(catalogoServicos, selectCategoria.value);
        const ordenados = ordenarServicos(filtrados, selectOrdenar.value);

        containerServicos.innerHTML = "";

        ordenados.forEach(servico => {
            const { id, nome, descricao } = servico;
            const estaSelecionado = idsSelecionados.includes(id);

            const card = document.createElement("div");
            card.classList.add("card-servico");
            if (estaSelecionado) card.classList.add("selecionado");

            card.innerHTML = `
                <div>
                    <h4>${nome}</h4>
                    <p>${descricao}</p>
                </div>
                <div>
                    <p class="preco">${servico.formatarPreco()}</p>
                    <button type="button" class="btn-toggle-servico">
                        ${estaSelecionado ? "Remover do Pacote" : "Adicionar ao Pacote"}
                    </button>
                </div>
            `;

            const botao = card.querySelector("button");
            botao.addEventListener("click", () => {
                if (idsSelecionados.includes(id)) {
                    idsSelecionados = idsSelecionados.filter(itemId => itemId !== id);
                } else {
                    idsSelecionados = [...idsSelecionados, id];
                }
                renderizarServicos();
                atualizarResumo();
            });

            containerServicos.appendChild(card);
        });
    }

    selectCategoria.addEventListener("change", renderizarServicos);
    selectOrdenar.addEventListener("change", renderizarServicos);

    inputTelefone.addEventListener("input", (e) => {
        e.target.value = aplicarMascaraTelefone(e.target.value);
    });

    inputCnpj.addEventListener("input", (e) => {
        e.target.value = aplicarMascaraCNPJ(e.target.value);
    });

    inputCnpj.addEventListener("blur", () => {
        const apenasNumeros = inputCnpj.value.replace(/\D/g, "");
        if (apenasNumeros.length === 0) {
            removerErroCampo(inputCnpj);
            return;
        }
        if (!validarCNPJ(apenasNumeros)) {
            mostrarErroCampo(inputCnpj, "⚠️ CNPJ inválido. Verifique os dígitos informados.");
        } else {
            removerErroCampo(inputCnpj);
        }
    });

    // Envio do formulário e abertura do WhatsApp com o número 5566992114364
    formDiagnostico.addEventListener("submit", (e) => {
        e.preventDefault();

        const cnpjLimpo = inputCnpj.value.replace(/\D/g, "");
        if (!validarCNPJ(cnpjLimpo)) {
            mostrarErroCampo(inputCnpj, "⚠️ CNPJ inválido. Corrija antes de enviar.");
            inputCnpj.focus();
            return;
        }

        const possuiMaps = document.querySelector('input[name="possui_maps"]:checked').value;
        const servicosEscolhidos = catalogoServicos.filter(s => idsSelecionados.includes(s.id));
        const nomesServicos = listarNomesSelecionados(servicosEscolhidos);
        const totalEstimado = calcularTotalOrcamento(servicosEscolhidos).toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });

        const dadosLead = {
            responsavel: document.getElementById("nome").value,
            whatsapp: inputTelefone.value,
            email: document.getElementById("email").value,
            empresa: document.getElementById("empresa").value,
            cnpj: inputCnpj.value,
            segmento: document.getElementById("segmento").options[document.getElementById("segmento").selectedIndex].text,
            possuiMaps: possuiMaps === "sim" ? "Sim, precisa melhorar" : "Não possui",
            desafio: document.getElementById("observacoes").value || "Não informado",
            servicosInteresse: nomesServicos.length > 0 ? nomesServicos.join(", ") : "Nenhum selecionado no simulador",
            investimentoEstimado: totalEstimado
        };

        console.log("Payload JSON do Lead:", JSON.stringify(dadosLead, null, 2));

        const textoMensagem = `Olá, equipe *Valoriza Local Mídia*! Gostaria de solicitar um diagnóstico gratuito.

*Dados do Responsável:*
• Nome: ${dadosLead.responsavel}
• WhatsApp: ${dadosLead.whatsapp}
• E-mail: ${dadosLead.email}

*Dados da Empresa:*
• Empresa: ${dadosLead.empresa}
• CNPJ: ${dadosLead.cnpj}
• Segmento: ${dadosLead.segmento}
• Google Maps: ${dadosLead.possuiMaps}
• Desafio: ${dadosLead.desafio}

*Simulação de Pacote:*
• Serviços: ${dadosLead.servicosInteresse}
• Estimativa: ${dadosLead.investimentoEstimado}`;

        const seuNumeroWhatsApp = "5566992114364";
        const urlWhatsApp = `https://wa.me/${seuNumeroWhatsApp}?text=${encodeURIComponent(textoMensagem)}`;

        feedbackEnvio.hidden = false;
        feedbackEnvio.innerText = `✅ Dados validados para ${dadosLead.empresa}! Abrindo o WhatsApp para concluir o envio...`;

        window.open(urlWhatsApp, "_blank");

        formDiagnostico.reset();
        removerErroCampo(inputCnpj);
    });

    renderizarServicos();
});