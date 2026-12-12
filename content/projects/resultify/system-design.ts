import type { SnippetInput } from "@/lib/projects/project-schema";

// SYSTEM DESIGN SNIPPETS
// Model text that is checked and sent back once before it can fail a game, and publishing that heals itself.
export const systemDesign = [
  {
    id: "checked-model-drafts",
    title: "Checked drafts with one retry",
    explanation:
      "Every draft from the model is checked against the engine's facts, such as each move it names. A draft with problems goes back once in the same conversation with the problems listed, and a second bad draft fails the game, so no unchecked text is published.",
    path: "pipeline/src/writer/draft-text.ts",
    lines: { start: 18, end: 47 },
    language: "typescript",
    code: `export async function draftText(brief: GameBrief, model: TextModel): Promise<WriterText> {
  const firstMessages = openingMessages(brief);
  const first = await attempt(model, firstMessages, brief);
  if (first.text) return first.text;
  logRetry(brief.gameId, first.problems);
  const second = await attempt(model, retryMessages(firstMessages, first), brief);
  if (second.text) return second.text;
  throw new WriterError(brief.gameId, second.problems);
}

interface Draft {
  raw: string;
  // Undefined when the draft has problems.
  text: WriterText | undefined;
  problems: string[];
}

async function attempt(model: TextModel, messages: ChatMessage[], brief: GameBrief): Promise<Draft> {
  const raw = await model.complete(SYSTEM_PROMPT, messages, writerSchema(brief.sectionCount));
  const problems = reviewDraft(raw, brief);
  return { raw, text: problems.length ? undefined : parseWriterText(raw, brief.sectionCount), problems };
}

function reviewDraft(raw: string, brief: GameBrief): string[] {
  try {
    return findProblems(parseWriterText(raw, brief.sectionCount), brief);
  } catch (error) {
    return [\`The answer is not valid JSON of the required shape: \${(error as Error).message}\`];
  }
}`,
  },
  {
    id: "self-healing-publish",
    title: "Listings rebuilt on every publish",
    explanation:
      "The DynamoDB stream starts the publisher when games are done, and it rebuilds the Home index, event listings and feed from the table each time. A missed publish is fixed by the next one, and only the changed paths are cleared from CloudFront.",
    path: "pipeline/src/publish/publish-site.ts",
    lines: { start: 17, end: 33 },
    language: "typescript",
    code: `export async function publishSite(gameIds: string[], deps: PublishDeps, now: Date): Promise<PublishReport> {
  const games = doneSummaries(await deps.table.getGames(gameIds));
  const template = await readTemplate(deps.site);
  const index = await buildHomeIndex(deps.table, now);
  const events = await loadEvents(eventIdsOf(games), deps.table);
  await writeIndex(deps.site, index);
  await writeEvents(deps.site, template, events);
  await writeGamePages(deps.site, template, games);
  await writeFeed(deps, now);
  const paths = changedPaths(events);
  await deps.invalidator.invalidate(paths);
  return { games: games.length, events: events.length, paths };
}

function doneSummaries(rows: GameRecord[]): GameSummary[] {
  return rows.flatMap((row) => (row.status === "done" && row.summary ? [row.summary] : []));
}`,
  },
] satisfies [SnippetInput, SnippetInput];
