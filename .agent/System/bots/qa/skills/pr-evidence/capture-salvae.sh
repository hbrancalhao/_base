#!/bin/bash
# Uso: capture.sh <sessao> <lado>
set -u
SES="$1"; SIDE="$2"
SHOTS=/private/tmp/claude-501/-Users-halissonbrancalhao--orca-bots-qa/2e2b8d24-7be3-4060-a02f-9cd635183775/scratchpad/evid121/shots
pw() { playwright-cli -s="$SES" "$@" > /dev/null 2>&1 || echo "FALHOU: $*"; }
settle() { pw run-code "async page => { await page.waitForLoadState('networkidle'); await page.waitForTimeout(1200); }"; }
shot() { settle; pw screenshot --filename="$SHOTS/$SIDE-$1.png"; echo "ok $SIDE-$1"; }
menu_link() { # abre o grupo do menu lateral (se fechado) e clica no link
  pw run-code "async page => { const l = page.locator('aside').getByRole('link', { name: /$2\$/ }).first(); if (!(await l.isVisible())) await page.getByRole('button', { name: '$1' }).click(); await l.click(); }"
}

pw resize 1280 800
pw click "getByRole('link', { name: 'Dashboard' }).first()"
shot 01-dashboard
menu_link 'Usuários' 'Listar Usuários'
shot 02-users-list
menu_link 'Estabelecimentos' 'Listar'
shot 03-stores-list
menu_link 'Promoções' 'Listar Todas'
shot 04-promotions-list
menu_link 'Promoções' 'Criar'
shot 05-promotions-create
pw run-code "async page => { await page.locator('main p-select, main .p-select').first().click(); }"
shot 06-promotions-create-select-open
pw press Escape
pw run-code "async page => { await page.locator('main p-datepicker input, main .p-datepicker input').first().click(); }"
shot 07-promotions-create-datepicker-open
pw press Escape
# tela de login em contexto isolado (sem sessao)
pw tab-new http://localhost:4210/auth/login --isolated-context=anon
pw resize 1280 800
shot 00-login
pw tab-close
