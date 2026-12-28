# YOOK MODS — instruções para agentes

- Interface em português brasileiro; preserve a identidade visual e o conteúdo original do proprietário.
- O site está em `public/index.html` (HTML/CSS/JS puro). Assets ficam em `public/`.
- Backend usa Cloudflare Pages Functions em `functions/` e D1 via binding `DB`.
- Migrations SQL ficam em `migrations/`; nunca altere uma migration já aplicada: crie outra numerada.
- Preços oficiais devem vir do banco no servidor; nunca confiar em preço enviado pelo navegador.
- Nunca colocar tokens, senhas, chaves privadas ou segredos no frontend ou no repositório.
- Gateway de pagamento foi explicitamente adiado para a última etapa. Não implementar integração financeira antes de autorização.
- Antes de publicar, testar localmente, validar migrations e revisar segurança e privacidade.
