import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const { message } = await req.json();

    if (!message) {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 }
      );
    }

    
    const conversation = await prisma.conversation.create({
      data: {},
    });

    
    await prisma.message.create({
      data: {
        role: "user",
        content: message,
        conversationId: conversation.id,
      },
    });

    
    const reply = `
## Recommended Games

### Dead Cells
Fast-paced roguelike action

### Hollow Knight
Exploration + atmosphere

### Hades
Fast combat and replayability
`;

    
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
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}