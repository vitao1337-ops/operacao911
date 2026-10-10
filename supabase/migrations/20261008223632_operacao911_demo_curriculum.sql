-- Demonstrative curriculum only. No users, purchases, roles or access grants are seeded.
insert into public.products(slug,title,kind,status) values('do-zero-ao-sistema','Do Zero ao Sistema'||' — '||'Vibe Coding na Prática','course','published');
insert into public.courses(product_id,slug,title,subtitle,description,level,duration_minutes,cover_tone,instructor_name,instructor_role,access_mode,is_demo,status) select p.id,'do-zero-ao-sistema','Do Zero ao Sistema','Vibe Coding na Prática','Transforme uma ideia em um sistema próprio com IA. Da primeira conversa ao cuidado com a entrega, uma construção por vez.','Comece do zero',156,'lavender','Vitor Margiotta','Criador da Nine One One','free',true,'published' from public.products p where p.slug='do-zero-ao-sistema';
insert into public.course_modules(course_id,title,description,position) select c.id,'Antes do primeiro prompt','A ideia ganha direção antes de ganhar código.',1 from public.courses c where c.slug='do-zero-ao-sistema';
insert into public.lessons(module_id,title,duration_minutes,position,is_preview) select m.id,'Uma ideia que resolve algo',12,1,true from public.course_modules m join public.courses c on c.id=m.course_id where c.slug='do-zero-ao-sistema' and m.position=1;
insert into public.lesson_contents(lesson_id,body,video_url) select l.id,'Conteúdo demonstrativo da RUN 01. Esta aula apresenta a estrutura de estudo; o conteúdo final ainda será gravado.

1. Descreva uma situação real que você quer facilitar.

2. Escreva quem vai usar e qual resultado essa pessoa precisa alcançar.

3. Escolha uma ação pequena para a primeira versão.

Na prática: anote suas respostas e escolha um próximo passo que você consiga verificar.','/demo/primeiro-passo.mp4' from public.lessons l join public.course_modules m on m.id=l.module_id join public.courses c on c.id=m.course_id where c.slug='do-zero-ao-sistema' and m.position=1 and l.position=1;
insert into public.lessons(module_id,title,duration_minutes,position,is_preview) select m.id,'Recorte o primeiro problema',14,2,false from public.course_modules m join public.courses c on c.id=m.course_id where c.slug='do-zero-ao-sistema' and m.position=1;
insert into public.lesson_contents(lesson_id,body,video_url) select l.id,'Conteúdo demonstrativo da RUN 01. Esta aula apresenta a estrutura de estudo; o conteúdo final ainda será gravado.

1. Liste o que a primeira versão deve permitir.

2. Separe o que é essencial do que pode vir depois.

3. Escreva uma frase que diga quando essa versão estará pronta.

Na prática: anote suas respostas e escolha um próximo passo que você consiga verificar.',null from public.lessons l join public.course_modules m on m.id=l.module_id join public.courses c on c.id=m.course_id where c.slug='do-zero-ao-sistema' and m.position=1 and l.position=2;
insert into public.lessons(module_id,title,duration_minutes,position,is_preview) select m.id,'Seu mapa de construção',13,3,false from public.course_modules m join public.courses c on c.id=m.course_id where c.slug='do-zero-ao-sistema' and m.position=1;
insert into public.lesson_contents(lesson_id,body,video_url) select l.id,'Conteúdo demonstrativo da RUN 01. Esta aula apresenta a estrutura de estudo; o conteúdo final ainda será gravado.

1. Desenhe a sequência de telas sem pensar no visual ainda.

2. Indique os dados necessários em cada etapa.

3. Defina como você vai conferir se cada etapa funciona.

Na prática: anote suas respostas e escolha um próximo passo que você consiga verificar.',null from public.lessons l join public.course_modules m on m.id=l.module_id join public.courses c on c.id=m.course_id where c.slug='do-zero-ao-sistema' and m.position=1 and l.position=3;
insert into public.course_modules(course_id,title,description,position) select c.id,'Conversar para construir','Dê contexto, peça clareza e construa em etapas.',2 from public.courses c where c.slug='do-zero-ao-sistema';
insert into public.lessons(module_id,title,duration_minutes,position,is_preview) select m.id,'Contexto antes do código',12,1,false from public.course_modules m join public.courses c on c.id=m.course_id where c.slug='do-zero-ao-sistema' and m.position=2;
insert into public.lesson_contents(lesson_id,body,video_url) select l.id,'Conteúdo demonstrativo da RUN 01. Esta aula apresenta a estrutura de estudo; o conteúdo final ainda será gravado.

