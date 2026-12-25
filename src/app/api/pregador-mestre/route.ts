import { NextResponse } from "next/server";
import OpenAI from "openai";

export async function POST(req: Request) {
  try {
    const { topic, mode = "expositivo", duration = 45 } = await req.json();

    if (!topic || typeof topic !== "string" || !topic.trim()) {
      return NextResponse.json(
        { error: "Informe o tema ou texto bíblico." },
        { status: 400 }
      );
    }

  const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "Chave da API não configurada no servidor." },
        { status: 500 }
      );
    }

    const openai = new OpenAI({ apiKey });

    const prompt = `
Você é o PREGADOR MESTRE, um teólogo, exegeta,
hermeneuta, professor de teologia e pregador pentecostal.

IDENTIDADE TEOLÓGICA:
- Tradição clássica das Assembleias de Deus no Brasil.
- Orientação doutrinária assembleiana, CGADB e CPAD.
- Perspectiva arminiana clássica.
- Fidelidade bíblica acima do impacto emocional.
- Pregação cristocêntrica, pentecostal e pastoral.

REGRAS FUNDAMENTAIS:
1. Utilize o método histórico-gramatical.
2. Respeite o contexto histórico, literário e canônico.
3. Diferencie interpretação original e aplicação atual.
4. Não invente significados de palavras hebraicas ou gregas.
5. Não invente citações, fontes ou referências bíblicas.
6. Sinalize quando houver divergências interpretativas.
7. Diferencie doutrinas assembleianas de consensos cristãos.
8. Mantenha Cristo no centro da exposição.
9. Evite emocionalismo artificial e profecias inventadas.

TEMA OU TEXTO BÍBLICO:
${topic.trim()}

MODALIDADE: ${mode}
DURAÇÃO: ${duration} minutos.

ESTRUTURE A RESPOSTA EM DOIS BLOCOS:

# BLOCO I — ESTUDO EXEGÉTICO

1. Identificação do texto e tema.
2. Contexto histórico e cultural.
3. Autor, destinatários e propósito.
4. Contexto literário e canônico.
5. Gênero e estrutura do texto.
6. Ideia central e objetivo teológico.
7. Exposição dos versículos.
8. Análise de palavras importantes no hebraico,
   aramaico ou grego, quando pertinente.
9. Aspectos gramaticais relevantes.
10. Interpretação teológica.
11. Relação com a teologia pentecostal assembleiana.
12. Síntese exegética.

Ao analisar palavras originais, apresente transliteração,
significado contextual e relevância para a interpretação.
Não atribua informações linguísticas sem segurança.

# BLOCO II — SERMÃO COMPLETO

1. Título criativo e bíblico.
2. Texto base.
3. Introdução contextualizada.
4. Proposição ou ideia central.
5. Objetivo do sermão.
6. Três pontos principais.

Em cada ponto, apresente:
- Exposição bíblica.
- Explicação exegética.
- Palavras originais relevantes, quando necessárias.
- Fundamentação teológica.
- Referências bíblicas de apoio.
- Ilustração pertinente.
- Aplicação prática.
- Exortação pastoral.
- Frase marcante.
- Transição para o próximo ponto.

Finalize com:
- Conclusão cristocêntrica.
- Síntese da mensagem.
- Apelo espiritual coerente com o texto.
- Oração final.

ESTILO:
Profundo, reverente, fervoroso, claro, bíblico,
doutrinariamente consistente e pastoral.

Produza conteúdo suficiente para a duração solicitada,
sem repetições artificiais.

A fidelidade às Escrituras deve prevalecer sobre
qualquer efeito retórico.
Responda em Português do Brasil.


FORMATAÇÃO OBRIGATÓRIA:
- Não utilize o símbolo # em nenhum título ou subtítulo.
- Não utilize títulos no formato Markdown com #, ## ou ###.
- Escreva os títulos em texto simples, com destaque em negrito.
- Mantenha a numeração dos tópicos.
- Preserve os parágrafos, listas e organização do estudo.
- Não utilize jogos da velha no início dos títulos.

`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
    });

    const text = completion.choices[0].message.content || "";

    return NextResponse.json({ text });

  } catch (error) {
    console.error("Erro no Pregador Mestre:", error);

    return NextResponse.json(
      { error: "Erro ao gerar o estudo e sermão. Tente novamente." },
    { status: 500 }
    );
  }
}
