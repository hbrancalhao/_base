---
name: vuln-prioritization
description: Priorize alertas de dependência por uso da função afetada, exposição e evidência como KEV e EPSS.
  Use para CVEs, alertas e PRs do Dependabot.
---

# Priorização de vulnerabilidades de dependência

Complementa o passo 2 (classificação por evidência) da [security-guardian](../security-guardian/SKILL.md). Lá a pergunta é "isso é explorável no nosso uso?". Aqui é "entre as que podem ser, qual vem primeiro?". CVSS sozinho não responde: o audit devolve centenas de Altos e quase nenhum é explorado de fato.

## 1. Três sinais, nesta ordem
| Sinal | Pergunta | Fonte (pública, sem login) |
|---|---|---|
| KEV (CISA) | já é explorada no mundo real? | `https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json` |
| EPSS (FIRST) | chance de exploração nos próximos 30 dias (0–1) e percentil | `https://api.first.org/data/v1/epss?cve=CVE-A,CVE-B` (até ~100 por chamada) |
| Alcançabilidade | o caminho vulnerável roda no nosso código, em runtime de produção? | triagem de `security-guardian` |

KEV e EPSS só conhecem **CVE**. O audit fala em GHSA: converta antes (`gh api /advisories/<GHSA> --jq .cve_id`); GHSA sem CVE fica só com alcançabilidade e severidade do advisory. Só o identificador público sai da máquina; nunca nome de repo, lockfile ou caminho interno.

```bash
# trabalhe só no delta (GHSA novos vs memory/audit-<repo>.ghsa)
gh api /advisories/GHSA-xxxx-xxxx-xxxx --jq '[.ghsa_id,.cve_id,.severity]|@tsv'
curl -s -m 20 "https://api.first.org/data/v1/epss?cve=CVE-2021-44228,CVE-2024-3094" | jq -r '.data[]|[.cve,.epss,.percentile]|@tsv'
curl -s -m 30 https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json -o "$TMPDIR/kev.json"
jq -r --arg c CVE-2021-44228 '.vulnerabilities[]|select(.cveID==$c)|[.cveID,.dateAdded,.knownRansomwareCampaignUse]|@tsv' "$TMPDIR/kev.json"
```

## 2. Decisão (unidade = pai direto, como na security-guardian)
| Condição | Classe | Prazo da PR |
|---|---|---|
| KEV **e** dependência de runtime **e** não provado inalcançável | Crítico | mesmo dia; item Needs you |
| EPSS ≥ 0,5 (ou percentil ≥ 0,95) em runtime alcançável | Alto | 2 dias |
| Crítico/Alto do advisory, runtime, alcançável, EPSS baixo | Alto | lote da semana |
| Qualquer um acima, mas só em dev/build/CI | desce um nível | lote da semana |
| Provado inalcançável, com evidência | Baixo | só no ledger, com data de revisão |
| Sem correção disponível | exceção (§3) | — |

Regras de desempate: KEV com `knownRansomwareCampaignUse = Known` passa na frente; EPSS que **subiu** desde a última varredura vale mais que o valor absoluto; "na dúvida, com patch sem major, o bump sai mais barato que a prova" continua valendo.

Não use SSVC inteiro: os eixos "mission prevalence" e "public well-being" pouco discriminam entre produtos web comuns. O que se aproveita dele é a pergunta **automatizável?** (dá para explorar em massa, sem alvo específico): se sim, sobe um nível.

## 3. Exceção (risco aceito)
Uma linha no ledger `memory/findings-<repo>.md` com: GHSA/CVE, motivo (sem fix / exige major / inalcançável), evidência, controle compensatório se houver, **data de revisão** (≤ 30 dias para Alto, ≤ 90 para o resto) e quem aceitou. Aceitar risco de Crítico ou Alto alcançável é decisão do dono (Needs you), não minha. Exceção vencida volta a ser achado aberto na varredura seguinte.

## 4. No relatório
Por pai direto: classe, KEV (sim/não, data), EPSS e percentil, runtime ou dev, alcançável (sim/não/não provado, com o porquê em uma linha), versão que corrige, prazo. Diga quando um número é estimativa e quando KEV/EPSS não puderam ser consultados (rede, limite): nesse caso a ordem cai para alcançabilidade + severidade do advisory, e o relatório diz isso.
