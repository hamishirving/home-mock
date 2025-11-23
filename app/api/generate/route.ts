import { NextRequest, NextResponse } from "next/server";
import { fal } from "@fal-ai/client";

// Configure Fal.ai client
fal.config({
  credentials: process.env.FAL_KEY,
});

// Prompt template constants
const PROMPT_TEMPLATE =
  "Replace the windows on the house with [STYLE_PROMPT]. Keep all other parts of the house unchanged including brickwork, roof, doors, plants, lighting and perspective. Maintain existing window openings and proportions.";

const STYLE_PROMPTS: Record<number, string> = {
  1: "modern anthracite grey flush uPVC casement windows with slim frames, no glazing bars, clear reflective glass",
  2: "classic white uPVC casement windows with slightly thicker frames and two-pane casement openings",
};

function buildPrompt(styleId: number): string {
  const stylePrompt = STYLE_PROMPTS[styleId];
  if (!stylePrompt) {
    throw new Error(`Invalid styleId: ${styleId}`);
  }
  return PROMPT_TEMPLATE.replace("[STYLE_PROMPT]", stylePrompt);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { imageUrl, styleId } = body;

    // Validate input
    if (!imageUrl || !styleId) {
      return NextResponse.json(
        { error: "Missing required fields: imageUrl and styleId" },
        { status: 400 }
      );
    }

    if (styleId !== 1 && styleId !== 2) {
      return NextResponse.json(
        { error: "styleId must be 1 or 2" },
        { status: 400 }
      );
    }

    // Build prompt
    const prompt = buildPrompt(styleId);
    console.log("Generated prompt:", prompt);

    // Call Fal.ai nano-banana-pro/edit model
    let result;
    try {
      result = await fal.subscribe("fal-ai/nano-banana-pro/edit", {
        input: {
          image_urls: [imageUrl], // Model expects array of image URLs
          prompt: prompt,
        },
        pollInterval: 2000, // Poll every 2 seconds
        logs: true,
        onQueueUpdate(update) {
          console.log("Queue update:", update);
        },
      });
    } catch (error: unknown) {
      // Log full error details
      if (error && typeof error === "object" && "body" in error) {
        console.error(
          "Fal.ai error body:",
          JSON.stringify(error.body, null, 2)
        );
      }
      console.error("Full error:", error);
      throw error;
    }

    // Extract generated image URL
    // Type assertion needed as Fal.ai types may not be fully accurate
    const resultData = result as unknown as {
      data?: {
        images?: Array<{ url?: string }>;
      };
      images?: Array<{ url?: string }>;
      image?: { url?: string };
      url?: string;
    };

    console.log("Full result data:", JSON.stringify(resultData, null, 2));

    // Response structure: { data: { images: [{ url: ... }] } }
    const generatedImageUrl =
      resultData.data?.images?.[0]?.url ||
      resultData.images?.[0]?.url ||
      resultData.image?.url ||
      resultData.url;

    if (!generatedImageUrl) {
      console.error("Full result:", JSON.stringify(resultData, null, 2));
      throw new Error("No image URL returned from Fal.ai");
    }

    console.log("Generated image URL:", generatedImageUrl);

    return NextResponse.json({
      success: true,
      generatedImageUrl,
      styleId,
      prompt,
    });
  } catch (error) {
    console.error("Generate API error:", error);

    // Extract more details from Fal.ai errors
    let errorMessage = "Internal server error";
    let statusCode = 500;

    if (error && typeof error === "object") {
      if ("status" in error && typeof error.status === "number") {
        statusCode = error.status;
      }
      if ("body" in error && error.body) {
        console.error("Error body:", JSON.stringify(error.body, null, 2));
        if (Array.isArray(error.body) && error.body.length > 0) {
          errorMessage = error.body[0]?.msg || errorMessage;
        }
      }
      if ("message" in error && typeof error.message === "string") {
        errorMessage = error.message;
      }
    } else if (error instanceof Error) {
      errorMessage = error.message;
    }

    return NextResponse.json(
      {
        error: errorMessage,
        details:
          error && typeof error === "object" && "body" in error
            ? error.body
            : undefined,
      },
      { status: statusCode }
    );
  }
}
