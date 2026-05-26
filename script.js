"use strict";

// 1. Definição do Enum de Categorias
const CategoriasBurger = Object.freeze({
  BOVINO: "bovino",
  FRANGO: "frango",
  VEGETARIANO: "vegetariano"
});

// 2. Estado mutável dos dados com fotos reais e responsivas do Unsplash
let cardapio = [
  { id: 1, nome: "X-Salada", preco: 30, categoria: CategoriasBurger.BOVINO, quantidade: 1, imagem: "./assets/x-salada.jpg" },
  { id: 2, nome: "X-Bacon", preco: 34, categoria: CategoriasBurger.BOVINO, quantidade: 1, imagem: "./assets/x-bacon.jpg" },
  { id: 3, nome: "X-Bacon Egg", preco: 39, categoria: CategoriasBurger.BOVINO, quantidade: 1, imagem: "./assets/x-bacon-egg.jpg" },
  { id: 4, nome: "Monstruoso", preco: 50, categoria: CategoriasBurger.BOVINO, quantidade: 1, imagem: "./assets/monstruoso.jpg" },
  { id: 5, nome: "Big Vegano", preco: 55, categoria: CategoriasBurger.VEGETARIANO, quantidade: 1, imagem: "./assets/big-vegano.jpg" },
  { id: 6, nome: "X-Vegan", preco: 45, categoria: CategoriasBurger.VEGETARIANO, quantidade: 1, imagem: "./assets/x-vegan.jpg" },
  { id: 7, nome: "Chicken Cheese", preco: 29, categoria: CategoriasBurger.FRANGO, quantidade: 1, imagem: "./assets/chicken-cheese.jpg" },
  { id: 8, nome: "Chicken Crisp", preco: 28, categoria: CategoriasBurger.FRANGO, quantidade: 1, imagem: "./assets/chicken-crisp.jpg" }
];

// Preserva os valores originais para a função ForEach/Brutos
const PRECOS_ORIGINAIS = cardapio.map(item => ({ id: item.id, preco: item.preco }));

// 3. Utilitários de Formatação de moeda nacional
const formatarMoeda = (valor) => {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
};

// 4. Renderizadores de Componentes HTML
const CardBurger = (burger) => `
  <article class="burger-card" data-id="${burger.id}">
    <div class="id-badge">ID: ${burger.id}</div>
    <div class="burger-image-wrapper">
      <img src="${burger.imagem}" alt="${burger.nome}" class="burger-img" onerror="this.src='https://unsplash.com'">
    </div>
    <div class="burger-info">
      <h3>${burger.nome}</h3>
      <span class="badge badge-${burger.categoria}">${burger.categoria}</span>
      
      <div class="burger-data">
        <div class="price-group">
          <label>Preço:</label>
          <span class="price-display">${formatarMoeda(burger.preco)}</span>
        </div>

        <div class="input-row">
          <label>Editar valor:</label>
          <input type="number" class="card-input" value="${burger.preco.toFixed(2)}" step="1.00" min="1" onchange="acoesDashboard.alterarPrecoCard(${burger.id}, this.value)">
        </div>
        
        <div class="stock-group">
          <label>Estoque:</label>
          <div class="stock-controls">
            <button class="btn-qty" onclick="acoesDashboard.alterarEstoqueCard(${burger.id}, -1)">-</button>
            <span class="stock-display">${burger.quantidade} un.</span>
            <button class="btn-qty" onclick="acoesDashboard.alterarEstoqueCard(${burger.id}, 1)">+</button>
          </div>
        </div>
      </div>
    </div>
  </article>
`;

const GridBurgers = (lista) => `
  <div class="burger-grid">
    ${lista.map(item => CardBurger(item)).join('')}
  </div>
`;

// 5. Controlador de Visualização da tela
const viewEngine = {
  el: document.getElementById("dashboard-view"),
  
  render(htmlConteudo) {
    if (!this.el) return;
    this.el.innerHTML = htmlConteudo;
  }
};

