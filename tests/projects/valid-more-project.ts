// A project for the page of all projects that passes every rule. Each test copies it and breaks one thing.
export function validMoreProject() {
  return {
    id: "listed",
    title: "Listed",
    summary: "A project used by the tests.",
    picture: { src: "/projects/org-events.webp", alt: "Screenshot of Listed" },
    stack: ["TypeScript"],
    githubUrl: "https://github.com/owner/listed",
    liveUrl: "https://listed.example.com",
  };
}
