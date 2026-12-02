export function filtrarPorCategoria(listaServicos, categoria) {
    if (categoria === "todos") {
        return [...listaServicos]; // Spread operator para não alterar o array original
    }
    return listaServicos.filter(servico => servico.categoria === categoria);
}

export function ordenarServicos(listaServicos, criterio) {
    const copia = [...listaServicos];
    if (criterio === "menor") {
        return copia.sort((a, b) => a.preco - b.preco);
    }
    if (criterio === "maior") {
        return copia.sort((a, b) => b.preco - a.preco);
    }
    return copia;
}

export function calcularTotalOrcamento(servicosSelecionados) {
    return servicosSelecionados.reduce((acumulador, item) => acumulador + item.preco, 0);
}

export function listarNomesSelecionados(servicosSelecionados) {
    return servicosSelecionados.map(item => item.nome);
}