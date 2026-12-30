const fs=require('fs'),postcss=require('postcss'),prefix=require('postcss-prefix-selector');
const [inp,out]=process.argv.slice(2);
const unlayer={postcssPlugin:'unlayer',Once(root){let again=true;while(again){again=false;root.walkAtRules('layer',r=>{again=true;if(r.nodes&&r.nodes.length)r.replaceWith(r.nodes);else r.remove();});}}};
const css=fs.readFileSync(inp,'utf8');
postcss([unlayer,prefix({prefix:'#ema-site',transform(p,sel,prefixed){
  if(/^(html|:root|:host|body)$/.test(sel))return p;
  if(/^(html|:root|:host|body)[\s.:\[]/.test(sel))return sel.replace(/^(html|:root|:host|body)/,p);
  if(sel.startsWith('#ema-site'))return sel;
  return prefixed;}})]).process(css,{from:undefined}).then(r=>{fs.writeFileSync(out,r.css);console.log('ok',r.css.length)});
