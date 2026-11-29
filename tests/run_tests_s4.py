"""Validação final (Sprint 04) do MVP Makos Barbearia.

Regressão dos casos CT01-CT22 com datas calculadas a partir do dia do teste
(o roteiro da Sprint 02 usava datas fixas que já passaram) e casos novos de
condições reais: falha de fotos, fontes locais, menu acessível, rede lenta,
aparelhos diferentes, caracteres especiais e expediente de sábado.
Resultados de acessibilidade (axe) e Lighthouse entram como CT26-CT28,
lidos dos relatórios gerados por audit/axe_scan.mjs e audit/audit.sh.
"""
import json, sys, datetime, subprocess, time, os, urllib.parse
from playwright.sync_api import sync_playwright

DIST = "/home/claude/makos/app/dist"
OUT = "/home/claude/makos/evidencias_s4"
AUDIT = "/home/claude/makos/audit/out"
os.makedirs(OUT, exist_ok=True)
PORT = 8768
srv = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT), "-d", DIST],
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
URL = f"http://127.0.0.1:{PORT}/index.html"
TZ = datetime.timezone(datetime.timedelta(hours=-3))
NOW = datetime.datetime.now(TZ)
now = lambda: datetime.datetime.now(TZ).strftime("%d/%m/%Y %H:%M:%S")
commit = subprocess.check_output(["git", "-C", "/home/claude/makos/app", "rev-parse", "--short", "HEAD"]).decode().strip()
results = []
WEEKDAY = ["segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado", "domingo"]


def next_weekday(wd):  # 0 = segunda ... 6 = domingo; sempre a partir de amanhã
    d = NOW.date() + datetime.timedelta(days=1)
    while d.weekday() != wd:
        d += datetime.timedelta(days=1)
    return d


TUE, SAT, SUN = next_weekday(1), next_weekday(5), next_weekday(6)
iso = lambda d: d.isoformat()
br = lambda d: f"{d:%d/%m/%Y} ({WEEKDAY[d.weekday()]})"


def rec(cid, rf, card, desc, esperado, observado, ok, shot=None):
    results.append(dict(id=cid, rf=rf, card=card, caso=desc, esperado=esperado, observado=observado,
                        resultado="Aprovado" if ok else "Reprovado", captura=shot, quando=now()))


FORM = "#agendamento"
alerts = lambda pg: pg.locator(f"{FORM} [role=alert]").all_inner_texts()
err = lambda pg, f: pg.locator(f"#err-{f}").inner_text() if pg.locator(f"#err-{f}").count() else ""

