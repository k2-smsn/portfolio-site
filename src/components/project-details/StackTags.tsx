// The tools a project is built with, as a row of tags.
export function StackTags({ stack }: { stack: string[] }) {
  return (
    <ul aria-label="Built with" className="flex flex-wrap gap-1.5">
      {stack.map((tool) => (
        <li key={tool} className="rounded-md bg-ink-deep/70 px-2 py-0.5 font-mono text-xs text-smoke/75">
          {tool}
        </li>
      ))}
    </ul>
  );
}
