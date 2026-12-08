import type { SnippetInput } from "@/lib/projects/project-schema";

// SYSTEM DESIGN SNIPPETS
// A transaction that cannot oversell, and a demo that switches itself off before it costs money.
export const systemDesign = [
  {
    id: "last-ticket-guard",
    title: "Last ticket guard",
    explanation:
      "One DynamoDB transaction takes a place on the tier only while taken is below capacity, creates the ticket and checks the event is still open, all or nothing. A race script proves it: 5 students claim the last 2 tickets at once and exactly 2 succeed.",
    path: "services/api/src/lib/tickets/ticket-claim.ts",
    lines: { start: 62, end: 93 },
    language: "typescript",
    code: `  return [
    {
      Update: {
        TableName: TABLE,
        Key: tierKey(p.eventId, p.tierId),
        UpdateExpression: hold ? "SET #taken = #taken + :one" : "SET #taken = #taken + :one, #sold = #sold + :one",
        ConditionExpression: "#taken < #capacity",
        // "capacity" is a DynamoDB reserved word, so every attribute name is an alias (tests/expressions.test.ts checks this).
        ExpressionAttributeNames: hold
          ? { "#taken": "taken", "#capacity": "capacity" }
          : { "#taken": "taken", "#sold": "sold", "#capacity": "capacity" },
        ExpressionAttributeValues: { ":one": 1 },
      },
    },
    {
      Put: {
        TableName: TABLE,
        Item: ticketItem,
        ConditionExpression: "attribute_not_exists(PK) OR #status IN (:cancelled, :refunded)",
        ExpressionAttributeNames: { "#status": "status" },
        ExpressionAttributeValues: { ":cancelled": "cancelled", ":refunded": "refunded" },
      },
    },
    {
      ConditionCheck: {
        TableName: TABLE,
        Key: eventMetaKey(p.eventId),
        ConditionExpression: "#status = :published AND #startsAt > :now",
        ExpressionAttributeNames: { "#status": "status", "#startsAt": "startsAt" },
        ExpressionAttributeValues: { ":published": "published", ":now": p.now },
      },
    },`,
  },
  {
    id: "cost-switch",
    title: "A demo that switches itself off",
    explanation:
      "On a CloudFront traffic flood or a budget alert, the demo throttles its API to 0 and disables both distributions. Every part is tried before a failure is thrown, and each step is safe to repeat, so the retried invoke finishes the job.",
    path: "services/api/src/lib/ops/cost-switch.ts",
    lines: { start: 109, end: 132 },
    language: "typescript",
    code: `// Switches everything off. Every part is tried even if an earlier one failed; then a failure is thrown, so the
// asynchronous invoke is retried (setting a throttle of 0 again or finding a distribution already off is harmless).
export const switchOff = async (clients: SwitchClients, targets: SwitchTargets): Promise<Record<string, string>> => {
  const results: Record<string, string> = {};
  let failed = false;
  try {
    await clients.api.send(new UpdateStageCommand(stageOffInput(targets.apiId, targets.stageName)));
    results.api = "throttled to 0";
  } catch (err) {
    failed = true;
    results.api = \`failed: \${(err as Error).name}\`;
  }
  for (const id of targets.distributionIds) {
    try {
      results[id] = await disableDistribution(clients.cloudfront, id);
    } catch (err) {
      failed = true;
      results[id] = \`failed: \${(err as Error).name}\`;
    }
  }
  console.log(JSON.stringify({ msg: "cost switch", results }));
  if (failed) throw new Error("cost switch: some parts could not be switched off");
  return results;
};`,
  },
] satisfies [SnippetInput, SnippetInput];
