# 0005: IA com saída estruturada e guarda-corpos

**Status:** Aceita

## Contexto
O documento exige que a IA **não invente estimativas de captura de carbono** nem declare projetos como certificados.

## Decisão
- Uma única chamada ao Claude (`@anthropic-ai/sdk`) com **saída estruturada validada por Zod**.
- A IA recebe indicadores já calculados pelo nosso código e só interpreta e recomenda.
- O schema não possui campos de toneladas de CO₂ ou créditos.
- O aviso de caráter preliminar é texto fixo da interface, não gerado pela IA.
- Tratamento de `stop_reason: "refusal"` com fallback do lado do servidor.

## Consequências
- Respostas previsíveis e fáceis de exibir.
- Custo por diagnóstico; o resultado é salvo no banco e reaproveitado.

## Adendo (12/12/2026): Z.AI como provedor alternativo
- Se `ANTHROPIC_API_KEY` estiver vazia e `ZAI_API_KEY` estiver definida, o diagnóstico usa a Z.AI (modelos GLM) pela API compatível com OpenAI (`src/lib/diagnostico/ia-zai.ts`).
- O guarda-corpo é o mesmo: o modelo recebe o JSON Schema gerado do schema Zod, responde em `json_object`, e a resposta só é aceita se passar pelo `diagnosticoSchema`. Sem campo de CO₂, crédito, receita ou certificação.
- O Claude tem prioridade quando as duas chaves existem. A origem fica registrada no diagnóstico (`ia: "claude" | "zai" | "demo"`) e aparece na tela.