with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    ver = b.version
    external = []

    def page(w=1440, h=900, device=None, block=True):
        opts = dict(p.devices[device]) if device else dict(viewport={"width": w, "height": h})
        opts.update(locale="pt-BR", timezone_id="America/Sao_Paulo")
        ctx = b.new_context(**opts)
        pg = ctx.new_page()
        pg.on("request", lambda r: external.append(r.url) if "127.0.0.1" not in r.url and not r.url.startswith("data:") else None)
        if block:
            pg.route("**/images.unsplash.com/**", lambda r: r.abort())
        pg.goto(URL); pg.wait_for_selector("#hero")
        return pg

    def fill(pg, name=None, phone=None, svc=None, date=None, t=None):
        if name is not None: pg.fill("#bk-name", name)
        if phone is not None: pg.fill("#bk-phone", ""); pg.type("#bk-phone", phone)
        if svc is not None: pg.select_option("#bk-service", svc)
        if date is not None: pg.fill("#bk-date", date)
        if t is not None: pg.locator(f"{FORM} form [role=group] button", has_text=t).click()

    def submit(pg):
        pg.locator(f"{FORM} button[type=submit]").click(); pg.wait_for_timeout(250)

    def shot(pg, name, sel=FORM, full=False):
        pg.wait_for_timeout(400)
        if sel:
            pg.locator(sel).screenshot(path=f"{OUT}/{name}")
        else:
            pg.screenshot(path=f"{OUT}/{name}", full_page=full)
        return name

    def disabled_times(pg):
        return [t for t, d in pg.evaluate("""[...document.querySelectorAll('#agendamento [role=group] button')]
            .map(b => [b.textContent.trim(), b.disabled])""") if d]

    # ---------- regressão: navegação e conteúdo ----------
    pg = page()
    links = pg.locator("nav ul li button").all_inner_texts()
    rec("CT01", "RF01", "BK-01", "Abrir página no desktop", "Marca, 5 links e botões de agendar",
        f"{len(links)} links: {', '.join(l.title() for l in links)}", len(links) == 5)
    n = pg.locator("#servicos h3").count()
    rec("CT02", "RF01", "BK-02", "Conferir catálogo de serviços", "6 serviços com preço e duração", f"{n} serviços", n == 6)
    n = pg.locator("#equipe h3").count()
    rec("CT03", "RF02", "BK-03", "Conferir equipe", "3 profissionais", f"{n} profissionais", n == 3)
    pg.locator("#servicos h3", has_text="Combo Premium").click(); pg.wait_for_timeout(900)
    v = pg.input_value("#bk-service")
    rec("CT04", "RF03", "BK-03", "Clicar no card Combo Premium", "Serviço pré-selecionado", f"Selecionado: {v}", v == "Combo Premium")

    # ---------- BK-08 / BK-09 ----------
    pg = page()
    pg.locator(FORM).scroll_into_view_if_needed()
    submit(pg)
    a = alerts(pg)
    rec("CT05", "RF05", "BK-08", "Enviar formulário vazio", "Uma mensagem por campo obrigatório",
        f"{len(a)} mensagens: " + " | ".join(a), len(a) == 5)
    fill(pg, "Teste Silva", "62999990000", "Corte Clássico", iso(TUE))
    submit(pg)
    e = err(pg, "time")
    rec("CT06", "RF04", "BK-08", "Enviar sem escolher horário", "Mensagem sobre o horário", f"'{e}'", e == "Escolha um horário.")
    masked = pg.input_value("#bk-phone")
    rec("CT16", "RF05", "BK-09", "Digitar 62999990000 no WhatsApp", "(62) 99999-0000", f"'{masked}'", masked == "(62) 99999-0000")
    fill(pg, phone="abc"); submit(pg)
    e = err(pg, "phone"); val = pg.input_value("#bk-phone")
    rec("CT09", "RF05", "BK-09", "Digitar 'abc' no WhatsApp", "Letras ignoradas e envio bloqueado",
        f"Campo '{val}'; '{e}'", val == "" and e == "Informe seu WhatsApp.")
    fill(pg, phone="6299999"); submit(pg)
    e = err(pg, "phone")
    rec("CT17", "RF05", "BK-09", "WhatsApp com 7 dígitos", "Pedir 11 dígitos", f"'{e}'", e == "Informe o WhatsApp com DDD: 11 dígitos.")
    fill(pg, name="A", phone="62999990000"); submit(pg)
    e = err(pg, "name")
    rec("CT10", "RF05", "BK-09", "Nome 'A'", "Pedir nome e sobrenome", f"'{e}'", e == "Informe nome e sobrenome.")
    fill(pg, name="Teste Silva", date="2020-01-01"); submit(pg)
    e = err(pg, "date")
    rec("CT11", "RF04", "BK-09", "Data 01/01/2020", "Envio bloqueado", f"'{e}'", e == "Escolha uma data a partir de hoje.")
    fill(pg, svc="Ritual Completo", date=iso(SUN))
    off = disabled_times(pg)
    rec("CT12", "RF04", "BK-09", f"Domingo {SUN:%d/%m}, Ritual Completo (120 min)",
        "15:00 a 19:00 desativados (fecha às 16:00)", "Desativados: " + ", ".join(off),
        off == ["15:00", "16:00", "17:00", "18:00", "19:00"])
    fill(pg, svc="Corte Clássico", date=iso(TUE), t="19:00")
    fill(pg, date=iso(SUN)); submit(pg)
    e = err(pg, "time")
    rec("CT18", "RF04", "BK-09", "19:00 numa terça, depois trocar para domingo", "Recusar explicando o expediente",
        f"'{e}'", e.startswith("Esse horário não cabe no expediente de domingo"))
    pg.fill("#bk-date", NOW.strftime("%Y-%m-%d")); pg.wait_for_timeout(150)
    off = disabled_times(pg)
    nowmin = NOW.hour * 60 + NOW.minute
    close = 16 * 60 if NOW.weekday() == 6 else (20 * 60 if NOW.weekday() == 5 else 21 * 60)
    opening = 8 * 60 if NOW.weekday() == 5 else 9 * 60
    expect = [t for t in ["09:00", "10:00", "11:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00"]
              if int(t[:2]) * 60 <= nowmin or int(t[:2]) * 60 + 45 > close or int(t[:2]) * 60 < opening]
    rec("CT19", "RF04", "BK-09", f"Data de hoje ({NOW:%d/%m} às {NOW:%H:%M}), Corte Clássico", "Horários passados ou fora do expediente desativados",
        "Desativados: " + (", ".join(off) or "nenhum"), off == expect)

    # ---------- BK-10 ----------
    pg = page()
    pg.locator(FORM).scroll_into_view_if_needed()
    fill(pg, "Teste Silva", "62999990000", "Corte Clássico", iso(TUE), "14:00")
    submit(pg)
    ok = pg.locator("text=Solicitação pronta").count() == 1
    msg = pg.locator("[data-testid=wa-message]").inner_text() if ok else ""
    s = shot(pg, "E24_solicitacao_pronta.png")
    exp = ["Serviço: Corte Clássico (R$ 55, 45 min)", f"Data: {br(TUE)}", "Horário: 14:00", "Nome: Teste Silva", "WhatsApp: (62) 99999-0000"]
    rec("CT07", "RF04/RF05/RF06", "BK-10", f"Fluxo completo válido (Corte Clássico, {TUE:%d/%m/%Y}, 14:00)",
        "Mensagem completa", "Mensagem: " + msg.replace("\n", " / "), ok and all(l in msg for l in exp), s)
    href = pg.locator("a", has_text="Enviar pelo WhatsApp").get_attribute("href") or ""
    parsed = urllib.parse.urlparse(href)
    text = urllib.parse.parse_qs(parsed.query).get("text", [""])[0]
    rec("CT08", "RF06", "BK-10", "Botão Enviar pelo WhatsApp", "wa.me/5562991323496 com a mensagem",
        f"{parsed.netloc}{parsed.path}; texto igual: {text == msg}",
        parsed.netloc == "wa.me" and parsed.path == "/5562991323496" and text == msg)
    pg.locator("button", has_text="Corrigir dados").click(); pg.wait_for_timeout(200)
    kept = (pg.input_value("#bk-name"), pg.input_value("#bk-phone"), pg.input_value("#bk-date"))
    rec("CT20", "RF05", "BK-10", "Corrigir dados", "Dados mantidos", f"{kept}", kept == ("Teste Silva", "(62) 99999-0000", iso(TUE)))
    hero = pg.locator(f"{FORM} p", has_text="pelo WhatsApp").first.inner_text()
    rec("CT21", "RF06", "BK-10", "Texto da seção Agendamento", "Sem promessa de confirmação automática", f"'{hero}'", "imediata" not in hero.lower())
    fl = pg.evaluate("""[...document.querySelectorAll('footer a')].map(a => a.getAttribute('href'))""")
    need = ["https://instagram.com/makosbarbearia", "https://wa.me/5562991323496", "tel:+5562991323496"]
    rec("CT13", "RF06", "BK-11", "Links do rodapé", "Instagram, WhatsApp e telefone", "; ".join(fl), all(n in fl for n in need))

    # ---------- mobile ----------
    pm = page(390, 844)
    over = pm.evaluate("document.documentElement.scrollWidth > window.innerWidth")
    rec("CT14", "RF01", "BK-01", "Abrir em 390 px", "Sem rolagem horizontal", "Sem rolagem" if not over else "COM rolagem", not over)
    burger = pm.locator("nav button[aria-controls=menu-mobile]")
    lbl0, exp0 = burger.get_attribute("aria-label"), burger.get_attribute("aria-expanded")
    burger.click(); pm.wait_for_timeout(300)
    s = shot(pm, "E25_menu_mobile_acessivel.png", sel=None)
    lbl1, exp1 = burger.get_attribute("aria-label"), burger.get_attribute("aria-expanded")
    focus_in = pm.evaluate("!!document.activeElement.closest('#menu-mobile')")
    pm.keyboard.press("Escape"); pm.wait_for_timeout(200)
    closed_esc = pm.locator("#menu-mobile").count() == 0
    focus_back = pm.evaluate("document.activeElement.getAttribute('aria-controls') === 'menu-mobile'")
    rec("CT25", "RF01", "BK-15", "Menu do celular por leitor de tela e teclado",
        "Nome 'Abrir/Fechar menu', estado aberto informado, foco entra no menu, Esc fecha e devolve o foco",
        f"Antes: '{lbl0}', expandido={exp0}; aberto: '{lbl1}', expandido={exp1}; foco no menu: {focus_in}; Esc fechou: {closed_esc}; foco voltou: {focus_back}",
        lbl0 == "Abrir menu" and exp0 == "false" and lbl1 == "Fechar menu" and exp1 == "true" and focus_in and closed_esc and focus_back, s)
    burger.click(); pm.wait_for_timeout(300)
    pm.locator("#menu-mobile >> text=Agendamento").click(); pm.wait_for_timeout(900)
    rec("CT15", "RF01", "BK-01", "Menu mobile → Agendamento", "Menu navega e fecha", f"Fechou: {pm.locator('#menu-mobile').count() == 0}",
        pm.locator("#menu-mobile").count() == 0)
    fill(pm, "Teste Silva", "62999990000", "Barba Completa", iso(TUE), "10:00"); submit(pm)
    over2 = pm.evaluate("document.documentElement.scrollWidth > window.innerWidth")
    rec("CT22", "RF06", "BK-10", "Fluxo completo no celular (390 px)", "Solicitação pronta sem rolagem horizontal",
        f"Exibida: {pm.locator('text=Solicitação pronta').count() == 1}; rolagem: {over2}",
        pm.locator("text=Solicitação pronta").count() == 1 and not over2)

    # ---------- Sprint 04: condições reais ----------
    external.clear()
    pg = page()
    pg.evaluate("document.fonts.ready")
    fonts = pg.evaluate("""[...document.fonts].filter(f => f.status === 'loaded').map(f => f.family.replace(/"/g,'') + ' ' + f.weight + (f.style === 'italic' ? 'i' : ''))""")
    gfont = [u for u in external if "fonts.g" in u]
    rec("CT23", "—", "BK-16", "Carregar fontes", "Playfair Display e Outfit carregadas do próprio site, nenhuma chamada ao Google Fonts",
        f"Fontes carregadas: {', '.join(sorted(set(fonts)))}; chamadas ao Google Fonts: {len(gfont)}",
        any("Playfair" in f for f in fonts) and any("Outfit" in f for f in fonts) and not gfont)

    for sec in ("#equipe", "#galeria"):
        pg.locator(sec).scroll_into_view_if_needed(); pg.wait_for_timeout(500)
    fb = pg.locator("[data-fallback=true]").count()
    broken = pg.evaluate("[...document.images].filter(i => i.complete && i.naturalWidth === 0).length")
    s = shot(pg, "E26_fotos_indisponiveis.png", sel="#equipe")
    rec("CT24", "RF02", "BK-16", "Fotos do banco de imagens indisponíveis", "Painel com o nome no lugar das 9 fotos, nenhuma imagem quebrada",
        f"{fb} painéis de reserva; {broken} imagens quebradas", fb == 9 and broken == 0, s)

    nome = "João D'Ávila & Filhos"
    pg.fill("#bk-name", nome); pg.type("#bk-phone", "62999990000"); pg.select_option("#bk-service", "Degradê & Design")
    pg.fill("#bk-date", iso(SAT))
    off_sat = disabled_times(pg)
    pg.select_option("#bk-service", "Ritual Completo"); pg.wait_for_timeout(100)
    off_sat_ritual = disabled_times(pg)
    rec("CT32", "RF04", "BK-09", f"Sábado {SAT:%d/%m} (08:00–20:00): Degradê (50 min) e Ritual (120 min)",
        "Degradê: nenhum desativado; Ritual: só 19:00 desativado",
        f"Degradê: {', '.join(off_sat) or 'nenhum'}; Ritual: {', '.join(off_sat_ritual) or 'nenhum'}",
        off_sat == [] and off_sat_ritual == ["19:00"])
    pg.select_option("#bk-service", "Degradê & Design")
    pg.locator(f"{FORM} [role=group] button", has_text="17:00").click(); submit(pg)
    msg = pg.locator("[data-testid=wa-message]").inner_text()
    text = urllib.parse.parse_qs(urllib.parse.urlparse(pg.locator("a", has_text="Enviar pelo WhatsApp").get_attribute("href")).query)["text"][0]
    rec("CT31", "RF06", "BK-10", f"Nome com acento, apóstrofo e '&' ({nome})", "Nome e serviço 'Degradê & Design' intactos na mensagem do WhatsApp",
        f"Mensagem contém o nome: {nome in text}; serviço: {'Degradê & Design' in text}", nome in text and "Degradê & Design" in text and text == msg)

    # Rede lenta: perfil "3G lento" do Chrome (400 kbit/s, 400 ms de latência)
    ctx = b.new_context(viewport={"width": 390, "height": 844}, locale="pt-BR", timezone_id="America/Sao_Paulo", is_mobile=True, has_touch=True)
    sp = ctx.new_page()
    sp.route("**/images.unsplash.com/**", lambda r: r.abort())
    cdp = ctx.new_cdp_session(sp)
    cdp.send("Network.enable")
    cdp.send("Network.emulateNetworkConditions", {"offline": False, "latency": 400, "downloadThroughput": 400 * 1024 / 8, "uploadThroughput": 400 * 1024 / 8})
    t0 = time.time(); sp.goto(URL); sp.wait_for_selector("#hero h1"); t_hero = time.time() - t0
    sp.wait_for_load_state("load"); t_load = time.time() - t0
    fill(sp, "Teste Silva", "62999990000", "Corte Clássico", iso(TUE), "15:00"); submit(sp)
    ok3g = sp.locator("text=Solicitação pronta").count() == 1
    s = shot(sp, "E27_rede_lenta_celular.png", sel=None)
    rec("CT29", "RF01/RF06", "BK-16", "Celular em rede 3G lenta (400 kbit/s, 400 ms)", "Título visível em até 5 s e agendamento completo",
        f"Título em {t_hero:.1f} s; página completa em {t_load:.1f} s; solicitação pronta: {ok3g}", t_hero <= 5 and ok3g, s)
    ctx.close()

    # Aparelhos reais emulados (tamanho de tela, densidade, toque e user agent)
    devs = []
    for i, dev in enumerate(["iPhone 13", "Galaxy S9+", "iPad Mini"]):
        dp = page(device=dev)
        overflow = dp.evaluate("document.documentElement.scrollWidth > window.innerWidth")
        fill(dp, "Teste Silva", "62999990000", "Combo Premium", iso(TUE), "11:00")
        dp.locator(f"{FORM} button[type=submit]").tap() if p.devices[dev].get("has_touch") else submit(dp)
        dp.wait_for_timeout(300)
        okd = dp.locator("text=Solicitação pronta").count() == 1
        name = f"E{28 + i}_{dev.replace(' ', '_').replace('+', 'plus')}.png"
        shot(dp, name, sel="[data-testid=request-card]")
        outside = dp.evaluate("""(() => {
            const card = document.querySelector('[data-testid=request-card]').getBoundingClientRect();
            return [...document.querySelectorAll('[data-testid=request-card] a, [data-testid=request-card] button, [data-testid=request-card] pre')]
              .filter(el => { const r = el.getBoundingClientRect(); return r.left < card.left - 0.5 || r.right > card.right + 0.5 || el.scrollWidth > el.clientWidth + 1; })
              .map(el => el.textContent.trim().slice(0, 20));
        })()""")
        devs.append((dev, okd, overflow, name, outside))
    rec("CT30", "RF01–RF06", "BK-17", "Fluxo completo por toque em iPhone 13, Galaxy S9+ e iPad Mini",
        "Solicitação pronta nos três, sem rolagem horizontal",
        "; ".join(f"{d}: {'ok' if o else 'falhou'}{', com rolagem' if ov else ''}" for d, o, ov, *_ in devs),
        all(o and not ov for _, o, ov, *_ in devs), ", ".join(d[3] for d in devs))
    rec("CT33", "RF06", "BK-17", "Cartão 'Solicitação pronta' em iPhone 13, Galaxy S9+ e iPad Mini",
        "Mensagem e botões dentro da borda do cartão, e o texto de cada botão dentro do botão",
        "; ".join(f"{d[0]}: {'tudo dentro' if not d[4] else 'fora: ' + ', '.join(d[4])}" for d in devs),
        all(not d[4] for d in devs), ", ".join(d[3] for d in devs))
    b.close()

