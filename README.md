# AutoRestor API

A API REST da plataforma AutoRestor foi desenvolvida como atividade acadêmica da disciplina Programação para Web II, tendo como base a documentação do projeto de software elaborado na disciplina Elaboração e Gestão de Projetos. O projeto foi apresentado no Seminário Tech pela equipe composta pelos estudantes Adonilson Rabelo dos Santos, Adelar Paulo Kuhn Filho e Maristela Francisco de Carvalho, sob o título “PAJÉ SOLDAS & SERVIÇOS AUTOMOTIVOS: Plataforma Web para Gestão e Documentação Digital de Restaurações Automotivas (AutoRestor)”.

## 1. Identificação

- **Projeto:** AutoRestor.
- **Alunos:** Adonilson Rabelo dos Santos, Adelar Paulo Kuhn Filho e Maristela Francisco de Carvalho.
- **Professor:** Bruno Bandeira Fernandes.
- **Disciplina:** Programação para Web II.
- **Projeto de origem:** PAJÉ SOLDAS & SERVIÇOS AUTOMOTIVOS – PROJETO.

## 2. Objetivo

A AutoRestor é uma plataforma voltada à gestão e à documentação digital de restaurações automotivas. Esta API permite cadastrar e administrar clientes, veículos e ordens de serviço, além de disponibilizar um recurso público de acompanhamento por meio de um token associado ao veículo.

## 3. Tecnologias utilizadas

- Node.js
- Express
- Prisma ORM 6.19.3
- SQLite
- bcryptjs
- JSON Web Token (JWT)
- Zod
- dotenv
- cors

## 4. Requisitos para instalação

Antes de iniciar, instale:

- Node.js e npm
- Git
- Postman (para executar os testes da coleção)

## 5. Instalação e configuração

### 5.1. Obter o projeto

Clone o repositório:

```bash
git clone https://github.com/adonilsonrabelo-777/autorestor-api.git
```

Entre na pasta:

```bash
cd autorestor-api
```

Instale as dependências:

```bash
npm install
```

### 5.2. Configurar as variáveis de ambiente

Na raiz do projeto, crie seu arquivo `.env` a partir do modelo:

```bash
cp .env.example .env
```

No Windows PowerShell, caso o comando acima não funcione, utilize:

```powershell
Copy-Item .env.example .env
```

Abra o arquivo `.env` e configure as variáveis:

```env
DATABASE_URL="file:./dev.db"
PORT=3000
JWT_SECRET="SUBSTITUA_POR_UMA_CHAVE_SECRETA_FORTE"
JWT_EXPIRES_IN="1h"
```

Substitua o valor de `JWT_SECRET` por uma chave secreta forte e mantenha o arquivo `.env` apenas no ambiente local. Não publique esse arquivo no GitHub.

### 5.3. Preparar o banco de dados

Execute as migrações:

```bash
npx prisma migrate dev
```

Gere o Prisma Client:

```bash
npx prisma generate
```

Opcionalmente, abra o Prisma Studio para visualizar os registros:

```bash
npx prisma studio
```

### 5.4. Iniciar a API

Para executar em desenvolvimento:

```bash
npm run dev
```

Para executar em modo de produção:

```bash
npm start
```

Por padrão, a API estará disponível em:

`http://localhost:3000`

## 6. Primeiro acesso e autenticação

### 6.1. Cadastro do primeiro administrador

Em uma instalação limpa, com o banco de dados sem usuários cadastrados, o primeiro administrador deve ser criado pela rota:

`POST /auth/cadastro`

Exemplo de corpo da requisição:

```json
{
  "nome": "Administrador AutoRestor",
  "email": "admin@autorestor.com",
  "senha": "SenhaForte123"
}
```

O cadastro inicial é permitido somente enquanto não existir usuário cadastrado. Depois da criação do primeiro usuário, novas tentativas de cadastro são bloqueadas.

**Importante:** em uma instalação já utilizada, não é necessário cadastrar outro administrador. Utilize as credenciais do administrador existente.

### 6.2. Fazer login

Envie uma requisição para:

`POST /auth/login`

Exemplo:

```json
{
  "email": "admin@autorestor.com",
  "senha": "SenhaForte123"
}
```

A resposta fornece o token JWT. Copie o token retornado para utilizar nas rotas protegidas.

### 6.3. Utilizar o token JWT

Nas requisições protegidas, envie o cabeçalho:

```http
Authorization: Bearer SEU_TOKEN_JWT
```

