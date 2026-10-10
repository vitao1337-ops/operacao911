-- Positioning copy only: preserve course/product IDs, routes, enrollment and progress.
-- Authorized remote target: alvhxdjqndpmlumlyxoy.
update public.courses
set subtitle = 'Método 911 na Prática',
    description = 'Transforme uma ideia em um sistema próprio com o Método 911: construção guiada por IA, da direção inicial ao cuidado com cada entrega. Uma etapa de cada vez, com contexto, prática e validação.'
where slug = 'do-zero-ao-sistema' and is_demo = true;

update public.products p
set title = 'Do Zero ao Sistema — Método 911 na Prática'
from public.courses c
where c.product_id = p.id and c.slug = 'do-zero-ao-sistema' and c.is_demo = true;