srv.terminate()

# ---------- acessibilidade e Lighthouse (relatórios das auditorias) ----------
axe = json.load(open(f"{AUDIT}/axe-s4b.json"))
viol = {k: v for k, v in axe["estados"].items() if v}
kb = axe["teclado"]["fluxoSoTeclado"]
rec("CT26", "RF04/RF05/RF06", "BK-15", "Agendar usando só o teclado", "Chegar ao horário e gerar a solicitação sem mouse",
    f"Horário alcançado: {kb['horarioAlcancado']}; solicitação: {kb['solicitacaoExibida']}", kb["horarioAlcancado"] and kb["solicitacaoExibida"])
rec("CT27", "—", "BK-15", "axe-core WCAG 2.1 AA em 6 estados (desktop e celular)", "Nenhuma violação",
    "Nenhuma violação" if not viol else json.dumps(viol, ensure_ascii=False)[:200], not viol)
lh = {}
for form in ("mobile", "desktop"):
    d = json.load(open(f"{AUDIT}/lh-s4b-{form}.json"))
    lh[form] = {k: round(v["score"] * 100) for k, v in d["categories"].items()}
rec("CT28", "—", "BK-16", "Lighthouse no celular e no desktop", "Desempenho, acessibilidade e SEO ≥ 90",
    f"Celular {lh['mobile']}; desktop {lh['desktop']}",
    all(lh[f][c] >= 90 for f in lh for c in ("performance", "accessibility", "seo")))

results.sort(key=lambda r: int(r["id"][2:]))
meta = dict(navegador=f"Google Chrome {ver} (headless)", so="Linux", fuso="America/Sao_Paulo",
            commit=commit, executado_em=NOW.strftime("%d/%m/%Y %H:%M"),
            datas_usadas={"terça": iso(TUE), "sábado": iso(SAT), "domingo": iso(SUN)},
            observacao="Fotos do Unsplash bloqueadas no ambiente de teste (condição usada no CT24)")
json.dump(dict(meta=meta, casos=results), open(f"{OUT}/resultados_sprint04.json", "w"), ensure_ascii=False, indent=1)
for r in results:
    print(r["id"], r["resultado"], "|", r["observado"][:140])
print(sum(r["resultado"] == "Aprovado" for r in results), "/", len(results), meta["commit"])
