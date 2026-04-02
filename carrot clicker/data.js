// data.js
const GAME_DATA = {
    buildings: [
        {
            id: 'cursor',
            name: 'Auto-Cursor',
            icon: '🖱️',
            baseCost: 15,
            baseCps: 0.1,
            desc: 'Clica automaticamente na cenoura para você.'
        },
        {
            id: 'fazenda',
            name: 'Fazenda de Cenoura',
            icon: '🚜',
            baseCost: 100,
            baseCps: 1,
            desc: 'Cultiva cenouras em escala artesanal.'
        },
        {
            id: 'coelho',
            name: 'Coelho Trabalhador',
            icon: '🐰',
            baseCost: 1100,
            baseCps: 8,
            desc: 'Um coelho treinado para plantar e colher intensamente.'
        },
        {
            id: 'fabrica',
            name: 'Fábrica de Suco',
            icon: '🏭',
            baseCost: 12000,
            baseCps: 47,
            desc: 'Extrai o máximo de sabor (e cenouras) usando maquinário pesado.'
        },
        {
            id: 'laboratorio',
            name: 'Lab. de Mutação',
            icon: '🧪',
            baseCost: 130000,
            baseCps: 260,
            desc: 'Mistura DNA de cenoura com cenouras maiores para criar super cenouras.'
        },
        {
            id: 'portal',
            name: 'Portal Dimensional',
            icon: '🌀',
            baseCost: 1400000,
            baseCps: 1400,
            desc: 'Abre fendas para a Dimensão Cenoural e rouba as safras deles.'
        },
        {
            id: 'deus',
            name: 'Deus da Cenoura',
            icon: '👑',
            baseCost: 20000000,
            baseCps: 7800,
            desc: 'Um ser onipotente que materializa cenouras pela força do pensamento.'
        }
    ],

    upgrades: [
        // Click Upgrades
        { id: 'u_click_1', name: 'Dedo Calejado', icon: '☝️', cost: 100, type: 'click', multiplier: 2, desc: 'Cliques ficam 2x mais fortes.', reqType: 'clicks', reqAmount: 100 },
        { id: 'u_click_2', name: 'Mouse Gamer', icon: '🖱️', cost: 500, type: 'click', multiplier: 2, desc: 'Luzes RGB fazem o clique 2x mais potente.', reqType: 'clicks', reqAmount: 500 },
        
        // Building Upgrades
        { id: 'u_cursor_1', name: 'Cliques Lubrificados', icon: '🛢️', cost: 100, type: 'building', target: 'cursor', multiplier: 2, desc: 'Cursores são 2x mais eficientes.', reqType: 'building', reqTarget: 'cursor', reqAmount: 10 },
        { id: 'u_farm_1', name: 'Adubo Premium', icon: '💩', cost: 1000, type: 'building', target: 'fazenda', multiplier: 2, desc: 'Fazendas produzem 2x mais.', reqType: 'building', reqTarget: 'fazenda', reqAmount: 10 },
        { id: 'u_rabbit_1', name: 'Cenoura com Ritalina', icon: '💊', cost: 11000, type: 'building', target: 'coelho', multiplier: 2, desc: 'Coelhos trabalham 2x mais rápido.', reqType: 'building', reqTarget: 'coelho', reqAmount: 10 },
        
        // Global Upgrades
        { id: 'u_global_1', name: 'Sementes OG', icon: '🌱', cost: 50000, type: 'global', multiplier: 1.1, desc: 'Aumenta toda a produção em 10%.', reqType: 'bank', reqAmount: 10000 }
    ],

    achievements: [
        { id: 'a_click_1', name: 'Raiz do Sucesso', icon: '🎯', desc: 'Clique na cenoura 1 vez.', reqType: 'clicks', reqAmount: 1 },
        { id: 'a_click_100', name: 'Dedo Nervoso', icon: '⚡', desc: 'Clique 100 vezes.', reqType: 'clicks', reqAmount: 100 },
        { id: 'a_click_1000', name: 'Tendinite', icon: '🩹', desc: 'Clique 1.000 vezes.', reqType: 'clicks', reqAmount: 1000 },
        
        { id: 'a_bank_1k', name: 'Milionário (em lanches)', icon: '💰', desc: 'Tenha 1.000 cenouras totais produzidas.', reqType: 'produced', reqAmount: 1000 },
        { id: 'a_bank_1m', name: 'Magnata Laranja', icon: '🏦', desc: 'Tenha 1.000.000 de cenouras totais produzidas.', reqType: 'produced', reqAmount: 1000000 },
        
        { id: 'a_b_cursor', name: 'Automação Básica', icon: '🤖', desc: 'Compre 1 Cursor.', reqType: 'building', reqTarget: 'cursor', reqAmount: 1 },
        { id: 'a_b_rabbit', name: 'Coelho CEO', icon: '👔', desc: 'Compre 50 Coelhos.', reqType: 'building', reqTarget: 'coelho', reqAmount: 50 },
        { id: 'a_b_portal', name: 'Física Clássica E Interdimensional', icon: '🌌', desc: 'Compre 1 Portal.', reqType: 'building', reqTarget: 'portal', reqAmount: 1 },
    ],

    news: [
        "Bem-vindo ao Carrot Clicker!",
        "Especialistas afirmam: 'O consumo de cenouras aumentou em 400% inexplicavelmente.'",
        "Coelhos começam a se sindicalizar exigindo melhores sementes.",
        "Novo tipo de laranja é descoberto, e é uma cenoura.",
        "O mundo debate: Cenoura no bolo ou bolo na cenoura?",
        "Governo estuda trocar moeda nacional por cenouras.",
        "Crise galáctica resolvida com doação milionária de caroteno.",
        "Médicos alertam: Visão noturna excessiva reportada por jogadores."
    ]
};
