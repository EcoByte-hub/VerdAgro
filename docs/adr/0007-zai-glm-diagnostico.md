# 0007: Z.AI (GLM-5.4) como provedor preferido do diagnóstico

**Status:** Aceita. Complementa a [0005](0005-ia-saida-estruturada.md), cujos guarda-corpos continuam valendo.

## Contexto
O diagnóstico só falava com a Claude API. O time tem uma chave da Z.AI e quer usar o GLM-5.4, o modelo mais recente da Z.AI (dezembro de 2026).

## Decisão
- `src/lib/diagnostico/ia-zai.ts` chama `POST https://api.z.ai/api/paas/v4/chat/completions` com `fetch`, sem SDK novo.
- Escolha do provedor em `src/lib/env.ts`: com `ZAI_API_KEY`, Z.AI; senão, com `ANTHROPIC_API_KEY`, Claude; sem nenhuma, diagnóstico demonstrativo. `ZAI_MODEL` troca o modelo (padrão `glm-5.4`).
- A Z.AI tem JSON mode (`response_format: json_object`), mas não recebe schema. O JSON Schema gerado de `diagnosticoSchema` vai no prompt de sistema, e a resposta é validada pelo mesmo schema Zod. Se falhar, há uma única chamada de correção com os erros do Zod; se falhar de novo, o diagnóstico cai no demonstrativo.
- Antes da validação, os textos perdem Markdown (a tela mostra texto simples). Depois dela, saem itens repetidos e o ponto final dos itens curtos.
- `reasoning_effort: "low"`. No teste com a Fazenda Boa Vista, `high` levou 82 s, contra 17 a 23 s com `low`, com qualidade equivalente.
- `finish_reason: "sensitive"` (filtro de conteúdo) vira `DiagnosticoRecusadoError`; `length` é erro.
- Proteção da chave: só no servidor (`server-only`, sem prefixo `NEXT_PUBLIC_`), em `.env.local` (ignorado pelo Git) ou como variável do serviço no Railway. As mensagens de erro levam status e código da Z.AI, nunca cabeçalhos, corpo enviado ou a chave. O servidor E2E zera `ZAI_API_KEY`.
- A origem salva em `diagnostics.sources.ia` passa a aceitar `"zai"`; a tela mostra "IA: GLM · Z.AI".

## Consequências
- Diagnóstico em cerca de 20 s, com cerca de 3 mil tokens por chamada.
- O formato depende da nossa validação, não da API: o schema Zod continua sendo a barreira final.
- A Claude continua disponível só trocando as chaves, sem mudança de código.
