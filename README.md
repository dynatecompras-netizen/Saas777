# Sistema de Gestão Empresarial

Um sistema completo para gestão de clientes, produtos e pedidos, construído com Next.js e Supabase.

## Funcionalidades

- **Gerenciamento de Clientes**: Criar, editar, visualizar e excluir clientes.
- **Gerenciamento de Produtos**: Criar, editar, visualizar e excluir produtos.
- **Gerenciamento de Pedidos**: Criar, editar, visualizar e excluir pedidos, com ligação a clientes.
- **Validação de Formulários**: Validação em tempo real com Zod.
- **Notificações**: Feedback visual com react-hot-toast.
- **Interface Responsiva**: Design moderno com Tailwind CSS.

## Tecnologias

- **Frontend**: Next.js 16, React 19, TypeScript
- **Backend**: Supabase (PostgreSQL)
- **Estilização**: Tailwind CSS
- **Validação**: Zod
- **Notificações**: react-hot-toast

## Instalação

1. Clone o repositório:
   ```bash
   git clone <url>
   cd sistema-gestao
   ```

2. Instale as dependências:
   ```bash
   npm install
   cd web
   npm install
   npm install zod react-hot-toast
   ```

3. Configure as variáveis de ambiente:
   - Copie `.env.example` para `.env.local`
   - Preencha com suas credenciais do Supabase:
     ```
     NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
     NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
     ```

4. Configure o banco de dados no Supabase:
   - Crie as tabelas: `clientes`, `produtos`, `pedidos`
   - Estrutura sugerida:
     - `clientes`: id (uuid), nome (text), email (text), telefone (text), foto (text, nullable)
     - `produtos`: id (uuid), nome (text), preco (numeric), descricao (text)
     - `pedidos`: id (uuid), cliente_id (uuid, fk), total (numeric), status (text), observacao (text)
   - Crie um bucket de storage chamado 'fotos' para armazenar as fotos de perfil.

5. Execute o projeto:
   ```bash
   npm run dev
   ```

## Scripts

- `npm run dev`: Inicia o servidor de desenvolvimento
- `npm run build`: Compila para produção
- `npm run start`: Inicia o servidor de produção
- `npm run lint`: Executa o linter

## Estrutura do Projeto

```
/
├── package.json
├── .env.example
├── README.md
└── web/
    ├── app/
    │   ├── api/
    │   │   ├── clientes/
    │   │   ├── produtos/
    │   │   └── pedidos/
    │   ├── layout.tsx
    │   ├── page.tsx
    │   └── globals.css
    ├── src/
    │   └── lib/
    │       └── supabase.ts
    ├── package.json
    └── tsconfig.json
```

## Melhorias Implementadas

- Padronização de campos (nome em vez de name)
- Validação de formulários com Zod
- Estados de carregamento individuais
- Relacionamento Pedido-Cliente via dropdown
- Notificações com react-hot-toast (descomentadas após instalar pacotes)
- Metadados otimizados
- Linguagem em português
- Scripts no package.json raiz

## Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature
3. Commit suas mudanças
4. Push para a branch
5. Abra um Pull Request

## Licença

Este projeto está sob a licença MIT.

