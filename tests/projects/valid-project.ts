// A small project that passes every rule. Each test copies it and breaks one thing.
export function validProject() {
  return {
    id: "demo",
    title: "Demo",
    summary: "A project used by the tests.",
    screenshot: "/projects/placeholder.svg",
    stack: ["TypeScript"],
    repo: { url: "https://github.com/owner/demo", commit: "0123456789abcdef0123456789abcdef01234567" },
    liveUrl: "https://demo.example.com",
    branches: {
      security: [snippet("a"), snippet("b")],
      performance: [snippet("c"), snippet("d")],
      systemDesign: [snippet("e"), snippet("f")],
    },
  };
}

function snippet(id: string) {
  return {
    id,
    title: `Snippet ${id}`,
    explanation: "It does one thing. It does it well.",
    path: "src/demo.ts",
    lines: { start: 10, end: 12 },
    language: "typescript",
    code: "export function demo() {\n  return 1;\n}",
  };
}
