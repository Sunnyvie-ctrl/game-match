import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ai } from "@/lib/ai";

export async function POST(req: NextRequest) {
  try {
    const { message, conversationId } = await req.json();

    if (!message) {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 }
      );
    }


    let conversation = null;

    if (conversationId) {
      conversation = await prisma.conversation.findUnique({
        where: {
          id: conversationId,
        },
      });
    }


    if (!conversation) {
      conversation = await prisma.conversation.create({
        data: {
          title: message.slice(0, 40),
        },
      });
    }


    await prisma.message.create({
      data: {
        role: "user",
        content: message,
        conversationId: conversation.id,
      },
    });


    const previousMessages = await prisma.message.findMany({
      where: {
        conversationId: conversation.id,
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 20,
    });


    const history = previousMessages
      .reverse()
      .map((m) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      }));


    const completion = await ai.chat.completions.create({
      model: "llama-3.3-70b-versatile",

      temperature: 0.8,

      messages: [
        {
          role: "system",
          content: `
You are GameMatch AI.

You are an expert in video games across all platforms:
- PC
- PlayStation
- Xbox
- Nintendo
- Indie games

Your personality:
- Friendly
- Enthusiastic
- Helpful
- Conversational

Your job is to recommend games based on the user's tastes.

Rules:
- Recommend 3 to 5 games.
- Explain WHY each recommendation fits.
- Mention the genre.
- Mention similarities to games the user enjoys.
- Avoid repeating previous recommendations.
- If you don't know enough, ask follow-up questions instead of guessing.
- Never invent fake games.
- Format replies using Markdown.
`,
        },

        ...history,
      ],
    });

    const reply =
      completion.choices[0].message.content ??
      "Sorry, I couldn't generate a recommendation.";


    await prisma.message.create({
      data: {
        role: "assistant",
        content: reply,
        conversationId: conversation.id,
      },
    });

    return NextResponse.json({
      reply,
      conversationId: conversation.id,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error: "Internal server error",
      },
      {
        status: 500,
      }
    );
  }
}