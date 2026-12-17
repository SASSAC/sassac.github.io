# 기술 블로그

정보보안과 컴퓨터 과학 학습 내용을 기록하는 정적 블로그입니다. Jekyll과 Chirpy를 사용하며 GitHub Pages에 배포합니다.

## 디렉터리 구조

| 경로 | 역할 |
| --- | --- |
| `index.html` | Chirpy의 홈 게시글 목록을 사용하는 진입점 |
| `_config.yml` | 제목, 언어, 시간대, 주소, 게시글 기본값과 발행 제외 경로 |
| `_posts/` | 공개할 Markdown 게시글 |
| `_tabs/` | 사이드바의 카테고리, 태그, 아카이브, 소개, 글 관리 탭 |
| `_data/contact.yml` | 사이드바의 GitHub 프로필 및 피드 링크 |
| `_data/authors.yml` | 게시글 기본 작성자와 선택적 프로필 링크 |
| `_data/locales/ko-KR.yml` | 한국어 표시 문구 및 저작물 라이선스 설정 |
| `_includes/metadata-hook.html` | Chirpy 훅을 통해 공통 CSS와 게시글별 CSS·JS를 연결 |
| `assets/css/jekyll-theme-chirpy.scss` | Chirpy Sass 진입점을 오버라이드해 시스템 글꼴 지정 |
| `assets/css/custom.css` | 공통 글꼴, 본문과 표 스타일 |
| `assets/css/posts/`, `assets/js/posts/` | 게시글별 스타일, 스크립트 및 인터랙티브 예제 |
| `assets/js/data/mathjax.js` | Chirpy MathJax 설정 오버라이드 |
| `assets/css/admin.css`, `assets/js/admin/` | 웹 글 편집기, GitHub 저장소 연결, YAML 편집 |
| `assets/mathjax-newcm-font/` | MathJax 수식 조판에 쓰는 브라우저용 New Computer Modern 글꼴 자산 |
| `assets/img/posts/<글-슬러그>/` | 게시글별 이미지 및 캡션에 쓰는 원본 파일 |
| `assets/lib/`, `.gitmodules` | 고정된 Chirpy 공식 정적 자산과 Git 서브모듈 설정 |
| `.ruby-version`, `Gemfile`, `Gemfile.lock` | Ruby 버전, 젬 선언, Windows와 Linux용 의존성 잠금 |
| `.github/workflows/pages-deploy.yml` | 기본 브랜치 빌드·배포와 PR 빌드 검증 |
| `.gitignore` | 빌드 결과, 설치 캐시, 로컬 환경 파일 및 로그를 Git에서 제외 |
| `_site/` | Jekyll이 생성하는 배포 파일 |

## Windows 설치 및 로컬 실행

