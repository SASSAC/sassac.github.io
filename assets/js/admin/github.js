const apiOrigin = 'https://api.github.com';

function postSegments(path) {
  const segments = path.split('/');
  if (
    segments.length < 2 || segments[0] !== '_posts' || !/\.(md|markdown)$/i.test(segments.at(-1)) ||
    segments.some((segment) => !segment || segment === '.' || segment === '..' || /[\\\u0000-\u001f\u007f]/.test(segment))
  ) {
    throw new Error('게시글 경로가 올바르지 않습니다.');
  }
  return segments;
}

function encodeMarkdown(markdown) {
  const bytes = new TextEncoder().encode(markdown);
  const chunks = [];
  for (let offset = 0; offset < bytes.length; offset += 8192) {
    chunks.push(String.fromCharCode(...bytes.subarray(offset, offset + 8192)));
  }
  return btoa(chunks.join(''));
}

export function githubClient(repository, branch, token) {
  const base = `/repos/${repository.split('/').map(encodeURIComponent).join('/')}`;

  async function request(path, method = 'GET', payload) {
    const headers = { Accept: 'application/vnd.github+json', Authorization: `Bearer ${token}` };
    if (payload) headers['Content-Type'] = 'application/json';
    let response;
    try {
      response = await fetch(`${apiOrigin}${base}${path}`, {
        method,
        headers,
        body: payload ? JSON.stringify(payload) : undefined,
        credentials: 'omit',
        redirect: 'error',
        cache: 'no-store',
        signal: AbortSignal.timeout(20000)
      });
    } catch {
      const retryHint = method === 'GET' ? '잠시 후 다시 시도하세요.' : '새로고침으로 저장소 상태를 확인한 뒤 다시 시도하세요.';
      throw new Error(`GitHub에 연결하지 못했습니다. ${retryHint}`);
    }

    if (response.ok) return response.json();
    if (response.status === 401) throw new Error('토큰이 유효하지 않거나 만료되었습니다.');
    if (response.status === 403) throw new Error('GitHub가 요청을 거부했습니다. 토큰의 저장소 접근과 Contents 쓰기 권한을 확인하세요.');
    if (response.status === 404) throw new Error('저장소 또는 글을 찾을 수 없습니다. 토큰의 저장소 접근을 확인하고 목록을 새로고침하세요.');
    if (response.status === 409 || response.status === 422) {
      throw new Error('GitHub에서 변경이 충돌하거나 거부되었습니다. 새로고침 후 파일 이름과 최신 버전을 확인하세요.');
    }
    throw new Error(`GitHub 요청을 처리하지 못했습니다 (${response.status}).`);
  }

  function contentPath(path) {
    return `/contents/${postSegments(path).map(encodeURIComponent).join('/')}`;
  }

  return {
    async verifyAccess() {
      const repository = await request('');
      if (repository.permissions?.push === false) {
        throw new Error('이 저장소에 글을 저장할 권한이 없습니다. 토큰의 저장소 접근을 확인하세요.');
      }
    },

    async listPosts() {
      const tree = await request(`/git/trees/${encodeURIComponent(branch)}?recursive=1`);
      if (tree.truncated) throw new Error('저장소가 너무 커서 글 목록을 모두 가져오지 못했습니다.');
      return tree.tree
        .filter((entry) => entry.type === 'blob' && /^100(?:644|755)$/.test(entry.mode) && /^_posts\/.+\.(md|markdown)$/i.test(entry.path))
        .sort((left, right) => right.path.split('/').at(-1).localeCompare(left.path.split('/').at(-1)));
    },

    async loadPost(post) {
      postSegments(post.path);
      if (!/^[a-f0-9]{40}$/.test(post.sha)) throw new Error('게시글 버전을 확인하지 못했습니다.');
      const blob = await request(`/git/blobs/${post.sha}`);
      if (blob.encoding !== 'base64') throw new Error('Markdown 파일의 인코딩을 확인하지 못했습니다.');
      const bytes = Uint8Array.from(atob(blob.content), (character) => character.charCodeAt(0));
      return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    },

    async savePost(path, markdown, sha) {
      const name = postSegments(path).at(-1);
      return request(contentPath(path), 'PUT', {
        message: `${sha ? 'Update' : 'Publish'} post: ${name}`,
        content: encodeMarkdown(markdown),
        branch,
        ...(sha && { sha })
      });
    },

    async deletePost(path, sha) {
      const name = postSegments(path).at(-1);
      return request(contentPath(path), 'DELETE', {
        message: `Delete post: ${name}`,
        branch,
        sha
      });
    }
  };
}
