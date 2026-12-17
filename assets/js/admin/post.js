import { isMap, parseDocument } from './vendor/yaml.js';

const metadataPattern = /^---[ \t]*\r?\n((?:[\s\S]*?\r?\n)?)---[ \t]*(?:\r?\n|$)/;
const dateInSeoul = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' });
const timeInSeoul = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Seoul', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
});

export function today(now = new Date()) {
  return dateInSeoul.format(now);
}

export function slugFromTitle(title) {
  return title.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');
}

export function newPostPath(date, slug) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('게시일을 입력하세요.');
  if (slug.length > 80 || !/^[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*$/u.test(slug)) {
    throw new Error('URL 이름에는 글자, 숫자, 하이픈을 사용하세요.');
  }
  return `_posts/${date}-${slug.normalize('NFC')}.md`;
}

function splitPost(markdown) {
  const header = metadataPattern.exec(markdown);
  const metadata = parseDocument(header?.[1] ?? '', { version: '1.1' });
  if (metadata.errors.length || (metadata.contents !== null && !isMap(metadata.contents))) {
    throw new Error('글의 YAML 설정을 읽지 못했습니다. 저장소에서 front matter를 확인하세요.');
  }
  if (metadata.contents === null) metadata.contents = metadata.createNode({});
  return { metadata, body: header ? markdown.slice(header[0].length).replace(/^\r?\n/, '') : markdown };
}

function displayList(value) {
  if (Array.isArray(value)) return value.join('\n');
  return typeof value === 'string' ? value.trim().replace(/\s+/g, '\n') : '';
}

function readFields(metadata, body) {
  const values = metadata.toJS({ maxAliasCount: 100 }) ?? {};
  return {
    title: typeof values.title === 'string' ? values.title : '',
    description: typeof values.description === 'string' ? values.description : '',
    categories: displayList(values.categories),
    tags: displayList(values.tags),
    math: values.math === true,
    mermaid: values.mermaid === true,
    body
  };
}

export function postFields(markdown) {
  const { metadata, body } = splitPost(markdown);
  return readFields(metadata, body);
}

export function writePost(markdown, fields, now = new Date()) {
  const { metadata, body } = splitPost(markdown ?? '');
  const previous = readFields(metadata, body);
  if (fields.title !== previous.title || !metadata.has('title')) metadata.set('title', fields.title.trim());

  if (fields.description !== previous.description) {
    const description = fields.description.trim();
    if (description) metadata.set('description', description);
    else metadata.delete('description');
  }
  for (const key of ['categories', 'tags']) {
    if (fields[key] === previous[key]) continue;
    const entries = fields[key].split('\n').map((item) => item.trim().normalize('NFC')).filter(Boolean);
    metadata.set(key, [...new Set(key === 'tags' ? entries.map((item) => item.toLowerCase()) : entries)]);
  }
  for (const key of ['math', 'mermaid']) {
    if (fields[key] !== previous[key]) metadata.set(key, fields[key]);
  }

  if (markdown !== null) {
    metadata.set('last_modified_at', `${today(now)} ${timeInSeoul.format(now)} +0900`);
  } else {
    const publishTime = fields.date === today(now) ? timeInSeoul.format(now) : '00:00:00';
    metadata.set('date', `${fields.date} ${publishTime} +0900`);
  }
  const finalNewline = fields.body.endsWith('\n') ? '' : '\n';
  return `---\n${metadata.toString({ directives: false, lineWidth: 0 })}---\n\n${fields.body}${finalNewline}`;
}
