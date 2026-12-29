/* CONTEÚDO DO SITE: é só trocar os textos aqui.
   "exemplo: true" mostra a etiqueta Exemplo. Apague quando o item for real.
   As telas do sistema só aparecem quando "mostrarTelas" for true. */
const ZAP = 'https://wa.me/5518997337772?text=' + encodeURIComponent('Olá, Francisco! Vi o seu site e quero conhecer o sistema.');
const CONTEUDO = {
  sistema: {
    publico: { nome: 'Feito para o seu tipo de negócio',
      texto: 'Sistemas para a rotina de quem vende, distribui, atende ou fabrica.',
      lista: ['Lojas', 'Distribuidoras', 'Prestadores de serviços', 'Pequenos fabricantes'],
      fim: 'Francisco cuida do trabalho inteiro: entende o que a empresa precisa, planeja, desenvolve e implanta.' },
    nome: 'SIACWIN', sigla: 'Sistema Integrado de Automação Comercial para Windows',
    texto: 'É o sistema da Softway para o dia a dia das empresas. Em uma demonstração, você vê como ele funciona.',
    mostrarTelas: false, // troque para true quando as fotos das telas reais chegarem
    telas: [
      { nome: 'Caixa', texto: 'Registrar a venda e receber o pagamento.', linhas: [['Caderno universitário', 'R$ 24,90'], ['Caneta azul, 3 unidades', 'R$ 7,50'], ['Total da venda', 'R$ 32,40']] },
      { nome: 'Estoque', texto: 'Ver quanto resta de cada produto antes de faltar.', linhas: [['Caderno universitário', '48 un.'], ['Caneta azul', '210 un.'], ['Mochila escolar', '3 un., repor']] },
      { nome: 'Contas', texto: 'Acompanhar o que há para pagar e para receber.', linhas: [['A receber hoje', 'R$ 1.240,00'], ['A pagar hoje', 'R$ 680,00'], ['Diferença', 'R$ 560,00']] },
    ],
    cliente: { nome: 'Livraria Impérius', anos: 23,
      texto: 'A livraria, de Araçatuba, já usava o SIAC em 2000, na versão feita em Clipper. Depois migrou para o SIACWIN e continua com ele.' },
    novo: { nome: 'SIACWEB', sigla: 'Sistema Integrado de Automação Comercial para Web', etiqueta: 'Em desenvolvimento',
      texto: 'O próximo sistema da Softway é um ERP e vai reunir as áreas da empresa em um só lugar. Toque em cada parte para saber mais.',
      partes: [
        ['Compras', 'O que foi pedido aos fornecedores e o que já chegou.'],
        ['Estoque', 'O que entra, o que sai e quanto resta de cada produto.'],
        ['Caixa', 'O dinheiro que entra e sai no dia a dia da loja.'],
        ['Faturamento', 'As vendas que viram nota e cobrança.'],
        ['Contas a pagar', 'O que a empresa deve e quando vence.'],
        ['Contas a receber', 'O que os clientes devem e quando vence.'],
        ['Nota fiscal eletrônica', 'Integração com a NF-e, o documento digital da venda.'],
        ['SPED Fiscal', 'O arquivo digital com a apuração de ICMS e IPI.'],
        ['SPED Contribuições', 'O arquivo digital com a apuração de PIS e Cofins.'],
      ] },
  },
  projetos: [
    { nome: 'Compras e Licitações',
      problema: 'Uma licitação com 50 fornecedores e 300 produtos de cada um gerava 15.000 registros para julgar a melhor proposta. Abrir o processo levava 2 minutos.',
      feito: 'O sistema buscava sozinho dados que ninguém tinha pedido. Francisco mudou a busca para ser por demanda: cada tela traz os seus dados só quando é aberta.',
      resultado: 'O mesmo processo passou a abrir em segundos. Feito em Delphi.', demonstracao: true },
  ],
  linguagens: [
    { nome: 'Delphi', texto: 'A principal, usada em sistemas de empresas desde 2003, junto com o banco Firebird.' },
    { nome: 'JavaScript', texto: 'A linguagem da web, que também faz parte do trabalho dele.' },
    { nome: 'Bancos de dados', texto: 'Firebird, PostgreSQL, SQL Server e Oracle.' },
    { nome: 'Clipper', texto: 'Onde tudo começou: sistemas para lojas, de 2000 a 2002.' },
  ],
  trajetoria: [
    { nome: '2000 a 2002', texto: 'Project Software, desenvolvedor Clipper. Análise de requisitos e desenvolvimento de sistemas para lojas.' },
    { nome: '2003 a 2021', texto: 'Softway Sistemas, arquiteto de sistemas com Delphi e Firebird. Da análise de requisitos à implantação, para lojas, distribuidoras, prestadores de serviços e pequenos fabricantes. A empresa continua ativa.' },
    { nome: '2022 a 2026', texto: 'Grupo Assessor, desenvolvedor Delphi com Firebird. Manutenção dos sistemas de compras e licitações, controle de estoque, frotas, patrimônio e RH, com folha de pagamento, eSocial e controle de ponto.' },
    { nome: 'Formação', texto: 'Curso superior em Análise de Sistemas na FATEB, em Birigui.' },
    { nome: 'Fora da tela', texto: 'Vai à academia com frequência para dar “manutenção” ao corpo e manter a mente funcionando bem.' },
  ],
  contato: [
    { nome: 'WhatsApp', texto: '(18) 99733-7772', link: ZAP },
    { nome: 'E-mail', texto: 'franciscoborges@msn.com', link: 'mailto:franciscoborges@msn.com' },
    { nome: 'LinkedIn', texto: 'Francisco Augusto Borges', link: 'https://www.linkedin.com/in/francisco-augusto-borges-38b034300/' },
    { nome: 'GitHub', texto: 'SoftwaySistemas', link: 'https://github.com/SoftwaySistemas' },
  ],
};
