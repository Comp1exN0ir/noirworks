# Noir Portfolio — GitHub Pages 설정 안내

이 폴더 전체가 하나의 웹사이트예요.

| 경로 | 내용 |
|---|---|
| `index.html`, `style.css`, `app.js` | 공개 포트폴리오 페이지 |
| `data/profile.json` | 프로필 사진·이름·소개글(한/영/일)·이메일·링크 |
| `data/works.json` | 작업물 목록 |
| `img/` | 프로필 사진, 커버 이미지 |
| `admin/` | **나만 쓰는 편집 페이지** (GitHub 토큰이 있어야 저장 가능) |

---

## 1. GitHub에 올리기 (처음 한 번)

1. https://github.com 에서 회원가입하고 로그인해요.
2. 오른쪽 위 **+** → **New repository**
   - Repository name: `noirworks` (원하는 이름으로 바꿔도 돼요)
   - **Public** 선택 (무료 GitHub Pages는 공개 저장소만 돼요)
   - **Create repository**
3. 만든 저장소 화면에서 **uploading an existing file** 링크를 눌러요.
4. Finder에서 `noirworks-site` 폴더를 열고, **폴더 안의 내용물 전부**(index.html, app.js, style.css, README.md, admin, data, img)를 선택해서 브라우저 창으로 끌어다 놓아요.
   - `noirworks-site` 폴더 자체가 아니라 **안에 든 것들**을 끌어다 놓아야 해요.
5. 아래 **Commit changes**를 눌러요.

## 2. 사이트 켜기

1. 저장소 **Settings** → 왼쪽 **Pages**
2. **Build and deployment** → Source: **Deploy from a branch**
3. Branch: **main**, 폴더: **/ (root)** → **Save**
4. 1~2분 뒤 같은 화면 위쪽에 주소가 떠요:
   `https://<내 GitHub 아이디>.github.io/noirworks/`

## 3. 편집 페이지용 토큰 만들기

편집 페이지는 "이 저장소에 파일을 쓸 수 있는 열쇠(토큰)"가 있어야 저장돼요. 토큰은 나만 갖고 있으니 다른 사람은 편집할 수 없어요.

1. GitHub 오른쪽 위 프로필 사진 → **Settings**
2. 왼쪽 맨 아래 **Developer settings** → **Personal access tokens** → **Fine-grained tokens** → **Generate new token**
3. 설정
   - Token name: `noirworks 편집`
   - Expiration: 원하는 기간 (만료되면 새로 만들면 돼요)
   - Repository access: **Only select repositories** → `noirworks`
   - Permissions → Repository permissions → **Contents: Read and write**
4. **Generate token** → 나온 `github_pat_…` 값을 복사해요. (이 화면을 닫으면 다시 볼 수 없어요)

> 토큰은 비밀번호와 같아요. 다른 사람에게 보내거나 어디에 올리지 마세요.

## 4. 편집하기

1. `https://<아이디>.github.io/noirworks/admin/` 에 들어가요.
2. 사용자 이름·저장소 이름은 자동으로 채워져요. 토큰을 붙여넣고 **로그인**.
3. 사진·소개글·링크를 고치고 **저장** → 1~2분 뒤 사이트에 반영돼요.

- "이 기기에서 로그인 유지"를 켜면 다음부터 토큰 없이 바로 열려요. 공용 컴퓨터에서는 끄세요.
- 폰에서도 같은 주소로 들어가 똑같이 쓸 수 있어요.

## 5. 내 도메인 연결 (예: noirworks.net)

1. 도메인 판매 사이트(가비아, Cloudflare, GoDaddy 등)에서 도메인을 사요.
2. 그 사이트의 **DNS 관리**에서 레코드를 추가해요.

   | 종류 | 이름(호스트) | 값 |
   |---|---|---|
   | A | @ | 185.199.108.153 |
   | A | @ | 185.199.109.153 |
   | A | @ | 185.199.110.153 |
   | A | @ | 185.199.111.153 |
   | CNAME | www | `<내 GitHub 아이디>.github.io` |

3. GitHub 저장소 **Settings → Pages → Custom domain**에 `noirworks.net` 입력 → **Save**
4. DNS가 퍼지면(몇 분~최대 하루) **Enforce HTTPS**에 체크해요.

이제 `https://noirworks.net` 으로 들어가면 주소창에 내 도메인이 보이고, 편집 페이지는 `https://noirworks.net/admin/` 이에요.
(도메인으로 접속하면 편집 페이지의 사용자·저장소 이름을 처음 한 번은 직접 입력해야 해요.)

## 작업물(곡) 추가

지금은 `data/works.json`을 직접 고쳐요. GitHub 저장소에서 파일을 열고 연필 아이콘(Edit)으로 고친 뒤 **Commit changes** 하면 돼요. 커버 이미지는 `img/covers/`에 올리고 `"cover"`에 경로를 적어요.