1. Conte à IA o problema e o público antes de pedir código.

2. Informe as regras do projeto e o que não pode mudar.

3. Peça que ela liste o que ainda precisa saber.

Na prática: anote suas respostas e escolha um próximo passo que você consiga verificar.',null from public.lessons l join public.course_modules m on m.id=l.module_id join public.courses c on c.id=m.course_id where c.slug='do-zero-ao-sistema' and m.position=2 and l.position=1;
insert into public.lessons(module_id,title,duration_minutes,position,is_preview) select m.id,'Um prompt, uma etapa',14,2,false from public.course_modules m join public.courses c on c.id=m.course_id where c.slug='do-zero-ao-sistema' and m.position=2;
insert into public.lesson_contents(lesson_id,body,video_url) select l.id,'Conteúdo demonstrativo da RUN 01. Esta aula apresenta a estrutura de estudo; o conteúdo final ainda será gravado.

1. Peça uma única parte funcional por vez.

2. Defina um critério simples para aceitar a entrega.

3. Teste essa parte antes de pedir a próxima.

Na prática: anote suas respostas e escolha um próximo passo que você consiga verificar.',null from public.lessons l join public.course_modules m on m.id=l.module_id join public.courses c on c.id=m.course_id where c.slug='do-zero-ao-sistema' and m.position=2 and l.position=2;
insert into public.lessons(module_id,title,duration_minutes,position,is_preview) select m.id,'Como revisar o que a IA fez',13,3,false from public.course_modules m join public.courses c on c.id=m.course_id where c.slug='do-zero-ao-sistema' and m.position=2;
insert into public.lesson_contents(lesson_id,body,video_url) select l.id,'Conteúdo demonstrativo da RUN 01. Esta aula apresenta a estrutura de estudo; o conteúdo final ainda será gravado.

1. Pergunte onde os dados são gravados e quem pode vê-los.

2. Confira estados de carregamento, erro e sucesso.

3. Peça uma explicação sobre as escolhas que você não entendeu.

Na prática: anote suas respostas e escolha um próximo passo que você consiga verificar.',null from public.lessons l join public.course_modules m on m.id=l.module_id join public.courses c on c.id=m.course_id where c.slug='do-zero-ao-sistema' and m.position=2 and l.position=3;
insert into public.course_modules(course_id,title,description,position) select c.id,'Do rascunho ao sistema','Interface, dados e uma jornada que funciona.',3 from public.courses c where c.slug='do-zero-ao-sistema';
insert into public.lessons(module_id,title,duration_minutes,position,is_preview) select m.id,'A primeira interface',12,1,false from public.course_modules m join public.courses c on c.id=m.course_id where c.slug='do-zero-ao-sistema' and m.position=3;
insert into public.lesson_contents(lesson_id,body,video_url) select l.id,'Conteúdo demonstrativo da RUN 01. Esta aula apresenta a estrutura de estudo; o conteúdo final ainda será gravado.

1. Comece pela tarefa principal do usuário.

2. Construa com textos reais e estados de erro visíveis.

3. Abra a interface no celular antes de expandir o projeto.

Na prática: anote suas respostas e escolha um próximo passo que você consiga verificar.',null from public.lessons l join public.course_modules m on m.id=l.module_id join public.courses c on c.id=m.course_id where c.slug='do-zero-ao-sistema' and m.position=3 and l.position=1;
insert into public.lessons(module_id,title,duration_minutes,position,is_preview) select m.id,'Dados que fazem sentido',14,2,false from public.course_modules m join public.courses c on c.id=m.course_id where c.slug='do-zero-ao-sistema' and m.position=3;
insert into public.lesson_contents(lesson_id,body,video_url) select l.id,'Conteúdo demonstrativo da RUN 01. Esta aula apresenta a estrutura de estudo; o conteúdo final ainda será gravado.

1. Liste entidades e os vínculos entre elas.

2. Guarde somente os dados de que você precisa.

3. Defina quem pode ler e alterar cada informação.

Na prática: anote suas respostas e escolha um próximo passo que você consiga verificar.',null from public.lessons l join public.course_modules m on m.id=l.module_id join public.courses c on c.id=m.course_id where c.slug='do-zero-ao-sistema' and m.position=3 and l.position=2;
insert into public.lessons(module_id,title,duration_minutes,position,is_preview) select m.id,'Conectando a jornada',13,3,false from public.course_modules m join public.courses c on c.id=m.course_id where c.slug='do-zero-ao-sistema' and m.position=3;
insert into public.lesson_contents(lesson_id,body,video_url) select l.id,'Conteúdo demonstrativo da RUN 01. Esta aula apresenta a estrutura de estudo; o conteúdo final ainda será gravado.

