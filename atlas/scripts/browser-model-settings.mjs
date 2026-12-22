// The settings are in the Site tab of the selected site's sheet. At eye level, the
// walk's own caption opens that sheet first.
export async function openModelSettings(page){
 const settings=page.locator('.map-model-settings');
 if(!await settings.isVisible()){
  const site=page.getByRole('navigation',{name:'Site reference views'}).getByRole('button',{name:'Site',exact:true});
  if(!await site.isVisible())await page.getByRole('button',{name:'Model & sources',exact:true}).click();
  await site.click();
 }
 await settings.waitFor();
 if(!await settings.evaluate(element=>element.open))await settings.getByText('3D display settings',{exact:true}).click();
 return settings;
}
export async function closeModelSettings(page){
 const close=page.getByRole('button',{name:'Close site reference panel',exact:true});
 if(await close.isVisible())await close.click();
}
export async function chooseModelSetting(page,name){
 const settings=await openModelSettings(page);
 await settings.getByRole('button',{name,exact:true}).click();
}
export async function modelSettingsText(page){
 const settings=await openModelSettings(page),text=await settings.innerText();
 await closeModelSettings(page);
 return text;
}
