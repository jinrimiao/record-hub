import {test,expect,type Page} from '@playwright/test';

const editor=(page:Page)=>page.locator('article .tiptap');
const selected=(page:Page)=>editor(page).evaluate(el=>{
  const e=(el as any).editor;
  return e.state.doc.textBetween(e.state.selection.from,e.state.selection.to,'|');
});
async function create(page:Page,title:string){
  await page.getByRole('button',{name:'＋ 新建记录'}).first().click();
  await page.getByPlaceholder('记录标题').fill(title);
  await editor(page).fill('alpha first');
  await editor(page).press('End');
  await editor(page).press('Enter');
  await editor(page).pressSequentially('beta second');
}
async function panel(page:Page){
  const details=page.locator('.layout-tools details');
  if(await details.getAttribute('open')===null)await details.locator('summary').click();
}
test('whole document selection survives successive native and custom layout controls',async({page})=>{
  await page.goto('http://127.0.0.1:5179');
  await create(page,'selection regression');
  await panel(page);
  await page.getByRole('button',{name:'选择全文',exact:true}).click();
  await expect.poll(()=>selected(page)).toBe('alpha first|beta second');
  await panel(page);
  // Opening a nonmodal menu must not collapse the visible selection.
  await expect.poll(()=>page.evaluate(()=>window.getSelection()?.toString())).toContain('alpha first');
  await page.getByLabel('行距',{exact:true}).selectOption('2');
  await expect.poll(()=>selected(page)).toBe('alpha first|beta second');
  await page.getByLabel('文字字号',{exact:true}).selectOption('24');
  await expect(editor(page).locator('p span')).toHaveCount(2);
  await expect.poll(()=>selected(page)).toBe('alpha first|beta second');
  await page.getByLabel('自定义字号',{exact:true}).fill('27');
  await page.getByLabel('自定义字号',{exact:true}).press('Tab');
  await expect(editor(page).locator('p span').first()).toHaveCSS('font-size','27px');
  await expect(editor(page).locator('p span').last()).toHaveCSS('font-size','27px');
  await panel(page);
  await page.getByLabel('自定义段前',{exact:true}).fill('13');
  await page.getByLabel('自定义段前',{exact:true}).press('Tab');
  await expect(editor(page).locator('p').last()).toHaveCSS('margin-top','13px');
  await panel(page);
  await page.getByLabel('段后',{exact:true}).selectOption('12');
  await panel(page);
  await page.getByRole('button',{name:'居中',exact:true}).click();
  await panel(page);
  await page.getByRole('button',{name:'增加缩进',exact:true}).click();
  await expect(editor(page).locator('p').first()).toHaveCSS('margin-left','24px');
  await page.getByLabel('文字颜色',{exact:true}).fill('#123456');
  await page.getByLabel('高亮颜色',{exact:true}).fill('#ffd700');
  await page.getByRole('button',{name:'B',exact:true}).click();
  await expect(editor(page).locator('strong')).toHaveCount(2);
  await expect(editor(page).locator('mark').first()).toHaveCSS('background-color','rgb(255, 215, 0)');
  await expect(editor(page).locator('mark').last()).toHaveCSS('background-color','rgb(255, 215, 0)');
  await expect(editor(page).locator('p span').first()).toHaveCSS('color','rgb(18, 52, 86)');
  await expect.poll(()=>selected(page)).toBe('alpha first|beta second');
  await expect(page.locator('footer')).toContainText('已保存');
  await page.reload();
  await page.locator('.record').filter({hasText:'selection regression'}).click();
  await expect(editor(page).locator('p').last()).toHaveCSS('margin-top','13px');
  await expect(editor(page).locator('p').last()).toHaveCSS('margin-bottom','12px');
  await expect(editor(page).locator('p span').last()).toHaveCSS('font-size','27px');
  await expect(editor(page).locator('strong')).toHaveCount(2);
  await editor(page).press('Control+a');
  await page.getByRole('button',{name:'清除格式',exact:true}).click();
  await expect(editor(page).locator('strong')).toHaveCount(0);
  await expect(editor(page).locator('mark')).toHaveCount(0);
  await expect(editor(page).locator('p').last()).not.toHaveAttribute('style',/margin-top: 13px/);
});
test('mouse range persists, a new caret and record do not reuse the old range',async({page})=>{
  await page.goto('http://127.0.0.1:5179');await create(page,'first record');
  const first=editor(page).locator('p').first();
  // Drag exactly the first word using the rendered text range coordinates.
  const points=await first.evaluate(el=>{
    const node=el.firstChild!;const r=document.createRange();r.setStart(node,0);r.setEnd(node,5);
    const b=r.getBoundingClientRect();return {x:b.left+1,y:b.top+b.height/2,end:b.right};
  });
  await page.mouse.move(points.x,points.y);await page.mouse.down();await page.mouse.move(points.end,points.y,{steps:10});await page.mouse.up();
  await expect.poll(()=>selected(page)).toBe('alpha');
  await page.getByLabel('文字字号',{exact:true}).selectOption('24');
  await page.getByRole('button',{name:'B',exact:true}).click();
  await expect(editor(page).locator('strong')).toHaveText('alpha');
  await expect.poll(()=>selected(page)).toBe('alpha');
  // Keyboard selection after a toolbar action must replace its saved range.
  await editor(page).press('Control+a');
  await page.getByLabel('文字字号',{exact:true}).focus();
  await page.getByLabel('文字字号',{exact:true}).press('ArrowDown');
  await expect.poll(()=>selected(page)).toBe('alpha first|beta second');
  await expect(editor(page).locator('p span').last()).toHaveCSS('font-size','28px');
  await editor(page).locator('p').last().click();
  await editor(page).press('End');
  await page.getByLabel('文字字号',{exact:true}).selectOption('32');
  await page.keyboard.type(' new');
  await expect(editor(page).locator('span').filter({hasText:'new'})).toHaveCSS('font-size','32px');
  await expect(editor(page).locator('strong')).toHaveText('alpha');
  await expect(page.locator('footer')).toContainText('已保存');
  await create(page,'second record');
  await editor(page).press('Control+a');
  await page.getByLabel('文字字号',{exact:true}).selectOption('20');
  await page.locator('.record').filter({hasText:'first record'}).click();
  await expect(editor(page).locator('strong')).toHaveText('alpha');
  await expect(editor(page).locator('span').filter({hasText:'new'})).toHaveCSS('font-size','32px');
  await expect(editor(page).locator('span').filter({hasText:'alpha'})).toHaveCSS('font-size','28px');
});