O token possui validade configurada por `JWT_EXPIRES_IN`, definida inicialmente como uma hora.

As rotas administrativas exigem autenticação e autorização de administrador.

## 7. Recuperação de senha

### 7.1. Solicitar recuperação

Envie uma requisição para:

`POST /auth/recuperacao`

Exemplo:

```json
{
  "email": "admin@autorestor.com"
}
```

No ambiente de desenvolvimento, a resposta disponibiliza o token de recuperação para permitir a realização dos testes. Em uma implementação com serviço de e-mail, esse token deverá ser enviado ao usuário pelo canal de recuperação.

O token possui validade de 15 minutos e é armazenado no banco somente em formato de hash.

### 7.2. Redefinir senha

Envie uma requisição para:

`POST /auth/redefinir-senha`

Exemplo:

```json
{
  "token": "TOKEN_DE_RECUPERACAO_RECEBIDO",
  "novaSenha": "NovaSenha123"
}
```

O token é de uso único. Depois de utilizado, não poderá ser reutilizado.

## 8. Rotas da API

Todas as rotas abaixo utilizam o endereço-base:

`http://localhost:3000`

### 8.1. Saúde da API

| Método | Rota | Descrição | Autenticação |
|---|---|---|---|
| GET | `/` | Apresenta informações da API | Não |
| GET | `/health` | Verifica o servidor e a conexão com o banco | Não |

### 8.2. Autenticação

| Método | Rota | Descrição |
|---|---|---|
| POST | `/auth/cadastro` | Cadastra o primeiro administrador |
| POST | `/auth/login` | Realiza login e retorna JWT |
| POST | `/auth/recuperacao` | Solicita recuperação de senha |
| POST | `/auth/redefinir-senha` | Redefine a senha usando o token |

### 8.3. Clientes

As rotas de clientes exigem autenticação e perfil de administrador.

| Método | Rota | Descrição |
|---|---|---|
| POST | `/clientes` | Cadastra um cliente |
| GET | `/clientes` | Lista os clientes |
| GET | `/clientes/:id` | Consulta um cliente |
| PUT | `/clientes/:id` | Atualiza um cliente |
| DELETE | `/clientes/:id` | Exclui um cliente |

### 8.4. Veículos

As rotas de veículos exigem autenticação e perfil de administrador.

| Método | Rota | Descrição |
|---|---|---|
| POST | `/veiculos` | Cadastra um veículo |
| GET | `/veiculos` | Lista os veículos |
| GET | `/veiculos/:id` | Consulta um veículo |
| PUT | `/veiculos/:id` | Atualiza um veículo |
| DELETE | `/veiculos/:id` | Exclui um veículo |

No cadastro do veículo, a API gera um token para identificação do acompanhamento público. O token é apresentado na resposta de criação e deve ser guardado para os testes de acompanhamento.

### 8.5. Ordens de serviço

As rotas de ordens de serviço exigem autenticação e perfil de administrador.

| Método | Rota | Descrição |
|---|---|---|
| POST | `/ordens-servico` | Cadastra uma ordem de serviço |
| GET | `/ordens-servico` | Lista as ordens de serviço |
| GET | `/ordens-servico/:id` | Consulta uma ordem de serviço |
| PUT | `/ordens-servico/:id` | Atualiza uma ordem de serviço |
| DELETE | `/ordens-servico/:id` | Exclui uma ordem de serviço |

O campo `visivelPublicamente` controla se a ordem de serviço poderá ser apresentada no acompanhamento público.

### 8.6. Acompanhamento público

| Método | Rota | Descrição | Autenticação |
|---|---|---|---|
| GET | `/acompanhamento/:token` | Consulta o acompanhamento público pelo token do veículo | Não |

O acompanhamento público apresenta somente as informações autorizadas e as ordens de serviço marcadas como visíveis publicamente.

## 9. Validações e segurança

A API utiliza:

- **Zod:** validação dos dados recebidos nas requisições.
- **bcryptjs:** proteção das senhas por hash.
- **JWT:** autenticação por token.
- **Middleware de autorização:** restringe operações administrativas ao perfil ADMIN.
- **Tokens de recuperação:** possuem validade de 15 minutos e são de uso único.
- **Token de acompanhamento:** o banco armazena somente o hash do token.
- **Tratamento de erros:** respostas adequadas para dados inválidos, registros não encontrados e conflitos.

## 10. Como testar a API com o Postman

A coleção de testes está disponível no projeto em:

`postman/AutoRestor.postman_collection.json`

### 10.1. Importar a coleção

