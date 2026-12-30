'use strict';
// Rebuild only approved formatting. Pasted text is plain text.
function cleanPost(html){
 const tpl=document.createElement('template');tpl.innerHTML=html;
 const allowed=new Set('b strong i em u s strike br div p ul ol li blockquote font span'.split(' '));
 function clean(node){
  if(node.nodeType===3)return esc(node.textContent);
  if(node.nodeType!==1)return '';
  const tag=node.localName;
  if(tag==='br')return '<br>';
  const body=Array.from(node.childNodes,clean).join('');
  if(!allowed.has(tag))return body;
  if(tag==='font'||tag==='span'){
    const size=node.getAttribute('size'),color=node.getAttribute('color')||node.style.color;
    const styles=[];
    if(/^#[0-9a-f]{6}$/i.test(color)||/^rgb\([\d, ]+\)$/.test(color))styles.push('color:'+color);
    if(/^[1-7]$/.test(size))styles.push('font-size:'+['',11,13,15,18,22,26,30][size]+'px');
    else if(/^(11|13|15|18|22|26|30)px$/.test(node.style.fontSize))styles.push('font-size:'+node.style.fontSize);
    return styles.length?'<span style="'+styles.join(';')+'">'+body+'</span>':body;
  }
  return '<'+tag+'>'+body+'</'+tag+'>';
 }
 return Array.from(tpl.content.childNodes,clean).join('');
}
function editorMarkup(p){
 const tools=[['bold','<b>B</b>','Đậm'],['italic','<i>I</i>','Nghiêng'],['underline','<u>U</u>','Gạch chân'],['strikeThrough','<s>S</s>','Gạch ngang'],['insertUnorderedList','• ☰','Danh sách'],['insertOrderedList','1.','Đánh số'],['outdent','⇤','Giảm thụt lề'],['indent','⇥','Tăng thụt lề'],['undo','↶','Hoàn tác'],['redo','↷','Làm lại'],['removeFormat','Tx','Xóa định dạng'],['expand','⤢','Mở rộng']];
 return `<div class="composeBox"><div class="toolStrip">${tools.map(([cmd,icon,name])=>`<button type="button" title="${name}" aria-label="${name}" data-cmd="${cmd}">${icon}</button>`).join('')}
 <select aria-label="Cỡ chữ" data-format="fontSize"><option value="">Cỡ chữ</option><option value="2">Nhỏ</option><option value="3">Chuẩn</option><option value="4">Lớn</option><option value="5">Tiêu đề</option></select>
 <select aria-label="Màu chữ" data-format="foreColor"><option value="">Màu chữ</option><option value="#172033">Đen</option><option value="#1d4ed8">Xanh</option><option value="#b91c1c">Đỏ</option><option value="#15803d">Lục</option></select></div>
 <div class="richText" role="textbox" aria-multiline="true" aria-label="Nội dung" contenteditable="true">${p?.html?cleanPost(p.html):esc(p?.body||'').replace(/\n/g,'<br>')}</div></div>`;
}
function bindEditor(m){
 const area=m.querySelector('.richText'),bar=m.querySelector('.toolStrip');
 let range=null;
 function remember(){
  const s=getSelection();if(s.rangeCount&&area.contains(s.anchorNode)&&area.contains(s.focusNode))range=s.getRangeAt(0).cloneRange();
 }
 for(const event of ['keyup','mouseup','input','focusout','touchend'])area.addEventListener(event,remember);
 function run(cmd,arg){
  const saved=range;area.focus();
  if(saved&&area.contains(saved.commonAncestorContainer)){const s=getSelection();s.removeAllRanges();s.addRange(saved)}
  if(cmd==='expand')m.querySelector('.modal').classList.toggle('expanded');
  else document.execCommand(cmd,false,arg);
  remember();
 }
 bar.onmousedown=e=>{remember();if(e.target.closest('button'))e.preventDefault()};
 bar.onclick=e=>{const btn=e.target.closest('button');if(btn)run(btn.dataset.cmd)};
 bar.onchange=e=>{const sel=e.target;if(sel.value)run(sel.dataset.format,sel.value);sel.selectedIndex=0};
 area.onpaste=e=>{e.preventDefault();document.execCommand('insertText',false,e.clipboardData.getData('text/plain'))};
 area.ondrop=e=>e.preventDefault();
}
