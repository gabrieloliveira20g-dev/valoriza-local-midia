export default class Servico {
    constructor(id, nome, categoria, descricao, preco) {
        this.id = id;
        this.nome = nome;
        this.categoria = categoria;
        this.descricao = descricao;
        this.preco = preco;
    }

    formatarPreco() {
        return this.preco.toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });
    }
}