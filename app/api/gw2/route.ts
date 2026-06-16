import { NextResponse } from "next/server";

const GW2_API_BASE_URL = "https://api.guildwars2.com";

type Gw2ProxyRequest = {
  path?: unknown;
  apiKey?: unknown;
};

export const dynamic = "force-dynamic";

function isSafeGw2Path(path: string) {
  return path.startsWith("/v2/") && !path.startsWith("//") && !path.includes("\n") && !path.includes("\r");
}

async function readUpstreamBody(response: Response) {
  const contentType = response.headers.get("content-type") ?? "";

  if (contentType.includes("application/json")) {
    return response.json();
  }

  return {
    error: "Guild Wars 2 API returned an unexpected response."
  };
}

export async function POST(request: Request) {
  let body: Gw2ProxyRequest;

  try {
    body = (await request.json()) as Gw2ProxyRequest;
  } catch {
    return NextResponse.json({ error: "Request body could not be read." }, { status: 400 });
  }

  const path = typeof body.path === "string" ? body.path : "";
  const apiKey = typeof body.apiKey === "string" ? body.apiKey.trim() : "";

  if (!isSafeGw2Path(path)) {
    return NextResponse.json({ error: "Only Guild Wars 2 v2 API paths are allowed." }, { status: 400 });
  }

  try {
    const response = await fetch(`${GW2_API_BASE_URL}${path}`, {
      headers: apiKey
        ? {
            Authorization: `Bearer ${apiKey}`
          }
        : undefined,
      cache: "no-store"
    });
    const responseBody = await readUpstreamBody(response);

    return NextResponse.json(responseBody, {
      status: response.status
    });
  } catch {
    return NextResponse.json({ error: "Guild Wars 2 API could not be reached from the app server." }, { status: 503 });
  }
}
