# Guia de Deploy para Produção

## Preparação

### 1. Configure as variáveis de ambiente de produção

Crie ou edite o arquivo `.env.production` com as configurações corretas:

```bash
# Supabase Configuration
VITE_SUPABASE_PROJECT_ID="pggovtnhcjjcgjjdhaly"
VITE_SUPABASE_PUBLISHABLE_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
VITE_SUPABASE_URL="https://pggovtnhcjjcgjjdhaly.supabase.co"

# API Configuration - URL completa da API backend
VITE_API_BASE_URL=https://pqh3lpdcsk.execute-api.us-east-2.amazonaws.com
```

### 2. Build para produção

Execute o comando:

```bash
npm run build
```

Isso irá:
- Usar as variáveis do `.env.production`
- Gerar os arquivos otimizados na pasta `dist/`
- Configurar as URLs da API automaticamente

### 3. Deploy

Faça upload dos arquivos da pasta `dist/` para o servidor de produção.

## Como funciona

### Em Desenvolvimento

- As requisições usam URLs relativas (`/auth/login`, `/users/me`, etc.)
- O proxy do Vite (configurado em `vite.config.ts`) redireciona para a API
- Não há problemas de CORS

### Em Produção

- O código detecta automaticamente que está em produção (`import.meta.env.PROD`)
- Usa a URL completa da API definida em `VITE_API_BASE_URL`
- Não depende de proxy

## Arquivos Modificados

1. **src/lib/api.ts** - Detecta ambiente e usa URL correta para o axios
2. **src/contexts/AuthContext.tsx** - Detecta ambiente e usa URL correta para fetch
3. **.env.production** - Configurações específicas de produção
4. **.gitignore** - Adicionado `.env.production` para não commitar secrets

## Troubleshooting

### Erro 405 em produção

Se ainda ocorrer erro 405:
1. Verifique se o build foi feito com `npm run build` (não `npm run dev`)
2. Confirme que o `.env.production` existe e tem `VITE_API_BASE_URL` configurado
3. Verifique os logs do navegador para ver qual URL está sendo chamada

### CORS em produção

Se houver erros de CORS:
1. Verifique se a API backend permite requisições de `https://aj.levantatec.com`
2. Confirme que os headers CORS estão configurados no backend
