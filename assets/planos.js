/* =========================================================
   PLANOS E COMPRA
   Tudo que aparece na seção de Planos sai daqui.
   Troque os valores sem mexer no HTML.
   ========================================================= */
const CONFIG = {
  // "lista": os botões abrem a lista de espera (app ainda não está no ar)
  // "checkout": os botões levam para os links de pagamento do Asaas
  modoCompra: "lista",

  // Desconto mostrado no selo do plano anual, em %
  descontoAnual: 20,

  // WhatsApp com DDI e DDD, só números. Ex.: 5511912345678
  whatsapp: "55XXXXXXXXXXX",
  mensagemWhatsapp: "Olá! Vim pelo site da Máquina de Carrossel e quero saber sobre o plano Ilimitado.",

  planos: [
    {
      id: "plano1",
      nome: "NOME DO PLANO 1",
      publico: "Para empresa ou criador com 1 marca.",
      precoMensal: 0,      // valor cobrado no mensal, em reais
      precoAnualMes: 0,    // valor por mês no plano anual, em reais
      designSystems: 1,
      slidesMes: 0,
      recursos: [
        "RECURSO DO PLANO",
        "RECURSO DO PLANO",
        "RECURSO DO PLANO"
      ],
      checkoutMensal: "",  // link de assinatura mensal do Asaas
      checkoutAnual: "",   // link de assinatura anual do Asaas
      destaque: false
    },
    {
      id: "plano2",
      nome: "NOME DO PLANO 2",
      publico: "Para social media que cuida de algumas marcas.",
      precoMensal: 0,
      precoAnualMes: 0,
      designSystems: 0,
      slidesMes: 0,
      recursos: [
        "RECURSO DO PLANO",
        "RECURSO DO PLANO",
        "RECURSO DO PLANO",
        "RECURSO DO PLANO"
      ],
      checkoutMensal: "",
      checkoutAnual: "",
      destaque: true
    },
    {
      id: "plano3",
      nome: "NOME DO PLANO 3",
      publico: "Para agência com muitas marcas.",
      precoMensal: 0,
      precoAnualMes: 0,
      designSystems: 0,
      slidesMes: 0,
      recursos: [
        "RECURSO DO PLANO",
        "RECURSO DO PLANO",
        "RECURSO DO PLANO",
        "RECURSO DO PLANO"
      ],
      checkoutMensal: "",
      checkoutAnual: "",
      destaque: false
    }
  ],

  creditos: {
    checkout: ""           // link de pagamento avulso do Asaas para créditos
  }
};
window.CONFIG = CONFIG;
