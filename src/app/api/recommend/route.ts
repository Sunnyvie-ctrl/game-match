import { NextRequest, NextResponse } from "next/server";
import { ai } from "@/lib/gemini";

export async function POST(req: NextRequest) {
  try {
    const { message } = await req.json();

    const prompt = `
You are GameMatch AI.

Recommend exactly 3 games.

For each recommendation include:
- Name
- Genre
- Platforms
- Estimated playtime
- Why it matches the user's taste

User likes:
${message}
`;

  return NextResponse.json({
    reply: `
  ## Recommended Games

  ### Dead Cells
  Genre: Roguelike Action

  Why:
  Fast-paced combat and progression similar to Hades.

  ### Blasphemous
  Genre: Metroidvania

  Why:
  Dark atmosphere and exploration similar to Hollow Knight.

  ### Tunic
  Genre: Action Adventure

  Why:
  Discovery and challenge similar to Elden Ring.
  `,
  });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unknown error",
      },
      {
        status: 500,
      }
    );
  }
}