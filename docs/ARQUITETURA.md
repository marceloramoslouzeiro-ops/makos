# Arquitetura e lógica do site — Makos Barbearia

Documento técnico da Sprint 03: como o código está organizado, quais
algoritmos e estruturas de controle implementam as regras do agendamento e
como os dados entram, são processados e saem. Os trechos de código abaixo
foram copiados de `src/App.tsx` e `src/config.ts` (versão v1.0).

## 1. Modularização: organização dos arquivos

| Arquivo | Linhas | Responsabilidade |
| --- | --- | --- |
| `index.html` | 20 | Página base: título, descrição, ícone e o ponto onde o React monta a interface (`#root`) |
| `src/main.tsx` | 5 | Ponto de entrada: monta o componente `App` na página |
| `src/config.ts` | 75 | **Dados** da barbearia: contato, serviços, equipe, fotos, expediente e horários |
| `src/App.tsx` | 642 | **Lógica e interface**: funções de validação, montagem da mensagem e componentes visuais |
| `src/index.css` | 70 | **Estilos**: cores, fontes locais, foco visível e movimento reduzido |

A separação entre dados (`config.ts`) e lógica (`App.tsx`) permite mudar
preço, serviço ou horário sem tocar no código das telas.

## 2. Interfaces: componentes e tipos

| Componente ou tipo | Entrada (props/campos) | O que exibe ou representa |
| --- | --- | --- |
| `App` | — | A página inteira: menu, início, serviços, equipe, galeria, agendamento e rodapé |
| `Photo` | `src`, `alt`, `className` | Uma foto; se falhar ao carregar, um painel com o nome |
| `FieldError` | `msg`, `id` | A mensagem de erro de um campo, anunciada a leitores de tela (`role="alert"`) |
| `Service` (tipo) | `name`, `price`, `desc`, `duration` | Um serviço do catálogo |
| `Errors` (tipo) | `name`, `phone`, `service`, `date`, `time` | O erro de cada campo do formulário, se houver |

## 3. Organização e persistência dos dados

**Dados fixos (`config.ts`)**

| Estrutura | Tipo | Exemplo |
| --- | --- | --- |
| `SHOP` | objeto | `{ name: "Makos", whatsapp: "5562991323496", ... }` |
| `SERVICES` | lista de 6 objetos `Service` | `{ name: "Corte Clássico", price: "R$ 55", duration: "45 min" }` |
| `TEAM`, `GALLERY` | listas de objetos | nome, função e endereço da foto |
| `OPENING` | dicionário indexado pelo dia da semana (0 = domingo) | `0: { open: "09:00", close: "16:00", label: "domingo" }` |
| `HOURS` | lista derivada de `OPENING` | `{ day: "Sábado", time: "08:00 – 20:00" }` |
| `TIMES` | lista de textos | `["09:00", "10:00", ..., "19:00"]` (sem 12:00) |

**Dados do cliente (estado do formulário em `App.tsx`)**

```tsx
const [selectedService, setSelectedService] = useState("");
const [selectedTime, setSelectedTime] = useState("");
const [bookingName, setBookingName] = useState("");
const [bookingPhone, setBookingPhone] = useState("");
const [bookingDate, setBookingDate] = useState("");
const [booked, setBooked] = useState(false);
const [errors, setErrors] = useState<Errors>({});
```

**Persistência:** o site não grava dados. O estado do formulário fica na
memória do navegador enquanto a página está aberta e se perde ao recarregar
(teste CT08 da linha de base, reexecutado na Sprint 03). A única saída
persistente é a mensagem que o cliente envia pelo WhatsApp, que fica na
conversa com a barbearia. Guardar agendamentos (RF07) e bloquear horário
ocupado (RF08) foram adiados por decisão de escopo.

## 4. Fluxo de entrada, processamento e saída

![Fluxo de dados](img/fluxo-de-dados.png)

| Etapa | Onde | O que acontece |
| --- | --- | --- |
| Entrada | Formulário | Cliente informa nome, WhatsApp, serviço, data e horário (ou escolhe o serviço tocando no card) |
| Processamento durante o preenchimento | `maskPhone`, `timeProblem` | O WhatsApp é formatado a cada tecla; os horários impossíveis ficam desativados |
| Processamento ao enviar | `validate` | Cada campo é conferido; os erros encontrados vão para `errors` |
| Saída A | `FieldError` | Se houver erro, a mensagem aparece abaixo do campo |
| Processamento final | `buildMessage` | Sem erros, o texto da solicitação é montado |
| Saída B | Tela "Solicitação pronta" | A mensagem é exibida e o botão abre `wa.me/5562991323496` com o texto |

## 5. Algoritmos e estruturas de controle

### 5.1 Converter horário em minutos — `toMin`

```ts
const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};
```

Transforma "14:30" em 870 para que horários possam ser comparados e somados
com a duração do serviço. Estruturas: desestruturação de lista e `map`.

### 5.2 Máscara do WhatsApp — `maskPhone`