1. Percorra a jornada do início ao fim.

2. Confira se os dados continuam disponíveis ao recarregar.

3. Conserte os pontos que impedem a tarefa principal.

Na prática: anote suas respostas e escolha um próximo passo que você consiga verificar.',null from public.lessons l join public.course_modules m on m.id=l.module_id join public.courses c on c.id=m.course_id where c.slug='do-zero-ao-sistema' and m.position=3 and l.position=3;
insert into public.course_modules(course_id,title,description,position) select c.id,'Seu projeto no mundo','Teste, revise acessos e prepare a publicação.',4 from public.courses c where c.slug='do-zero-ao-sistema';
insert into public.lessons(module_id,title,duration_minutes,position,is_preview) select m.id,'Testar com olhos de usuário',12,1,false from public.course_modules m join public.courses c on c.id=m.course_id where c.slug='do-zero-ao-sistema' and m.position=4;
insert into public.lesson_contents(lesson_id,body,video_url) select l.id,'Conteúdo demonstrativo da RUN 01. Esta aula apresenta a estrutura de estudo; o conteúdo final ainda será gravado.

1. Teste a jornada em uma janela sem login.

2. Navegue apenas com o teclado e confira o celular.

3. Registre problemas com os passos para reproduzir.

Na prática: anote suas respostas e escolha um próximo passo que você consiga verificar.',null from public.lessons l join public.course_modules m on m.id=l.module_id join public.courses c on c.id=m.course_id where c.slug='do-zero-ao-sistema' and m.position=4 and l.position=1;
insert into public.lessons(module_id,title,duration_minutes,position,is_preview) select m.id,'Acesso e cuidado com dados',14,2,false from public.course_modules m join public.courses c on c.id=m.course_id where c.slug='do-zero-ao-sistema' and m.position=4;
insert into public.lesson_contents(lesson_id,body,video_url) select l.id,'Conteúdo demonstrativo da RUN 01. Esta aula apresenta a estrutura de estudo; o conteúdo final ainda será gravado.

1. Confira se um usuário consegue acessar dados de outro.

2. Mantenha credenciais de servidor fora do navegador.

3. Valide permissões no backend, além dos menus da interface.

Na prática: anote suas respostas e escolha um próximo passo que você consiga verificar.',null from public.lessons l join public.course_modules m on m.id=l.module_id join public.courses c on c.id=m.course_id where c.slug='do-zero-ao-sistema' and m.position=4 and l.position=2;
insert into public.lessons(module_id,title,duration_minutes,position,is_preview) select m.id,'Preparar a primeira publicação',13,3,false from public.course_modules m join public.courses c on c.id=m.course_id where c.slug='do-zero-ao-sistema' and m.position=4;
insert into public.lesson_contents(lesson_id,body,video_url) select l.id,'Conteúdo demonstrativo da RUN 01. Esta aula apresenta a estrutura de estudo; o conteúdo final ainda será gravado.

1. Revise as variáveis de ambiente e as instruções de execução.

2. Confirme que a versão local compila sem erros.

3. Prepare um lançamento pequeno para colher feedback.

Na prática: anote suas respostas e escolha um próximo passo que você consiga verificar.',null from public.lessons l join public.course_modules m on m.id=l.module_id join public.courses c on c.id=m.course_id where c.slug='do-zero-ao-sistema' and m.position=4 and l.position=3;
insert into public.materials(course_id,lesson_id,title,description,kind,tag,access_mode,is_demo) select c.id,(select l.id from public.lessons l join public.course_modules m on m.id=l.module_id where m.course_id=c.id and m.position=1 and l.position=1),'O briefing que dá direção','Um prompt para organizar problema, público e primeira versão.','prompt','Primeiros passos','course',true from public.courses c where c.slug='do-zero-ao-sistema';
insert into public.material_contents(material_id,body,filename) select m.id,'Você vai me ajudar a planejar um sistema.

Meu problema é: [descreva uma situação real].
Quem vai usar: [público].
A primeira tarefa é: [ação principal].
Restrições: [tempo, orçamento, plataforma e cuidados com dados].

