export function buildSearchableText(
  title: string,
  messages: { content: string }[],
  tags: string[] = []
): string {
  return `${title}\n${tags.join(" ")}\n${messages.map((message) => message.content).join("\n")}`.toLowerCase();
}

export function computeContentHash(input: string): string {
  let hash = 5381;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 33) ^ input.charCodeAt(i);
  }
  return (hash >>> 0).toString(16);
}
