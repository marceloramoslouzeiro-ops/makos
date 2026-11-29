// Dados da barbearia exibidos no site.
// Este é o ÚNICO arquivo que precisa ser alterado quando a barbearia mudar
// preço, serviço, equipe, contato, endereço ou horário de funcionamento.
//
// ATENÇÃO: os dados abaixo vieram do protótipo do Figma Make e ainda NÃO foram
// confirmados pela barbearia (card BK-12). Itens com inconsistência conhecida:
//   - "São Paulo" no texto x telefone com DDD 62 e endereço no bairro Frei Eustáquio;
//   - nome "Makos" no site x "Markos" no nome do arquivo do Figma;
//   - equipe, fotos (banco de imagens Unsplash), "16+ anos", "3.200+ clientes" e "98%".

export const SHOP = {
  name: "Makos",
  fullName: "Makos Barbearia",
  tagline: "Est. 2008 — São Paulo, Brasil",
  about: "A barbearia de referência em São Paulo desde 2008. Tradição, técnica e estilo em cada atendimento.",
  phoneDisplay: "(62) 99132-3496",
  phoneE164: "+5562991323496",
  whatsapp: "5562991323496", // só números, com 55 e DDD, para o link wa.me
  instagram: "makosbarbearia",
  address: { street: "Av. Federal, Qd. 18 Lt. 01", district: "Bairro Frei Eustáquio" },
  stats: [
    ["16+", "Anos de mercado"],
    ["3.200+", "Clientes ativos"],
    ["98%", "Satisfação"],
  ] as [string, string][],
};

export type Service = { name: string; price: string; desc: string; duration: string };

export const SERVICES: Service[] = [
  { name: "Corte Clássico", price: "R$ 55", desc: "Tesoura e máquina com acabamento impecável. Lavagem e finalização inclusos.", duration: "45 min" },
  { name: "Barba Completa", price: "R$ 45", desc: "Modelagem com navalha quente, toalha quente e produtos premium para a pele.", duration: "30 min" },
  { name: "Combo Premium", price: "R$ 90", desc: "Corte + barba completa com hidratação facial e aromaterapia. A experiência completa.", duration: "75 min" },
  { name: "Degradê & Design", price: "R$ 65", desc: "Fade de alta precisão com design de risca e sobrancelha na navalha.", duration: "50 min" },
  { name: "Tratamento Capilar", price: "R$ 70", desc: "Hidratação profunda com produtos artesanais, massagem couro cabeludo incluída.", duration: "60 min" },
  { name: "Ritual Completo", price: "R$ 140", desc: "A experiência Makos integral: corte, barba, hidratação, sobrancelha e finalização.", duration: "120 min" },
];

export const TEAM = [
  { name: "Carlos Makos", role: "Fundador & Master Barber", exp: "18 anos de experiência", img: "https://images.unsplash.com/photo-1605497788044-5a32c7078486?w=400&h=500&fit=crop&auto=format" },
  { name: "Rafael Souza", role: "Barber Especialista", exp: "12 anos de experiência", img: "https://images.unsplash.com/photo-1647140655214-e4a2d914971f?w=400&h=500&fit=crop&auto=format" },
  { name: "Diego Alves", role: "Barber & Designer", exp: "8 anos de experiência", img: "https://images.unsplash.com/photo-1657105052497-f996284ffff8?w=400&h=500&fit=crop&auto=format" },
];

export const GALLERY = [
  { img: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=600&h=700&fit=crop&auto=format", label: "Corte Clássico" },
  { img: "https://images.unsplash.com/photo-1635273051937-a0ddef9573b6?w=600&h=400&fit=crop&auto=format", label: "Barba Artesanal" },
  { img: "https://images.unsplash.com/photo-1524230616393-d6229fcd2eff?w=600&h=400&fit=crop&auto=format", label: "Ferramentas Premium" },
  { img: "https://images.unsplash.com/photo-1593702275687-f8b402bf1fb5?w=600&h=700&fit=crop&auto=format", label: "Degradê Moderno" },
  { img: "https://images.unsplash.com/photo-1549271568-e87e07c5406b?w=600&h=400&fit=crop&auto=format", label: "Arte & Precisão" },
  { img: "https://images.unsplash.com/photo-1572663459735-75425e957ab9?w=600&h=400&fit=crop&auto=format", label: "Nosso Espaço" },
];

export const HERO_IMAGE = "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=1600&h=1200&fit=crop&auto=format";

// Expediente por dia da semana (0 = domingo). A tabela "Horário de funcionamento"
// e a validação dos horários do agendamento usam esta mesma lista.
export const OPENING: Record<number, { open: string; close: string; label: string }> = {
  0: { open: "09:00", close: "16:00", label: "domingo" },
  1: { open: "09:00", close: "21:00", label: "segunda" },
  2: { open: "09:00", close: "21:00", label: "terça" },
  3: { open: "09:00", close: "21:00", label: "quarta" },
  4: { open: "09:00", close: "21:00", label: "quinta" },
  5: { open: "09:00", close: "21:00", label: "sexta" },
  6: { open: "08:00", close: "20:00", label: "sábado" },
};

export const HOURS = [
  { day: "Segunda – Sexta", time: `${OPENING[1].open} – ${OPENING[1].close}` },
  { day: "Sábado", time: `${OPENING[6].open} – ${OPENING[6].close}` },
  { day: "Domingo", time: `${OPENING[0].open} – ${OPENING[0].close}` },
];

// Horários oferecidos no agendamento (o almoço, 12:00, fica de fora)
export const TIMES = ["09:00", "10:00", "11:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00"];