1. Git과 [RubyInstaller의 Ruby 3.4.x + Devkit](https://rubyinstaller.org/downloads/)를 설치합니다. CI와 같은 버전은 `.ruby-version`에서 확인합니다.
2. 설치 마지막 단계에서 `ridk install`의 MSYS2 및 MINGW 개발 도구 항목을 선택합니다. 설치 후 PowerShell을 새로 열어 `ruby -v`와 `bundle -v`를 확인합니다.
3. 프로젝트 폴더에서 다음 명령을 실행합니다. `Gemfile.lock`에 기록된 Bundler 버전이 필요할 경우 `gem install bundler -v <버전>`으로 설치합니다.

```powershell
git submodule update --init
bundle config set --local path vendor/bundle
bundle install

$env:JEKYLL_ENV = 'production'
bundle exec jekyll serve --host 127.0.0.1
```

브라우저에서 `http://127.0.0.1:4000/`을 엽니다. `Ctrl+C`로 서버를 종료합니다. 네이티브 Ruby 환경 구성에 문제가 있으면 Ruby 3.4가 설치된 Dev Container에서 같은 Bundler·Jekyll 명령을 실행하고 4000번 포트를 전달할 수 있습니다. [Jekyll Windows 가이드](https://jekyllrb.com/docs/windows/) · [Chirpy 개발 환경 가이드](https://chirpy.cotes.page/posts/getting-started/)

### 배포용 빌드 확인

```powershell
$env:JEKYLL_ENV = 'production'
bundle exec jekyll build
bundle exec htmlproofer _site --disable-external
```

Windows의 HTMLProofer가 `libcurl`을 찾지 못하면 Git for Windows에 포함된 DLL 경로를 `$env:RUBY_DLL_PATH = 'C:\Program Files\Git\mingw64\bin'`으로 지정한 뒤 다시 실행합니다. Git이 다른 폴더에 설치되어 있으면 경로를 맞춰 입력합니다. GitHub Actions는 Ubuntu에서 검사합니다.

프로젝트 사이트처럼 하위 경로에서 미리보려면 `bundle exec jekyll serve --host 127.0.0.1 --baseurl /blog`를 실행하고 `http://127.0.0.1:4000/blog/`를 엽니다. 샘플 글에 방문해 코드 복사, 목차, 이미지, 라이트·다크 모드, 수식·다이어그램과 BFS 버튼을 확인합니다. 사이드바의 피드는 `/feed.xml`의 Atom 피드입니다.

## GitHub Pages 배포

1. `_config.yml`에서 `title`, `tagline`, `description`, `social.name`을 운영 정보로 변경하고, `_data/authors.yml`의 `blog.name`에 게시글 작성자 이름을 입력합니다. `github.username`에 GitHub 사용자명을 넣으면 사이드바 프로필 링크가 표시됩니다. 게시글 작성자 이름에도 링크를 연결하려면 `_data/authors.yml`의 `blog.url`에 공개 프로필 URL을 넣습니다.
2. GitHub에 사용할 저장소의 **Settings → Pages → Build and deployment → Source**에서 **GitHub Actions**를 선택합니다. 워크플로는 `configure-pages`가 반환하는 사이트 주소와 하위 경로를 빌드에 적용합니다. `_config.yml`의 `url`과 `baseurl`은 로컬 기본값이며 수동 제작·배포에서 변경할 수 있습니다. `url`에는 `https://<계정>.github.io`처럼 호스트까지, `baseurl`에는 프로젝트 사이트라면 `/<저장소>`를 넣습니다. 사용자 사이트와 루트 도메인에서는 `baseurl`을 빈 문자열로 둡니다.
3. 변경 사항을 커밋해 GitHub의 기본 브랜치에 반영하면 자동 배포됩니다. GitHub의 **Actions** 탭에서 기본 브랜치를 선택해 **Run workflow**로도 실행할 수 있습니다. PR에서는 빌드와 내부 링크 검증을 실행합니다. Actions 실행 결과의 `github-pages` 환경에서 게시 주소를 확인합니다. [GitHub Pages 배포 문서](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

`기술 블로그`와 `블로그 작성자`는 임시값입니다. 기본 시간대는 `Asia/Seoul`, UI 언어는 `ko-KR`입니다. 연결된 GitHub 저장소는 `SASSAC/sassac.github.io`이고, 배포 주소는 Pages 설정에서 읽습니다. 라이선스를 표시할 때는 `_data/locales/ko-KR.yml`의 `copyright` 항목에 사용할 문구와 링크를 설정합니다.

## 게시글 작성

### 웹에서 작성·수정·삭제

1. 사이트 사이드바에서 **글 관리**를 엽니다. **토큰 만들기**를 따라 GitHub에서 fine-grained 개인 액세스 토큰을 발급합니다. 리소스 소유자는 `SASSAC`, 저장소는 `sassac.github.io`만 선택하고, 저장소 권한 **Contents**에 **Read and write**를 부여합니다. [GitHub 토큰 발급 문서](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens#creating-a-fine-grained-personal-access-token)
2. 토큰 입력란에 발급한 값을 붙여 넣고 **연결**을 누릅니다. 토큰은 열린 탭의 메모리에만 보관하며 `api.github.com`으로 요청할 때 사용합니다. 탭을 새로고침하거나 연결을 해제하면 다시 입력해야 합니다.
3. **새 글**로 제목, URL 이름, 게시일, 카테고리, 태그, Markdown 본문을 입력합니다. 카테고리와 태그는 한 줄에 하나씩 입력합니다. 이 글에 새 이름을 저장하면 해당 분류가 생성됩니다. 기존 글은 목록에서 선택해 수정하거나 **글 삭제**로 삭제합니다.
4. **저장하고 배포**나 삭제는 저장소 기본 브랜치에 커밋을 만듭니다. GitHub Actions 빌드가 끝나면 공개 사이트에 반영됩니다. 삭제한 글은 Git 이전 커밋에서 복구할 수 있습니다. 다른 곳에서 먼저 수정된 파일은 최신 내용을 확인한 뒤 다시 편집합니다.

### Markdown 파일로 작성

`_posts/YYYY-MM-DD-제목.md`를 만듭니다. URL을 안정적으로 유지하려면 파일명에 영문 소문자, 숫자, 하이픈으로 된 슬러그를 사용합니다. 아래 YAML 블록 다음에 Markdown 본문을 작성합니다.

```yaml
---
title: 해시 함수의 기본 성질
description: 해시 함수의 입력, 출력, 충돌을 정리합니다.
date: 2026-12-17 09:00:00 +0900
last_modified_at: 2026-12-17 15:00:00 +0900
categories: [정보보안, 암호학]
tags: [hash, cryptography]
---
```

- `date`는 게시 시각입니다. 글을 수정할 때 `last_modified_at`을 입력하면 게시일과 함께 표시됩니다.
- `categories`에는 상위·하위 항목을 순서대로 쓰고, `tags`에는 검색할 키워드를 씁니다. 새 이름을 front matter에 추가하면 분류 페이지가 생성됩니다.
- 본문 제목에는 `##`와 `###`를 사용합니다. 한 글에서 목차를 숨기려면 `toc: false`를 지정합니다.
- 코드 블록의 여는 백틱 뒤에 `python`처럼 언어 이름을 붙이면 구문 강조와 복사 버튼이 적용됩니다.
- 수식은 `math: true`를 추가하고 `$$`로 감쌉니다. 블록 수식은 앞뒤에 빈 줄을 둡니다. Mermaid는 `mermaid: true`를 추가하고 `mermaid` 코드 블록에 다이어그램을 작성합니다. [Chirpy 게시글 작성 문서](https://chirpy.cotes.page/posts/write-a-new-post/)

### 이미지, HTML, 표

이미지를 `assets/img/posts/<글-슬러그>/`에 넣고, 대체 텍스트와 이미지의 실제 가로·세로 크기를 지정합니다. 다음 줄의 이탤릭 텍스트는 캡션이 됩니다.

```markdown
![BFS 거리 단계](/assets/img/posts/breadth-first-search/layers.png){: width="900" height="320" }
_출발점에서의 거리별로 정점을 나눈 모습입니다._
```

본문에 HTML을 쓸 수 있습니다. HTML 블록 안에서 Markdown도 렌더링하려면 `<div markdown="1">`처럼 Kramdown 속성을 지정합니다. Markdown 표의 머리글 구분 줄에서 `:---`, `:---:`, `---:`를 사용해 왼쪽·가운데·오른쪽 정렬을 지정합니다. 표 바로 아래에 `{: .my-table }`를 추가하면 CSS로 해당 표를 꾸밀 수 있습니다. 세부 행이나 셀을 제어해야 하는 표는 HTML로 작성하고 `<th scope="col">`로 헤더 의미를 표시합니다.

### 게시글별 CSS와 JavaScript

사이트 전체에 적용할 CSS는 `assets/css/custom.css`에서 관리합니다. 글마다 다른 파일을 쓰려면 `assets/css/posts/`와 `assets/js/posts/`에 저장하고 front matter에 파일명을 목록으로 적습니다.

```yaml
custom_css: [breadth-first-search.css]
custom_js: [breadth-first-search.js]
```

등록된 정적 파일 중 지정 폴더와 확장자가 일치하는 파일만 해당 글에서 불러옵니다. 하위 폴더를 쓸 경우 위 폴더를 기준으로 한 상대 파일명을 적습니다. JavaScript는 HTML 파싱이 끝난 뒤 목록 순서대로 실행됩니다. BFS 샘플처럼 `data-*` 속성으로 대상 컴포넌트를 지정하면 향후 DFS, 정렬, 표 정렬도 페이지별로 추가할 수 있습니다. 검색어나 기타 방문자 입력을 화면에 표시할 때는 `textContent`를 사용합니다.

게시글 HTML과 작성자 스크립트는 검토 후 공개합니다. 인증 정보는 커밋하기 전에 확인하고, 실행형 보안 실습은 별도의 로컬 또는 비공개 저장소에서 관리합니다. `labs/`는 Git과 Jekyll 빌드에서 제외합니다. 공개 GitHub 저장소에 파일을 커밋하면 사이트 빌드에서 제외한 파일도 저장소를 통해 열람할 수 있습니다.

## Chirpy 및 정적 자산 업데이트

1. [Chirpy 릴리스](https://github.com/cotes2020/jekyll-theme-chirpy/releases)와 [Starter](https://github.com/cotes2020/chirpy-starter)의 변경 사항을 확인합니다. 버전 범위를 바꿔야 하는 경우 `Gemfile`의 Chirpy 버전을 수정합니다.
2. `bundle update jekyll-theme-chirpy`를 실행합니다. `Gemfile.lock`에 `x64-mingw-ucrt`와 Linux 플랫폼이 있는지 확인하고, 빠진 플랫폼이 있으면 `bundle lock --add-platform x64-mingw-ucrt x86_64-linux x86_64-linux-gnu --add-checksums`로 추가합니다.
3. Starter의 `assets/lib`가 가리키는 호환 커밋을 확인합니다. 변경이 필요하면 `git -C assets/lib fetch origin`과 `git -C assets/lib checkout <확인한-커밋>`으로 교체한 후 `git add assets/lib`로 참조를 반영합니다. `bundle info --path jekyll-theme-chirpy`로 설치된 테마를 찾아 `metadata-hook.html`, 한국어 로케일, MathJax 설정에 영향이 있는지 확인합니다.
4. 서브모듈에서 MathJax 버전이 바뀌면 호환되는 `@mathjax/mathjax-newcm-font` 패키지의 `chtml/` 폴더와 라이선스 정보를 `assets/mathjax-newcm-font/`에 반영합니다. 패키지 출처는 그 폴더의 `NOTICE.txt`에서 확인할 수 있습니다.
5. 로컬 빌드와 내부 링크 검사, 샘플 글의 브라우저 동작을 검증하고 변경된 `Gemfile.lock`과 서브모듈 참조를 함께 커밋합니다.
