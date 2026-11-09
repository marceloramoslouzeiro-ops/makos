import { useState } from "react";

const NAV_LINKS = ["Serviços", "Equipe", "Galeria", "Agendamento", "Contato"];

const SERVICES = [
  {
    name: "Corte Clássico",
    price: "R$ 55",
    desc: "Tesoura e máquina com acabamento impecável. Lavagem e finalização inclusos.",
    duration: "45 min",
  },
  {
    name: "Barba Completa",
    price: "R$ 45",
    desc: "Modelagem com navalha quente, toalha quente e produtos premium para a pele.",
    duration: "30 min",
  },
  {
    name: "Combo Premium",
    price: "R$ 90",
    desc: "Corte + barba completa com hidratação facial e aromaterapia. A experiência completa.",
    duration: "75 min",
  },
  {
    name: "Degradê & Design",
    price: "R$ 65",
    desc: "Fade de alta precisão com design de risca e sobrancelha na navalha.",
    duration: "50 min",
  },
  {
    name: "Tratamento Capilar",
    price: "R$ 70",
    desc: "Hidratação profunda com produtos artesanais, massagem couro cabeludo incluída.",
    duration: "60 min",
  },
  {
    name: "Ritual Completo",
    price: "R$ 140",
    desc: "A experiência Makos integral: corte, barba, hidratação, sobrancelha e finalização.",
    duration: "120 min",
  },
];

const TEAM = [
  {
    name: "Carlos Makos",
    role: "Fundador & Master Barber",
    exp: "18 anos de experiência",
    img: "https://images.unsplash.com/photo-1605497788044-5a32c7078486?w=400&h=500&fit=crop&auto=format",
  },
  {
    name: "Rafael Souza",
    role: "Barber Especialista",
    exp: "12 anos de experiência",
    img: "https://images.unsplash.com/photo-1647140655214-e4a2d914971f?w=400&h=500&fit=crop&auto=format",
  },
  {
    name: "Diego Alves",
    role: "Barber & Designer",
    exp: "8 anos de experiência",
    img: "https://images.unsplash.com/photo-1657105052497-f996284ffff8?w=400&h=500&fit=crop&auto=format",
  },
];

const GALLERY = [
  { img: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=600&h=700&fit=crop&auto=format", label: "Corte Clássico" },
  { img: "https://images.unsplash.com/photo-1635273051937-a0ddef9573b6?w=600&h=400&fit=crop&auto=format", label: "Barba Artesanal" },
  { img: "https://images.unsplash.com/photo-1524230616393-d6229fcd2eff?w=600&h=400&fit=crop&auto=format", label: "Ferramentas Premium" },
  { img: "https://images.unsplash.com/photo-1593702275687-f8b402bf1fb5?w=600&h=700&fit=crop&auto=format", label: "Degradê Moderno" },
  { img: "https://images.unsplash.com/photo-1549271568-e87e07c5406b?w=600&h=400&fit=crop&auto=format", label: "Arte & Precisão" },
  { img: "https://images.unsplash.com/photo-1572663459735-75425e957ab9?w=600&h=400&fit=crop&auto=format", label: "Nosso Espaço" },
];

const HOURS = [
  { day: "Segunda – Sexta", time: "09:00 – 21:00" },
  { day: "Sábado", time: "08:00 – 20:00" },
  { day: "Domingo", time: "09:00 – 16:00" },
];

const TIMES = ["09:00", "10:00", "11:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00"];

// Expediente por dia da semana (0 = domingo), igual à tabela HOURS
const OPENING: Record<number, { open: string; close: string; label: string }> = {
  0: { open: "09:00", close: "16:00", label: "domingo" },
  1: { open: "09:00", close: "21:00", label: "segunda" },
  2: { open: "09:00", close: "21:00", label: "terça" },
  3: { open: "09:00", close: "21:00", label: "quarta" },
  4: { open: "09:00", close: "21:00", label: "quinta" },
  5: { open: "09:00", close: "21:00", label: "sexta" },
  6: { open: "08:00", close: "20:00", label: "sábado" },
};

const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

const durationOf = (serviceName: string) => {
  const s = SERVICES.find((x) => x.name === serviceName);
  return s ? parseInt(s.duration, 10) : 0;
};

const pad = (n: number) => String(n).padStart(2, "0");

const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

// "2026-11-10" -> Date local (sem deslocamento de fuso)
const parseISO = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
};