// 6. Operações Logísticas de Negócio
window.acoesDashboard = {
  // FOREACH (Preços Brutos): Reseta o estado para os valores iniciais de fábrica
  restaurarPrecosBrutos() {
    cardapio = cardapio.map(item => {
      const original = PRECOS_ORIGINAIS.find(o => o.id === item.id);
      return { ...item, preco: original ? original.preco : item.preco };
    });
    this.renderizarFiltrado();
  },

  // MAP (Desconto 10%): Reduz de forma imutável o preço de todos
  aplicarDesconto() {
    cardapio = cardapio.map(item => ({
      ...item,
      preco: item.preco * 0.90
    }));
    this.renderizarFiltrado();
  },

  // REDUCE (Somar tudo): Consolida a somatória do estoque na tela
  somarTodosProdutos() {
    const valorConsolidado = cardapio.reduce((acumulador, item) => {
      return acumulador + (item.preco * item.quantidade);
    }, 0);

    const conteudo = `
      <div class="metric-container">
        <div class="metric-box">
          <h3 class="metric-title">Valor Total Calculado (Reduce)</h3>
          <p class="metric-value">${formatarMoeda(valorConsolidado)}</p>
        </div>
      </div>
    `;
    viewEngine.render(conteudo);
  },

  // Abastece o estoque global somando +5 unidades
  aumentarEstoque() {
    cardapio = cardapio.map(item => ({
      ...item,
      quantidade: item.quantidade + 5
    }));
    this.renderizarFiltrado();
  },

  // Reseta o estoque de todos de volta para 1 unidade
  resetarEstoque() {
    cardapio = cardapio.map(item => ({
      ...item,
      quantidade: 1
    }));
    this.renderizarFiltrado();
  },

  // Altera dinamicamente o preço do objeto ao digitar no campo interno
  alterarPrecoCard(id, novoPreco) {
    const precoNum = parseFloat(novoPreco);
    if (!isNaN(precoNum) && precoNum > 0) {
      cardapio = cardapio.map(item => 
        item.id === id ? { ...item, preco: precoNum } : item
      );
      this.renderizarFiltrado();
    }
  },

  // Gerencia botões de incremento e decremento individual de estoque
  alterarEstoqueCard(id, mudanca) {
    cardapio = cardapio.map(item => {
      if (item.id === id) {
        const novaQtd = item.quantidade + mudanca;
        return { ...item, quantidade: novaQtd >= 0 ? novaQtd : 0 };
      }
      return item;
    });
    this.renderizarFiltrado();
  },

  // FILTER: Aplica a filtragem por tipo de hambúrguer usando o menu dropdown
  renderizarFiltrado() {
    const filtroAtivo = document.getElementById("select-categoria").value;
    
    const dadosFiltrados = filtroAtivo === "todos" 
      ? cardapio 
      : cardapio.filter(item => item.categoria === filtroAtivo);

    viewEngine.render(GridBurgers(dadosFiltrados));
  }
};

// 7. Configuração dos escutadores de eventos de clique
document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("btn-brutos")?.addEventListener("click", () => acoesDashboard.restaurarPrecosBrutos());
  document.getElementById("btn-desconto")?.addEventListener("click", () => acoesDashboard.aplicarDesconto());
  document.getElementById("btn-soma")?.addEventListener("click", () => acoesDashboard.somarTodosProdutos());
  document.getElementById("btn-estoque")?.addEventListener("click", () => acoesDashboard.aumentarEstoque());
  document.getElementById("btn-reset-estoque")?.addEventListener("click", () => acoesDashboard.resetarEstoque());
  
  document.getElementById("select-categoria")?.addEventListener("change", () => acoesDashboard.renderizarFiltrado());

  // Executa o carregamento inicial
  acoesDashboard.renderizarFiltrado();
});
