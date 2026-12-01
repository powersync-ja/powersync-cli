import { type Document, isMap, isScalar, isSeq, type Scalar } from 'yaml';

/** Preserve token tags and comments when extending the Service token list. */
export function addServiceToken(service: Document, token: Scalar<string>): boolean {
  const api = service.get('api', true);
  if (api === undefined || (isScalar(api) && api.value === null)) {
    const apiConfig = service.createNode({ tokens: [token] });
    apiConfig.comment = api?.comment;
    apiConfig.commentBefore = api?.commentBefore;
    apiConfig.spaceBefore = api?.spaceBefore;
    service.set('api', apiConfig);
    return true;
  }

  if (!isMap(api)) throw new Error('Expected api in service.yaml to be a mapping.');
  const tokens = api.get('tokens');
  if (tokens == null) {
    api.set('tokens', service.createNode([token]));
    return true;
  }

  if (!isSeq(tokens)) throw new Error('Expected api.tokens in service.yaml to be a list.');
  if (tokens.items.some((item) => isScalar(item) && item.tag === token.tag && item.value === token.value)) return false;
  tokens.add(token);
  return true;
}