const phoneDigits = (v: string) => v.replace(/\D/g, "").slice(0, 11);

const maskPhone = (v: string) => {
  const d = phoneDigits(v);
  if (d.length <= 2) return d.length ? `(${d}` : "";
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
};

// Motivo pelo qual o horário não pode ser marcado, ou null se pode
function timeProblem(dateISO: string, time: string, serviceName: string): string | null {
  if (!dateISO) return null;
  const day = OPENING[parseISO(dateISO).getDay()];
  const start = toMin(time);
  const end = start + durationOf(serviceName);
  if (start < toMin(day.open) || end > toMin(day.close)) {
    return `Esse horário não cabe no expediente de ${day.label} (${day.open} às ${day.close}).`;
  }
  if (dateISO === todayISO()) {
    const now = new Date();
    if (start <= now.getHours() * 60 + now.getMinutes()) return "Esse horário já passou. Escolha outro.";
  }
  return null;
}

const SHOP_WHATSAPP = "5562991323496"; // (62) 99132-3496, número do rodapé

const WEEKDAY = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];

const formatDate = (iso: string) => {
  const d = parseISO(iso);
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} (${WEEKDAY[d.getDay()]})`;
};

function buildMessage(name: string, phone: string, serviceName: string, dateISO: string, time: string) {
  const s = SERVICES.find((x) => x.name === serviceName);
  return [
    "Olá, Makos! Gostaria de agendar um horário:",
    `Serviço: ${serviceName}${s ? ` (${s.price}, ${s.duration})` : ""}`,
    `Data: ${formatDate(dateISO)}`,
    `Horário: ${time}`,
    `Nome: ${name.trim()}`,
    `WhatsApp: ${phone}`,
    "Pode confirmar?",
  ].join("\n");
}

type Errors = Partial<Record<"name" | "phone" | "service" | "date" | "time", string>>;

function FieldError({ msg, id }: { msg?: string; id: string }) {
  if (!msg) return null;
  return (
    <p id={id} role="alert" className="mt-2 text-xs text-[#e06c6c]">
      {msg}
    </p>
  );
}

const inputClass = (hasError: boolean) =>
  `w-full bg-[#111111] border ${hasError ? "border-[#e06c6c]" : "border-[#2a2520]"} text-[#f0ead6] px-4 py-3 text-sm focus:outline-none focus:border-[#c9a84c] transition-colors`;

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedService, setSelectedService] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [bookingName, setBookingName] = useState("");
  const [bookingPhone, setBookingPhone] = useState("");
  const [bookingDate, setBookingDate] = useState("");
  const [booked, setBooked] = useState(false);
  const [errors, setErrors] = useState<Errors>({});

  function validate(): Errors {
    const e: Errors = {};
    const words = bookingName.trim().split(/\s+/).filter((w) => w.length >= 2);
    if (!bookingName.trim()) e.name = "Informe seu nome.";
    else if (words.length < 2) e.name = "Informe nome e sobrenome.";

    const digits = phoneDigits(bookingPhone);
    if (!digits) e.phone = "Informe seu WhatsApp.";
    else if (digits.length !== 11) e.phone = "Informe o WhatsApp com DDD: 11 dígitos.";

    if (!selectedService) e.service = "Escolha um serviço.";

    if (!bookingDate) e.date = "Escolha uma data.";
    else if (bookingDate < todayISO()) e.date = "Escolha uma data a partir de hoje.";

    if (!selectedTime) e.time = "Escolha um horário.";
    else if (!e.date) {
      const problem = timeProblem(bookingDate, selectedTime, selectedService);
      if (problem) e.time = problem;
    }
    return e;
  }

  function handleBook(e: React.FormEvent) {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length === 0) {
      setBooked(true);
    }
  }

  function clearError(field: keyof Errors) {
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  function scrollTo(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setMenuOpen(false);
  }

  const sectionIds = ["servicos", "equipe", "galeria", "agendamento", "contato"];

  return (
    <div className="min-h-full bg-[#0a0a0a] text-[#f0ead6] overflow-x-hidden">
      {/* NAV */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-8 py-5"
        style={{ background: "linear-gradient(to bottom, rgba(10,10,10,0.98), rgba(10,10,10,0))" }}>
        <button onClick={() => scrollTo("hero")} className="font-display text-2xl tracking-widest font-bold text-[#c9a84c] uppercase">
          Makos
        </button>

        <ul className="hidden md:flex gap-8">
          {NAV_LINKS.map((link, i) => (
            <li key={link}>
              <button
                onClick={() => scrollTo(sectionIds[i])}
                className="text-sm tracking-widest uppercase text-[#c4b99a] hover:text-[#c9a84c] transition-colors duration-200 font-medium"
              >
                {link}
              </button>
            </li>
          ))}
        </ul>

        <button
          onClick={() => scrollTo("agendamento")}
          className="hidden md:block bg-[#c9a84c] text-[#0a0a0a] px-6 py-2.5 text-xs tracking-widest uppercase font-semibold hover:bg-[#f0ead6] transition-colors duration-200"
        >
          Agendar
        </button>

        <button className="md:hidden flex flex-col gap-1.5" onClick={() => setMenuOpen(!menuOpen)}>
          <span className={`block w-6 h-0.5 bg-[#c9a84c] transition-all duration-200 ${menuOpen ? "rotate-45 translate-y-2" : ""}`} />
          <span className={`block w-6 h-0.5 bg-[#c9a84c] transition-all duration-200 ${menuOpen ? "opacity-0" : ""}`} />
          <span className={`block w-6 h-0.5 bg-[#c9a84c] transition-all duration-200 ${menuOpen ? "-rotate-45 -translate-y-2" : ""}`} />
        </button>
      </nav>

      {menuOpen && (
        <div className="fixed inset-0 z-40 bg-[#0a0a0a] flex flex-col items-center justify-center gap-10">
          {NAV_LINKS.map((link, i) => (
            <button
              key={link}
              onClick={() => scrollTo(sectionIds[i])}
              className="font-display text-3xl text-[#f0ead6] hover:text-[#c9a84c] transition-colors"
            >
              {link}
            </button>
          ))}
          <button
            onClick={() => scrollTo("agendamento")}
            className="mt-4 bg-[#c9a84c] text-[#0a0a0a] px-10 py-3 text-sm tracking-widest uppercase font-semibold"
          >
            Agendar Agora
          </button>
        </div>
      )}

      {/* HERO */}
      <section id="hero" className="relative min-h-screen flex items-end pb-24 overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url(https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=1600&h=1200&fit=crop&auto=format)" }}
        />
        <div className="absolute inset-0" style={{ background: "linear-gradient(135deg, rgba(10,10,10,0.95) 40%, rgba(10,10,10,0.5) 100%)" }} />

        <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#c9a84c]" />

        <div className="relative z-10 px-8 md:px-20 max-w-5xl">
          <p className="text-[#c9a84c] text-xs tracking-[0.4em] uppercase mb-6 font-medium">
            Est. 2008 — São Paulo, Brasil
          </p>
          <h1 className="font-display text-6xl md:text-8xl lg:text-9xl font-black leading-none mb-8 text-[#f0ead6]">
            Arte em<br />
            <span className="italic text-[#c9a84c]">cada corte.</span>
          </h1>
          <p className="text-[#c4b99a] text-lg md:text-xl max-w-xl leading-relaxed mb-12 font-light">
            A barbearia onde tradição e estilo se encontram. Cada detalhe pensado para realçar o melhor de você.
          </p>
          <div className="flex flex-wrap gap-4">
            <button
              onClick={() => scrollTo("agendamento")}
              className="bg-[#c9a84c] text-[#0a0a0a] px-10 py-4 text-sm tracking-widest uppercase font-semibold hover:bg-[#f0ead6] transition-colors duration-200"
            >
              Agendar Agora
            </button>
            <button
              onClick={() => scrollTo("servicos")}
              className="border border-[#c9a84c] text-[#c9a84c] px-10 py-4 text-sm tracking-widest uppercase font-medium hover:bg-[#c9a84c] hover:text-[#0a0a0a] transition-colors duration-200"
            >
              Ver Serviços
            </button>
          </div>
        </div>

        <div className="absolute bottom-0 right-0 hidden md:flex divide-x divide-[#2a2520]">
          {[["16+", "Anos de mercado"], ["3.200+", "Clientes ativos"], ["98%", "Satisfação"]].map(([n, l]) => (
            <div key={n} className="px-10 py-6 bg-[#111111] text-center">
              <div className="font-display text-3xl font-bold text-[#c9a84c]">{n}</div>
              <div className="text-xs tracking-widest uppercase text-[#7a7060] mt-1">{l}</div>
            </div>
          ))}
        </div>
      </section>

      <div className="bg-[#8b1a1a] py-8 px-8 flex items-center justify-center gap-6">
        <div className="w-12 h-px bg-[#f0ead6]/30" />
        <p className="font-display italic text-[#f0ead6] text-xl md:text-2xl text-center">
          "Aparência é poder. Confie em quem entende do assunto."
        </p>
        <div className="w-12 h-px bg-[#f0ead6]/30" />
      </div>

      {/* SERVICES */}
      <section id="servicos" className="py-28 px-8 md:px-20">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-end justify-between mb-16 gap-8 flex-wrap">
            <div>
              <p className="text-[#c9a84c] text-xs tracking-[0.4em] uppercase mb-3">O que fazemos</p>
              <h2 className="font-display text-5xl md:text-6xl font-bold text-[#f0ead6]">
                Nossos<br /><span className="italic">Serviços</span>
              </h2>
            </div>
            <p className="text-[#7a7060] max-w-sm leading-relaxed text-sm">
              Cada serviço é executado com técnica apurada, produtos premium e a atenção aos detalhes que você merece.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-[#2a2520]">
            {SERVICES.map((s) => (
              <div
                key={s.name}
                className="bg-[#0a0a0a] p-8 group hover:bg-[#111111] transition-colors duration-300 cursor-pointer"
                onClick={() => { setSelectedService(s.name); clearError("service"); scrollTo("agendamento"); }}
              >
                <div className="flex items-start justify-between mb-4">
                  <h3 className="font-display text-xl font-bold text-[#f0ead6] group-hover:text-[#c9a84c] transition-colors">{s.name}</h3>
                  <span className="font-display text-xl font-bold text-[#c9a84c]">{s.price}</span>
                </div>
                <p className="text-[#7a7060] text-sm leading-relaxed mb-6">{s.desc}</p>
                <div className="flex items-center justify-between">
                  <span className="text-xs tracking-widest uppercase text-[#2a2520] group-hover:text-[#7a7060] transition-colors">
                    ⏱ {s.duration}
                  </span>
                  <span className="text-xs tracking-widest uppercase text-[#c9a84c] opacity-0 group-hover:opacity-100 transition-opacity">
                    Agendar →
                  </span>
                </div>
                <div className="mt-6 h-px w-0 group-hover:w-full bg-[#c9a84c] transition-all duration-500" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TEAM */}
      <section id="equipe" className="py-28 px-8 md:px-20 bg-[#0d0d0d]">
        <div className="max-w-6xl mx-auto">
          <div className="mb-16 text-center">
            <p className="text-[#c9a84c] text-xs tracking-[0.4em] uppercase mb-3">Os melhores</p>
            <h2 className="font-display text-5xl md:text-6xl font-bold text-[#f0ead6]">
              Nossa <span className="italic text-[#c9a84c]">Equipe</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {TEAM.map((m) => (
              <div key={m.name} className="group">
                <div className="relative overflow-hidden bg-[#1a1a1a] aspect-[4/5] mb-6">
                  <img
                    src={m.img}
                    alt={m.name}
                    className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-transparent to-transparent opacity-80" />
                  <div className="absolute bottom-0 left-0 right-0 p-6">
                    <div className="w-8 h-px bg-[#c9a84c] mb-3" />
                    <h3 className="font-display text-xl font-bold text-[#f0ead6]">{m.name}</h3>
                  </div>
                </div>
                <p className="text-[#c9a84c] text-xs tracking-widest uppercase mb-1">{m.role}</p>
                <p className="text-[#7a7060] text-sm">{m.exp}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* GALLERY */}
      <section id="galeria" className="py-28 px-8 md:px-20">
        <div className="max-w-6xl mx-auto">
          <div className="mb-16">
            <p className="text-[#c9a84c] text-xs tracking-[0.4em] uppercase mb-3">Nosso trabalho</p>
            <h2 className="font-display text-5xl md:text-6xl font-bold text-[#f0ead6]">
              Galeria
            </h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {GALLERY.map((g, i) => (
              <div
                key={g.label}
                className={`relative overflow-hidden bg-[#1a1a1a] group cursor-pointer ${i === 0 || i === 3 ? "row-span-2" : ""}`}
                style={{ minHeight: i === 0 || i === 3 ? "500px" : "240px" }}
              >
                <img
                  src={g.img}
                  alt={g.label}
                  className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-700 hover:scale-105"
                />
                <div className="absolute inset-0 bg-[#0a0a0a]/0 group-hover:bg-[#0a0a0a]/50 transition-all duration-300 flex items-end p-5">
                  <span className="text-xs tracking-widest uppercase text-[#f0ead6] opacity-0 group-hover:opacity-100 transition-opacity duration-300 translate-y-2 group-hover:translate-y-0">{g.label}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* BOOKING */}
      <section id="agendamento" className="py-28 px-8 md:px-20 bg-[#0d0d0d]">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-16 items-start">
          <div>
            <p className="text-[#c9a84c] text-xs tracking-[0.4em] uppercase mb-3">Marque o seu</p>
            <h2 className="font-display text-5xl md:text-6xl font-bold text-[#f0ead6] mb-8">
              Agendar<br /><span className="italic text-[#c9a84c]">Horário</span>
            </h2>
            <p className="text-[#7a7060] leading-relaxed mb-10">
              Escolha o serviço e o horário que preferir e envie a solicitação pelo WhatsApp. A barbearia confirma o horário por lá.
            </p>

            <div className="space-y-6">
              <div>
                <p className="text-xs tracking-widest uppercase text-[#7a7060] mb-4">Horário de funcionamento</p>
                <div className="space-y-3">
                  {HOURS.map((h) => (
                    <div key={h.day} className="flex justify-between items-center border-b border-[#2a2520] pb-3">
                      <span className="text-sm text-[#c4b99a]">{h.day}</span>
                      <span className="text-sm font-medium text-[#c9a84c]">{h.time}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-[#111111] border border-[#2a2520] p-6">
                <p className="text-xs tracking-widest uppercase text-[#7a7060] mb-2">Endereço</p>
                <p className="text-[#f0ead6] font-medium">Av. Federal, Qd. 18 Lt. 01</p>
                <p className="text-[#7a7060] text-sm">Bairro Frei Eustáquio</p>
              </div>
            </div>
          </div>

          <div>
            {booked ? (
              <div className="bg-[#111111] border border-[#c9a84c] p-10 text-center">
                <h3 className="font-display text-2xl font-bold text-[#f0ead6] mb-3">Solicitação pronta</h3>
                <p className="text-[#7a7060] text-sm mb-6">
                  Falta um passo: envie a mensagem abaixo pelo WhatsApp. O horário só fica reservado quando a barbearia confirmar.
                </p>
                <pre
                  data-testid="wa-message"
                  className="text-left whitespace-pre-wrap bg-[#0a0a0a] border border-[#2a2520] p-4 text-sm text-[#c4b99a] font-sans mb-6"
                >
                  {buildMessage(bookingName, bookingPhone, selectedService, bookingDate, selectedTime)}
                </pre>
                <a
                  href={`https://wa.me/${SHOP_WHATSAPP}?text=${encodeURIComponent(buildMessage(bookingName, bookingPhone, selectedService, bookingDate, selectedTime))}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full bg-[#c9a84c] text-[#0a0a0a] py-4 text-sm tracking-widest uppercase font-semibold hover:bg-[#f0ead6] transition-colors duration-200"
                >
                  Enviar pelo WhatsApp
                </a>
                <div className="mt-4 flex justify-center gap-3">
                  <button
                    onClick={() => setBooked(false)}
                    className="border border-[#2a2520] text-[#7a7060] px-6 py-2 text-xs tracking-widest uppercase hover:border-[#c9a84c] hover:text-[#c9a84c] transition-colors"
                  >
                    Corrigir dados
                  </button>
                  <button
                    onClick={() => { setBooked(false); setBookingName(""); setBookingPhone(""); setBookingDate(""); setSelectedTime(""); setSelectedService(""); setErrors({}); }}
                    className="border border-[#2a2520] text-[#7a7060] px-6 py-2 text-xs tracking-widest uppercase hover:border-[#c9a84c] hover:text-[#c9a84c] transition-colors"
                  >
                    Novo Agendamento
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleBook} noValidate className="space-y-5">
                <div>
                  <label htmlFor="bk-name" className="text-xs tracking-widest uppercase text-[#7a7060] block mb-2">Nome completo</label>
                  <input
                    id="bk-name"
                    type="text"
                    value={bookingName}
                    onChange={(e) => { setBookingName(e.target.value); clearError("name"); }}
                    placeholder="Seu nome"
                    aria-invalid={!!errors.name}
                    aria-describedby="err-name"
                    className={`${inputClass(!!errors.name)} placeholder:text-[#4a4438]`}
                  />
                  <FieldError id="err-name" msg={errors.name} />
                </div>

                <div>
                  <label htmlFor="bk-phone" className="text-xs tracking-widest uppercase text-[#7a7060] block mb-2">WhatsApp</label>
                  <input
                    id="bk-phone"
                    type="tel"
                    value={bookingPhone}
                    onChange={(e) => { setBookingPhone(maskPhone(e.target.value)); clearError("phone"); }}
                    inputMode="numeric"
                    placeholder="(62) 99999-9999"
                    aria-invalid={!!errors.phone}
                    aria-describedby="err-phone"
                    className={`${inputClass(!!errors.phone)} placeholder:text-[#4a4438]`}
                  />
                  <FieldError id="err-phone" msg={errors.phone} />
                </div>

                <div>
                  <label htmlFor="bk-service" className="text-xs tracking-widest uppercase text-[#7a7060] block mb-2">Serviço</label>
                  <select
                    id="bk-service"
                    value={selectedService}
                    onChange={(e) => { setSelectedService(e.target.value); clearError("service"); }}
                    aria-invalid={!!errors.service}
                    aria-describedby="err-service"
                    className={`${inputClass(!!errors.service)} appearance-none`}
                  >
                    <option value="" disabled>Selecione o serviço</option>
                    {SERVICES.map((s) => (
                      <option key={s.name} value={s.name}>{s.name} — {s.price}</option>
                    ))}
                  </select>
                  <FieldError id="err-service" msg={errors.service} />
                </div>

                <div>
                  <label htmlFor="bk-date" className="text-xs tracking-widest uppercase text-[#7a7060] block mb-2">Data</label>
                  <input
                    id="bk-date"
                    type="date"
                    value={bookingDate}
                    min={todayISO()}
                    onChange={(e) => { setBookingDate(e.target.value); clearError("date"); clearError("time"); }}
                    aria-invalid={!!errors.date}
                    aria-describedby="err-date"
                    className={inputClass(!!errors.date)}
                    style={{ colorScheme: "dark" }}
                  />
                  <FieldError id="err-date" msg={errors.date} />
                </div>

                <div>
                  <p id="lbl-time" className="text-xs tracking-widest uppercase text-[#7a7060] block mb-3">Horário</p>
                  <div role="group" aria-labelledby="lbl-time" aria-describedby="err-time" className="grid grid-cols-5 gap-2">
                    {TIMES.map((t) => {
                      const problem = timeProblem(bookingDate, t, selectedService);
                      return (
                        <button
                          key={t}
                          type="button"
                          disabled={!!problem}
                          title={problem ?? undefined}
                          aria-pressed={selectedTime === t}
                          onClick={() => { setSelectedTime(t); clearError("time"); }}
                          className={`py-2 text-xs tracking-wide border transition-colors ${selectedTime === t
                            ? "bg-[#c9a84c] border-[#c9a84c] text-[#0a0a0a] font-semibold"
                            : problem
                              ? "border-[#1a1a1a] text-[#3a352c] line-through cursor-not-allowed"
                              : `${errors.time ? "border-[#e06c6c]" : "border-[#2a2520]"} text-[#7a7060] hover:border-[#c9a84c] hover:text-[#c9a84c]`
                            }`}
                        >
                          {t}
                        </button>
                      );
                    })}
                  </div>
                  <FieldError id="err-time" msg={errors.time} />
                </div>

                <button
                  type="submit"
                  className="w-full bg-[#c9a84c] text-[#0a0a0a] py-4 text-sm tracking-widest uppercase font-semibold hover:bg-[#f0ead6] transition-colors duration-200 mt-4"
                >
                  Revisar Solicitação
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* CONTACT / FOOTER */}
      <footer id="contato" className="bg-[#080808] border-t border-[#2a2520] py-20 px-8 md:px-20">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12 mb-16">
          <div>
            <div className="font-display text-3xl tracking-widest font-black text-[#c9a84c] uppercase mb-4">Makos</div>
            <p className="text-[#7a7060] text-sm leading-relaxed">
              A barbearia de referência em São Paulo desde 2008. Tradição, técnica e estilo em cada atendimento.
            </p>
          </div>
          <div>
            <p className="text-xs tracking-widest uppercase text-[#7a7060] mb-4">Contato</p>
            <div className="space-y-2">
              <p className="text-[#c4b99a] text-sm"><a href="tel:+5562991323496" className="hover:text-[#c9a84c]">(62) 99132-3496</a></p>
              <p className="text-[#c4b99a] text-sm"><a href={`https://wa.me/${SHOP_WHATSAPP}`} target="_blank" rel="noopener noreferrer" className="hover:text-[#c9a84c]">WhatsApp: (62) 99132-3496</a></p>
              <p className="text-[#c4b99a] text-sm"><a href="https://instagram.com/makosbarbearia" target="_blank" rel="noopener noreferrer" className="hover:text-[#c9a84c]">@makosbarbearia</a></p>
            </div>
          </div>
          <div>
            <p className="text-xs tracking-widest uppercase text-[#7a7060] mb-4">Localização</p>
            <p className="text-[#c4b99a] text-sm leading-relaxed">
              Av. Federal, Qd. 18 Lt. 01<br />Bairro Frei Eustáquio
            </p>
          </div>
        </div>

        <div className="border-t border-[#2a2520] pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-[#2a2520] text-xs tracking-widest">© 2026 Makos Barbearia. Todos os direitos reservados.</p>
          <div className="flex gap-6">
            {[
              ["Instagram", "https://instagram.com/makosbarbearia"],
              ["WhatsApp", `https://wa.me/${SHOP_WHATSAPP}`],
            ].map(([label, href]) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs tracking-widest uppercase text-[#7a7060] hover:text-[#c9a84c] transition-colors"
              >
                {label}
              </a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
