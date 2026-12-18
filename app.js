(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const cfg = window.APP_CONFIG || {};
  const cloudEnabled = Boolean(cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY && window.supabase?.createClient);
  const client = cloudEnabled ? window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY) : null;
  const slug = cfg.GROUP_SLUG || 'reveillon-chacara-2026';
  const STORE_KEY = 'chacara-reveillon-demo-v1';
  const SCENARIOS = {
    // Totais de referência usados somente como multiplicadores para itens sem preço por cenário.
    economic: { label: 'Econômico', referenceTotal: 2772.97 },
    base: { label: 'Base / equilibrado', referenceTotal: 3182.85 },
    premium: { label: 'Premium', referenceTotal: 3708.32 }
  };

  const SEED_ITEMS = [
  {
    "id": "item-01",
    "number": 1,
    "name": "Picanha Bovina (peça a vácuo)",
    "category": "Carnes do Churrasco",
    "quantity": "3,0 kg",
    "stop": "2 · Swift / Vácuo",
    "base": 224.7,
    "note": "Parada de compra: 2 · Swift / Vácuo."
  },
  {
    "id": "item-02",
    "number": 2,
    "name": "Bife Ancho / Entrecôte (peça a vácuo)",
    "category": "Carnes do Churrasco",
    "quantity": "3,0 kg",
    "stop": "2 · Swift / Vácuo",
    "base": 179.7,
    "note": "Parada de compra: 2 · Swift / Vácuo."
  },
  {
    "id": "item-03",
    "number": 3,
    "name": "Maminha (1,5 kg) + Fraldinha (1,5 kg) a vácuo",
    "category": "Carnes do Churrasco",
    "quantity": "3,0 kg",
    "stop": "2 · Swift / Vácuo",
    "base": 158.7,
    "note": "Parada de compra: 2 · Swift / Vácuo."
  },
  {
    "id": "item-04",
    "number": 4,
    "name": "Baby Beef ou Bife de Chorizo (peça a vácuo)",
    "category": "Carnes do Churrasco",
    "quantity": "2,0 kg",
    "stop": "2 · Swift / Vácuo",
    "base": 131.8,
    "note": "Parada de compra: 2 · Swift / Vácuo."
  },
  {
    "id": "item-05",
    "number": 5,
    "name": "Bananinha Bovina / Entrecostela (a vácuo)",
    "category": "Carnes do Churrasco",
    "quantity": "1,5 kg",
    "stop": "2 · Swift / Vácuo",
    "base": 71.85,
    "note": "Parada de compra: 2 · Swift / Vácuo."
  },
  {
    "id": "item-06",
    "number": 6,
    "name": "Tulipa de Frango / Meio da Asa congelada lacrada",
    "category": "Carnes do Churrasco",
    "quantity": "3,0 kg",
    "stop": "2 · Swift / Vácuo",
    "base": 86.7,
    "note": "Parada de compra: 2 · Swift / Vácuo."
  },
  {
    "id": "item-07",
    "number": 7,
    "name": "Espetinho de Coração de Frango Temperado lacrado",
    "category": "Carnes do Churrasco",
    "quantity": "1,0 kg (1 emb.)",
    "stop": "2 · Swift / Vácuo",
    "base": 57.9,
    "note": "Parada de compra: 2 · Swift / Vácuo."
  },
  {
    "id": "item-08",
    "number": 8,
    "name": "Medalhão de Frango com Bacon congelado lacrado",
    "category": "Carnes do Churrasco",
    "quantity": "1,0 kg (2×500 g)",
    "stop": "2 · Swift / Vácuo",
    "base": 53.8,
    "note": "Parada de compra: 2 · Swift / Vácuo."
  },
  {
    "id": "item-09",
    "number": 9,
    "name": "Panceta Suína Temperada (peça a vácuo)",
    "category": "Carnes do Churrasco",
    "quantity": "1,0 kg",
    "stop": "2 · Swift / Vácuo",
    "base": 31.9,
    "note": "Parada de compra: 2 · Swift / Vácuo."
  },
  {
    "id": "item-10",
    "number": 10,
    "name": "Linguiça de Pernil Recheada c/ Queijo Coalho a vácuo",
    "category": "Carnes do Churrasco",
    "quantity": "1,0 kg",
    "stop": "1 · Atacarejo",
    "base": 29.79,
    "note": "Parada de compra: 1 · Atacarejo."
  },
  {
    "id": "item-11",
    "number": 11,
    "name": "Linguiça Toscana tradicional a vácuo",
    "category": "Carnes do Churrasco",
    "quantity": "1,5 kg",
    "stop": "1 · Atacarejo",
    "base": 26.85,
    "note": "Parada de compra: 1 · Atacarejo."
  },
  {
    "id": "item-12",
    "number": 12,
    "name": "Queijo Coalho em Espeto (49 espetos)",
    "category": "Churrasco & Brasa",
    "quantity": "7 pct (49 un.)",
    "stop": "1 · Atacarejo",
    "base": 125.3,
    "note": "Parada de compra: 1 · Atacarejo."
  },
  {
    "id": "item-13",
    "number": 13,
    "name": "Pão de Alho Tradicional/Bolinha (25 un.)",
    "category": "Churrasco & Brasa",
    "quantity": "5 pct (25 un.)",
    "stop": "1 · Atacarejo",
    "base": 59.5,
    "note": "Parada de compra: 1 · Atacarejo."
  },
  {
    "id": "item-14",
    "number": 14,
    "name": "Carvão Vegetal 5 kg (1/turno + 1 reserva)",
    "category": "Churrasco & Brasa",
    "quantity": "5 sacos (25 kg)",
    "stop": "1 · Atacarejo",
    "base": 149.5,
    "note": "Parada de compra: 1 · Atacarejo."
  },
  {
    "id": "item-15",
    "number": 15,
    "name": "Sal Grosso 1 kg (2 pct) + Acendedor Gel 500 g + Fósforo",
    "category": "Churrasco & Brasa",
    "quantity": "1 kit brasa",
    "stop": "1 · Atacarejo",
    "base": 18.28,
    "note": "Parada de compra: 1 · Atacarejo."
  },
  {
    "id": "item-16",
    "number": 16,
    "name": "Arroz Branco Tipo 1 (Churrasco 7/12 + Strogonoff)",
    "category": "Churrasco & Brasa",
    "quantity": "1 pct (2 kg)",
    "stop": "1 · Atacarejo",
    "base": 11.59,
    "note": "Parada de compra: 1 · Atacarejo."
  },
  {
    "id": "item-17",
    "number": 17,
    "name": "Farofa Pronta Tradicional 400 g",
    "category": "Churrasco & Brasa",
    "quantity": "1 pct (400 g)",
    "stop": "1 · Atacarejo",
    "base": 6.49,
    "note": "Parada de compra: 1 · Atacarejo."
  },
  {
    "id": "item-18",
    "number": 18,
    "name": "Kit Molhos: Alho 500 ml + Pimenta/Tasty + Barbecue",
    "category": "Churrasco & Brasa",
    "quantity": "3 frascos",
    "stop": "1 · Atacarejo",
    "base": 32.59,
    "note": "Parada de compra: 1 · Atacarejo.",
    "optionalKey": "molhos"
  },
  {
    "id": "item-19",
    "number": 19,
    "name": "Kit Chimichurri (3 sachês 20 g) + Azeite Extra Virgem 500 ml",
    "category": "Churrasco & Brasa",
    "quantity": "1 kit (3+1)",
    "stop": "1 · Atacarejo",
    "base": 38.27,
    "note": "Parada de compra: 1 · Atacarejo.",
    "optionalKey": "molhos"
  },
  {
    "id": "item-20",
    "number": 20,
    "name": "Suco Néctar Comum 1 L (Café da manhã / dia a dia)",
    "category": "Bebidas & Gelo",
    "quantity": "17 un. (17,0 L)",
    "stop": "1 · Atacarejo",
    "base": 149.43,
    "note": "Parada de compra: 1 · Atacarejo."
  },
  {
    "id": "item-21",
    "number": 21,
    "name": "Suco de Laranja Natural One 1,7 L (Refeições)",
    "category": "Bebidas & Gelo",
    "quantity": "6 un. (10,2 L)",
    "stop": "1 · Atacarejo",
    "base": 83.94,
    "note": "Parada de compra: 1 · Atacarejo."
  },
  {
    "id": "item-22",
    "number": 22,
    "name": "Suco de Uva Integral 1,5 L (Refeições)",
    "category": "Bebidas & Gelo",
    "quantity": "4 un. (6,0 L)",
    "stop": "1 · Atacarejo",
    "base": 63.6,
    "note": "Parada de compra: 1 · Atacarejo."
  },
  {
    "id": "item-23",
    "number": 23,
    "name": "Refrigerante 2 L (Coca-Cola / Guaraná Antarctica)",
    "category": "Bebidas & Gelo",
    "quantity": "7 un. (14,0 L)",
    "stop": "1 · Atacarejo",
    "base": 80.43,
    "note": "Parada de compra: 1 · Atacarejo."
  },
  {
    "id": "item-24",
    "number": 24,
    "name": "Água Mineral sem Gás 1,5 L",
    "category": "Bebidas & Gelo",
    "quantity": "30 un. (45,0 L)",
    "stop": "1 · Atacarejo",
    "base": 65.7,
    "note": "Parada de compra: 1 · Atacarejo."
  },
  {
    "id": "item-25",
    "number": 25,
    "name": "Gelo Comum em Cubos 5 kg (25 kg chegada + 25 kg 01/01)",
    "category": "Bebidas & Gelo",
    "quantity": "10 sacos (50 kg)",
    "stop": "3 · Hortifrúti/Gelo",
    "base": 119.0,
    "note": "Parada de compra: 3 · Hortifrúti/Gelo."
  },
  {
    "id": "item-26",
    "number": 26,
    "name": "Pão de Forma Pullman Tradicional 480 g",
    "category": "Café da Manhã",
    "quantity": "6 pct",
    "stop": "1 · Atacarejo",
    "base": 47.94,
    "note": "Parada de compra: 1 · Atacarejo."
  },
  {
    "id": "item-27",
    "number": 27,
    "name": "Requeijão Cremoso Tradicional 200 g",
    "category": "Café da Manhã",
    "quantity": "6 potes",
    "stop": "1 · Atacarejo",
    "base": 50.94,
    "note": "Parada de compra: 1 · Atacarejo."
  },
  {
    "id": "item-28",
    "number": 28,
    "name": "Margarina Cremosa com Sal 500 g",
    "category": "Café da Manhã",
    "quantity": "2 potes",
    "stop": "1 · Atacarejo",
    "base": 18.18,
    "note": "Parada de compra: 1 · Atacarejo."
  },
  {
    "id": "item-29",
    "number": 29,
    "name": "Leite Integral UHT 1 L (p/ ~6 integrantes)",
    "category": "Café da Manhã",
    "quantity": "6 L",
    "stop": "1 · Atacarejo",
    "base": 31.14,
    "note": "Parada de compra: 1 · Atacarejo."
  },
  {
    "id": "item-30",
    "number": 30,
    "name": "Achocolatado em Pó 400 g (Nescau / Toddy)",
    "category": "Café da Manhã",
    "quantity": "1 un. (400 g)",
    "stop": "1 · Atacarejo",
    "base": 8.99,
    "note": "Parada de compra: 1 · Atacarejo."
  },
  {
    "id": "item-31",
    "number": 31,
    "name": "Café Solúvel Granulado 200 g (dispensa filtro/coador)",
    "category": "Café da Manhã",
    "quantity": "1 vidro (200 g)",
    "stop": "1 · Atacarejo",
    "base": 35.9,
    "note": "Parada de compra: 1 · Atacarejo."
  },
  {
    "id": "item-32",
    "number": 32,
    "name": "Pão de Queijo Congelado 1 kg (1 kg/manhã × 4 dias)",
    "category": "Café da Manhã",
    "quantity": "4 pct (4,0 kg)",
    "stop": "1 · Atacarejo",
    "base": 91.6,
    "note": "Parada de compra: 1 · Atacarejo.",
    "optionalKey": "paes-queijo"
  },
  {
    "id": "item-33",
    "number": 33,
    "name": "Salsicha Hot Dog (Pacote 3 kg)",
    "category": "Hot Dog, Strogonoff & Burger",
    "quantity": "1 pct (3,0 kg)",
    "stop": "1 · Atacarejo",
    "base": 31.9,
    "note": "Parada de compra: 1 · Atacarejo."
  },
  {
    "id": "item-34",
    "number": 34,
    "name": "Pão de Hot Dog (30 unidades)",
    "category": "Hot Dog, Strogonoff & Burger",
    "quantity": "3 pct (30 un.)",
    "stop": "1 · Atacarejo",
    "base": 35.97,
    "note": "Parada de compra: 1 · Atacarejo."
  },
  {
    "id": "item-35",
    "number": 35,
    "name": "Molho de Tomate Tradicional 300 g (Hot Dog + Strogonoff)",
    "category": "Hot Dog, Strogonoff & Burger",
    "quantity": "4 sachês",
    "stop": "1 · Atacarejo",
    "base": 11.96,
    "note": "Parada de compra: 1 · Atacarejo."
  },
  {
    "id": "item-36",
    "number": 36,
    "name": "Batata Palha Tradicional/Extrafina (Hot Dog + Strogonoff)",
    "category": "Hot Dog, Strogonoff & Burger",
    "quantity": "2 pct (800 g)",
    "stop": "1 · Atacarejo",
    "base": 31.98,
    "note": "Parada de compra: 1 · Atacarejo."
  },
  {
    "id": "item-37",
    "number": 37,
    "name": "Milho Verde em Conserva 170 g (Hot Dog)",
    "category": "Hot Dog, Strogonoff & Burger",
    "quantity": "2 un. (170 g)",
    "stop": "1 · Atacarejo",
    "base": 5.58,
    "note": "Parada de compra: 1 · Atacarejo.",
    "optionalKey": "milho"
  },
  {
    "id": "item-38",
    "number": 38,
    "name": "Filé de Peito de Frango Congelado IQF (Strogonoff s/ champ.)",
    "category": "Hot Dog, Strogonoff & Burger",
    "quantity": "3,0 kg (3×1 kg)",
    "stop": "1 · Atacarejo",
    "base": 59.7,
    "note": "Parada de compra: 1 · Atacarejo."
  },
  {
    "id": "item-39",
    "number": 39,
    "name": "Creme de Leite 200 g (Strogonoff)",
    "category": "Hot Dog, Strogonoff & Burger",
    "quantity": "6 cx",
    "stop": "1 · Atacarejo",
    "base": 22.14,
    "note": "Parada de compra: 1 · Atacarejo."
  },
  {
    "id": "item-40",
    "number": 40,
    "name": "Ketchup (2×397 g) + Mostarda (1×255 g)",
    "category": "Hot Dog, Strogonoff & Burger",
    "quantity": "3 frascos",
    "stop": "1 · Atacarejo",
    "base": 37.7,
    "note": "Parada de compra: 1 · Atacarejo."
  },
  {
    "id": "item-41",
    "number": 41,
    "name": "Maionese Tradicional 500 g (Hot Dog + Burger)",
    "category": "Hot Dog, Strogonoff & Burger",
    "quantity": "2 potes",
    "stop": "1 · Atacarejo",
    "base": 23.98,
    "note": "Parada de compra: 1 · Atacarejo."
  },
  {
    "id": "item-42",
    "number": 42,
    "name": "Hambúrguer Bovino Congelado 150–180 g (24 un.)",
    "category": "Hot Dog, Strogonoff & Burger",
    "quantity": "24 un.",
    "stop": "2 · Swift / Vácuo",
    "base": 165.36,
    "note": "Parada de compra: 2 · Swift / Vácuo."
  },
  {
    "id": "item-43",
    "number": 43,
    "name": "Pão de Hambúrguer Tradicional / Brioche (24 un.)",
    "category": "Hot Dog, Strogonoff & Burger",
    "quantity": "4 pct (24 un.)",
    "stop": "1 · Atacarejo",
    "base": 56.76,
    "note": "Parada de compra: 1 · Atacarejo."
  },
  {
    "id": "item-44",
    "number": 44,
    "name": "Queijo Cheddar Fatiado Polenghi (32 fatias)",
    "category": "Hot Dog, Strogonoff & Burger",
    "quantity": "2 emb.",
    "stop": "1 · Atacarejo",
    "base": 53.8,
    "note": "Parada de compra: 1 · Atacarejo."
  },
  {
    "id": "item-45",
    "number": 45,
    "name": "Batata Pré-Frita Congelada 2 kg (Hambúrguer)",
    "category": "Hot Dog, Strogonoff & Burger",
    "quantity": "1 pct (2,0 kg)",
    "stop": "1 · Atacarejo",
    "base": 24.9,
    "note": "Parada de compra: 1 · Atacarejo."
  },
  {
    "id": "item-46",
    "number": 46,
    "name": "Tomate (1,2 kg Vinagrete 7/12 + 0,5 kg Burger)",
    "category": "Hortifrúti",
    "quantity": "1,7 kg",
    "stop": "3 · Hortifrúti/Gelo",
    "base": 19.55,
    "note": "Parada de compra: 3 · Hortifrúti/Gelo."
  },
  {
    "id": "item-47",
    "number": 47,
    "name": "Cebola (0,5 kg Vinagrete + 0,8 kg Cozinha)",
    "category": "Hortifrúti",
    "quantity": "1,3 kg",
    "stop": "3 · Hortifrúti/Gelo",
    "base": 10.27,
    "note": "Parada de compra: 3 · Hortifrúti/Gelo."
  },
  {
    "id": "item-48",
    "number": 48,
    "name": "Pimentão Verde (0,3 kg) + Cheiro-Verde (1 maço) + Alface (2 pés)",
    "category": "Hortifrúti",
    "quantity": "1 kit frescos",
    "stop": "3 · Hortifrúti/Gelo",
    "base": 16.5,
    "note": "Parada de compra: 3 · Hortifrúti/Gelo."
  },
  {
    "id": "item-49",
    "number": 49,
    "name": "Batata Inglesa para Purê (Hot Dog)",
    "category": "Hortifrúti",
    "quantity": "1,5 kg",
    "stop": "3 · Hortifrúti/Gelo",
    "base": 10.35,
    "note": "Parada de compra: 3 · Hortifrúti/Gelo.",
    "optionalKey": "batatas"
  },
  {
    "id": "item-50",
    "number": 50,
    "name": "Leite Condensado 395 g (Pavê de Bis)",
    "category": "Sobremesa (Pavê de Bis)",
    "quantity": "3 cx",
    "stop": "1 · Atacarejo",
    "base": 19.47,
    "note": "Parada de compra: 1 · Atacarejo.",
    "optionalKey": "pave"
  },
  {
    "id": "item-51",
    "number": 51,
    "name": "Creme de Leite 200 g (Pavê de Bis)",
    "category": "Sobremesa (Pavê de Bis)",
    "quantity": "4 cx",
    "stop": "1 · Atacarejo",
    "base": 14.76,
    "note": "Parada de compra: 1 · Atacarejo.",
    "optionalKey": "pave"
  },
  {
    "id": "item-52",
    "number": 52,
    "name": "Chocolate Meio Amargo (barras p/ Ganache)",
    "category": "Sobremesa (Pavê de Bis)",
    "quantity": "3 barras",
    "stop": "1 · Atacarejo",
    "base": 32.97,
    "note": "Parada de compra: 1 · Atacarejo.",
    "optionalKey": "pave"
  },
  {
    "id": "item-53",
    "number": 53,
    "name": "Chocolate Bis Lacta 100,8 g",
    "category": "Sobremesa (Pavê de Bis)",
    "quantity": "2 cx",
    "stop": "1 · Atacarejo",
    "base": 14.98,
    "note": "Parada de compra: 1 · Atacarejo.",
    "optionalKey": "pave"
  },
  {
    "id": "item-54",
    "number": 54,
    "name": "Biscoito Maizena 300–350 g",
    "category": "Sobremesa (Pavê de Bis)",
    "quantity": "1 pct",
    "stop": "1 · Atacarejo",
    "base": 4.7,
    "note": "Parada de compra: 1 · Atacarejo.",
    "optionalKey": "pave"
  },
  {
    "id": "item-55",
    "number": 55,
    "name": "Kit Despensa (Óleo 900 ml + Vinagre + Sal Ref. + Açúcar + Alho)",
    "category": "Despensa & Limpeza",
    "quantity": "1 kit básico",
    "stop": "1 · Atacarejo",
    "base": 29.97,
    "note": "Parada de compra: 1 · Atacarejo."
  },
  {
    "id": "item-56",
    "number": 56,
    "name": "Papel Toalha (3 rolos) + Guardanapos (4 pct c/ 50 un.)",
    "category": "Despensa & Limpeza",
    "quantity": "1 kit papel",
    "stop": "1 · Atacarejo",
    "base": 24.9,
    "note": "Parada de compra: 1 · Atacarejo."
  },
  {
    "id": "item-57",
    "number": 57,
    "name": "Papel Alumínio (2 rolos) + Filme PVC",
    "category": "Despensa & Limpeza",
    "quantity": "1 kit cozinha",
    "stop": "1 · Atacarejo",
    "base": 17.9,
    "note": "Parada de compra: 1 · Atacarejo."
  },
  {
    "id": "item-58",
    "number": 58,
    "name": "Sacos de Lixo Reforçados 100 L (2 pct) + Detergente (2) + Esponja",
    "category": "Despensa & Limpeza",
    "quantity": "1 kit limpeza",
    "stop": "1 · Atacarejo",
    "base": 38.4,
    "note": "Parada de compra: 1 · Atacarejo."
  },
  {
    "id": "item-59",
    "number": 59,
    "name": "Papel Higiênico Folha Dupla (Fardo 16 rolos — 5 dias / 12 pess.)",
    "category": "Despensa & Limpeza",
    "quantity": "1 fardo (16 un.)",
    "stop": "1 · Atacarejo",
    "base": 24.4,
    "note": "Parada de compra: 1 · Atacarejo."
  }
];

  const MEALS = [
    { date:'30/12', day:'Quarta · chegada', title:'Hot dog', tags:['3 kg de salsicha','30 pães','Molho de tomate','Batata palha'], optional:['Purê de batata','Milho verde'], note:'Refeição prática para a chegada. Purê e milho são adicionais revisáveis.' },
    { date:'31/12', day:'Quinta · virada', title:'Café simples + churrasco (almoço e jantar)', tags:['Pão de forma','Requeijão e margarina','Leite, café e sucos','Maminha + fraldinha','Bananinha','Picanha e ancho','Panceta e linguiças','Coração + queijo coalho','Arroz, farofa e vinagrete'], optional:['Pão de queijo'], note:'Vinagrete dimensionado para 7 pessoas. Dois turnos de churrasco.' },
    { date:'01/01', day:'Sexta · ano novo', title:'Café simples + churrasco (almoço e jantar)', tags:['Pão de forma','Baby beef / chorizo','Picanha e ancho','Fraldinha','Tulipas de frango','Medalhão de frango','Queijo coalho','Vinagrete'], optional:['Pavê de Bis','Molhos de churrasco'], note:'Dois turnos de churrasco. Pavê e molhos dependem da votação do grupo.' },
    { date:'02/01', day:'Sábado', title:'Café simples + strogonoff + hambúrguer', tags:['Café simples','3 kg de frango','6 cremes de leite','Arroz e batata palha','24 hambúrgueres','24 pães','32 fatias de cheddar','Salada'], optional:[], note:'Strogonoff sem champignon.' },
    { date:'03/01', day:'Domingo · saída', title:'Café reforçado até 12h/13h', tags:['Sobras de pão de forma','Requeijão','Leite e café','Sucos'], optional:['Último 1 kg de pão de queijo'], note:'Aproveitamento das sobras dos dias anteriores.' }
  ];

  const state = {
    view:'overview', scenario:'base', category:'Todos', search:'', voteFilter:'pending',
    optionalSelected:{},
    name:'', user:null, group:null, items:[], suggestions:[], votes:[], comments:[], members:[], expenses:[], checks:{},
    ownerId:null, localOwnerName:null, cloud:false, channel:null, busy:false, expensesReady:false,
    pendingInvite:''
  };

  const INVITE_STORAGE_KEY = 'chacara-pending-invite';
  const DISPLAY_STORAGE_KEY = 'chacara-pending-display-name';
  const inviteFromUrl = new URLSearchParams(window.location.search).get('invite');
  state.pendingInvite = inviteFromUrl || sessionStorage.getItem(INVITE_STORAGE_KEY) || '';
  if (inviteFromUrl) {
    sessionStorage.setItem(INVITE_STORAGE_KEY, inviteFromUrl);
    const cleanUrl = new URL(window.location.href);
    cleanUrl.searchParams.delete('invite');
    history.replaceState({}, '', cleanUrl.pathname + cleanUrl.hash);
  }

  function clearPendingInvite() {
    state.pendingInvite = '';
    sessionStorage.removeItem(INVITE_STORAGE_KEY);
    sessionStorage.removeItem(DISPLAY_STORAGE_KEY);
    const field = $('#invite-code');
    if (field) field.value = '';
    const authField = $('#auth-invite-code');
    if (authField) authField.value = '';
  }

  function normalizeInviteToken(value) {
    const raw = String(value || '').trim();
    if (/^[a-f0-9]{64}$/i.test(raw)) return raw;
    try {
      const parsed = new URL(raw);
      const token = parsed.searchParams.get('invite') || '';
      return /^[a-f0-9]{64}$/i.test(token) ? token : '';
    } catch (_) { return ''; }
  }

  function setPendingInvite(token) {
    state.pendingInvite = normalizeInviteToken(token);
    if (state.pendingInvite) sessionStorage.setItem(INVITE_STORAGE_KEY, state.pendingInvite);
    else sessionStorage.removeItem(INVITE_STORAGE_KEY);
  }

  function inviteLink(token) {
    const url = new URL(window.location.href);
    url.search = '';
    url.hash = '';
    url.searchParams.set('invite', token);
    return url.toString();
  }

  let toastTimer;
  function money(value) {
    if (value === null || value === undefined || Number.isNaN(Number(value))) return 'A cotar';
    return Number(value).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
  }
  function safe(value) {
    return String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  }
  function round(value) { return Math.round((Number(value) + Number.EPSILON) * 100) / 100; }
  function id() { return (window.crypto?.randomUUID?.() || `id-${Date.now()}-${Math.random().toString(36).slice(2)}`); }
  function showToast(message) {
    const el = $('#toast'); el.textContent = message; el.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }
  function showModal(name) { $(`#${name}`).hidden = false; }
  function closeModals(forceProfileSetup = false) {
    $$('.modal-backdrop').forEach(m => {
      if (m.id !== 'profile-setup-modal' || forceProfileSetup) m.hidden = true;
    });
  }
  function setConnection(text, online=false) {
    const el = $('#connection-status');
    if (el) { el.innerHTML = `<i></i>${safe(text)}`; el.classList.toggle('online',online); }
    const footer = $('#footer-mode');
    if (footer) footer.textContent = state.cloud ? 'Dados sincronizados pelo Supabase' : 'Modo demonstração · dados locais';
  }
  function canParticipate() { return !state.cloud || Boolean(state.user && state.user.is_anonymous === false); }
  function isOwner() { return state.cloud ? Boolean(canParticipate() && state.user && state.group?.owner_id === state.user.id) : Boolean(state.name && state.localOwnerName === state.name); }
  function countVotes(suggestionId) {
    const votes = state.votes.filter(v => v.suggestion_id === suggestionId);
    return { up:votes.filter(v => Number(v.value) > 0).length, down:votes.filter(v => Number(v.value) < 0).length,
      mine:votes.find(v => v.user_id === state.user?.id || (!state.cloud && v.user_name === state.name))?.value || 0 };
  }
  function optionalFor(key) { return state.optionalSelected[key] !== false; }
  function optionalGroups() {
    const groups = new Map();
    allActiveItems().filter(item => item.optional_key || item.optionalKey).forEach(item => {
      const key = item.optional_key || item.optionalKey;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(item);
      if (!(key in state.optionalSelected)) state.optionalSelected[key] = true;
    });
    return [...groups.entries()].map(([key,items]) => ({
      key, items,
      name: items.find(item => item.optional_name)?.optional_name || key.split(/[-_]+/).map(part => part.charAt(0).toLocaleUpperCase('pt-BR') + part.slice(1)).join(' '),
      detail: items.map(item => item.name + (item.quantity ? ' · ' + item.quantity : '')).join(' + ')
    }));
  }
  function itemPrice(item, scenario=state.scenario) {
    const key = scenario === 'economic' ? 'price_economic' : scenario === 'premium' ? 'price_premium' : 'price_base';
    const legacyKey = scenario === 'economic' ? 'economic' : scenario === 'premium' ? 'premium' : 'base';
    const value = item[key] ?? item[legacyKey];
    if (value !== null && value !== undefined && value !== '') return Number(value);
    const base = item.price_base ?? item.base;
    if (base === null || base === undefined || base === '') return null;
    // Cotação unitária recebida é do cenário Base. Os outros cenários são estimativas proporcionais ao total do relatório.
    const factor = scenario === 'economic' ? SCENARIOS.economic.referenceTotal / SCENARIOS.base.referenceTotal : scenario === 'premium' ? SCENARIOS.premium.referenceTotal / SCENARIOS.base.referenceTotal : 1;
    return Number(base) * factor;
  }
  function adaptSeedItem(item) {
    return { ...item, is_active:true, purchased:false, price_economic:item.economic ?? null, price_base:item.base ?? null, price_premium:item.premium ?? null, optional_key:item.optionalKey || null, is_shopping_item:true };
  }
  function allActiveItems() { return state.items.filter(item => item.is_active !== false); }
  function groupPeople() {
    const configured = Number(state.group?.people ?? 12);
    return Number.isFinite(configured) && configured > 0 ? Math.max(1, Math.floor(configured)) : 12;
  }
  function budgetParts(scenario=state.scenario) {
    const restKey = scenario === 'economic' ? 'rest_economic' : scenario === 'premium' ? 'rest_premium' : 'rest_base';
    // O catálogo atual contém preços individuais para os 59 itens; saldo legado não deve ser somado novamente.
    const restValue = Number(state.group?.[restKey] ?? 0);
    const rest = Number.isFinite(restValue) ? restValue : 0;
    const items = allActiveItems();
    const core = items.filter(i => !i.optional_key && !i.optionalKey).reduce((sum,i) => sum + (itemPrice(i,scenario) || 0),0);
    // O impacto dos adicionais é calculado pela mesma fonte usada nos controles,
    // evitando divergência entre a seleção visual e os itens individuais da lista.
    const groups = optionalGroups();
    const optional = groups.filter(group => optionalFor(group.key)).reduce((sum,group) => sum + group.items.reduce((subtotal,item) => subtotal + (itemPrice(item,scenario) || 0),0),0);
    const total = round(rest + core + optional);
    const selectedCount = groups.filter(group => optionalFor(group.key)).length;
    const people = groupPeople();
    return {rest,core,optional,total,essential:round(rest+core),perPerson:round(total/people),people,selectedCount};
  }
  function loadDemo() {
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(STORE_KEY) || '{}'); } catch (_) { saved = {}; }
    state.items = saved.items || SEED_ITEMS.map(adaptSeedItem);
    state.suggestions = saved.suggestions || [];
    state.votes = saved.votes || [];
    state.comments = saved.comments || [];
    state.members = saved.members || [];
    state.expenses = saved.expenses || [];
    state.name = saved.name || '';
    state.localOwnerName = saved.localOwnerName || '';
    state.checks = saved.checks || {};
    state.group = { id:'demo-group', name:'Réveillon na chácara', slug, people:12, rest_economic:0, rest_base:0, rest_premium:0 };
    state.cloud = false;
    state.expensesReady = true;
  }
  function saveDemo() {
    if (state.cloud) return;
    localStorage.setItem(STORE_KEY, JSON.stringify({items:state.items,suggestions:state.suggestions,votes:state.votes,comments:state.comments,members:state.members,expenses:state.expenses,name:state.name,localOwnerName:state.localOwnerName,checks:state.checks}));
  }

  async function startCloud() {
    setConnection('Conectando...');
    const {data:{session},error} = await client.auth.getSession();
    if (error) throw error;
    state.user = session?.user || null;
    state.cloud = true;
    if (!state.user) {
      setConnection('Aguardando entrada');
      if ($('#invite-code')) { $('#invite-code').value = state.pendingInvite; $('#invite-code').required = true; }
      showModal('name-modal');
      return;
    }

    let {data:group,error:groupError} = await client.from('groups').select('*').eq('slug',slug).maybeSingle();
    if (groupError) throw groupError;

    if (group) {
      state.group = group;
      const {data:member,error:memberError} = await client.from('group_members').select('*').eq('group_id',group.id).eq('user_id',state.user.id).maybeSingle();
      if (memberError) throw memberError;
      if (member) {
        clearPendingInvite(); state.name = member.display_name;
        await loadCloudData(); listenForUpdates(); setConnection('Sincronizado',true); renderAll(); return;
      }
    }
    showProfileSetup();
    return;
  }

  async function redeemInvite(displayName, token) {
    const cleanName = String(displayName || '').trim();
    const cleanToken = normalizeInviteToken(token);
    if (!cleanName || cleanName.length > 28) throw new Error('Informe um apelido com até 28 caracteres.');
    if (!/^[a-f0-9]{64}$/i.test(cleanToken)) throw new Error('Cole um link ou código de convite válido.');
    const {error} = await client.rpc('redeem_group_invite', {
      p_slug: slug,
      p_token: cleanToken,
      p_display_name: cleanName
    });
    if (error) throw new Error(/invalid|expired|revoked|used/i.test(error.message) ? 'Este convite é inválido, expirou, foi revogado ou já atingiu o limite de usos.' : error.message);
    clearPendingInvite();
  }

  async function enterGroup(displayName) {
    state.busy = true;
    try {
      if (state.cloud) {
        if (!state.user) {
          const {data,error} = await client.auth.signInAnonymously();
          if (error) throw error;
          state.user = data.user;
        }
        const token = normalizeInviteToken(state.pendingInvite || $('#invite-code')?.value || '');
        if (token) setPendingInvite(token);

        let group = state.group;
        if (!group) {
          const result = await client.from('groups').select('*').eq('slug',slug).maybeSingle();
          if (result.error) throw result.error;
          group = result.data;
        }
        let member = null;
        if (group) {
          const result = await client.from('group_members').select('*').eq('group_id',group.id).eq('user_id',state.user.id).maybeSingle();
          if (result.error) throw result.error;
          member = result.data;
        }
        if (member) {
          if (!state.user.is_anonymous && member.display_name !== displayName) {
            const {error} = await client.from('group_members').update({display_name:displayName,updated_at:new Date().toISOString()}).eq('group_id',group.id).eq('user_id',state.user.id);
            if (error) throw error;
          }
          state.group = group;
          state.name = displayName;
          clearPendingInvite();
        } else {
          if (!token) throw new Error('Para entrar neste grupo, use um convite enviado pelo organizador.');
          sessionStorage.setItem(DISPLAY_STORAGE_KEY, displayName);
          await redeemInvite(displayName, token);
          const result = await client.from('groups').select('*').eq('slug',slug).single();
          if (result.error) throw result.error;
          state.group = result.data;
          state.name = displayName;
        }
        await loadCloudData();
        listenForUpdates();
        setConnection('Sincronizado',true);
      } else {
        state.name = displayName;
        if (!state.localOwnerName) state.localOwnerName = displayName;
        if (!state.members.some(m => m.display_name === displayName)) state.members.push({display_name:displayName});
        saveDemo();
      }
      closeModals(); renderAll(); showToast(`Bem-vindo(a), ${displayName}!`);
    } catch (error) {
      showToast(error.message || 'Não foi possível entrar.');
    } finally { state.busy = false; }
  }

  async function loadCloudData() {
    const gid = state.group.id;
    const [items,suggestions,votes,comments,members,checks,expenses] = await Promise.all([
      client.from('items').select('*').eq('group_id',gid).order('created_at'),
      client.from('suggestions').select('*').eq('group_id',gid).order('created_at',{ascending:false}),
      client.from('votes').select('*').eq('group_id',gid),
      client.from('comments').select('*').eq('group_id',gid).order('created_at'),
      client.from('group_members').select('*').eq('group_id',gid).order('joined_at'),
      client.from('shopping_checks').select('*').eq('group_id',gid),
      client.from('expenses').select('*').eq('group_id',gid).order('expense_date',{ascending:false}).order('created_at',{ascending:false})
    ]);
    for (const result of [items,suggestions,votes,comments,members,checks]) if (result.error) throw result.error;
    if (expenses.error) {
      const message = expenses.error.message || '';
      const missingTable = ['42P01','PGRST205'].includes(expenses.error.code) ||
        /could not find the table|relation .*expenses.* does not exist/i.test(message);
      if (!missingTable) throw expenses.error;
      state.expenses = [];
      state.expensesReady = false;
    } else {
      state.expenses = expenses.data || [];
      state.expensesReady = true;
    }
    state.items = items.data || []; state.suggestions = suggestions.data || []; state.votes = votes.data || [];
    state.comments = comments.data || []; state.members = members.data || [];
    state.checks = Object.fromEntries((checks.data || []).map(c => [c.item_id,c.checked]));
  }

  function listenForUpdates() {
    if (!state.cloud || state.channel) return;
    state.channel = client.channel(`group-${state.group.id}`)
      .on('postgres_changes',{event:'*',schema:'public',table:'items',filter:`group_id=eq.${state.group.id}`},() => refreshCloud())
      .on('postgres_changes',{event:'*',schema:'public',table:'suggestions',filter:`group_id=eq.${state.group.id}`},() => refreshCloud())
      .on('postgres_changes',{event:'*',schema:'public',table:'votes',filter:`group_id=eq.${state.group.id}`},() => refreshCloud())
      .on('postgres_changes',{event:'*',schema:'public',table:'comments',filter:`group_id=eq.${state.group.id}`},() => refreshCloud())
      .on('postgres_changes',{event:'*',schema:'public',table:'shopping_checks',filter:`group_id=eq.${state.group.id}`},() => refreshCloud())
      .on('postgres_changes',{event:'*',schema:'public',table:'expenses',filter:`group_id=eq.${state.group.id}`},() => refreshCloud())
      .on('postgres_changes',{event:'*',schema:'public',table:'group_members',filter:`group_id=eq.${state.group.id}`},() => refreshCloud())
      .on('postgres_changes',{event:'*',schema:'public',table:'groups',filter:`id=eq.${state.group.id}`},() => refreshCloud())
      .subscribe();
  }
  let refreshQueued = false;
  async function refreshCloud() {
    if (refreshQueued) return; refreshQueued = true;
    setTimeout(async () => { try { await loadCloudData(); renderAll(); } catch (e) { console.error(e); } finally { refreshQueued=false; } },250);
  }

  function renderAll() {
    renderBudget(); renderOptionalList(); renderShopping(); renderMeals(); renderMeatSummary(); renderVotes(); renderExpenses(); renderMetrics(); renderProfile();
  }

  function renderExpenses() {
    const expenses = [...(state.expenses || [])].sort((a,b) =>
      String(b.expense_date || '').localeCompare(String(a.expense_date || '')) ||
      String(b.created_at || '').localeCompare(String(a.created_at || ''))
    );
    const common = expenses.filter(e => e.expense_type === 'common').reduce((sum,e) => sum + Number(e.amount || 0),0);
    const alcohol = expenses.filter(e => e.expense_type === 'alcohol').reduce((sum,e) => sum + Number(e.amount || 0),0);
    const total = common + alcohol;
    const people = Math.max(1, Number(state.group?.people) || 12);
    const setupNeeded = state.cloud && !state.expensesReady;
    $('#add-expense-button').hidden = !canParticipate();
    $('#add-expense-button').disabled = setupNeeded || !canParticipate();
    $('#add-expense-button').title = !canParticipate() ? 'Crie uma conta para lançar gastos.' : setupNeeded ? 'Ative primeiro a tabela de gastos no Supabase.' : 'Lançar um novo gasto';
    $('#expense-summary').innerHTML = `
      <article class="expense-summary-card"><span>Custo comum</span><strong>${money(common)}</strong><small>${money(common / people)} por pessoa · ${people} pessoas</small></article>
      <article class="expense-summary-card"><span>Bebidas alcoólicas</span><strong>${money(alcohol)}</strong><small>Categoria separada do custo comum</small></article>
      <article class="expense-summary-card expense-summary-total"><span>Total de gastos lançados</span><strong>${money(total)}</strong><small>${expenses.length} ${expenses.length === 1 ? 'lançamento' : 'lançamentos'}</small></article>
    `;
    $('#expense-list').innerHTML = setupNeeded ? '<div class="empty-state expense-empty">A tela está pronta, mas falta ativar a tabela de gastos no Supabase. Execute o arquivo <b>supabase/expenses.sql</b> no SQL Editor do projeto e recarregue esta página.</div>' : expenses.length ? expenses.map(expense => {
      const isAlcohol = expense.expense_type === 'alcohol';
      const member = state.members.find(m => m.user_id === expense.created_by)?.display_name || expense.created_name || 'Participante';
      const date = expense.expense_date ? new Date(`${expense.expense_date}T12:00:00`).toLocaleDateString('pt-BR') : 'Data não informada';
      const canDelete = canParticipate() && (!state.cloud || isOwner() || expense.created_by === state.user?.id);
      return `
        <article class="expense-card">
          <div class="expense-card-main">
            <div class="expense-card-head"><h3>${safe(expense.description)}</h3><strong>${money(expense.amount)}</strong></div>
            <div class="expense-card-meta"><span class="expense-category ${isAlcohol ? 'alcohol' : 'common'}">${isAlcohol ? 'Bebidas alcoólicas' : 'Custo comum'}</span><span>${date}</span><span>Pago por: ${safe(expense.paid_by || 'Não informado')}</span><span>Lançado por: ${safe(member)}</span></div>
          </div>
          ${canDelete ? `<button class="expense-delete" type="button" data-delete-expense="${safe(expense.id)}" aria-label="Remover lançamento">Remover</button>` : ''}
        </article>`;
    }).join('') : '<div class="empty-state expense-empty">Ainda não há gastos lançados. Registre uma compra para começar o controle financeiro.</div>';
  }

  function renderMetrics() {
    const b = budgetParts();
    const people = groupPeople();
    const optionalGroupsCount = optionalGroups().length;
    $('#metric-total').textContent = money(b.total);
    $('#metric-person').textContent = money(b.perPerson);
    $('#metric-scenario-label').textContent = `${SCENARIOS[state.scenario].label} · ${b.selectedCount===optionalGroupsCount?'lista completa':b.selectedCount===0?'sem adicionais':`${b.selectedCount} adicionais`}`;
    $('#metric-optional').textContent = money(b.optional);
    $('#metric-people-count').textContent = `${people} ${people===1?'pessoa':'pessoas'}`;
    $('#metric-optional-blocks').textContent = `${b.selectedCount} de ${optionalGroupsCount} blocos incluídos`;
    $('#metric-optional-per-person').textContent = `${money(b.optional/people)} por pessoa`;
    $('#pending-count').textContent = state.suggestions.filter(s=>s.status==='pending').length;
    $('#vote-pending-small').textContent = state.suggestions.filter(s=>s.status==='pending').length;
    $('#vote-approved-small').textContent = state.suggestions.filter(s=>s.status==='approved').length;
    $('#member-count-small').textContent = Math.max(1,state.members.length);
    $('#last-updated').textContent = state.cloud ? 'Atualizado em tempo real para o grupo' : 'Valores do relatório consolidado';

    // A caixinha sugerida acompanha o orçamento-base e o número de pessoas do grupo.
    const baseBudget = budgetParts('base');
    const contribution = Math.ceil(baseBudget.perPerson / 20) * 20;
    const margin = round(contribution * people - baseBudget.total);
    const fundNote = $('#logistics-fund-note');
    if (fundNote) {
      fundNote.textContent = margin >= 0
        ? `Caixinha sugerida: ${money(contribution)} por pessoa (arredondada em múltiplos de R$ 20). Cobre o cenário base e deixa ${money(margin)} de margem para imprevistos; o saldo deve ser devolvido via Pix.`
        : `Caixinha sugerida: ${money(contribution)} por pessoa. Ainda faltariam ${money(Math.abs(margin))} para cobrir o cenário base.`;
    }
  }
  function renderOptionalList() {
    const groups = optionalGroups();
    $('#optional-list').innerHTML = groups.map(block => {
      const selected = optionalFor(block.key);
      const total = block.items.reduce((sum,item)=>sum+(itemPrice(item)||0),0);
      return '<div class="optional-row"><button class="toggle '+(selected?'on':'')+'" data-toggle-optional="'+safe(block.key)+'" aria-label="'+(selected?'Remover':'Incluir')+' '+safe(block.name)+'" aria-pressed="'+selected+'"></button><div class="optional-info"><b>'+safe(block.name)+'</b><small>'+safe(block.detail)+'</small></div><span class="optional-cost">'+money(total)+'</span></div>';
    }).join('') || '<div class="empty-state">Nenhum adicional opcional cadastrado.</div>';
  }

  function renderBudget() {
    const b = budgetParts();
    $$('.scenario-card').forEach(el => {
      el.classList.toggle('selected',el.dataset.scenario===state.scenario);
      const estimate = budgetParts(el.dataset.scenario);
      const total = $('strong',el);
      const perPerson = $('small',el);
      if (total) total.textContent = money(estimate.total);
      if (perPerson) perPerson.textContent = `${money(estimate.perPerson)} / pessoa`;
    });
    $('#essential-total').textContent = money(b.essential);
    $('#selected-optional-label').textContent = b.selectedCount + ' de ' + optionalGroups().length + ' blocos incluídos';
    $('#selected-optional-total').textContent = `+ ${money(b.optional)}`;
    $('#budget-total').textContent = money(b.total);
    $('#budget-per-person').textContent = `${money(b.perPerson)} por pessoa`;
    $('#optional-impact-value').innerHTML = `${money(b.optional/groupPeople())} <small>/ pessoa</small>`;
    renderOptionalList();
  }
  function renderMeatSummary() {
    const meatItems = allActiveItems().filter(item => /carnes do churrasco/i.test(item.category || ''));
    const parseKg = item => {
      const match = String(item.quantity || '').match(/([0-9]+(?:[,.][0-9]+)?)\s*kg/i);
      return match ? Number(match[1].replace(',','.')) : 0;
    };
    const groups = [
      {name:'Bovinos',key:'beef',test:item=>/bovin|picanha|ancho|entrec[oó]te|maminha|fraldinha|baby beef|chorizo|bananinha|costela|alcatra|cupim|fil[eé]|assado de tira/i.test(item.name||'')},
      {name:'Aves',key:'poultry',test:item=>/frango|tulipa|cora[cç][aã]o|asa de/i.test(item.name||'')},
      {name:'Suínos & linguiças',key:'pork',test:item=>/su[ií]n|panceta|lingui[cç]a|pernil|lombo|costelinha|bacon/i.test(item.name||'')}
    ];
    const classified = new Set();
    const totals = groups.map(group=>{const matched=meatItems.filter(item=>group.test(item));matched.forEach(item=>classified.add(item.id));return {...group,kg:matched.reduce((sum,item)=>sum+parseKg(item),0)};});
    const otherKg = meatItems.filter(item=>!classified.has(item.id)).reduce((sum,item)=>sum+parseKg(item),0);
    if(otherKg>0) totals.push({name:'Outros',key:'pork',kg:otherKg});
    const totalKg = meatItems.reduce((sum,item)=>sum+parseKg(item),0);
    const totalPrice = meatItems.reduce((sum,item)=>sum+(itemPrice(item)||0),0);
    const extras = allActiveItems().filter(item => /churrasco & brasa/i.test(item.category||'') && /queijo coalho|p[aã]o de alho/i.test(item.name||''));
    const pct = value => totalKg ? value/totalKg*100 : 0;
    const label = value => value.toLocaleString('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:1});
    $('#meat-heading').textContent = totalKg ? label(totalKg)+' kg na grelha' : 'Itens do churrasco';
    const metricMeat=$('#metric-meat-total');
    if(metricMeat) metricMeat.innerHTML = label(totalKg)+' <small>kg</small>';
    $('#meat-description').textContent = meatItems.length ? 'Composição calculada a partir dos itens ativos da lista de compras.' : 'Nenhuma carne cadastrada na categoria Carnes do Churrasco.';
    $('#meat-total-value').textContent = money(totalPrice);
    const premise=$('#meat-premise');
    if(premise) premise.textContent = label(totalKg)+' kg de carnes em '+meatItems.length+' itens cadastrados: '+totals.filter(group=>group.kg>0).map(group=>label(group.kg)+' kg '+group.name.toLocaleLowerCase('pt-BR')).join(', ')+'. Total calculado pela soma das quantidades dos itens da categoria Carnes do Churrasco.';
    $('#meat-composition').innerHTML = totals.filter(group=>group.kg>0).map(group =>
      '<div class="composition-item"><div class="composition-label"><span class="legend-dot '+group.key+'"></span><b>'+group.name+'</b><strong>'+label(group.kg)+' kg</strong></div><div class="composition-track"><span style="width:'+pct(group.kg).toFixed(1)+'%"></span></div><small>'+pct(group.kg).toLocaleString('pt-BR',{maximumFractionDigits:1})+'% do mix</small></div>'
    ).join('') || '<div class="empty-state">Cadastre carnes para visualizar a composição.</div>';
    $('#meat-extras').innerHTML = extras.map(item => '<span>'+safe(item.name)+': <b>'+safe(item.quantity||'Quantidade não informada')+'</b></span>').join('') || '<span>Nenhum acompanhamento de brasa cadastrado.</span>';
  }
  function isChecked(item) {
    if (item.already_acquired) return true;
    if (state.cloud) return Boolean(state.checks[item.id]);
    return Boolean(item.purchased || state.checks[item.id]);
  }
  function renderShopping() {
    const items = allActiveItems().filter(i => i.is_shopping_item !== false);
    const quantityButton=$('#new-quantity-request-button');
    if(quantityButton) quantityButton.hidden=!canParticipate();
    const checked = items.filter(isChecked).length;
    const pct = items.length ? Math.round(checked/items.length*100) : 0;
    $('#shopping-summary').innerHTML = `<strong>${checked} / ${items.length}</strong><span>itens marcados como comprados</span><div class="progress-track"><span style="width:${pct}%"></span></div><span>${pct}% concluído</span>`;
    const cats = ['Todos',...new Set(items.map(i=>i.category||'Outros'))];
    if (!cats.includes(state.category)) state.category='Todos';
    $('#category-filters').innerHTML = cats.map(c=>`<button class="filter-chip ${state.category===c?'active':''}" data-category="${safe(c)}">${safe(c)}</button>`).join('');
    const query = state.search.trim().toLocaleLowerCase('pt-BR');
    const filtered = items.filter(i => (state.category==='Todos'||i.category===state.category) && (!query || `${i.name} ${i.category} ${i.quantity} ${i.note||i.notes||''}`.toLocaleLowerCase('pt-BR').includes(query)));
    $('#shopping-list').innerHTML = filtered.length ? filtered.map(item => {
      const done=isChecked(item), price=itemPrice(item);
      const optional=item.optional_key||item.optionalKey;
      const meta=[item.quantity||'Quantidade a definir',item.category,item.stop?`Parada: ${item.stop}`:null].filter(Boolean).join(' · ');
      const priceText=item.already_acquired?'Fora do orçamento':price===null?'No saldo consolidado':money(price);
      const itemBadge=item.already_acquired?'<span class="item-badge">já comprado</span>':optional?'<span class="item-badge">opcional</span>':'';
      const editButton=canParticipate()
        ?`<button class="item-edit-button" type="button" data-edit-item="${safe(item.id)}" aria-label="Sugerir edição de ${safe(item.name)}" title="Editar item"><svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m14 5 5 5M4 20l4.2-.9L19 8.3a2.1 2.1 0 0 0-3-3L5.2 16.1 4 20Z"/></svg></button>`
        :'';
      return `<article class="shopping-item ${done?'checked':''}"><button class="check-box ${done?'checked':''}" ${item.already_acquired || !canParticipate()?'disabled':''} data-check-item="${safe(item.id)}" aria-label="Marcar ${safe(item.name)}" title="${canParticipate()?'Marcar como comprado':'Crie uma conta para alterar o checklist'}"></button><div class="item-main"><span class="item-name">${safe(item.name)} ${itemBadge}</span><span class="item-meta">${safe(meta)}${item.note||item.notes?` · ${safe(item.note||item.notes)}`:''}</span></div><div class="item-price"><b>${safe(priceText)}</b><small>${item.already_acquired?'comprado antes da viagem':price===null?'sem preço individual':(state.scenario==='base'?'cotação-base':'estimativa do cenário')}</small></div>${editButton}</article>`;
    }).join('') : `<div class="empty-state">Nenhum produto encontrado com esse filtro.</div>`;
  }
  function renderMeals() {
    $('#meal-preview').innerHTML = MEALS.slice(0,3).map(m=>`<div class="meal-preview-row"><div class="meal-date">${m.date}</div><div><b>${safe(m.title)}</b><small>${safe(m.day)}</small></div></div>`).join('');
    $('#meal-timeline').innerHTML = MEALS.map(m=>`<article class="meal-day"><div class="meal-day-date"><strong>${m.date}</strong><span>${safe(m.day)}</span></div><div class="meal-day-content"><h3>${safe(m.title)}</h3><div class="meal-tags">${m.tags.map(t=>`<span class="meal-tag">${safe(t)}</span>`).join('')}${m.optional.map(t=>`<span class="meal-tag optional"><span class="optional-dot" aria-hidden="true">●</span> ${safe(t)}</span>`).join('')}</div><p>${safe(m.note)}</p></div></article>`).join('');
  }
  function renderVotes() {
    const suggestions=state.suggestions;
    const pending=suggestions.filter(s=>s.status==='pending').length;
    const approved=suggestions.filter(s=>s.status==='approved').length;
    $('#vote-summary-grid').innerHTML = `<div class="vote-summary-card"><span>Em votação</span><b>${pending}</b></div><div class="vote-summary-card"><span>Aprovadas</span><b>${approved}</b></div><div class="vote-summary-card"><span>Participantes</span><b>${Math.max(1,state.members.length)}</b></div>`;
    $$('.vote-tab').forEach(el=>el.classList.toggle('active',el.dataset.voteFilter===state.voteFilter));
    const shown=suggestions.filter(s=>state.voteFilter==='all'||s.status===state.voteFilter);
    $('#suggestions-list').innerHTML=shown.length?shown.map(s=>{
      const tally=countVotes(s.id); const status=s.status||'pending';
      const quantityChange=s.kind==='edit'&&Boolean(s.target_name)&&s.title===s.target_name&&Boolean(String(s.quantity||'').trim());
      const kindLabel=quantityChange?'Alterar quantidade':({add:'Adicionar item',remove:'Remover item',edit:'Alterar item'}[s.kind]||'Sugestão');
      const member=state.members.find(m=>m.user_id===s.created_by)?.display_name || s.created_name || 'Participante';
      const date=s.created_at?new Date(s.created_at).toLocaleDateString('pt-BR'):'agora';
      const cs=state.comments.filter(c=>c.suggestion_id===s.id);
      const details=s.details||'';
      const target=s.target_name||state.items.find(i=>i.id===s.item_id)?.name;
      const quantityMeta=s.quantity?(quantityChange?` · nova quantidade: ${safe(s.quantity)}`:` · ${safe(s.quantity)}`):'';
      const actionButtons=status==='pending'&&canParticipate()
        ?`<div class="owner-actions"><button class="approve-button" data-decide="approved" data-suggestion="${safe(s.id)}">Aprovar</button>${isOwner()? `<button class="reject-button" data-decide="rejected" data-suggestion="${safe(s.id)}">Recusar</button>`:''}</div>`
        :'';
      return `<article class="suggestion-card" data-suggestion-card="${safe(s.id)}"><div class="suggestion-head"><div><span class="suggestion-type">${kindLabel}${target?` · ${safe(target)}`:''}</span><h3>${safe(s.title)}</h3></div><span class="status-pill status-${status}">${status==='pending'?'Em votação':status==='approved'?'Aprovada':'Não aprovada'}</span></div><p>${safe(details||'Sem justificativa adicional.')}</p><div class="suggestion-meta">Por ${safe(member)} · ${date}${quantityMeta}${s.proposed_price!==null&&s.proposed_price!==undefined?(quantityChange?` · novo preço total ${money(s.proposed_price)}`:` · impacto estimado ${money(s.proposed_price)}`):''}</div><div class="suggestion-footer"><div class="vote-buttons">${status==='pending'&&canParticipate()?`<button class="vote-button ${tally.mine>0?'active':''}" data-vote="1" data-suggestion="${safe(s.id)}">Apoio</button><button class="vote-button negative ${tally.mine<0?'active':''}" data-vote="-1" data-suggestion="${safe(s.id)}">Contra</button>`:''}<span class="vote-count">${tally.up} a favor · ${tally.down} contra</span></div>${actionButtons}</div><details class="discussion"><summary>Comentários (${cs.length})</summary><div class="discussion-body">${cs.map(c=>`<p><b>${safe(c.display_name||'Participante')}:</b> ${safe(c.body)}</p>`).join('')}${canParticipate()? `<form class="comment-form" data-comment-form="${safe(s.id)}"><input name="comment" maxlength="300" required placeholder="Comentar nesta proposta..."><button type="submit">Enviar</button></form>` : '<p class="visitor-readonly-note">Entre com uma conta para comentar.</p>'}</div></details></article>`;
    }).join(''):`<div class="no-suggestions">${state.voteFilter==='pending'?'Ainda não há propostas em votação. Seja o primeiro a sugerir uma ideia!':'Não há propostas nesta categoria.'}</div>`;
    $('#pending-count').textContent=pending;
    $('#target-item').innerHTML=allActiveItems().map(i=>`<option value="${safe(i.id)}">${safe(i.name)}</option>`).join('');
  }
  function renderProfile() {
    $('#avatar-initial').textContent=(state.name||'V').trim().charAt(0).toUpperCase();
    $('#profile-name-heading').textContent=state.name||'Participante';
    $('#profile-role').textContent=isOwner()?'Organizador do planejamento.':canParticipate()?'Participante com permissão para interagir.':'Visitante · somente leitura.';
    $('#profile-account').textContent=state.user?.is_anonymous?'Acesso como visitante · sessão deste dispositivo':(state.user?.email?`Conta: ${state.user.email}`:'');
    const admin=$('#admin-tools'); admin.hidden=false;
    if(isOwner()) {
      admin.innerHTML = `<div class="admin-divider"></div><b>Organização</b>
        <p>Gerencie convites individuais. O código completo só aparece no momento da criação.</p>
        <form id="invite-create-form" class="invite-create-form">
          <label class="field-label" for="invite-valid-days">Validade</label>
          <select id="invite-valid-days"><option value="1">1 dia</option><option value="3">3 dias</option><option value="7" selected>7 dias</option><option value="14">14 dias</option><option value="30">30 dias</option></select>
          <label class="field-label" for="invite-max-uses">Limite de usos</label>
          <select id="invite-max-uses"><option value="1" selected>Uso único</option><option value="2">2 usos</option><option value="5">5 usos</option><option value="10">10 usos</option><option value="20">20 usos</option></select>
          <button class="button button-dark full-button" type="submit">Gerar convite</button>
        </form>
        <div id="invite-created-result" class="invite-created-result" hidden></div>
        <div class="invite-list-heading"><b>Convites emitidos</b><button type="button" class="text-button" id="refresh-invites-button">Atualizar</button></div>
        <div id="invite-list" class="invite-list"><small>Carregando convites...</small></div>`;
    } else if(!canParticipate()) admin.innerHTML='<div class="admin-divider"></div><b>Acesso de visitante</b><p>Você pode consultar todo o planejamento. Para criar propostas, votar, comentar, marcar compras ou lançar gastos, entre com uma conta.</p><button class="button button-dark full-button" id="upgrade-account-button" style="margin-top:10px">Criar conta para participar</button>';
    else if(state.cloud&&!state.group?.owner_id) admin.innerHTML='<div class="admin-divider"></div><b>Organização ainda sem responsável</b><p>Quem assumir primeiro poderá aprovar ou recusar propostas. Faça isso antes de compartilhar o link.</p><button class="button button-dark full-button" id="claim-owner-button" style="margin-top:10px">Assumir organização</button>';
    else admin.hidden=true;
    $('#new-suggestion-button').hidden=!canParticipate();
    $('#new-suggestion-from-list').hidden=!canParticipate();
    $('#change-name-button').hidden=!canParticipate();
    $('#signout-button').textContent=state.cloud?'Sair da conta':'Trocar participante';
  }


  function openExpenseModal() {
    if(!canParticipate()){showToast('Crie uma conta para lançar gastos.');return;}
    $('#expense-form').reset();
    $('#expense-date').value = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0,10);
    $('#expense-paid-by').value = state.name || '';
    showModal('expense-modal');
  }
  async function submitExpense(form) {
    if(!canParticipate()){showToast('Visitantes podem apenas visualizar os gastos.');return;}
    const description = $('#expense-description').value.trim();
    const amount = Number($('#expense-amount').value);
    const expenseType = $('#expense-type').value;
    const expenseDate = $('#expense-date').value;
    const paidBy = $('#expense-paid-by').value.trim() || state.name || 'Participante';
    if (!description) { showToast('Informe a descrição do gasto.'); return; }
    if (!Number.isFinite(amount) || amount <= 0) { showToast('Informe um valor maior que zero.'); return; }
    if (!['common','alcohol'].includes(expenseType)) { showToast('Selecione a categoria do gasto.'); return; }
    if (!expenseDate) { showToast('Informe a data da compra.'); return; }
    const expense = {
      id:id(), group_id:state.group?.id, description, amount:round(amount), expense_type:expenseType,
      expense_date:expenseDate, paid_by:paidBy, created_by:state.user?.id || null,
      created_name:state.name || 'Participante', created_at:new Date().toISOString()
    };
    try {
      if (state.cloud) {
        const {error} = await client.from('expenses').insert(expense);
        if (error) throw error;
        await loadCloudData();
      } else {
        state.expenses.push(expense);
        saveDemo();
      }
      closeModals(); form.reset(); renderAll(); showToast('Gasto lançado com sucesso.');
    } catch (error) {
      showToast(error.message || 'Não foi possível lançar o gasto.');
    }
  }
  async function deleteExpense(expenseId) {
    if(!canParticipate()){showToast('Visitantes podem apenas visualizar os gastos.');return;}
    const expense = state.expenses.find(e => e.id === expenseId);
    if (!expense) return;
    if (state.cloud && !isOwner() && expense.created_by !== state.user?.id) {
      showToast('Você só pode remover os lançamentos que criou.'); return;
    }
    if (!window.confirm('Remover este lançamento de gasto?')) return;
    try {
      if (state.cloud) {
        const {data,error} = await client.from('expenses').delete().eq('id',expenseId).eq('group_id',state.group.id).select('id').maybeSingle();
        if (error) throw error;
        if (!data) throw new Error('O lançamento não foi removido. Verifique sua permissão.');
        await loadCloudData();
      } else {
        state.expenses = state.expenses.filter(e => e.id !== expenseId);
        saveDemo();
      }
      renderAll(); showToast('Lançamento removido.');
    } catch (error) {
      showToast(error.message || 'Não foi possível remover o lançamento.');
    }
  }

  async function toggleChecked(itemId) {
    if(!canParticipate()){showToast('Crie uma conta para alterar o checklist.');return;}
    const item=state.items.find(i=>i.id===itemId); if(!item||item.already_acquired)return;
    const next=!isChecked(item);
    try {
      if(state.cloud){
        const {error}=await client.from('shopping_checks').upsert({group_id:state.group.id,item_id:itemId,checked:next,checked_by:state.user.id,updated_at:new Date().toISOString()},{onConflict:'group_id,item_id'});
        if(error)throw error; state.checks[itemId]=next;
      }else{state.checks[itemId]=next;item.purchased=next;saveDemo();}
      renderShopping(); showToast(next?'Item marcado como comprado.':'Item voltou para a lista.');
    }catch(e){showToast(e.message||'Não foi possível atualizar.');}
  }
  function syncSuggestionFormState(refreshTitle=false) {
    const kind=$('#suggestion-kind').value;
    const quantityMode=kind==='quantity';
    const targetId=$('#target-item').value;
    const target=kind==='add'?null:state.items.find(item=>String(item.id)===String(targetId));
    const categorySelect=$('#suggestion-category');
    const categoryField=$('#suggestion-category-field');
    const categoryHint=$('#suggestion-category-hint');
    const titleField=$('#suggestion-title-field');
    const titleInput=$('#suggestion-title');
    const quantityInput=$('#suggestion-quantity');
    const quantityField=quantityInput.closest('.form-field');
    const quantityLabel=$('#suggestion-quantity-label');
    const currentQuantity=$('#suggestion-current-quantity');
    const priceField=$('#suggestion-price-field');
    const priceHint=$('#suggestion-price-hint');
    const priceHintText=$('#suggestion-price-hint small');
    const priceInput=$('#suggestion-price');
    const priceLabel=$('#suggestion-price-label');
    const currentPrice=$('#suggestion-current-price');

    $('#target-item-field').hidden=kind==='add';
    titleField.hidden=quantityMode;
    titleInput.readOnly=quantityMode;
    titleInput.placeholder=kind==='remove'
      ?'Confirme o item que deseja remover'
      :kind==='edit'?'Nome ou descrição atualizada':'Ex.: incluir pão francês no café';

    if(target && kind!=='add'){
      if(kind==='edit'){
        const originalCategory=String(target.category||'Outro');
        let categoryOption=[...categorySelect.options].find(option=>option.value===originalCategory);
        if(!categoryOption){
          categoryOption=document.createElement('option');
          categoryOption.value=originalCategory;
          categoryOption.textContent=originalCategory;
          categorySelect.append(categoryOption);
        }
        categorySelect.value=originalCategory;
      }
      if(refreshTitle||quantityMode) titleInput.value=target.name||'';
      if(refreshTitle&&kind==='edit') quantityInput.value=target.quantity||'';
    }
    categoryField.hidden=kind==='remove'||quantityMode;
    categorySelect.disabled=kind!=='add';
    if(categoryHint){
      categoryHint.hidden=kind!=='edit';
      categoryHint.textContent=kind==='edit'
        ?`A categoria original será mantida: ${target?.category||'Outro'}.`
        :'';
    }
    quantityLabel.textContent=quantityMode?'Nova quantidade':'Quantidade (opcional)';
    quantityInput.required=quantityMode;
    quantityInput.placeholder=quantityMode?'Ex.: 5 kg / 4 pacotes':'Ex.: 2 pacotes / 1,5 kg';
    currentQuantity.hidden=!quantityMode||!target;
    currentQuantity.textContent=quantityMode&&target
      ?`Quantidade atual: ${target.quantity||'não informada'}`
      :'';
    quantityField.classList.toggle('full',quantityMode);
    priceField.hidden=kind==='remove';
    priceHint.hidden=kind==='remove';
    priceInput.required=quantityMode;
    priceInput.min=quantityMode?'0.01':'0';
    priceInput.placeholder=quantityMode?'Informe o novo preço total':'Opcional';
    priceLabel.textContent=quantityMode?'Novo preço total da compra (R$)':'Impacto estimado (R$)';
    currentPrice.hidden=!quantityMode||!target;
    currentPrice.textContent=quantityMode&&target
      ?`Preço atual no cenário base: ${money(itemPrice(target,'base'))}`
      :'';
    priceHintText.textContent=quantityMode
      ?'Informe o valor total para a nova quantidade, e não o preço por unidade.'
      :'Informe o valor total estimado do item. Deixe em branco para manter o preço atual.';
    if(refreshTitle&&quantityMode) priceInput.value='';
    return target;
  }

  async function submitSuggestion(form) {
    if(!canParticipate()){showToast('Crie uma conta para enviar propostas.');return;}
    if(form.dataset.submitting==='true') return;

    const formKind=$('#suggestion-kind').value;
    const isQuantityRequest=formKind==='quantity';
    const kind=isQuantityRequest?'edit':formKind;
    if(!['add','remove','edit'].includes(kind)){showToast('Selecione um tipo de proposta válido.');return;}
    const targetId=formKind==='add'?null:$('#target-item').value;
    const target=formKind==='add'?null:state.items.find(item=>String(item.id)===String(targetId));
    const title=isQuantityRequest?(target?.name||''):$('#suggestion-title').value.trim();
    const details=$('#suggestion-details').value.trim();
    const quantity=$('#suggestion-quantity').value.trim();
    const category=kind==='edit'?(target?.category||'Outro'):$('#suggestion-category').value;
    const priceRaw=$('#suggestion-price').value.trim();
    const proposedPrice=priceRaw===''?null:Number(priceRaw);

    if(!title){showToast(isQuantityRequest?'Selecione um produto para alterar a quantidade.':'Dê um título à proposta.');return;}
    if(kind!=='add'&&!target){showToast('Escolha um item existente na lista.');return;}
    if(kind!=='add'&&!targetId){showToast('Selecione o produto que deseja alterar.');return;}
    if(isQuantityRequest&&!quantity){showToast('Informe a nova quantidade desejada.');return;}
    if(isQuantityRequest&&(!priceRaw||!Number.isFinite(proposedPrice)||proposedPrice<=0)){
      showToast('Informe o novo preço total para a quantidade solicitada.');
      return;
    }

    const suggestion={
      id:id(),
      group_id:state.group?.id,
      kind,
      item_id:kind==='add'?null:target.id,
      target_name:kind==='add'?null:target.name,
      title,
      details,
      quantity,
      item_number:target?.item_number??null,
      purchase_stop:target?.purchase_stop??target?.stop??null,
      category,
      proposed_price:Number.isFinite(proposedPrice)?proposedPrice:null,
      status:'pending',
      created_name:state.name,
      created_by:state.user?.id||null,
      created_at:new Date().toISOString()
    };

    const submit=form.querySelector('button[type="submit"]');
    form.dataset.submitting='true';
    if(submit) submit.disabled=true;
    try{
      if(state.cloud){
        const {error}=await client.from('suggestions').insert(suggestion);
        if(error)throw error;
        await loadCloudData();
      }else{
        state.suggestions.unshift(suggestion);
        saveDemo();
      }
      closeModals();
      form.reset();
      state.view='votes';
      state.voteFilter='pending';
      renderAll();
      syncSuggestionFormState();
      switchView('votes');
      showToast(isQuantityRequest?'Pedido de alteração de quantidade enviado!':kind==='edit'?'Alteração enviada para votação!':kind==='remove'?'Remoção enviada para votação!':'Proposta publicada para votação!');
    }catch(e){
      showToast(e.message||'Não foi possível enviar a proposta.');
    }finally{
      delete form.dataset.submitting;
      if(submit) submit.disabled=false;
    }
  }
  async function castVote(suggestionId,value){
    if(!canParticipate()){showToast('Crie uma conta para votar.');return;}
    const existing=state.votes.find(v=>v.suggestion_id===suggestionId&&(state.cloud?v.user_id===state.user.id:v.user_name===state.name));
    try{
      if(state.cloud){
        const {error}=await client.from('votes').upsert({group_id:state.group.id,suggestion_id:suggestionId,user_id:state.user.id,value},{onConflict:'suggestion_id,user_id'});
        if(error)throw error; await loadCloudData();
      }else{
        if(existing)existing.value=value;
        else state.votes.push({id:id(),suggestion_id:suggestionId,user_name:state.name,value});
        saveDemo();
      }
      renderVotes();renderMetrics();showToast(value>0?'Voto de apoio registrado.':'Voto contra registrado.');
    }catch(e){showToast(e.message||'Não foi possível votar.');}
  }
  const decisionsInFlight=new Set();
  async function decideSuggestion(suggestionId,status){
    if(!canParticipate()||!['approved','rejected'].includes(status)||(status==='rejected'&&!isOwner())||decisionsInFlight.has(suggestionId))return;
    const suggestion=state.suggestions.find(s=>s.id===suggestionId);
    if(!suggestion||suggestion.status!=='pending')return;
    decisionsInFlight.add(suggestionId);
    try{
      if(state.cloud){
        const {data,error}=await client.rpc('decide_group_suggestion',{
          p_suggestion_id:suggestionId,
          p_status:status
        });
        if(error)throw error;
        if(data!==true)throw new Error('A decisão não foi confirmada. Atualize a lista e tente novamente.');
        await loadCloudData();
      }else{
        if(status==='approved')applyApprovedLocal(suggestion);
        suggestion.status=status;
        saveDemo();
      }
      state.voteFilter=status;
      renderAll();
      showToast(status==='approved'?'Proposta aprovada e lista atualizada.':'Proposta recusada.');
    }catch(e){
      showToast(e.message||'Não foi possível concluir a decisão.');
    }finally{
      decisionsInFlight.delete(suggestionId);
    }
  }

  async function applyApprovedCloud(s){
    if(s.kind==='add'){
      const newItem={
        id:`proposal-${s.id}`,
        group_id:state.group.id,
        name:s.title,
        category:s.category||'Outro',
        quantity:s.quantity||'A definir',
        item_number:s.item_number??null,
        purchase_stop:s.purchase_stop??null,
        price_economic:s.proposed_price,
        price_base:s.proposed_price,
        price_premium:s.proposed_price,
        optional_key:null,
        is_active:true,
        is_shopping_item:true,
        note:s.details||'Item adicionado por sugestão do grupo.'
      };
      // Identificador determinístico torna a aprovação idempotente: repetir a ação
      // para a mesma proposta não cria uma segunda linha em public.items.
      const {error}=await client.from('items').upsert(newItem,{onConflict:'id',ignoreDuplicates:true});
      if(error)throw error;
      return;
    }

    if(!s.item_id)throw new Error('A proposta não está vinculada a um produto da lista. Nenhum item novo foi criado.');

    if(s.kind==='remove'){
      const {data,error}=await client.from('items')
        .update({is_active:false})
        .eq('id',s.item_id).eq('group_id',state.group.id)
        .select('id').maybeSingle();
      if(error)throw error;
      if(!data)throw new Error('O produto original não foi encontrado. Nenhum produto foi duplicado.');
      return;
    }

    if(s.kind==='edit'){
      // Busca a categoria no registro original para preservar o grupo do produto,
      // inclusive categorias especiais como "Bebidas já compradas".
      const {data:original,error:lookupError}=await client.from('items')
        .select('id,category')
        .eq('id',s.item_id).eq('group_id',state.group.id)
        .maybeSingle();
      if(lookupError)throw lookupError;
      if(!original)throw new Error('O produto original não foi encontrado. A edição foi cancelada sem criar outro produto.');

      const changes={
        name:s.title,
        category:original.category||s.category||'Outro'
      };
      if(s.quantity)changes.quantity=s.quantity;
      if(s.proposed_price!==null&&s.proposed_price!==undefined){
        changes.price_economic=s.proposed_price;
        changes.price_base=s.proposed_price;
        changes.price_premium=s.proposed_price;
      }
      // Edição é exclusivamente UPDATE pelo ID original. Nunca faz INSERT/UPSERT.
      const {data:updated,error}=await client.from('items')
        .update(changes)
        .eq('id',s.item_id).eq('group_id',state.group.id)
        .select('id').maybeSingle();
      if(error)throw error;
      if(!updated)throw new Error('Não foi possível atualizar o produto original.');
      return;
    }

    throw new Error('Tipo de proposta desconhecido.');
  }

  function applyApprovedLocal(s){
    if(s.kind==='add'){
      const newId=`proposal-${s.id}`;
      if(!state.items.some(item=>item.id===newId)){
        state.items.push({
          id:newId,name:s.title,category:s.category||'Outro',
          quantity:s.quantity||'A definir',
          price_economic:s.proposed_price,price_base:s.proposed_price,price_premium:s.proposed_price,
          item_number:s.item_number??null,purchase_stop:s.purchase_stop??null,
          is_active:true,is_shopping_item:true,
          note:s.details||'Item adicionado por sugestão do grupo.'
        });
      }
      return;
    }
    const item=state.items.find(i=>String(i.id)===String(s.item_id));
    if(!item)throw new Error('O produto original não foi encontrado. Nenhum produto novo foi criado.');
    if(s.kind==='remove'){
      item.is_active=false;
      return;
    }
    if(s.kind==='edit'){
      item.name=s.title;
      item.category=item.category||s.category||'Outro';
      if(s.quantity)item.quantity=s.quantity;
      if(s.proposed_price!==null&&s.proposed_price!==undefined){
        item.price_economic=item.price_base=item.price_premium=s.proposed_price;
      }
      return;
    }
    throw new Error('Tipo de proposta desconhecido.');
  }
  async function addComment(suggestionId,textValue){
    if(!canParticipate()){showToast('Crie uma conta para comentar.');return;}
    const body=textValue.trim();if(!body)return;
    try{
      if(state.cloud){const {error}=await client.from('comments').insert({id:id(),group_id:state.group.id,suggestion_id:suggestionId,user_id:state.user.id,display_name:state.name,body});if(error)throw error;await loadCloudData();}
      else{state.comments.push({id:id(),suggestion_id:suggestionId,display_name:state.name,body});saveDemo();}
      renderVotes();showToast('Comentário enviado.');
    }catch(e){showToast(e.message||'Não foi possível comentar.');}
  }
  async function claimOwner(){
    if(!canParticipate()){showToast('Somente contas cadastradas podem assumir a organização.');return;}
    try{
      if(state.cloud){const {data,error}=await client.rpc('claim_group_owner',{p_slug:slug});if(error)throw error;if(!data)throw new Error('A organização já foi assumida por outra pessoa.');await refreshGroup();}
      else{state.localOwnerName=state.name;saveDemo();}
      renderAll();showToast('Você agora é o organizador do grupo.');
    }catch(e){showToast(e.message||'Não foi possível assumir a organização.');}
  }
  async function loadGroupInvites() {
    const list = $('#invite-list');
    if (!list || !isOwner()) return;
    list.innerHTML = '<small>Carregando convites...</small>';
    try {
      const {data,error} = await client.rpc('list_group_invites',{p_group_id:state.group.id});
      if (error) throw error;
      const rows = data || [];
      list.innerHTML = rows.length ? rows.map(invite => {
        const expired = new Date(invite.expires_at) <= new Date();
        const revoked = Boolean(invite.revoked_at);
        const usedUp = Number(invite.uses) >= Number(invite.max_uses);
        const status = revoked ? 'Revogado' : expired ? 'Expirado' : usedUp ? 'Esgotado' : 'Ativo';
        const canRevoke = !revoked && !expired && !usedUp;
        return `<div class="invite-row"><div><b>${status}</b><small>${new Date(invite.created_at).toLocaleDateString('pt-BR')} · ${Number(invite.uses)}/${Number(invite.max_uses)} usos · vence em ${new Date(invite.expires_at).toLocaleDateString('pt-BR')}</small></div>${canRevoke ? `<button type="button" class="text-button invite-revoke" data-revoke-invite="${safe(invite.invite_id)}">Revogar</button>` : ''}</div>`;
      }).join('') : '<small>Nenhum convite criado ainda.</small>';
    } catch (error) {
      list.innerHTML = '<small>Não foi possível carregar os convites. Confira se a migração administrativa foi executada.</small>';
      console.error('Falha ao carregar convites:',error);
    }
  }

  async function createGroupInvite(event) {
    event.preventDefault();
    if (!isOwner()) return;
    const button = $('#invite-create-form button[type="submit"]');
    button.disabled = true;
    try {
      const validDays = Number($('#invite-valid-days').value);
      const maxUses = Number($('#invite-max-uses').value);
      const {data,error} = await client.rpc('create_group_invite',{
        p_group_id:state.group.id,p_valid_days:validDays,p_max_uses:maxUses
      });
      if (error) throw error;
      const link = inviteLink(data);
      const result = $('#invite-created-result');
      result.hidden = false;
      result.innerHTML = `<b>Convite criado!</b><p>Este link contém o código secreto. Copie e envie individualmente.</p><input id="created-invite-link" readonly value="${safe(link)}"><button type="button" class="button button-outline full-button" id="copy-invite-link">Copiar link</button>`;
      await loadGroupInvites();
      showToast('Convite criado. Guarde o link: ele não será exibido novamente.');
    } catch (error) {
      showToast(error.message || 'Não foi possível criar o convite.');
    } finally { button.disabled = false; }
  }

  async function revokeGroupInvite(inviteId) {
    if (!isOwner()) return;
    try {
      const {data,error} = await client.rpc('revoke_group_invite',{p_invite_id:inviteId});
      if (error) throw error;
      if (!data) throw new Error('O convite não foi revogado. Talvez já esteja inativo.');
      await loadGroupInvites();
      showToast('Convite revogado.');
    } catch (error) { showToast(error.message || 'Não foi possível revogar o convite.'); }
  }

  async function refreshGroup(){const {data,error}=await client.from('groups').select('*').eq('slug',slug).single();if(error)throw error;state.group=data;}

  function switchView(view, options={}){
    state.view=view;
    if (options.category) state.category=options.category;
    $$('.view-panel').forEach(el=>el.classList.toggle('active',el.id===`view-${view}`));
    $$('.nav-link').forEach(el=>el.classList.toggle('active',el.dataset.view===view));
    if (view==='shopping') renderShopping();
    $('.main-nav').classList.remove('open');
    window.scrollTo({top:0,behavior:'smooth'});
  }
  function openSuggestion(kind='add'){
    if(!canParticipate()){showToast('Crie uma conta para enviar propostas.');return;}
    $('#suggestion-form').reset();
    $('#target-item').innerHTML=allActiveItems().filter(item=>item.is_shopping_item!==false).map(item=>`<option value="${safe(item.id)}">${safe(item.name)}</option>`).join('');
    $('#suggestion-kind').value=kind;
    if(kind!=='add'&&$('#target-item').options.length) $('#target-item').selectedIndex=0;
    syncSuggestionFormState(kind!=='add');
    $('#suggestion-title').readOnly=kind==='quantity';
    showModal('suggestion-modal');
  }
  function openItemEditSuggestion(itemId){
    if(!canParticipate()){showToast('Crie uma conta para sugerir alterações.');return;}
    const item=state.items.find(entry=>String(entry.id)===String(itemId)&&entry.is_active!==false);
    if(!item){showToast('Este produto não está mais disponível na lista.');return;}
    $('#suggestion-form').reset();
    $('#target-item').innerHTML=allActiveItems().filter(entry=>entry.is_shopping_item!==false).map(entry=>`<option value="${safe(entry.id)}">${safe(entry.name)}</option>`).join('');
    $('#target-item').value=String(item.id);
    $('#suggestion-kind').value='edit';
    syncSuggestionFormState(true);
    $('#suggestion-title').readOnly=false;
    $('#suggestion-title').focus();
    showModal('suggestion-modal');
  }

  // Tema claro/escuro com preferência persistida neste navegador.
  const THEME_KEY = 'chacara-theme';
  function applyTheme(theme){
    const dark = theme === 'dark';
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    const button = $('#theme-toggle');
    if(button){
      button.innerHTML = dark
        ? '<svg class="ui-icon theme-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></svg>'
        : '<svg class="ui-icon theme-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.2 15.1A8.5 8.5 0 0 1 8.9 3.8 8.7 8.7 0 1 0 20.2 15.1Z"/></svg>';
      button.setAttribute('aria-label', dark ? 'Ativar modo claro' : 'Ativar modo noturno');
      button.title = dark ? 'Ativar modo claro' : 'Ativar modo noturno';
    }
  }
  applyTheme(localStorage.getItem(THEME_KEY) || 'light');
  $('#theme-toggle')?.addEventListener('click',()=>{
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem(THEME_KEY,next);
    applyTheme(next);
  });

  let authMode = 'signup';
  function setAuthMode(mode) {
    authMode=mode; const signup=mode==='signup';
    $('#auth-title').textContent=signup?'Criar sua conta':'Entrar na sua conta';
    $('#auth-description').textContent=signup?'Cadastre seu e-mail e senha. Depois, você define seu apelido.':'Entre com o e-mail e a senha cadastrados.';
    $('#auth-submit').textContent=signup?'Criar conta':'Entrar';
    $('#auth-mode-toggle').textContent=signup?'Já tenho uma conta · Entrar':'Ainda não tenho conta · Criar conta';
  }
  function showProfileSetup() {
    $('#profile-display-name').value=''; $('#profile-invite-code').value=state.pendingInvite||'';
    $('#profile-invite-field').hidden=!!state.pendingInvite; $('#profile-invite-code').required=!state.pendingInvite;
    setConnection('Convite necessário'); showModal('profile-setup-modal');
  }
  async function completeProfileSetup(event) {
    event.preventDefault(); const name=$('#profile-display-name').value.trim();
    const token=normalizeInviteToken($('#profile-invite-code').value||state.pendingInvite||'');
    const submit=$('#profile-setup-submit');
    if(!name||name.length>28){showToast('Informe um apelido com até 28 caracteres.');return;}
    if(!token){showToast('Cole o link ou código de convite enviado pelo organizador.');return;}
    submit.disabled=true;
    try {
      setPendingInvite(token); await redeemInvite(name,token);
      const {data:group,error:groupError}=await client.from('groups').select('*').eq('slug',slug).single();
      if(groupError)throw groupError; state.group=group;
      const {data:member,error:memberError}=await client.from('group_members').select('*').eq('group_id',group.id).eq('user_id',state.user.id).single();
      if(memberError)throw memberError; state.name=member.display_name;
      await loadCloudData(); listenForUpdates(); setConnection('Sincronizado',true);
      closeModals(true);renderAll();showToast(`Bem-vindo(a), ${state.name}!`);
    } catch(error){showToast(error.message||'Não foi possível concluir sua entrada.');}
    finally{submit.disabled=false;}
  }
  async function signInWithGoogle() {
    if(!client){showToast('Autenticação indisponível no modo demonstração.');return;}
    try {
      if(state.user?.is_anonymous){const {error}=await client.auth.signOut();if(error)throw error;state.user=null;}
      const redirectTo=window.location.origin+window.location.pathname;
      const {error}=await client.auth.signInWithOAuth({provider:'google',options:{redirectTo}});
      if(error)throw error;
    } catch(error){showToast(error.message||'Não foi possível iniciar o login com Google.');}
  }
  async function submitAuth(event) {
    event.preventDefault();const email=$('#auth-email').value.trim(),password=$('#auth-password').value,submit=$('#auth-submit');submit.disabled=true;
    try {
      if(authMode==='signup'){
        if(state.user?.is_anonymous){const {error}=await client.auth.signOut();if(error)throw error;state.user=null;}
        const {data,error}=await client.auth.signUp({email,password});if(error)throw error;
        if(!data.session||!data.user)throw new Error('A conta foi criada, mas a confirmação por e-mail está ativa. Confirme o endereço e entre novamente.');
        state.user=data.user;state.cloud=true;closeModals();await startCloud();
      } else {
        const {data,error}=await client.auth.signInWithPassword({email,password});if(error)throw error;
        state.user=data.user;state.cloud=true;closeModals();await startCloud();
      }
    } catch(error){showToast(error.message||'Não foi possível autenticar.');}
    finally{submit.disabled=false;}
  }

  // Eventos
  $$('.nav-link').forEach(el=>el.addEventListener('click',()=>switchView(el.dataset.view)));
  $$('[data-go]').forEach(el=>el.addEventListener('click',()=>switchView(el.dataset.go,{category:el.dataset.categoryGo||undefined})));
  $('#add-expense-button').addEventListener('click',openExpenseModal);
  $('#expense-form').addEventListener('submit',e=>{e.preventDefault();submitExpense(e.currentTarget);});
  $('#expense-list').addEventListener('click',e=>{const btn=e.target.closest('[data-delete-expense]');if(btn)deleteExpense(btn.dataset.deleteExpense);});
  $('#scenario-grid').addEventListener('click',e=>{const btn=e.target.closest('[data-scenario]');if(!btn)return;state.scenario=btn.dataset.scenario;renderBudget();renderOptionalList();renderMetrics();renderShopping();renderMeatSummary();});
  $('#optional-list').addEventListener('click',e=>{const btn=e.target.closest('[data-toggle-optional]');if(!btn)return;const key=btn.dataset.toggleOptional;state.optionalSelected[key]=!optionalFor(key);renderBudget();renderOptionalList();renderMetrics();});
  $('#item-search').addEventListener('input',e=>{state.search=e.target.value;renderShopping();});
  $('#category-filters').addEventListener('click',e=>{const btn=e.target.closest('[data-category]');if(!btn)return;state.category=btn.dataset.category;renderShopping();});
  $('#shopping-list').addEventListener('click',e=>{
    const edit=e.target.closest('[data-edit-item]');
    if(edit){openItemEditSuggestion(edit.dataset.editItem);return;}
    const btn=e.target.closest('[data-check-item]');
    if(btn)toggleChecked(btn.dataset.checkItem);
  });
  $('#suggestions-list').addEventListener('click',e=>{
    const vote=e.target.closest('[data-vote]');if(vote){castVote(vote.dataset.suggestion,Number(vote.dataset.vote));return;}
    const decide=e.target.closest('[data-decide]');if(decide){decideSuggestion(decide.dataset.suggestion,decide.dataset.decide);return;}
  });
  $('#suggestions-list').addEventListener('submit',e=>{const form=e.target.closest('[data-comment-form]');if(!form)return;e.preventDefault();const input=$('input[name="comment"]',form);addComment(form.dataset.commentForm,input.value);input.value='';});
  $('#suggestion-kind').addEventListener('change',()=>syncSuggestionFormState(true));
  $('#target-item').addEventListener('change',()=>syncSuggestionFormState(true));
  $('#suggestion-form').addEventListener('submit',e=>{e.preventDefault();submitSuggestion(e.currentTarget);});
  $('#new-suggestion-button').addEventListener('click',()=>openSuggestion('add'));
  $('#new-suggestion-from-list').addEventListener('click',()=>openSuggestion('add'));
  $('#new-quantity-request-button').addEventListener('click',()=>openSuggestion('quantity'));
  $('#vote-tabs').addEventListener('click',e=>{const btn=e.target.closest('[data-vote-filter]');if(!btn)return;state.voteFilter=btn.dataset.voteFilter;renderVotes();});
  $('#share-button').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(location.href);showToast('Link copiado. Envie para o grupo!');}catch(_){showToast(location.href);}});
  $('#profile-button').addEventListener('click',()=>{renderProfile();showModal('profile-modal');if(isOwner())loadGroupInvites();});
  $('#profile-modal').addEventListener('click',e=>{
    if(e.target.id==='claim-owner-button')claimOwner();
    if(e.target.id==='upgrade-account-button'){setAuthMode('signup');$('#auth-form').reset();closeModals();showModal('auth-modal');}
    if(e.target.id==='refresh-invites-button')loadGroupInvites();
    if(e.target.id==='copy-invite-link'){
      const field=$('#created-invite-link');
      field?.select();
      if(field) navigator.clipboard.writeText(field.value).then(()=>showToast('Link copiado.')).catch(()=>showToast(field.value));
    }
    const revoke=e.target.closest('[data-revoke-invite]');
    if(revoke)revokeGroupInvite(revoke.dataset.revokeInvite);
  });
  $('#profile-modal').addEventListener('submit',e=>{if(e.target.id==='invite-create-form')createGroupInvite(e);});
  $('#change-name-button').addEventListener('click',()=>{closeModals();$('#display-name').value=state.name;$('#invite-code').value='';$('#invite-code').required=false;$('#visitor-invite-field').hidden=true;showModal('visitor-modal');});
  $('#signout-button').addEventListener('click',async()=>{
    closeModals();if(state.cloud){await client.auth.signOut();state.user=null;state.name='';state.channel?.unsubscribe();state.channel=null;showModal('name-modal');}
    else{state.name='';saveDemo();showModal('name-modal');}
  });
  $('#visitor-entry-button').addEventListener('click',()=>{
    $('#display-name').value='';$('#invite-code').value=state.pendingInvite||'';
    $('#visitor-invite-field').hidden=!!state.pendingInvite;$('#invite-code').required=!state.pendingInvite;
    closeModals();showModal('visitor-modal');
  });
  $('#visitor-back-button').addEventListener('click',()=>{closeModals();showModal('name-modal');});
  $('#visitor-form').addEventListener('submit',e=>{
    e.preventDefault();const name=$('#display-name').value.trim();
    const token=normalizeInviteToken($('#invite-code').value||state.pendingInvite||'');
    if(token)setPendingInvite(token);if(name)enterGroup(name);
  });
  $('#profile-setup-form').addEventListener('submit',completeProfileSetup);
  $('#create-account-button').addEventListener('click',()=>{setAuthMode('signup');$('#auth-form').reset();closeModals();showModal('auth-modal');});
  $('#auth-mode-toggle').addEventListener('click',()=>setAuthMode(authMode==='signup'?'login':'signup'));
  $('#auth-back-button').addEventListener('click',()=>{closeModals();showModal('name-modal');});
  $('#auth-form').addEventListener('submit',submitAuth);
  $('#google-login-from-name')?.addEventListener('click',signInWithGoogle);

  $('#mobile-menu').addEventListener('click',()=>$('.main-nav').classList.toggle('open'));
  $$('[data-close-modal]').forEach(el=>el.addEventListener('click',()=>{
    const modal=el.closest('.modal-backdrop');
    if(modal&&modal.id!=='profile-setup-modal') modal.hidden=true;
  }));
  $$('.modal-backdrop').forEach(el=>el.addEventListener('click',e=>{
    if(e.target===el&&el.id!=='name-modal'&&el.id!=='profile-setup-modal')closeModals();
  }));

  async function boot(){
    $$('.view-panel').forEach(el=>el.classList.remove('active'));
    $('#view-overview').classList.add('active');
    if(cloudEnabled){
      state.cloud=true;
      try{await startCloud();}
      catch(error){console.error('Falha ao conectar ao Supabase:',error);state.cloud=true;setConnection('Falha na conexão');renderProfile();showToast(error.message || 'Não foi possível conectar ao grupo.');showModal('name-modal');}
    }else{
      loadDemo();setConnection('Modo demonstração');renderAll();
      if(!state.name)showModal('name-modal');
    }
    $$('.scenario-card').forEach(el=>el.classList.toggle('selected',el.dataset.scenario===state.scenario));
  }

  window.addEventListener('error',e=>console.error('App error:',e.message));
  boot();
})();
