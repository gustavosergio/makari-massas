# Ativação das ações Makari

1. Criar projeto Supabase e executar `promotion.sql` uma vez no SQL Editor.
2. Criar o usuário do dono em Authentication. Desativar cadastros públicos e configurar política de senha e proteção contra tentativas de login.
3. Inserir seu UUID em `promo_admins` pelo SQL Editor. Apenas os usuários dessa tabela acessam inscrições.
4. Configurar `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` no ambiente de build. Usar somente a chave pública, nunca service_role. Para GitHub Pages, cadastrar como Repository Variables e disponibilizar no build.
5. Cadastrar a campanha no banco como draft com título, prêmio, regulamento, privacidade, autorização, CNPJ do emitente e datas com fuso. Confirmar as regras e autorização antes de mudar status para active.

Uma nota elegível gera um único número após conferência. Duplicidade é impedida pelo CNPJ do emitente + série + número normalizados, inclusive entre campanhas. Apenas notas emitidas diretamente pelo emitente definido são aceitas nesta versão. Conferir se há necessidade de múltiplos emitentes antes da ativação.

O formulário coleta nome, CNPJ, telefone e dados da nota. Os dados ficam sob RLS. A API pública só retorna o protocolo da nova inscrição. Não há consulta pública de telefones, notas ou números. Após aprovação, o dono comunica o número ao participante pelo telefone cadastrado.

O painel fica em `#admin`, com sessão apenas em memória. Recarregar pede novo login. Rejeições e cancelamentos mantêm histórico imutável para o usuário do painel. Consultar histórico em entry_audit no banco. A listagem administrativa está limitada a 1.000 registros; ampliar com paginação antes de campanhas maiores.

Antes da produção, testar com duas chamadas simultâneas para a mesma nota, aprovação simultânea, usuário comum tentando ler entries e chamada anônima de review_entry. Adicionar proteção antiautomação/rate limit na camada de entrada antes de divulgar campanha em escala. Revisar retenção e exclusão de dados e canal do titular com a empresa. O SQL ainda precisa ser aplicado e validado no projeto real.

## Atualizações de projetos existentes

Depois do bootstrap, executar `002-cpf.sql` e `003-protocol.sql`, nessa ordem, no SQL Editor. Projetos novos também precisam de `002-cpf.sql` para aceitar CPF. A migração 003 adiciona protocolos numéricos únicos a partir de 1001, inclusive aos cadastros existentes. O UUID interno e o número do sorteio são preservados. A API de inscrição passa a retornar o protocolo como texto; o painel permite pesquisar esse número. Protocolos podem ter intervalos na sequência e não servem como senha nem liberam consulta pública de dados.