Antes de escrever código, faça perguntas sobre os pontos indefinidos. Depois, proponha uma primeira versão pequena e um critério verificável de sucesso.','briefing-911.md' from public.materials m join public.courses c on c.id=m.course_id where c.slug='do-zero-ao-sistema' and m.title='O briefing que dá direção';
insert into public.materials(course_id,lesson_id,title,description,kind,tag,access_mode,is_demo) select c.id,null,'Mapa da primeira versão','Um guia para recortar o que você vai construir primeiro.','guide','Planejamento','course',true from public.courses c where c.slug='do-zero-ao-sistema';
insert into public.material_contents(material_id,body,filename) select m.id,'# Mapa da primeira versão

Conteúdo demonstrativo · Operação911

1. Qual situação você quer facilitar?
2. Quem sente esse problema?
3. Qual única ação a primeira versão deve permitir?
4. Quais dados essa ação precisa?
5. Quem pode ler e alterar esses dados?
6. Como você vai verificar que a ação funcionou?

O que pode ficar para depois: __________
Próximo passo verificável: __________','mapa-primeira-versao.md' from public.materials m join public.courses c on c.id=m.course_id where c.slug='do-zero-ao-sistema' and m.title='Mapa da primeira versão';
insert into public.materials(course_id,lesson_id,title,description,kind,tag,access_mode,is_demo) select c.id,null,'Revisar uma entrega da IA','Perguntas para entender a implementação antes de continuar.','prompt','Construção','course',true from public.courses c where c.slug='do-zero-ao-sistema';
insert into public.material_contents(material_id,body,filename) select m.id,'Revise a etapa que acabamos de construir.

Explique quais arquivos mudaram, onde os dados são guardados e como as permissões são verificadas.
Liste os casos de erro e como reproduzi-los.
Mostre um roteiro de teste da tarefa principal.
Não altere outras partes do projeto durante esta revisão.','revisao-entrega.md' from public.materials m join public.courses c on c.id=m.course_id where c.slug='do-zero-ao-sistema' and m.title='Revisar uma entrega da IA';
insert into public.materials(course_id,lesson_id,title,description,kind,tag,access_mode,is_demo) select c.id,null,'Antes de publicar','Uma lista curta para conferir a jornada completa.','checklist','Entrega','course',true from public.courses c where c.slug='do-zero-ao-sistema';
insert into public.material_contents(material_id,body,filename) select m.id,'# Antes de publicar

Conteúdo demonstrativo · Operação911

- [ ] A tarefa principal funciona do começo ao fim.
- [ ] O celular não apresenta cortes ou rolagem lateral.
- [ ] Os formulários exibem erros e confirmação.
- [ ] Uma sessão não acessa dados de outra pessoa.
- [ ] O servidor verifica permissões.
- [ ] Credenciais privadas não estão no frontend.
- [ ] O build local termina sem erros.
- [ ] As instruções de execução foram conferidas.
- [ ] Existe uma forma de colher feedback.','antes-de-publicar.md' from public.materials m join public.courses c on c.id=m.course_id where c.slug='do-zero-ao-sistema' and m.title='Antes de publicar';
insert into public.materials(course_id,lesson_id,title,description,kind,tag,access_mode,is_demo) select c.id,null,'Construir uma etapa por vez','Um modelo de pedido com escopo e critério de aceite.','prompt','Construção','course',true from public.courses c where c.slug='do-zero-ao-sistema';
insert into public.material_contents(material_id,body,filename) select m.id,'Implemente somente esta etapa: [descrição].

Estado atual: [o que já funciona].
Arquivos relevantes: [se conhecidos].
Restrições: [o que deve ser preservado].
Critério de aceite: [comportamento observável].

Teste a tarefa principal localmente. Ao finalizar, diga o que ficou funcional e o que depende de configuração. Não faça deploy sem autorização.','pedido-por-etapa.md' from public.materials m join public.courses c on c.id=m.course_id where c.slug='do-zero-ao-sistema' and m.title='Construir uma etapa por vez';
insert into public.materials(course_id,lesson_id,title,description,kind,tag,access_mode,is_demo) select c.id,null,'Caderno de construção','Um registro simples das decisões do seu projeto.','guide','Planejamento','course',true from public.courses c where c.slug='do-zero-ao-sistema';
insert into public.material_contents(material_id,body,filename) select m.id,'# Meu caderno de construção

Conteúdo demonstrativo · Operação911

Data: __________
Etapa atual: __________
O que consegui construir: __________
O que testei: __________
O que não funcionou: __________
Decisão tomada e motivo: __________
Próximo passo pequeno: __________','caderno-de-construcao.md' from public.materials m join public.courses c on c.id=m.course_id where c.slug='do-zero-ao-sistema' and m.title='Caderno de construção';

