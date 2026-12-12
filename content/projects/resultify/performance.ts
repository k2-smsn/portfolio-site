import type { SnippetInput } from "@/lib/projects/project-schema";

// PERFORMANCE SNIPPETS
// Engine work done once per game and kept, and a native chess engine on Lambda without a container.
export const performance = [
  {
    id: "engine-eval-cache",
    title: "Engine results cached in S3",
    explanation:
      "Stockfish's evaluation of every position is stored in S3 and reused when the positions, depth and line count match, so rewriting a game's text or changing the site never runs the engine again.",
    path: "pipeline/src/engine/game-evals.ts",
    lines: { start: 13, end: 37 },
    language: "typescript",
    code: `export async function getGameEvals(
  gameId: string,
  fens: string[],
  settings: EngineSettings,
  store: DataStore,
): Promise<GameEvalsResult> {
  const cached = await store.readJson<GameEvals>(evalsKey(gameId));
  if (cached && matchesRun(cached, fens, settings)) return { evals: cached, fromCache: true };
  const evals = await computeGameEvals(gameId, fens, settings);
  await store.writeJson(evalsKey(gameId), evals);
  return { evals, fromCache: false };
}

export function evalsKey(gameId: string): string {
  return \`evals/\${gameId}.json\`;
}

function matchesRun(cached: GameEvals, fens: string[], settings: EngineSettings): boolean {
  return (
    cached.depth === settings.depth &&
    cached.multiPv === settings.multiPv &&
    cached.positions.length === fens.length &&
    cached.positions.every((position, index) => position.fen === fens[index])
  );
}`,
  },
  {
    id: "stockfish-on-lambda",
    title: "Stockfish on Lambda without a container",
    explanation:
      "The engine ships in the function's zip with its own glibc loader and libraries, since the official build needs a newer glibc than Lambda has. The files are copied to /tmp and made executable once per container, and the loader starts the engine.",
    path: "pipeline/src/engine/lambda-stockfish.ts",
    lines: { start: 23, end: 51 },
    language: "typescript",
    code: `async function requireBundle(folder: string): Promise<void> {
  for (const name of BUNDLE_FILES) await requireFile(join(folder, name));
}

async function requireFile(path: string): Promise<void> {
  try {
    await access(path);
  } catch {
    throw new Error(\`The analyser zip has no Stockfish bundle file at \${path}. Build it with STOCKFISH_LINUX_DIR set.\`);
  }
}

async function copyBundle(source: string, target: string): Promise<void> {
  await mkdir(target, { recursive: true });
  for (const name of BUNDLE_FILES) await copyExecutable(join(source, name), join(target, name));
}

async function copyExecutable(from: string, to: string): Promise<void> {
  await copyFile(from, to);
  await chmod(to, 0o755);
}

// The loader runs Stockfish as its argument, and \`--library-path\` makes it look in the bundle before the system.
function launchOf(folder: string): EngineLaunch {
  return {
    path: join(folder, LOADER_NAME),
    args: ["--library-path", folder, join(folder, BINARY_NAME)],
  };
}`,
  },
] satisfies [SnippetInput, SnippetInput];
