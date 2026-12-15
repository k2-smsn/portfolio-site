import type { SnippetInput } from "@/lib/projects/project-schema";

// SYSTEM DESIGN SNIPPETS
// Payments and job claims that stay correct when events repeat or two people act at the same moment.
export const systemDesign = [
  {
    id: "idempotent-payment",
    title: "A payment that can only be applied once",
    explanation:
      "Every payment writer locks the invoice before the payment, in one fixed order, so writers cannot deadlock. A retried or replayed webhook finds the payment already paid, and a wrong amount is flagged instead of applied.",
    path: "backend/src/modules/payments/online-service.ts",
    lines: { start: 72, end: 87 },
    language: "typescript",
    code: `// Idempotent: the invoice and then the payment are locked, and a payment that is already PAID is left as it is.
export async function recordPaidCheckout(event: PaidEvent): Promise<WebhookOutcome> {
  return withTransaction(async (connection) => {
    const found = await findPaymentForEvent(connection, event);
    if (!found) return "unknown_payment";
    const invoice = await lockInvoiceForPayment(connection, found.InvoiceID);
    const payment = await lockPayment(connection, found.PaymentID);
    if (payment.PaymentStatus === "PAID") return "already_paid";
    if (toCentavos(payment.PaymentAmount) !== event.amountCentavos)
      return flagMismatch(connection, payment, event);
    await markPaid(connection, payment.PaymentID, event.providerPaymentId);
    if (!canTake(invoice, payment.PaymentAmount)) return flagRefundNeeded(connection, payment, invoice);
    await applyPayment(connection, invoice, payment.PaymentID, payment.PaymentAmount, null);
    return "applied";
  });
}`,
  },
  {
    id: "locked-job-claim",
    title: "Two photographers, one job",
    explanation:
      "The job row is locked before anything is checked, so when two photographers claim the same job at once the second waits and then finds it taken. A claim that overlaps a shoot the photographer already holds is refused.",
    path: "backend/src/modules/jobs/claim-service.ts",
    lines: { start: 16, end: 44 },
    language: "typescript",
    code: `// CLAIMING AND RELEASING JOBS
// The job row is locked before anything is checked, so when two employees claim the same job at once the second
// waits, then finds it already CLAIMED.

export async function claimJob(auth: AuthContext, transactionId: number): Promise<void> {
  const employeeId = requireOwnEmployeeProfile(auth);
  await withTransaction(async (connection) => {
    const job = await lockJob(connection, transactionId);
    requireJobStatus(job, "AVAILABLE");
    if (job.EmployeeID !== null) throw new AppError(409, "INVALID_STATE", "This job already has an employee");
    const employee = await lockActiveEmployee(connection, employeeId);
    await assertNoOverlap(connection, employeeId, job);
    await setJobEmployee(connection, transactionId, employeeId);
    await changeTransactionStatus(connection, {
      transactionId,
      from: "AVAILABLE",
      to: "CLAIMED",
      userId: auth.userId,
    });
    await insertClaimHistory(connection, {
      transactionId,
      employeeId,
      userId: auth.userId,
      action: "CLAIM",
      reason: null,
    });
    await notifyCustomerAssigned(connection, job, employee.FullName);
  });
}`,
  },
] satisfies [SnippetInput, SnippetInput];