1. Abra o Postman.
2. Clique em **Import**.
3. Selecione o arquivo `postman/AutoRestor.postman_collection.json`.
4. Confirme a importação.
5. Abra a coleção **AutoRestor API**.

A coleção está organizada por grupos de funcionalidades para facilitar a execução.

### 10.2. Configurar as variáveis

A coleção utiliza as seguintes variáveis:

| Variável | Finalidade |
|---|---|
| `baseUrl` | Endereço da API, inicialmente `http://localhost:3000` |
| `adminEmail` | E-mail do administrador |
| `adminPassword` | Senha do administrador |
| `token` | Token JWT obtido no login |
| `clienteId` | Identificador do cliente criado |
| `veiculoId` | Identificador do veículo criado |
| `qrCodeToken` | Token de acompanhamento do veículo |
| `ordemServicoId` | Identificador da ordem de serviço |
| `recoveryToken` | Token de recuperação de senha |

Preencha `adminPassword` com a senha definida no cadastro do primeiro administrador ou com a senha atual do administrador existente.

### 10.3. Ordem recomendada dos testes

Execute as requisições nesta sequência:

1. **00 Saúde API:** teste a rota inicial e a rota `/health`.
2. **01 Autenticação:** faça o cadastro do primeiro administrador somente em um banco novo. Em seguida, realize o login.
3. **02 Clientes CRUD:** crie um cliente, consulte a lista, consulte pelo ID, atualize e, se desejar testar a exclusão, utilize um registro descartável.
4. **03 Veículos CRUD:** crie um veículo vinculado ao cliente, consulte e atualize os dados. Guarde o token de acompanhamento retornado na criação.
5. **04 Ordens de Serviço CRUD:** crie uma ordem de serviço vinculada ao veículo, consulte e atualize os dados. Utilize `visivelPublicamente: true` para permitir o acompanhamento público.
6. **05 Acompanhamento público:** utilize o token do veículo para consultar o acompanhamento sem autenticação.

As requisições administrativas devem utilizar o JWT obtido no login. A coleção possui scripts para auxiliar no armazenamento de tokens e identificadores retornados pelas operações.

### 10.4. Testar recuperação de senha

1. Execute a requisição de solicitação de recuperação.
2. No ambiente de desenvolvimento, copie o token retornado na resposta.
3. Informe esse valor na variável `recoveryToken`, caso não tenha sido preenchida automaticamente.
4. Execute a requisição de redefinição de senha.
5. Utilize a nova senha na próxima requisição de login.

A redefinição altera a senha do usuário. Portanto, execute esse teste conscientemente e atualize a variável `adminPassword` depois da alteração.

### 10.5. Cuidados durante os testes

- Não execute requisições DELETE sobre registros que deseja preservar.
- Em caso de conflito de e-mail, CPF/CNPJ ou placa, altere os dados de exemplo para valores ainda não cadastrados.
- Se o cadastro inicial já tiver sido realizado, pule essa requisição e faça login.
- Para testar o acompanhamento público, utilize um veículo criado pela API e o token retornado na resposta.
- Uma ordem de serviço com `visivelPublicamente: false` não deve aparecer no acompanhamento público.

## 11. Estrutura do projeto

```text
autorestor-api/
├── postman/
│   └── AutoRestor.postman_collection.json
├── prisma/
│   ├── migrations/
│   └── schema.prisma
├── src/
│   ├── config/
│   ├── controllers/
│   ├── middlewares/
│   ├── routes/
│   ├── validators/
│   └── server.js
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── prisma.config.ts
└── README.md
```

Os arquivos `.env`, o banco local `prisma/dev.db` e a pasta `node_modules` são utilizados no ambiente de desenvolvimento e não devem ser publicados no repositório.

## 12. Códigos HTTP utilizados

| Código | Significado |
|---|---|
| 200 | Requisição realizada com sucesso |
| 201 | Registro criado com sucesso |
| 400 | Dados inválidos ou requisição não permitida |
| 401 | Autenticação ausente ou inválida |
| 403 | Usuário sem permissão para a operação |
| 404 | Registro ou recurso não encontrado |
| 409 | Conflito com registro existente |
| 500 | Erro interno do servidor |

## 13. Considerações finais

A AutoRestor API implementa operações CRUD para clientes, veículos e ordens de serviço, autenticação e autorização por JWT, recuperação de senha e acompanhamento público por token.

O projeto utiliza Prisma ORM com SQLite para persistência dos dados e validação das entradas para melhorar a segurança e a consistência das operações.
