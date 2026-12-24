/**
 * Plain-text email rendering for operator messages.
 *
 * Account Messages is the source of truth; email is only a courier. This module
 * therefore accepts already-validated plain text and never produces HTML or an
 * open-tracking surface. Announcement mail carries both a visible unsubscribe
 * link and RFC 8058 headers. Service mail deliberately carries neither because
 * it is transactional and is not governed by marketing preferences.
 */

export type OperatorMessageClass = "service" | "announcement";

export interface OperatorMessageEmailInput {
  messageClass: OperatorMessageClass;
  subject: string;
  body: string;
  accountUrl: string;
  /** The function's own address: the header's one-click POST goes there, a reader's click to the site's page. */
  unsubscribeUrl?: string | null;
  /** The notice of a suspension: its reader cannot sign in, so no Account line. */
  accountClosed?: boolean;
}
export interface RenderedOperatorMessageEmail {
  subject: string;
  text: string;
  headers?: Record<string, string>;
}

function cleanRequired(value: string, label: string): string {
  const text = String(value || "").trim();
  if (!text) throw new Error(`${label} is required`);
  return text;
}

export function renderOperatorMessageEmail(
  input: OperatorMessageEmailInput,
): RenderedOperatorMessageEmail {
  const subject = cleanRequired(input.subject, "subject");
  const body = cleanRequired(input.body, "body");
  const accountUrl = cleanRequired(input.accountUrl, "account URL");

  if (input.messageClass === "service") {
    const feedbackUrl = `${new URL(accountUrl).origin}/feedback`;
    return {
      subject,
      text: [
        body,
        "",
        ...(input.accountClosed ? [] : [
          "This notice is also in Account, under Messages:",
          accountUrl,
          "",
        ]),
        `Support: ${feedbackUrl}`,
        "",
        "SettlementForge",
      ].join("\n"),
    };
  }

  const unsubscribeUrl = cleanRequired(
    input.unsubscribeUrl || "",
    "announcement unsubscribe URL",
  );
  // The function's host sends HTML as plain text, so the link a reader opens is a page of the site itself.
  // Its token stands behind a #: a browser sends that part to no server, so no request log keeps it.
  const unsubscribePage = `${new URL(accountUrl).origin}/unsubscribe.html#${new URL(unsubscribeUrl).search.slice(1)}`;
  return {
    subject,
    text: [
      body,
      "",
      "This announcement is also in Account, under Messages:",
      accountUrl,
      "",
      "You can turn product updates off in Account, under Preferences, or here:",
      unsubscribePage,
      "",
      "SettlementForge",
    ].join("\n"),
    headers: {
      "List-Unsubscribe": `<${unsubscribeUrl}>`,
      "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
    },
  };
}
