import { type Document, isCollection, isDocument, isNode, isPair, visit, type YAMLMap, type YAMLSeq } from 'yaml';

type CommentLine = { indent: number; text: null | string };

function lineStartOffsets(source: string): number[] {
  const starts = [0];
  for (const match of source.matchAll(/\n/g)) starts.push(match.index + 1);

  return starts;
}

function columnOf(offset: number, starts: number[]): number {
  let low = 0;
  let high = starts.length - 1;
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    if (starts[mid] <= offset) low = mid;
    else high = mid - 1;
  }

  return offset - starts[low];
}

/** Comment and blank lines that make up a collection's trailing comment, read from the source. */
function readTrailingLines(source: string, from: number, to: number, starts: number[]): CommentLine[] | undefined {
  const lines = source.slice(from, to).split('\n');
  // The first fragment ends the line holding the collection's last value.
  if (columnOf(from, starts) !== 0) lines.shift();
  // A region ending in a newline leaves an empty fragment that is not a blank line.
  if (lines.at(-1) === '') lines.pop();

  const result: CommentLine[] = [];
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed === '') {
      result.push({ indent: 0, text: null });
    } else if (trimmed.startsWith('#')) {
      result.push({ indent: line.length - line.trimStart().length, text: trimmed.slice(1) });
    } else {
      // Unexpected content: leave the parsed comment untouched.
      return undefined;
    }
  }

  return result;
}

/** Converts lines to the yaml library's comment format: blank lines are empty strings. */
function toComment(lines: CommentLine[]): string | undefined {
  let end = lines.length - 1;
  while (end >= 0 && lines[end].text === null) end--;
  if (end === -1) return undefined;
  const body = lines
    .slice(0, end + 1)
    .map((line) => line.text ?? '')
    .join('\n');
  return end < lines.length - 1 ? `${body}\n` : body;
}

function appendComment(existing: null | string | undefined, addition: string): string {
  return existing ? `${existing}\n\n${addition}` : addition;
}

type Ancestors = readonly unknown[];

/** Index in `path` of the closest block collection indented at or below `indent`. */
function findTargetIndex(path: Ancestors, indent: number, starts: number[]): number {
  for (let i = path.length - 1; i >= 0; i--) {
    const ancestor = path[i];
    if (isCollection(ancestor) && !ancestor.flow && ancestor.range && columnOf(ancestor.range[0], starts) <= indent) {
      return i;
    }
  }

  return -1;
}

/**
 * Place `comment` before the item that follows `path[targetIndex + 1]`, or at the end of the target.
 * `path` ends with the collection the comment was taken from.
 */
function placeComment(path: Ancestors, targetIndex: number, comment: string, spaceBefore: boolean): void {
  const target = path[targetIndex] as YAMLMap | YAMLSeq;
  const child = path[targetIndex + 1];
  const childIndex = (target.items as unknown[]).indexOf(child);
  const nextItem = childIndex === -1 ? undefined : target.items[childIndex + 1];
  const nextNode = isPair(nextItem) ? nextItem.key : nextItem;

  if (isNode(nextNode)) {
    nextNode.commentBefore = nextNode.commentBefore
      ? `${comment.replace(/\n$/, '')}\n\n${nextNode.commentBefore}`
      : comment;
    nextNode.spaceBefore = nextNode.spaceBefore || spaceBefore;
    return;
  }

  const document = path[0];
  if (isDocument(document) && targetIndex === 1) {
    // Comments after the last top-level item belong to the document.
    document.comment = appendComment(document.comment, comment);
  } else {
    target.comment = appendComment(target.comment, comment);
  }
}

/**
 * The yaml library attaches comments that follow a nested block collection to that collection,
 * even when they are written at a lower indent (for example, a top-level comment block placed after
 * a nested map). When the document is stringified, those comments are re-indented to the nested level.
 *
 * This moves each such comment back to the collection at its original indent, as the comment before
 * the next item, or as that collection's trailing comment when there is no next item.
 */
export function restoreDedentedComments(document: Document, source: string): void {
  const starts = lineStartOffsets(source);

  visit(document, {
    Collection(_key, node, path) {
      const collection = node as YAMLMap | YAMLSeq;
      if (collection.flow || !collection.comment || !collection.range) return;

      const [start, valueEnd, nodeEnd] = collection.range;
      const indent = columnOf(start, starts);
      const lines = readTrailingLines(source, valueEnd, nodeEnd, starts);
      const split = lines?.findIndex((line) => line.text !== null && line.indent < indent) ?? -1;
      if (!lines || split === -1) return;

      const moved = lines.slice(split);
      const movedComment = toComment(moved);
      const targetIndex = findTargetIndex(path, moved[0].indent, starts);
      if (!movedComment || targetIndex === -1) return;

      const blankBefore = split > 0 && lines[split - 1].text === null;
      // Blank lines before the moved comment separate it from what precedes it, not from the kept comment.
      const kept = lines.slice(0, split).filter((line, index, all) => all.slice(index).some((l) => l.text !== null));
      collection.comment = toComment(kept) ?? null;
      placeComment([...path, collection], targetIndex, movedComment, blankBefore);
    }
  });
}
