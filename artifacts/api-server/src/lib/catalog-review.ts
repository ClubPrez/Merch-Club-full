import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";

export const REVIEW_BUCKET = "catalog-review";
export type ReviewStatus = "keep" | "hidden";
export type ReviewStates = Record<string, ReviewStatus>;

export function reviewSupabase() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Catalog review storage is unavailable.");
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

let cached: { states: ReviewStates; expires: number } | undefined;

// Immutable, supplier-scoped decisions survive catalog imports. Independent
// objects also prevent one reviewer's batch from overwriting another's work.
export async function readReviewStates(fresh = false): Promise<ReviewStates> {
  if (!fresh && cached && cached.expires > Date.now()) return cached.states;
  const storage = reviewSupabase().storage.from(REVIEW_BUCKET);
  const latest = new Map<string, { version: string; status: ReviewStatus }>();
  for (let offset = 0; ; offset += 1000) {
    const { data, error } = await storage.list("decisions", {
      limit: 1000,
      offset,
      sortBy: { column: "name", order: "asc" },
    });
    if (error) throw new Error("Catalog review storage is unavailable.");
    for (const file of data) {
      const match =
        /^(rivers|soardist)--([a-zA-Z0-9_-]+)--(\d{13}-[a-f0-9-]+)--(keep|hidden)\.json$/.exec(
          file.name,
        );
      if (!match) continue;
      const [, supplier, sourceId, version, status] = match;
      const id = supplier === 'soardist' ? 'soardist:' + sourceId : sourceId;
      if (!latest.has(id) || version > latest.get(id)!.version) {
        latest.set(id, { version, status: status as ReviewStatus });
      }
    }
    if (data.length < 1000) break;
  }
  const states = Object.fromEntries(
    [...latest].map(([id, entry]) => [id, entry.status]),
  );
  cached = { states, expires: Date.now() + 10_000 };
  return states;
}

export async function saveReviewDecisions(
  ids: string[],
  status: ReviewStatus,
  email: string,
) {
  const storage = reviewSupabase().storage.from(REVIEW_BUCKET);
  const version = `${Date.now()}-${randomUUID()}`;
  const results = await Promise.all(
    ids.map(async (id) => {
      const supplier = id.startsWith('soardist:') ? 'soardist' : 'rivers';
      const sourceId = supplier === 'soardist' ? id.slice('soardist:'.length) : id;
      const { error } = await storage.upload(
        `decisions/${supplier}--${sourceId}--${version}--${status}.json`,
        JSON.stringify({
          supplier,
          productId: id,
          status,
          reviewedBy: email,
          reviewedAt: new Date().toISOString(),
        }),
        { contentType: "application/json", cacheControl: "0", upsert: false },
      );
      return { id, saved: !error };
    }),
  );
  cached = undefined;
  return results;
}
