import {
  CANONICAL_STEM_PRESETS,
  type ConceptSceneIR,
  encodeScenePermalink,
} from "@lucidfield/core";

export interface CommunityLabEntry {
  readonly id: string;
  readonly title: string;
  readonly courseTag: string;
  readonly summary: string;
  readonly irHash: string;
  readonly source: "momen" | "local";
  readonly createdAt: string;
}

const LOCAL_STORAGE_KEY = "lucidfield:community:v1";

function getMomenEndpoint(): string | null {
  const projectId = process.env.NEXT_PUBLIC_MOMEN_PROJECT_ID?.trim();
  if (!projectId) return null;
  return `https://villa.momen.app/zero/${encodeURIComponent(projectId)}/api/graphql-v2`;
}

function getDefaultStarterLabs(): CommunityLabEntry[] {
  return CANONICAL_STEM_PRESETS.slice(0, 4).map((scene) => {
    const params: Record<string, number> = {};
    for (const p of scene.parameters) params[p.id] = p.value;
    return {
      id: `starter-${scene.id}`,
      title: scene.title,
      courseTag: scene.courseTag,
      summary: scene.summary,
      irHash: encodeScenePermalink(scene, params),
      source: "local",
      createdAt: "2026-12-14",
    };
  });
}

function readLocalLabs(): CommunityLabEntry[] {
  if (typeof window === "undefined") return getDefaultStarterLabs();
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return getDefaultStarterLabs();
    const parsed = JSON.parse(raw) as CommunityLabEntry[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : getDefaultStarterLabs();
  } catch {
    return getDefaultStarterLabs();
  }
}

function writeLocalLab(entry: CommunityLabEntry): void {
  if (typeof window === "undefined") return;
  try {
    const existing = readLocalLabs().filter((item) => item.irHash !== entry.irHash);
    const next = [entry, ...existing].slice(0, 30);
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
}

export function getInitialCommunityLabs(): CommunityLabEntry[] {
  return readLocalLabs();
}

export async function fetchCommunityLabs(searchQuery = ""): Promise<CommunityLabEntry[]> {
  const endpoint = getMomenEndpoint();
  const q = searchQuery.trim().toLowerCase();
  const local = readLocalLabs();

  if (endpoint) {
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: `query ListConceptLabs($limit: Int!) {
            concept_lab(limit: $limit, order_by: { created_at: desc }) {
              id title course_tag summary ir_hash created_at
            }
          }`,
          variables: { limit: 24 },
        }),
        signal: AbortSignal.timeout(4500),
      });
      if (res.ok) {
        const json = (await res.json()) as {
          data?: {
            concept_lab?: Array<{
              id: string;
              title: string;
              course_tag: string;
              summary: string;
              ir_hash: string;
              created_at: string;
            }>;
          };
        };
        const rows = json.data?.concept_lab ?? [];
        const remote: CommunityLabEntry[] = rows.map((r) => ({
          id: String(r.id),
          title: r.title,
          courseTag: r.course_tag,
          summary: r.summary,
          irHash: r.ir_hash,
          source: "momen",
          createdAt: r.created_at,
        }));
        const merged = [...remote, ...local];
        return q
          ? merged.filter(
              (m) =>
                m.title.toLowerCase().includes(q) ||
                m.courseTag.toLowerCase().includes(q) ||
                m.summary.toLowerCase().includes(q)
            )
          : merged;
      }
    } catch {
      // Seamless local fallback below
    }
  }

  return q
    ? local.filter(
        (m) =>
          m.title.toLowerCase().includes(q) ||
          m.courseTag.toLowerCase().includes(q) ||
          m.summary.toLowerCase().includes(q)
      )
    : local;
}

export async function publishCommunityLab(
  scene: ConceptSceneIR,
  params: Record<string, number>
): Promise<{ readonly irHash: string; readonly source: "momen" | "local" }> {
  const irHash = encodeScenePermalink(scene, params);
  const entry: CommunityLabEntry = {
    id: `lab-${Date.now()}`,
    title: scene.title,
    courseTag: scene.courseTag,
    summary: scene.summary,
    irHash,
    source: "local",
    createdAt: new Date().toISOString().slice(0, 10),
  };
  writeLocalLab(entry);

  const endpoint = getMomenEndpoint();
  if (endpoint) {
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: `mutation InsertConceptLab($title: String!, $course_tag: String!, $summary: String!, $ir_hash: String!) {
            insert_concept_lab_one(object: { title: $title, course_tag: $course_tag, summary: $summary, ir_hash: $ir_hash }) {
              id
            }
          }`,
          variables: {
            title: scene.title,
            course_tag: scene.courseTag,
            summary: scene.summary,
            ir_hash: irHash,
          },
        }),
        signal: AbortSignal.timeout(4500),
      });
      if (res.ok) {
        return { irHash, source: "momen" };
      }
    } catch {
      // Local persistence already succeeded
    }
  }
  return { irHash, source: "local" };
}
