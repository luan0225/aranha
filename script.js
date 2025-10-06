document.addEventListener('DOMContentLoaded', () => {
    // Referências para a seção de cadastro de produtos
    const produtoIdInput = document.getElementById('produtoId');
    const nomeProdutoCadastroInput = document.getElementById('nomeProdutoCadastro');
    const valorProdutoCadastroInput = document.getElementById('valorProdutoCadastro');
    const quantidadeProdutoCadastroInput = document.getElementById('quantidadeProdutoCadastro');
    const btnSalvarProduto = document.getElementById('btnSalvarProduto');
    const listaProdutosDisponiveisUl = document.getElementById('listaProdutosDisponiveis');
    const filtroProdutosInput = document.getElementById('filtroProdutos');

    // Referências para a seção de orçamento
    const nomeVendedorInput = document.getElementById('nomeVendedor');
    const numeroClienteInput = document.getElementById('numeroCliente');
    const listaOrcamentoUl = document.getElementById('listaOrcamento');
    const totalGeralSpan = document.getElementById('totalGeral');
    const btnGerarWhatsApp = document.getElementById('btnGerarWhatsApp');
    const btnBaixarArquivo = document.getElementById('btnBaixarArquivo');
    const btnSalvarOrcamento = document.getElementById('btnSalvarOrcamento');
    const listaHistoricoUl = document.getElementById('listaHistorico');
    const btnBaixarHistorico = document.getElementById('btnBaixarHistorico');

    let orcamentoItens = [];
    let produtosDisponiveis = JSON.parse(localStorage.getItem('produtosDisponiveis')) || [];
    let historicoOrcamentos = JSON.parse(localStorage.getItem('historicoOrcamentos')) || [];

    // Função para renderizar a lista de produtos disponíveis
    function renderizarProdutosDisponiveis(filtro = '') {
        listaProdutosDisponiveisUl.innerHTML = '';
        const produtosFiltrados = produtosDisponiveis.filter(produto => 
            produto.nome.toLowerCase().includes(filtro.toLowerCase())
        );

        produtosFiltrados.forEach(produto => {
            const li = document.createElement('li');
            li.innerHTML = `
                <span>${produto.nome} - Qtd. na caixa: ${produto.quantidade} - Valor unitário: R$ ${produto.valor.toFixed(2)}</span>
                <div class="botoes-acao">
                    <button class="edit-btn" data-id="${produto.id}">Editar</button>
                    <button class="delete-btn" data-id="${produto.id}">Apagar</button>
                    <button class="add-btn" data-id="${produto.id}">Adicionar ao Orçamento</button>
                </div>
            `;
            listaProdutosDisponiveisUl.appendChild(li);
        });
    }

    // Função para renderizar a lista de orçamento
    function renderizarOrcamento() {
        listaOrcamentoUl.innerHTML = '';
        let total = 0;
        orcamentoItens.forEach(item => {
            total += item.totalFardos;
            const li = document.createElement('li');
            li.innerHTML = `
                <span>${item.nome} - Qtd. de fardos: ${item.quantidadeDeFardos} - Total: R$ ${item.totalFardos.toFixed(2)}</span>
                <div class="botoes-acao">
                    <button class="quantidade-btn" data-id="${item.id}">Alterar Qtd</button>
                    <button class="remove-btn" data-id="${item.id}">Remover</button>
                </div>
            `;
            listaOrcamentoUl.appendChild(li);
        });
        totalGeralSpan.textContent = `R$ ${total.toFixed(2)}`;
    }

    // Função para renderizar o histórico de orçamentos
    function renderizarHistorico() {
        listaHistoricoUl.innerHTML = '';
        historicoOrcamentos.forEach(orcamento => {
            const li = document.createElement('li');
            li.innerHTML = `
                <span>${orcamento.data} - Total: R$ ${orcamento.total.toFixed(2)} - Itens: ${orcamento.itens.length}</span>
                <div class="botoes-acao">
                    <button class="visualizar-btn" data-id="${orcamento.id}">Visualizar</button>
                    <button class="carregar-btn" data-id="${orcamento.id}">Carregar</button>
                    <button class="apagar-btn" data-id="${orcamento.id}">Apagar</button>
                </div>
            `;
            listaHistoricoUl.appendChild(li);
        });
    }

    // Salvar produto
    btnSalvarProduto.addEventListener('click', () => {
        const nome = nomeProdutoCadastroInput.value.trim();
        const valor = parseFloat(valorProdutoCadastroInput.value);
        const quantidade = parseInt(quantidadeProdutoCadastroInput.value);
        const id = produtoIdInput.value;

        if (!nome || isNaN(valor) || isNaN(quantidade) || valor <= 0 || quantidade <= 0) {
            alert('Por favor, preencha todos os campos com valores válidos.');
            return;
        }

        if (id) {
            const produtoExistente = produtosDisponiveis.find(p => p.id === id);
            if (produtoExistente) {
                produtoExistente.nome = nome;
                produtoExistente.valor = valor;
                produtoExistente.quantidade = quantidade;
            }
        } else {
            const novoProduto = { id: Date.now().toString(), nome: nome, valor: valor, quantidade: quantidade };
            produtosDisponiveis.push(novoProduto);
        }

        produtoIdInput.value = '';
        nomeProdutoCadastroInput.value = '';
        valorProdutoCadastroInput.value = '';
        quantidadeProdutoCadastroInput.value = '';
        localStorage.setItem('produtosDisponiveis', JSON.stringify(produtosDisponiveis));
        renderizarProdutosDisponiveis();
    });

    // Salvar orçamento no histórico
    btnSalvarOrcamento.addEventListener('click', () => {
        if (orcamentoItens.length === 0) {
            alert('Adicione produtos ao orçamento primeiro.');
            return;
        }
        
        const total = orcamentoItens.reduce((acc, item) => acc + item.totalFardos, 0);
        const novoOrcamento = {
            id: Date.now().toString(),
            data: new Date().toLocaleDateString('pt-BR'),
            total: total,
            itens: [...orcamentoItens]
        };
        historicoOrcamentos.push(novoOrcamento);
        localStorage.setItem('historicoOrcamentos', JSON.stringify(historicoOrcamentos));
        alert('Orçamento salvo no histórico!');
        renderizarHistorico();
    });

    // Eventos na lista de produtos disponíveis
    listaProdutosDisponiveisUl.addEventListener('click', (e) => {
        const id = e.target.dataset.id;
        if (!id) return;

        const produto = produtosDisponiveis.find(p => p.id === id);

        if (e.target.classList.contains('edit-btn')) {
            produtoIdInput.value = produto.id;
            nomeProdutoCadastroInput.value = produto.nome;
            valorProdutoCadastroInput.value = produto.valor;
            quantidadeProdutoCadastroInput.value = produto.quantidade;
        } else if (e.target.classList.contains('delete-btn')) {
            produtosDisponiveis = produtosDisponiveis.filter(p => p.id !== id);
            localStorage.setItem('produtosDisponiveis', JSON.stringify(produtosDisponiveis));
            renderizarProdutosDisponiveis();
        } else if (e.target.classList.contains('add-btn')) {
            const quantidadeDeFardos = prompt(`Quantos fardos (caixas) de "${produto.nome}" o cliente está comprando?`);
            const qtd = parseInt(quantidadeDeFardos);
            if (!isNaN(qtd) && qtd > 0) {
                const totalFardos = (produto.valor * produto.quantidade) * qtd;
                const itemOrcamento = {
                    id: Date.now().toString(),
                    nome: produto.nome,
                    quantidadeDeFardos: qtd,
                    totalFardos: totalFardos
                };
                orcamentoItens.push(itemOrcamento);
                renderizarOrcamento();
            } else {
                alert('Quantidade de fardos inválida.');
            }
        }
    });

    // Eventos na lista de orçamento
    listaOrcamentoUl.addEventListener('click', (e) => {
        const id = e.target.dataset.id;
        if (!id) return;

        if (e.target.classList.contains('quantidade-btn')) {
            const item = orcamentoItens.find(i => i.id === id);
            if (item) {
                const novaQuantidade = prompt(`Digite a nova quantidade de fardos para "${item.nome}":`, item.quantidadeDeFardos);
                const qtd = parseInt(novaQuantidade);
                if (!isNaN(qtd) && qtd > 0) {
                    const produtoOriginal = produtosDisponiveis.find(p => p.nome === item.nome);
                    if (produtoOriginal) {
                        item.quantidadeDeFardos = qtd;
                        item.totalFardos = (produtoOriginal.valor * produtoOriginal.quantidade) * qtd;
                    }
                    renderizarOrcamento();
                } else {
                    alert('Quantidade de fardos inválida.');
                }
            }
        } else if (e.target.classList.contains('remove-btn')) {
            orcamentoItens = orcamentoItens.filter(item => item.id !== id);
            renderizarOrcamento();
        }
    });

    // Eventos na lista de histórico
    listaHistoricoUl.addEventListener('click', (e) => {
        const id = e.target.dataset.id;
        if (!id) return;

        const orcamentoSelecionado = historicoOrcamentos.find(o => o.id === id);
        if (!orcamentoSelecionado) return;

        if (e.target.classList.contains('visualizar-btn')) {
            const detalhes = `ORÇAMENTO - ${orcamentoSelecionado.data}\nTotal: R$ ${orcamentoSelecionado.total.toFixed(2)}\n\nItens:\n${orcamentoSelecionado.itens.map(item => `- ${item.nome} | Fardos: ${item.quantidadeDeFardos} | Total: R$ ${item.totalFardos.toFixed(2)}`).join('\n')}`;
            alert(detalhes);
        } else if (e.target.classList.contains('carregar-btn')) {
            orcamentoItens = [...orcamentoSelecionado.itens];
            renderizarOrcamento();
            alert('Orçamento carregado para a área de criação!');
        } else if (e.target.classList.contains('apagar-btn')) {
            historicoOrcamentos = historicoOrcamentos.filter(o => o.id !== id);
            localStorage.setItem('historicoOrcamentos', JSON.stringify(historicoOrcamentos));
            renderizarHistorico();
            alert('Orçamento apagado com sucesso.');
        }
    });

    // Evento de filtro
    filtroProdutosInput.addEventListener('input', (e) => {
        const termoBusca = e.target.value;
        renderizarProdutosDisponiveis(termoBusca);
    });

    // Gerar link do WhatsApp
    btnGerarWhatsApp.addEventListener('click', () => {
        if (orcamentoItens.length === 0) {
            alert('Adicione produtos ao orçamento primeiro.');
            return;
        }

        const numero = numeroClienteInput.value.trim();
        if (!numero) {
            alert('Por favor, insira o número do cliente.');
            return;
        }

        const total = orcamentoItens.reduce((acc, item) => acc + item.totalFardos, 0);
        const vendedor = nomeVendedorInput.value.trim();
        const dataAtual = new Date().toLocaleDateString('pt-BR');
        
        const textoProdutos = orcamentoItens.map(item => `- ${item.nome} | Qtd. de fardos: ${item.quantidadeDeFardos} | Valor: R$ ${item.totalFardos.toFixed(2)}`).join('\n');

        const textoBase = `ORÇAMENTO - Aranha Supermercados\n\nVendedor: ${vendedor}\nData: ${dataAtual}\n\nPrezado cliente,\n\nSegue abaixo o orçamento para sua compra:\n\nProdutos:\n${textoProdutos}\n\nTotal da Compra: R$ ${total.toFixed(2)}\n\nAgradecemos a preferência!`;
        const mensagemWhatsApp = encodeURIComponent(textoBase);
        const urlWhatsApp = `https://wa.me/${numero}?text=${mensagemWhatsApp}`;
        
        window.open(urlWhatsApp, '_blank');
    });

    // Baixar arquivo de texto
    btnBaixarArquivo.addEventListener('click', () => {
        if (orcamentoItens.length === 0) {
            alert('Adicione produtos ao orçamento primeiro.');
            return;
        }

        const total = orcamentoItens.reduce((acc, item) => acc + item.totalFardos, 0);
        const vendedor = nomeVendedorInput.value.trim();
        const dataAtual = new Date().toLocaleDateString('pt-BR');
        
        const textoProdutos = orcamentoItens.map(item => `- ${item.nome} | Qtd. de fardos: ${item.quantidadeDeFardos} | Valor: R$ ${item.totalFardos.toFixed(2)}`).join('\n');

        const textoBase = `ORÇAMENTO - Aranha Supermercados\n\nVendedor: ${vendedor}\nData: ${dataAtual}\n\nPrezado cliente,\n\nSegue abaixo o orçamento para sua compra:\n\nProdutos:\n${textoProdutos}\n\nTotal da Compra: R$ ${total.toFixed(2)}\n\nAgradecemos a preferência!`;
        
        const blob = new Blob([textoBase], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'orcamento.txt';

        document.body.appendChild(a);
        a.click();

        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    });

    // Baixar histórico completo em TXT
    btnBaixarHistorico.addEventListener('click', () => {
        if (historicoOrcamentos.length === 0) {
            alert('Não há orçamentos no histórico para baixar.');
            return;
        }

        const dataAtual = new Date().toLocaleDateString('pt-BR');
        let historicoTexto = `RELATÓRIO DE VENDAS - ARANHA SUPERMERCADOS\n\nGerado em: ${dataAtual}\n\nHistórico de Orçamentos:\n\n`;

        historicoOrcamentos.forEach(orcamento => {
            historicoTexto += `--------------------------------------------------\n`;
            historicoTexto += `Data: ${orcamento.data}\n`;
            historicoTexto += `Total do Orçamento: R$ ${orcamento.total.toFixed(2)}\n`;
            historicoTexto += `Produtos:\n`;
            orcamento.itens.forEach(item => {
                historicoTexto += `- ${item.nome} | Qtd de Fardos: ${item.quantidadeDeFardos} | Total: R$ ${item.totalFardos.toFixed(2)}\n`;
            });
            historicoTexto += `\n`;
        });
        
        const blob = new Blob([historicoTexto], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `historico_vendas_${dataAtual.replace(/\//g, '-')}.txt`;
        
        document.body.appendChild(a);
        a.click();
        
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    });

    // Inicializar a aplicação
    renderizarProdutosDisponiveis();
    renderizarOrcamento();
    renderizarHistorico();
});