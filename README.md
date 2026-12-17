<div align="center">

# 🛰️ Equipe — CCST / DIIAV (INPE)

**Portal estático da equipe da Divisão de Impactos, Adaptação e Vulnerabilidades (DIIAV / CCST — INPE).**

*A planilha de respostas vira um diretório público da equipe, já higienizado, a cada push na `main`.*

[![Deploy](https://img.shields.io/github/actions/workflow/status/DICST/equipe-DICST/deploy.yml?branch=main&style=flat-square&label=deploy)](https://github.com/DICST/equipe-DICST/actions/workflows/deploy.yml)
![Node](https://img.shields.io/badge/node-%E2%89%A522.13-339933?style=flat-square&logo=node.js&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Astryx](https://img.shields.io/badge/design%20system-Astryx-1f2937?style=flat-square)

[O que é](#-o-que-é) · [Arquitetura](#-arquitetura) · [Início rápido](#-início-rápido) · [Scripts](#-scripts) · [Atualizar dados](#-atualizando-planilha-e-fotos) · [Decisões](#-decisões-de-design) · [Privacidade](#-privacidade-e-segurança) · [Testes](#-testes-e-solução-de-problemas)

</div>

---

## 📌 O que é

A equipe da DIIAV preenche um formulário de perfil e as respostas ficam numa planilha `.xlsx`. Este projeto transforma essa planilha, mais a pasta de fotos, em um site estático com busca e filtros por vínculo (servidores, bolsistas, colaboradores etc.). Ele é publicado no GitHub Pages sem backend e sem banco de dados.

- **Fonte única de dados:** a planilha e a pasta `imagens/` são lidas em tempo de build. Nenhuma edição manual de JSON.
- **Higienização na entrada:** remove linhas de teste, normaliza nomes em caixa alta (preservando preposições) e valida links acadêmicos (Lattes, ORCID, Google Scholar, Scopus, LinkedIn).
- **Fotos automáticas:** imagens são associadas ao integrante pelo nome completo ou e-mail; quem ainda não tem foto recebe um avatar com iniciais.
- **Nada de vazamento:** links internos do Google Drive (coluna D da planilha) nunca chegam ao JSON nem ao `dist/`, e o CI bloqueia o deploy se aparecerem.
- **Interface com Astryx:** componentes do design system [Astryx](https://astryx.atmeta.com/) (`@astryxdesign/core`) sobre React 19 + StyleX.

## 🧭 Arquitetura

```mermaid
flowchart LR
    A["Planilha .xlsx<br/>(respostas do formulário)"] --> C["scripts/build-team-data.mjs"]
    B["imagens/<br/>(fotos da equipe)"] --> C
    C --> D["src/data/team.generated.json"]
    C --> E["public/photos/"]
    D --> F["Vite + React 19 + Astryx"]
    E --> F
    F --> G["dist/"]
    G --> H["GitHub Pages<br/>(via GitHub Actions)"]
```

```text
.
├── .github/workflows/deploy.yml   # CI: dados → testes → typecheck → audit → build → checagens → Pages
├── scripts/
│   ├── build-team-data.mjs        # Gera o JSON da equipe e copia as fotos associadas
│   ├── sanitize-xlsx.mjs          # Remove a coluna D (links do Drive) da planilha
│   └── lib/team-parser.mjs        # Parser, normalização e validação dos dados
├── src/
│   ├── components/                # Componentes React (diretório, avatar, filtros…)
│   ├── data/                      # team.generated.json (gerado, fora do git)
│   ├── styles/                    # CSS global
│   ├── types/                     # Tipos TypeScript do domínio (vínculos, integrante)
│   └── utils/                     # Busca e utilitários
├── tests/                         # Vitest + Testing Library (parser, segurança, busca, UI)
├── imagens/                       # Fotos de entrada (jpg, jpeg, png, webp)
├── public/photos/                 # Fotos copiadas no build (gerado, fora do git)
└── Criação do Perfil Web CCST 2026-2027 (respostas).xlsx   # Fonte de dados
```

## 🚀 Início rápido

Pré-requisito: **Node.js ≥ 22.13**.

**Windows (PowerShell)**

```powershell
git clone https://github.com/DICST/equipe-DICST.git
cd equipe-DICST
npm install
npm run dev
```

**Linux / macOS (Bash)**

```bash
git clone https://github.com/DICST/equipe-DICST.git
cd equipe-DICST
npm install
npm run dev
```

`npm run dev` já executa `build:data` antes de subir o Vite (hook `predev`). No terminal aparecem o total de integrantes, quantos têm foto local, a contagem por vínculo e eventuais avisos do parser.

## 🛠️ Scripts

| Comando | O que faz |
| :--- | :--- |
| `npm run build:data` | Lê a planilha e `imagens/`, gera `src/data/team.generated.json` e copia fotos para `public/photos/` |
| `npm run dev` | Servidor de desenvolvimento (roda `build:data` antes) |
| `npm test` | Suíte Vitest (roda `build:data` antes) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run build` | Build de produção estático em `dist/` (roda `build:data` antes) |
| `npm run preview` | Serve o `dist/` localmente |
| `npm run sanitize:xlsx` | Gera uma cópia `.sanitized.xlsx` da planilha sem a coluna D (links do Drive) |

## 🔄 Atualizando planilha e fotos

**Nova versão da planilha**

1. Baixe as respostas do formulário em `.xlsx`.
2. Rode `npm run sanitize:xlsx` e substitua a planilha principal pela cópia `.sanitized.xlsx`.
3. Rode `npm run build:data` e confira os avisos no terminal.
4. Faça commit e push na `main`.

**Nova foto**

1. Coloque o arquivo em `imagens/` com o nome completo da pessoa, por exemplo `Maria Silva.jpg` (também vale o e-mail).
2. Formatos aceitos: `.jpg`, `.jpeg`, `.png`, `.webp`. O conteúdo é validado por *magic bytes*, então trocar a extensão não basta.
3. Arquivos `.zip` e imagens de teste são ignorados.
4. Faça push; o deploy atualiza o site.

## 🧩 Decisões de design

- **Dados gerados em build, não em runtime:** o site é 100% estático. Não existe API para expor nem servidor para manter; o custo é rodar o build a cada mudança na planilha, o que o CI já faz.
- **Sem backend:** GitHub Pages basta para um diretório de leitura. Em troca, qualquer dado que entra no bundle é público, por isso a higienização acontece antes.
- **Validação por *magic bytes*:** a extensão do arquivo não é confiável; checar o cabeçalho evita publicar arquivos que não são imagens.
- **Coluna D excluída em duas camadas:** o parser nunca lê os links do Drive, e o CI ainda procura `drive.google.com` na planilha e no `dist/` como rede de segurança.

## 🔒 Privacidade e segurança

- O parser rejeita links com protocolos perigosos (`javascript:`, `data:`, `vbscript:`) e fórmulas do Excel.
- O workflow de deploy (`.github/workflows/deploy.yml`):
  - falha se a planilha contiver links `drive.google.com`;
  - roda `npm audit --omit=dev --audit-level=high`;
  - verifica no `dist/` se há links do Drive, linhas de teste ou o e-mail de contato interno antes de publicar;
  - em pull requests, roda todas as checagens mas não publica.
- O `.gitignore` mantém fora do repositório os artefatos gerados (`dist/`, `public/photos/`, `team.generated.json`), cópias `.original.xlsx` / `.sanitized.xlsx`, arquivos `.zip` e `.env`.
- Tudo que está em `dist/` é público. Não coloque na planilha dados que não devam aparecer no site.

## 🧪 Testes e solução de problemas

```bash
npm test && npm run typecheck && npm run build
```

| Sintoma | Causa provável e solução |
| :--- | :--- |
| Integrante aparece sem foto | O nome do arquivo em `imagens/` não bate com o nome completo ou e-mail da planilha. Renomeie e rode `npm run build:data`. |
| Deploy falha em "drive.google.com" | A planilha ainda tem a coluna D. Rode `npm run sanitize:xlsx` e substitua o arquivo. |
| Erro de versão do Node | O projeto exige Node ≥ 22.13 (`engines` no `package.json`). |
| Link acadêmico sumiu do perfil | O parser descartou um link inválido ou com protocolo não permitido. Veja os avisos impressos por `build:data`. |

**Publicação:** em **Settings → Pages → Build and deployment → Source**, escolha **GitHub Actions**. A partir daí, cada push na `main` (ou execução manual via `workflow_dispatch`) publica o site.

**Licença:** o repositório ainda não tem arquivo `LICENSE`. Até que um seja adicionado, todos os direitos ficam reservados aos autores.
