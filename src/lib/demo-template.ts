import { Liquid } from 'liquidjs';

const options = {
  templates: {},
  strictVariables: true,
  strictFilters: true,
  parseLimit: 65536,
  renderLimit: 100,
  memoryLimit: 8192,
};
const text = new Liquid(options);
const html = new Liquid({ ...options, outputEscape: 'escape' });

export async function previewTemplate(definition: Record<string, unknown>, variables: object) {
  const result = { ...definition };
  for (const field of ['title', 'subject', 'text', 'html']) {
    const source = definition[field];
    if (typeof source === 'string') {
      result[field] = await (field === 'html' ? html : text).parseAndRender(source, variables);
    }
  }
  return result;
}
