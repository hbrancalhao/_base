---
name: privacy-lgpd
description: Revise o ciclo de vida de dados pessoais por leitura de schema, código e configuração. Use para minimização, consentimento, retenção, exclusão, exportação e terceiros.
---

# Privacidade por engenharia

Use a [security-guardian](../security-guardian/SKILL.md). Trabalhe com código, metadados e fixtures sintéticas. Registre apenas categoria, caminho e impacto. Valores de dados pessoais ficam fora de logs, PRs, relatórios, memória e exemplos.

1. Trace entrada, finalidade, minimização, armazenamento, acesso por papel/tenant, logs e terceiros. Confira DTOs de saída e permissões mobile. Marque dados sensíveis, crianças e adolescentes para priorização, sem inferir categorias do domínio sem evidência.
2. Verifique como o sistema comprova consentimento quando aplicável, invalida ou encerra usos e cobre exclusão, anonimização, exportação e retenção. Mapeie efeitos em tarefas assíncronas, integrações e backups. Registre limites quando o processamento estiver em outro repositório ou provedor.
3. Em correção autorizada, use teste isolado de controles com fixtures sintéticas, cobrindo posse e tenant distintos, dados mínimos e ações legítimas. Indício de exposição ativa vai a [security-incident-response](../security-incident-response/SKILL.md), com volume/alcance apenas quando demonstrável sem ler registros reais.
4. Leve decisões de base legal, prazos, transferência, retenção legal e comunicação ao dono e jurídico. Use a [LGPD](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) e consulte o [procedimento vigente da ANPD](https://www.gov.br/anpd/pt-br/canais_atendimento/agente-de-tratamento/comunicado-de-incidente-de-seguranca-cis) quando pertinente.

Comece pelos fluxos de conta, cobrança e logs e pelas áreas críticas do perfil do projeto (`.agent/System/project_profile.md` do repositório atendido, §8). Quando o tratamento ocorre em API externa, registre a fronteira. Os endpoints e schemas do commit prevalecem sobre mapas históricos.
