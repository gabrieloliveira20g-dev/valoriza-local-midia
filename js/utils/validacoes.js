export function aplicarMascaraTelefone(valor) {
    let limpo = valor.replace(/\D/g, "");
    if (limpo.length > 11) limpo = limpo.slice(0, 11);

    limpo = limpo.replace(/^(\d{2})(\d)/g, "($1) $2");

    if (limpo.replace(/\D/g, "").length === 11) {
        limpo = limpo.replace(/(\s\d{5})(\d)/, "$1-$2");
    } else {
        limpo = limpo.replace(/(\s\d{4})(\d)/, "$1-$2");
    }
    return limpo;
}

export function aplicarMascaraCNPJ(valor) {
    let limpo = valor.replace(/\D/g, "");
    if (limpo.length > 14) limpo = limpo.slice(0, 14);

    limpo = limpo.replace(/^(\d{2})(\d)/, "$1.$2");
    limpo = limpo.replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3");
    limpo = limpo.replace(/\.(\d{3})(\d)/, ".$1/$2");
    limpo = limpo.replace(/(\d{4})(\d)/, "$1-$2");
    return limpo;
}

export function validarCNPJ(cnpjStr) {
    const cnpj = cnpjStr.replace(/\D/g, "");

    if (cnpj.length !== 14) return false;
    if (/^(\d)\1{13}$/.test(cnpj)) return false;

    let tamanho = cnpj.length - 2;
    let numeros = cnpj.substring(0, tamanho);
    const digitos = cnpj.substring(tamanho);
    let soma = 0;
    let pos = tamanho - 7;

    for (let i = tamanho; i >= 1; i--) {
        soma += parseInt(numeros.charAt(tamanho - i)) * pos--;
        if (pos < 2) pos = 9;
    }

    let resultado = soma % 11 < 2 ? 0 : 11 - (soma % 11);
    if (resultado !== parseInt(digitos.charAt(0))) return false;

    tamanho = tamanho + 1;
    numeros = cnpj.substring(0, tamanho);
    soma = 0;
    pos = tamanho - 7;

    for (let i = tamanho; i >= 1; i--) {
        soma += parseInt(numeros.charAt(tamanho - i)) * pos--;
        if (pos < 2) pos = 9;
    }

    resultado = soma % 11 < 2 ? 0 : 11 - (soma % 11);
    if (resultado !== parseInt(digitos.charAt(1))) return false;

    return true;
}

export function mostrarErroCampo(input, mensagem) {
    input.classList.add("input-error");
    const containerPai = input.parentElement;
    let spanExistente = containerPai.querySelector(".error-message");

    if (!spanExistente) {
        const spanErro = document.createElement("span");
        spanErro.classList.add("error-message");
        spanErro.innerText = mensagem;
        containerPai.appendChild(spanErro);
    }
}

export function removerErroCampo(input) {
    input.classList.remove("input-error");
    const containerPai = input.parentElement;
    const spanExistente = containerPai.querySelector(".error-message");

    if (spanExistente) {
        spanExistente.remove();
    }
}