# Site institucional — Aurea Partners

Site estático (HTML, CSS e JavaScript puros), sem framework e sem servidor. **Todo o texto fica em dois arquivos
(`content/pt.json` e `content/en.json`)** que o time edita direto no GitHub, sem mexer em código.
Conteúdo baseado na Apresentação Institucional v22/09/2026.

## Estrutura
```
index.html            Página em português
en/index.html         Página em inglês
content/pt.json       TODO O TEXTO em português  ← edite aqui
content/en.json       TODO O TEXTO em inglês     ← edite aqui
assets/css/style.css  Identidade visual (cores, fontes, espaçamentos)
assets/js/main.js     Monta a página a partir dos JSON 
assets/img/           logo, símbolo, favicon, og-image; team/ cases/ logos/ press/
CNAME                 Domínio do GitHub Pages (www.aureapartners.com.br)
```

## Como editar textos (sem programar)
1. No GitHub, abra `content/pt.json` (ou `en.json`) e clique no lápis (Edit).
2. Altere o texto entre aspas. Não apague vírgulas, chaves `{}` nem colchetes `[]`.
3. "Commit changes". O site atualiza sozinho em 1 a 2 minutos.
Dica: cole o arquivo em https://jsonlint.com antes de salvar para conferir.

### Cases (track record)
Em `cases → items`. Campos: `name`, `cat` (`data-center`, `logistica`, `industrial`, `corporativo`), `place`, `scale`,
`partner`, `role`, `img`, `logo`, `featured` (`true` aparece na grade inicial; `false` só em "Ver todos") e `text`
(aparece ao clicar no card). Faça o mesmo nos dois idiomas.

### Fotos
- Sócios: `assets/img/team/nome.jpg` (quadrada, mín. 800×800) → `team → members → img`.
- Cases: `assets/img/cases/nome.jpg` (4:3, mín. 1200×900, até 300 KB) → `img`.
- Logos de contrapartes: `assets/img/logos/` (fundo branco ou PNG transparente).

### Contato, LinkedIn e e-mail
- E-mail geral, telefone e LinkedIn da empresa: `contact → email / phone / linkedin` (vazio = não aparece).
- LinkedIn de cada sócio: `team → members → linkedin`.

## Pendências antes de ir ao ar
- [ ] LinkedIn da empresa (`contact → linkedin`; vazio = não aparece)
- [ ] Confirmar se Guilherme Succar entra na seção de sócios (hoje: 4 sócios)
- [ ] Repositório no GitHub + DNS (abaixo)

O site não tem formulário: o contato é pelo endereço e pelos e-mails dos sócios. Como não coleta dados,
não precisa de política de privacidade (se criar uma, use `footer → privacy_href`).

## Rodar localmente
Na pasta do projeto: `python3 -m http.server 8000` e abra http://localhost:8000
(abrir o `index.html` direto não funciona, porque o conteúdo é carregado via fetch).

## Publicar (GitHub Pages)
1. Crie o repositório `aurea-partners-site` no GitHub e suba estes arquivos (branch `main`).
2. Settings → Pages → Source: "Deploy from a branch", branch `main`, pasta `/ (root)`.
3. No Registro.br → DNS do domínio aureapartners.com.br:
   - `www` → CNAME `SEU-USUARIO.github.io`
   - raiz (`@`) → registros A: 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153
4. Em Settings → Pages, confirme o domínio `www.aureapartners.com.br` e marque "Enforce HTTPS".
