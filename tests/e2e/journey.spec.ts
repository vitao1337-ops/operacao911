import { test, expect } from '@playwright/test';

test('jornada completa da demonstração salva progresso e caderno',async({page})=>{
  await page.goto('/');await page.getByRole('link',{name:'Explorar a plataforma',exact:true}).click();
  await page.getByRole('link',{name:'Começar minha jornada',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Uma ideia que resolve algo',level:1,exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Marcar como concluída',exact:true}).click();
  await page.reload();await expect(page.getByRole('button',{name:'Aula concluída',exact:true})).toBeVisible();
  await page.getByRole('tab',{name:'Meu caderno',exact:true}).click();await page.getByRole('textbox',{name:'Minhas anotações',exact:true}).fill('Meu próximo passo verificável.');
  await page.getByRole('button',{name:'Salvar anotação',exact:true}).click();await expect(page.getByText('Anotação salva neste navegador.',{exact:true})).toBeVisible();await page.reload();await page.getByRole('tab',{name:'Meu caderno',exact:true}).click();
  await expect(page.getByRole('textbox',{name:'Minhas anotações',exact:true})).toHaveValue('Meu próximo passo verificável.');
});
test('biblioteca filtra, abre e baixa material real',async({page})=>{
  await page.goto('/demonstracao/biblioteca');await page.getByLabel('Buscar materiais',{exact:true}).fill('briefing');
  await page.getByRole('button',{name:'Abrir material',exact:true}).click();await expect(page.getByRole('dialog')).toBeVisible();
  const downloaded=page.waitForEvent('download');await page.getByRole('link',{name:'Baixar material',exact:true}).click();
  const download=await downloaded;expect(download.suggestedFilename()).toBe('briefing-911.md');expect(await download.failure()).toBeNull();
  await page.getByRole('button',{name:'Fechar material',exact:true}).click();await expect(page.getByRole('dialog')).not.toBeVisible();
});
test('rotas privadas e admin exigem sessão, demonstração não concede privilégio',async({page})=>{
  for(const route of ['/app/inicio','/app/perfil','/admin']){await page.goto(route);await expect(page).toHaveURL(/\/login\?next=/);}
  await page.goto('/demonstracao/inicio');await expect(page.getByRole('link',{name:'Administração',exact:true})).toHaveCount(0);
});
test('perfil demonstrativo persiste no navegador',async({page})=>{
  await page.goto('/demonstracao/perfil');await page.getByLabel('Como quer ser chamado?',{exact:true}).fill('Pessoa de teste');
  await page.getByRole('button',{name:'Salvar meu perfil',exact:true}).click();await page.reload();await expect(page.getByLabel('Como quer ser chamado?',{exact:true})).toHaveValue('Pessoa de teste');
});
for(const width of [375,390,430,1440]){
  test(`rotas públicas e demonstração sem rolagem horizontal em ${width}px`,async({page})=>{
    await page.setViewportSize({width,height:1000});
    for(const route of ['/','/login','/cadastro','/demonstracao/inicio','/demonstracao/cursos','/demonstracao/cursos/do-zero-ao-sistema','/demonstracao/aula/do-zero-ao-sistema/00000911-0000-4000-8000-000000000030','/demonstracao/biblioteca','/demonstracao/perfil']){
      await page.goto(route);await expect(page.getByRole('heading',{level:1})).toBeVisible();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),route).toBe(true);
    }
  });
}
