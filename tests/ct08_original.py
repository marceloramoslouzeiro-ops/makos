"""Reexecução do CT08 com o critério ORIGINAL da linha de base (09/11/2026):
após confirmar, recarregar a página e verificar se a solicitação continua
registrada. Executado na Sprint 03 sobre o build atual."""
import sys, subprocess, time, datetime, json
from playwright.sync_api import sync_playwright
DIST = "/home/claude/makos/app/dist"
srv = subprocess.Popen([sys.executable, "-m", "http.server", "8769", "-d", DIST], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
TZ = datetime.timezone(datetime.timedelta(hours=-3))
d = datetime.date.today() + datetime.timedelta(days=1)
while d.weekday() != 1: d += datetime.timedelta(days=1)
commit = subprocess.check_output(["git", "-C", "/home/claude/makos/app", "rev-parse", "--short", "HEAD"]).decode().strip()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    pg = b.new_page(locale="pt-BR", timezone_id="America/Sao_Paulo")
    pg.route("**/images.unsplash.com/**", lambda r: r.abort())
    pg.goto("http://127.0.0.1:8769/index.html"); pg.wait_for_selector("#hero")
    pg.fill("#bk-name", "Teste Silva"); pg.type("#bk-phone", "62999990000")
    pg.select_option("#bk-service", "Corte Clássico"); pg.fill("#bk-date", d.isoformat())
    pg.locator("#agendamento [role=group] button", has_text="14:00").click()
    pg.locator("#agendamento button[type=submit]").click(); pg.wait_for_timeout(300)
    before = pg.locator("text=Solicitação pronta").count() == 1
    storage = pg.evaluate("[localStorage.length, sessionStorage.length, document.cookie.length]")
    pg.reload(); pg.wait_for_selector("#hero")
    after = pg.locator("text=Solicitação pronta").count() == 1
    name_kept = pg.input_value("#bk-name")
    b.close()
srv.terminate()
res = dict(id="CT08-original", quando=datetime.datetime.now(TZ).strftime("%d/%m/%Y %H:%M"), commit=commit,
           criterio="Após confirmar e recarregar, a solicitação continua registrada",
           observado=f"Antes de recarregar: solicitação exibida={before}; armazenamento do navegador (localStorage, sessionStorage, cookies)={storage}; depois de recarregar: solicitação exibida={after}, nome no campo='{name_kept}'",
           resultado="Aprovado" if after else "Reprovado")
json.dump(res, open("/home/claude/makos/evidencias_s3/ct08_original.json", "w"), ensure_ascii=False, indent=1)
print(res)
