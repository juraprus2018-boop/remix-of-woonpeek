import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { searchTextSchema, type AiSearchResult } from "./naturalSearchAi";

export const interpretSearch = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => searchTextSchema.parse(input))
  .handler(async ({ data }): Promise<AiSearchResult> => {
    const request = getRequest();
    const origin = request.headers.get("origin");
    // Public inference is only for this site's submitted search form, not external API use.
    if (!origin || origin !== new URL(request.url).origin) return { unsupported: [], unavailable: true };
    const { inferSearch } = await import("./naturalSearchAi.server");
    return inferSearch(data, request.headers.get("cf-connecting-ip") ?? "local");
  });
