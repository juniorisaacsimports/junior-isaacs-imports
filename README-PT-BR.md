# JUNIOR ISAACS IMPORTS

Projeto inicial do catálogo público e painel administrativo, feito com React, Vite e Supabase.

## O que já está configurado
- URL do projeto Supabase e chave `sb_publishable_` no `.env`.
- Catálogo público consultando `public.products`.
- Login administrativo usando o usuário Supabase existente.
- A interface aceita o nome `juniorisaacs` e autentica com o e-mail administrativo informado.
- Cadastro, edição, exclusão e upload de imagens para o bucket `produtos`.

## Antes de publicar
1. Confirme no Supabase Auth que o usuário `Juniorrocha791@gmail.com` foi criado e que você sabe a senha dele.
2. Confirme que o UUID desse usuário está na tabela `public.admin_users`.
3. Confirme que o bucket `produtos` é público para leitura de imagens.
4. Confirme as políticas RLS de leitura pública em `products` e as políticas administrativas em `products`, `admin_users` e `storage.objects`.
5. A chave `sb_publishable_` é apropriada para o navegador. Nunca coloque chave `secret` ou `service_role` neste projeto.

## Testar no computador
É necessário um computador com Node.js instalado:
```bash
npm install
npm run dev
```
Abra o endereço local mostrado pelo Vite.

Para verificar se compila:
```bash
npm run build
```

## Publicar na Vercel
1. Envie esta pasta para um repositório GitHub.
2. Na Vercel, importe esse repositório.
3. Configure as variáveis de ambiente com os mesmos valores do arquivo `.env`:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_WHATSAPP`
4. Faça o deploy.

## Observação importante
Este é o pacote inicial do site, não um site já publicado. O painel só libera as funções administrativas quando a sessão autenticada corresponde a um usuário presente em `public.admin_users`. O nome de usuário exibido é `juniorisaacs`; a autenticação Supabase é feita pelo e-mail configurado no código.
