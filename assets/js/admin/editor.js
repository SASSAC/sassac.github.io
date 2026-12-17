import { githubClient } from './github.js';
import { newPostPath, postFields, slugFromTitle, today, writePost } from './post.js';

const byId = (id) => document.getElementById(id);
const app = byId('admin-app');
const connectPanel = byId('connect-panel');
const connectForm = byId('connect-form');
const connectMessage = byId('connect-message');
const tokenInput = byId('github-token');
const disconnect = byId('disconnect');
const workspace = byId('workspace');
const workspaceMessage = byId('workspace-message');
const postList = byId('post-list');
const emptyPosts = byId('empty-posts');
const refreshPosts = byId('refresh-posts');
const newPost = byId('new-post');
const editorTitle = byId('editor-title');
const editorEmpty = byId('editor-empty');
const editorFields = byId('editor-fields');
const editorForm = byId('post-form');
const newPostFields = byId('new-post-fields');
const deletePost = byId('delete-post');
const fields = editorForm.elements;

let client = null;
let posts = [];
let draft = null;
let busy = false;

function setMessage(element, message, error = false) {
  element.textContent = message;
  element.hidden = !message;
  element.toggleAttribute('data-error', error);
}

function setBusy(value) {
  busy = value;
  tokenInput.disabled = value;
  connectForm.querySelector('button').disabled = value;
  disconnect.disabled = value;
  newPost.disabled = value;
  refreshPosts.disabled = value;
  editorFields.disabled = value;
  postList.inert = value;
}

async function perform(messageElement, operation) {
  if (busy) return;
  setBusy(true);
  setMessage(messageElement, '');
  try {
    await operation();
  } catch (error) {
    setMessage(messageElement, error.message, true);
  } finally {
    setBusy(false);
  }
}

function formValues() {
  return {
    title: fields.title.value,
    description: fields.description.value,
    slug: fields.slug.value,
    date: fields.date.value,
    categories: fields.categories.value,
    tags: fields.tags.value,
    math: fields.math.checked,
    mermaid: fields.mermaid.checked,
    body: fields.body.value
  };
}

function hasEdits() {
  return draft && draft.savedForm !== JSON.stringify(formValues());
}

function canLeaveDraft() {
  return !hasEdits() || window.confirm('저장하지 않은 변경사항을 버릴까요?');
}

function renderPostList() {
  postList.replaceChildren();
  emptyPosts.hidden = posts.length > 0;
  for (const post of posts) {
    const item = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = post.path.slice('_posts/'.length);
    if (draft?.path === post.path) button.setAttribute('aria-current', 'true');
    button.addEventListener('click', () => {
      if (busy || !canLeaveDraft()) return;
      perform(workspaceMessage, async () => {
        showEditor(post, await client.loadPost(post));
        editorTitle.focus();
      });
    });
    item.append(button);
    postList.append(item);
  }
}

function showEditor(post, markdown) {
  const values = postFields(markdown ?? '');
  const isNew = !post;
  editorForm.reset();
  for (const name of ['title', 'description', 'categories', 'tags', 'body']) fields[name].value = values[name];
  for (const name of ['math', 'mermaid']) fields[name].checked = values[name];
  fields.slug.required = isNew;
  fields.date.required = isNew;
  fields.date.value = isNew ? today() : '';
  newPostFields.hidden = !isNew;
  deletePost.hidden = isNew;
  editorTitle.textContent = isNew ? '새 글 작성' : '게시글 수정';
  editorEmpty.hidden = true;
  editorForm.hidden = false;
  draft = { path: post?.path, sha: post?.sha, markdown, savedForm: JSON.stringify(formValues()), suggestedSlug: '' };
  renderPostList();
}

function clearEditor() {
  draft = null;
  editorForm.reset();
  editorForm.hidden = true;
  editorEmpty.hidden = false;
  editorTitle.textContent = '게시글 편집';
}

async function updatePostList(message) {
  try {
    posts = await client.listPosts();
    renderPostList();
    setMessage(workspaceMessage, message);
  } catch {
    setMessage(workspaceMessage, `${message} 목록을 다시 불러오려면 새로고침을 누르세요.`);
  }
}

const trustedWindow = window.top === window.self && !window.opener;
app.hidden = !trustedWindow;
byId('blocked-window').hidden = trustedWindow;

connectForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!trustedWindow) return;
  const token = tokenInput.value.trim();
  tokenInput.value = '';
  perform(connectMessage, async () => {
    if (!token.startsWith('github_pat_')) throw new Error('GitHub에서 만든 저장소 전용 fine-grained 토큰을 입력하세요.');
    const candidate = githubClient(app.dataset.repository, app.dataset.branch, token);
    await candidate.verifyAccess();
    posts = await candidate.listPosts();
    client = candidate;
    connectPanel.hidden = true;
    workspace.hidden = false;
    disconnect.hidden = false;
    renderPostList();
  });
});

disconnect.addEventListener('click', () => {
  if (busy || !canLeaveDraft()) return;
  client = null;
  posts = [];
  clearEditor();
  renderPostList();
  workspace.hidden = true;
  disconnect.hidden = true;
  connectPanel.hidden = false;
  setMessage(workspaceMessage, '');
  setMessage(connectMessage, 'GitHub 연결을 해제했습니다.');
  tokenInput.focus();
});

refreshPosts.addEventListener('click', () => perform(workspaceMessage, async () => {
  posts = await client.listPosts();
  renderPostList();
  setMessage(workspaceMessage, '게시글 목록을 불러왔습니다.');
}));

newPost.addEventListener('click', () => {
  if (busy || !canLeaveDraft()) return;
  setMessage(workspaceMessage, '');
  showEditor(null, null);
  fields.title.focus();
});

fields.title.addEventListener('input', () => {
  if (!draft || draft.path || fields.slug.value !== draft.suggestedSlug) return;
  draft.suggestedSlug = slugFromTitle(fields.title.value).slice(0, 80).replace(/-$/, '');
  fields.slug.value = draft.suggestedSlug;
});

editorForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!draft) return;
  perform(workspaceMessage, async () => {
    const values = formValues();
    if (!values.title.trim() || !values.body.trim()) throw new Error('제목과 본문을 입력하세요.');
    if (draft.path && !hasEdits()) {
      setMessage(workspaceMessage, '저장할 변경사항이 없습니다.');
      return;
    }

    const path = draft.path ?? newPostPath(values.date, values.slug.trim());
    const markdown = writePost(draft.markdown, values);
    const result = await client.savePost(path, markdown, draft.sha);
    showEditor({ path, sha: result.content.sha }, markdown);
    await updatePostList('저장했습니다. GitHub Pages 배포가 완료되면 공개 글에 반영됩니다.');
  });
});

deletePost.addEventListener('click', () => {
  if (busy || !draft?.path || !window.confirm(`이 게시글을 삭제할까요?\n${draft.path}`)) return;
  perform(workspaceMessage, async () => {
    await client.deletePost(draft.path, draft.sha);
    clearEditor();
    await updatePostList('삭제했습니다. GitHub Pages 배포가 완료되면 공개 목록에서 빠집니다.');
  });
});

window.addEventListener('beforeunload', (event) => {
  if (hasEdits()) event.preventDefault();
});