```ts
const phoneDigits = (v: string) => v.replace(/\D/g, "").slice(0, 11);

const maskPhone = (v: string) => {
  const d = phoneDigits(v);
  if (d.length <= 2) return d.length ? `(${d}` : "";
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
};
```

Remove tudo que não é dígito (expressão regular `\D`), limita a 11 dígitos e
aplica o formato conforme a quantidade digitada. Estruturas: decisão em
cascata com retorno antecipado (`if` … `return`) e operador ternário.

| Entrada digitada | Saída no campo |
| --- | --- |
| `abc` | (vazio) |
| `62` | `(62` |
| `6299999` | `(62) 99999` |
| `62999990000` | `(62) 99999-0000` |

### 5.3 Horário cabe no expediente? — `timeProblem`

```ts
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
```

Busca o expediente do dia da semana no dicionário `OPENING`, calcula início e
fim do atendimento (início + duração do serviço) e recusa o horário se ele
começar antes da abertura, terminar depois do fechamento ou já tiver passado.
Devolve o motivo da recusa ou `null`. Estruturas: decisões com operador `||`,
decisão aninhada e retorno antecipado.

A mesma função é usada em dois lugares: para desativar os botões de horário
enquanto o cliente preenche e para validar o envio.

```tsx
{TIMES.map((t) => {
  const problem = timeProblem(bookingDate, t, selectedService);
  return (
    <button key={t} type="button" disabled={!!problem} title={problem ?? undefined} ...>
      {t}
    </button>
  );
})}
```

Estrutura de repetição: `map` percorre os 10 horários de `TIMES` e gera um
botão para cada um.

| Data | Serviço (duração) | Horários desativados |
| --- | --- | --- |
| Domingo (09:00–16:00) | Ritual Completo (120 min) | 15:00, 16:00, 17:00, 18:00, 19:00 |
| Sábado (08:00–20:00) | Ritual Completo (120 min) | 19:00 |
| Sábado (08:00–20:00) | Degradê & Design (50 min) | nenhum |
| Hoje, às 13:34 (domingo) | Corte Clássico (45 min) | 09:00 a 13:00 (passaram) e 16:00 a 19:00 (após o fechamento) |

### 5.4 Validação do formulário — `validate`

```ts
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
```

Confere os cinco campos em sequência e acumula as mensagens no objeto `e`.
Estruturas: `if` / `else if` para cada campo, `filter` para contar palavras
com pelo menos duas letras, comparação de datas no formato AAAA-MM-DD (que
pode ser feita como texto) e chamada a `timeProblem` só quando a data é válida.

```ts
function handleBook(e: React.FormEvent) {
  e.preventDefault();
  const found = validate();
  setErrors(found);
  if (Object.keys(found).length === 0) {
    setBooked(true);
  }
}
```

O envio só avança para a tela de solicitação quando não há nenhum erro.

| Entrada | Saída |
| --- | --- |
| Nome "A" | "Informe nome e sobrenome." |
| WhatsApp com 7 dígitos | "Informe o WhatsApp com DDD: 11 dígitos." |
| Data 01/01/2020 | "Escolha uma data a partir de hoje." |
| 19:00 num domingo | "Esse horário não cabe no expediente de domingo (09:00 às 16:00)." |
| Todos os campos vazios | Cinco mensagens, uma por campo |

### 5.5 Montagem da mensagem — `buildMessage`

```ts
function buildMessage(name: string, phone: string, serviceName: string, dateISO: string, time: string) {
  const s = SERVICES.find((x) => x.name === serviceName);
  return [
    `Olá, ${SHOP.name}! Gostaria de agendar um horário:`,
    `Serviço: ${serviceName}${s ? ` (${s.price}, ${s.duration})` : ""}`,
    `Data: ${formatDate(dateISO)}`,
    `Horário: ${time}`,
    `Nome: ${name.trim()}`,
    `WhatsApp: ${phone}`,
    "Pode confirmar?",
  ].join("\n");
}
```

Busca o serviço na lista (`find`), escreve a data por extenso e junta as
linhas. O texto é codificado com `encodeURIComponent` no link
`https://wa.me/5562991323496?text=...`, o que preserva acentos e símbolos
como "&" (teste CT31).

Exemplo de saída:

```
Olá, Makos! Gostaria de agendar um horário:
Serviço: Corte Clássico (R$ 55, 45 min)
Data: 01/12/2026 (terça-feira)
Horário: 14:00
Nome: Teste Silva
WhatsApp: (62) 99999-0000
Pode confirmar?
```

## 6. Até onde o funcionamento foi verificado

| Etapa | Verificada? | Como |
| --- | --- | --- |
| Validação e montagem da mensagem | Sim | Testes automatizados no navegador (CT05–CT33) |
| Link do WhatsApp com destino e texto corretos | Sim | CT08 confere o endereço e o texto do link |
| Abertura do aplicativo WhatsApp | Não | O teste confere o link, não abre o aplicativo |
| Envio pelo cliente e recebimento pela barbearia | Não | Depende da validação com a barbearia (roteiro, item U4) |
