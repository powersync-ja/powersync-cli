import type { Document } from 'yaml';

/** Set a top-level service.yaml section, separated from the preceding section by a blank line. */
export function setServiceSection(service: Document, key: string, value: unknown): void {
  const keyNode = service.createNode(key);
  keyNode.spaceBefore = true;
  service.set(keyNode, value);
}
