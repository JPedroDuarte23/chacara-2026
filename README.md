# Réveillon na Chácara — site colaborativo

Site estático para GitHub Pages, com orçamento interativo, checklist de compras, programação de refeições e votações. O projeto foi montado a partir do relatório enviado.
 
## O que está pronto

- Simulador com os cenários Econômico, Base e Premium.
- Cinco blocos opcionais com impacto no total e no rateio por pessoa (simulação individual; decisões coletivas entram como proposta/votação).
- Checklist por categoria, pesquisa e marcação de compras concluídas.
- Bebidas já compradas destacadas e fora do orçamento.
- Programação de refeições, premissas, logística e oito oportunidades de economia.
- Sugestões de adição, remoção e alteração, com votos positivos/negativos e comentários.
- Aprovação/recusa de propostas pelo organizador do grupo.
- Modo demonstração local quando o Supabase ainda não está configurado.
- Sincronização entre navegadores pelo Supabase Realtime.

## Arquitetura recomendada

- **Hospedagem do site:** GitHub Pages (HTML, CSS e JavaScript estáticos).
- **Banco e autenticação:** Supabase (PostgreSQL + Auth + Realtime).

O GitHub Pages não fornece banco de dados. O Supabase fica responsável por persistir os dados do grupo e sincronizá-los. A chave publicável do Supabase pode ficar no front-end desde que as políticas RLS deste projeto sejam mantidas. Nunca coloque a chave `service_role` no `config.js`.

## Configurar o Supabase

1. Crie um projeto em [supabase.com](https://supabase.com/).
2. No painel, abra **SQL Editor → New query**, cole todo o conteúdo de `supabase/schema.sql` e execute.
3. Em **Authentication → Sign In / Providers**, habilite **Anonymous Sign-Ins**. O site usa sessões anônimas para que os amigos entrem com apelido, sem e-mail ou senha.
4. Em **Project Settings → API**, copie a **Project URL** e a chave **publishable** (ou `anon`, caso seu painel ainda mostre esse nome).
5. Edite `config.js`:

```js
window.APP_CONFIG = {
  SUPABASE_URL: "https://SEU-PROJETO.supabase.co",
  SUPABASE_ANON_KEY: "SUA_CHAVE_PUBLICAVEL",
  GROUP_SLUG: "reveillon-chacara-2026"
};
```

6. Salve e publique o repositório no GitHub Pages.
7. Abra o site pela primeira vez, entre com seu apelido e abra o ícone do perfil. Clique em **Assumir organização**. Faça isso antes de mandar o link aos amigos: a primeira pessoa a assumir fica como organizador.
8. Compartilhe o link do GitHub Pages com o grupo. Cada pessoa escolhe um apelido e poderá acompanhar a lista, votar e comentar.

### Como publicar no GitHub Pages

1. Crie um repositório no GitHub e envie todos os arquivos desta pasta para a raiz do repositório.
2. Abra **Settings → Pages**.
3. Em **Build and deployment**, selecione **Deploy from a branch**.
4. Escolha a branch `main` e a pasta `/ (root)`, depois salve.
5. Aguarde a publicação indicada no próprio GitHub e abra a URL fornecida.

A estrutura esperada do repositório é:

```text
/
├── index.html
├── styles.css
├── app.js
├── config.js
├── .nojekyll
├── README.md
└── supabase/
    └── schema.sql
```

## Regras do quadro

- Qualquer pessoa que tenha o link pode entrar com um apelido, consultar os dados, criar sugestões, votar, comentar e marcar itens comprados.
- O organizador é o único que pode aprovar/recusar propostas e alterar o catálogo oficial.
- Uma proposta aprovada de adição entra na lista; uma remoção desativa o item; uma alteração atualiza o nome/quantidade/preço informado.
- O voto é de apoio ou contra; cada usuário pode alterar o próprio voto enquanto a proposta estiver em votação.
- O modo demonstração salva tudo em `localStorage` do navegador. Ele não sincroniza com os amigos.

## Observações importantes

1. **A tabela completa dos 59 produtos não veio no arquivo enviado.** O documento recebido descreve quantidades de vários produtos, mas não inclui o detalhamento completo da lista com preço por item. Por isso, o site carrega os cortes de carne, queijo coalho e os cinco blocos opcionais com preços conhecidos; os outros itens ficam identificados como “No saldo consolidado” / “sem preço individual”. O saldo de ajuste mantém os totais do relatório exatamente nos três cenários. O grupo pode completar ou corrigir as linhas por meio das sugestões.
2. **O link funciona como convite.** Não há senha de entrada por grupo nesta primeira versão; qualquer pessoa que tiver o link consegue entrar. Compartilhe apenas no grupo privado. Se quiser um acesso fechado com código de convite, vale adicionar essa camada antes de divulgar o link publicamente.
3. **Sessões anônimas ficam associadas ao navegador/dispositivo.** Limpar os dados do navegador ou sair da sessão pode criar uma nova identidade e o histórico de votos ficará associado à identidade anterior. Para uma conta persistente em vários dispositivos, o próximo passo seria adicionar login por e-mail ou Google.
4. **Proteção contra abuso:** para um grupo pequeno e um link compartilhado privadamente, o acesso anônimo costuma ser simples. Se o site ficar público, habilite CAPTCHA/Turnstile no fluxo de autenticação e reveja as políticas RLS.
5. Valores e premissas foram mantidos conforme o relatório original; preços podem mudar até a data da compra.

## Arquivos

- `index.html` — estrutura e conteúdo do site.
- `styles.css` — layout responsivo.
- `app.js` — simulador, lista, sugestões, votos e sincronização.
- `config.js` — configuração pública do projeto Supabase.
- `supabase/schema.sql` — tabelas, dados iniciais, políticas RLS e Realtime.


### Catálogo atualizado
A lista inicial agora contém os 59 itens informados, com quantidade, valor-base, parada de compra e identificação #01–#59. Se você já executou uma versão anterior do SQL, execute novamente o schema atualizado para substituir o catálogo inicial.
