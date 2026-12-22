# Brand Concepts

Repositório para compartilhar testes de desenvolvimento web que usam marcas conhecidas como conceito.

> **Aviso:** nenhum destes projetos pertence às marcas citadas, nem foi encomendado, aprovado ou patrocinado por elas. São estudos independentes, sem fins comerciais. Nomes, logotipos, selos e fotos de produto pertencem aos respectivos donos.

## Projetos

| Marca | URL de acesso |
| --- | --- |
| Oakberry | https://oak-demo.dns1-group1245-com.workers.dev |
| Granado | https://granado-demo.dns1-group1245-com.workers.dev |
| Garmin | https://garmin-demo.dns1-group1245-com.workers.dev |
| Orfeu | https://orfeu-demo.dns1-group1245-com.workers.dev |
| FARM Rio | https://farm-rio-demo.dns1-group1245-com.workers.dev |

## Como rodar

Cada pasta `site-*` é um projeto [Astro](https://astro.build) independente. É preciso ter Node 22.23.4 ou superior e pnpm.

```bash
cd site-garmin
pnpm install
pnpm dev
```

Para gerar a versão final em `dist/`, use `pnpm build`.

As imagens usadas pelos sites já estão em `src/assets`. O repositório passa de 250 MB, então o clone pode demorar um pouco.
