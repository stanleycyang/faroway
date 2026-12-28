/**
 * Splits rendered article HTML near a clean top-level block boundary
 * (~25-35% through the post) so mid-article comparison tables, calculators,
 * and Asia essentials cards appear where readers actually engage—never
 * inside an open list, table, or blockquote.
 */
export function splitArticleHtmlForMidInsert(html: string): {
  before: string;
  after: string;
} {
  if (!html || html.length < 1200) {
    return { before: html, after: "" };
  }

  // Prefer inserting right before the 2nd top-level <h2> heading if in a sensible window
  const h2Matches = Array.from(html.matchAll(/<h2\b[^>]*>/gi));
  if (h2Matches.length >= 2) {
    const secondH2 = h2Matches[1];
    if (
      secondH2.index !== undefined &&
      secondH2.index >= 400 &&
      secondH2.index <= html.length * 0.55
    ) {
      return {
        before: html.slice(0, secondH2.index),
        after: html.slice(secondH2.index),
      };
    }
  }

  // Fallback: walk tokens so we only split after a top-level </p> outside
  // blockquote, ul, ol, table, and pre containers.
  const tokenRe = /<(\/?)(blockquote|ul|ol|table|pre|p)\b[^>]*>/gi;
  let containerDepth = 0;
  let topLevelPCloseCount = 0;
  let match: RegExpExecArray | null;
  while ((match = tokenRe.exec(html)) !== null) {
    const isClose = match[1] === "/";
    const tag = match[2].toLowerCase();
    if (tag !== "p") {
      containerDepth = Math.max(0, containerDepth + (isClose ? -1 : 1));
    } else if (isClose && containerDepth === 0) {
      topLevelPCloseCount += 1;
      if (topLevelPCloseCount === 3) {
        const cut = match.index + match[0].length;
        if (cut < html.length - 200) {
          return {
            before: html.slice(0, cut),
            after: html.slice(cut),
          };
        }
        break;
      }
    }
  }

  return { before: html, after: "" };
}
