const WHATSAPP = '5553991883532'; // Brasil (55) + DDD 53 + número do panfleto.
const BUSINESS_HOURS = {
  0: { start: 14 * 60 + 30, end: 3 * 60 },
  1: null,
  2: null,
  3: { start: 14 * 60 + 30, end: 2 * 60 },
  4: { start: 14 * 60 + 30, end: 2 * 60 },
  5: { start: 14 * 60 + 30, end: 2 * 60 },
  6: { start: 14 * 60 + 30, end: 3 * 60 }
};
function updateBusinessStatus(){
  const now=new Date();
  const day=now.getDay();
  const minute=now.getHours()*60+now.getMinutes();
  const todayHours=BUSINESS_HOURS[day];
  const previousDayHours=BUSINESS_HOURS[(day+6)%7];
  const isOpen=Boolean(
    (todayHours&&(todayHours.end>todayHours.start?minute>=todayHours.start&&minute<todayHours.end:minute>=todayHours.start))||
    (previousDayHours&&previousDayHours.end<=previousDayHours.start&&minute<previousDayHours.end)
  );
  const statusText=document.querySelector('#statusText');
  const statusIndicator=document.querySelector('#statusIndicator');
  statusText.textContent=isOpen?'Aberto agora':'Fechado';
  statusIndicator.className=isOpen?'status-open':'status-closed';
}
updateBusinessStatus();
setInterval(updateBusinessStatus,60000);
const sizes = [{name:'150 ml',detail:'150 ml',price:12,includedLimit:2,image:'img/tamanhos/150ML.jpeg'},{name:'300 ml',detail:'300 ml',price:17,includedLimit:3,image:'img/tamanhos/300ML.jpeg'},{name:'500 ml',detail:'500 ml',price:25,includedLimit:3,image:'img/tamanhos/500ML.jpeg'},{name:'700 ml',detail:'700 ml',price:32,includedLimit:4,image:'img/tamanhos/700ML.jpeg'},{name:'1,1 L',detail:'1,1 L',price:45,includedLimit:6,image:'img/tamanhos/1,1L.jpeg'}];
const included = [{name:'Amendoim triturado',image:'img/complementos/Amendoim triturado.jpeg'},{name:'Banana',image:'img/complementos/banana.jpeg'},{name:'Bis ao leite',image:'img/complementos/Bis ao Leite.jpeg',unavailable:true},{name:'Bis branco',image:'img/complementos/Bis Branco.jpeg',unavailable:true},{name:'Cookies triturados chocolate',image:'img/complementos/Cookies triturados chocolate.jpeg'},{name:'Creme cookies and cream',image:'img/complementos/CREME COOKIES E CREAM.jpg'},{name:'Creme de Amendoim',image:'img/complementos/CREME DE AMENDOIN TRITURADO EM PEDAÇOS.jpeg'},{name:'Creme de morango',image:'img/complementos/creme de morango.jpeg'},{name:'Farofa de paçoca',image:'img/complementos/Farofa de paçoca.jpeg'},{name:'Granola',image:'img/complementos/Granola classic.jpeg'},{name:'Leite condensado',image:'img/complementos/Leite condensado.jpeg'},{name:'Leite em pó',image:'img/complementos/Leite em pó.jpeg'},{name:'Morango',image:'img/complementos/Morango.jpeg'},{name:'Sucrilhos Snow Flakes',image:'img/complementos/Sucrilhos snow flakes.jpeg'}];
const extras = [{name:'Chocoball',price:2.99,image:'img/complementos/Chocoball.jpeg'},{name:'Confete',price:2.99,image:'img/complementos/disquete.jpeg'},{name:'Creme Avelã',price:4.99,image:'img/complementos/creme de avela.jpeg'},{name:'Creme Bueno',price:4.99,image:'img/complementos/CREME BUENO.jpeg'},{name:'Creme Leitinho',price:4.99,image:'img/complementos/creme leitinho.jpeg'},{name:'Ouro Branco',price:4.99,image:'img/complementos/Ouro Branco.jpeg'},{name:'Ovomaltine',price:3.99,image:'img/complementos/Ovomaltine.jpg'},{name:'Stikadinho',price:3.99,image:'img/complementos/Stikadinho.jpeg'}];
const DEFAULT_MENU_IMAGE='img/sem-imagem.svg';
const CART_STORAGE_KEY = 'acai-urbano-sacola';
let selectedSize=null, selectedIncluded=[], selectedExtras=[], cart=[];
let appliedCoupon=null;
const VALID_COUPONS = { MANU10: 10, LARA10: 10, CRIS10: 10 };
try { cart = JSON.parse(localStorage.getItem(CART_STORAGE_KEY)) || []; } catch { cart = []; }
const UNAVAILABLE_INCLUDED=new Set(['Bis ao leite','Bis branco']);
selectedIncluded=[];
cart=cart.map(item=>{
  if(!Array.isArray(item.included)) return item;
  return {...item,included:item.included.filter(name=>!UNAVAILABLE_INCLUDED.has(name))};
}).filter(item=>item&&item.name);
const money=value=>value.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
function calculateCartTotals(){
  const subtotal=cart.reduce((sum,item)=>sum+item.price*item.qty,0);
  const discount=appliedCoupon
    ? Math.round(subtotal*VALID_COUPONS[appliedCoupon]) / 100
    : 0;
  const total=Math.round((subtotal-discount)*100)/100;
  return {subtotal, discount, total};
}
const sizeRoot=document.querySelector('#sizes'),includedRoot=document.querySelector('#included'),extrasRoot=document.querySelector('#extras');
const pickupStoreInput=document.querySelector('#pickupStore');
const deliveryOptionInput=document.querySelector('#deliveryOption');
const deliveryFields=document.querySelector('#deliveryFields');
const deliveryAddressInputs=['#deliveryStreet','#deliveryNumber','#deliveryNeighborhood'].map(selector=>document.querySelector(selector));
const paymentMethodInput=document.querySelector('#paymentMethod');
const cashChangeFields=document.querySelector('#cashChangeFields');
const cashChangeChoiceInput=document.querySelector('#cashChangeChoice');
const cashChangeAmountField=document.querySelector('#cashChangeAmountField');
const cashChangeAmountInput=document.querySelector('#cashChangeAmount');
const spoonYesInput=document.querySelector('#spoonYes');
const spoonNoInput=document.querySelector('#spoonNo');
const extraCutleryInput=document.querySelector('#extraCutlery');
const EXTRA_CUTLERY_PRICE=1;
const workflowSteps=[...document.querySelectorAll('.builder > .step, .builder > .notes')];
const nextStepButton=document.querySelector('#nextStepButton');
let scrollAnimationFrame=null;
function scrollToStep(selector){
  const step=typeof selector==='string'?document.querySelector(selector):selector;
  if(!step) return;
  if(scrollAnimationFrame!==null) cancelAnimationFrame(scrollAnimationFrame);
  const startY=window.scrollY;
  const maxScroll=Math.max(0,document.documentElement.scrollHeight-window.innerHeight);
  const targetY=Math.min(maxScroll,Math.max(0,startY+step.getBoundingClientRect().top-16));
  const distance=targetY-startY;
  if(Math.abs(distance)<2) return;
  const duration=Math.min(900,Math.max(500,Math.abs(distance)*0.35));
  const startedAt=performance.now();
  function animateScroll(timestamp){
    const progress=Math.min(1,(timestamp-startedAt)/duration);
    const eased=progress<0.5
      ?4*progress*progress*progress
      :1-Math.pow(-2*progress+2,3)/2;
    window.scrollTo({top:startY+distance*eased,behavior:'instant'});
    if(progress<1) scrollAnimationFrame=requestAnimationFrame(animateScroll);
    else scrollAnimationFrame=null;
  }
  scrollAnimationFrame=requestAnimationFrame(animateScroll);
}
function cancelScrollAnimation(){
  if(scrollAnimationFrame===null) return;
  cancelAnimationFrame(scrollAnimationFrame);
  scrollAnimationFrame=null;
}
function getCurrentWorkflowStepIndex(){
  const topMarker=Math.min(140,window.innerHeight*0.2);
  if(window.scrollY+window.innerHeight>=document.documentElement.scrollHeight-4) return workflowSteps.length-1;
  let currentIndex=0;
  workflowSteps.forEach((step,index)=>{
    if(step.getBoundingClientRect().top<=topMarker) currentIndex=index;
  });
  return currentIndex;
}
function isFulfillmentComplete(){
  const hasFulfillment=pickupStoreInput.checked||deliveryOptionInput.checked;
  const hasAddress=!deliveryOptionInput.checked||deliveryAddressInputs.every(input=>input.value.trim());
  return hasFulfillment&&hasAddress;
}
function isPaymentComplete(){
  const hasPayment=Boolean(paymentMethodInput.value);
  const hasCashDetails=paymentMethodInput.value!=='cash'||
    cashChangeChoiceInput.value==='no'||
    (cashChangeChoiceInput.value==='yes'&&Number(cashChangeAmountInput.value)>0);
  return hasPayment&&hasCashDetails;
}
function isCheckoutComplete(){
  return isFulfillmentComplete()&&isPaymentComplete();
}
function canAdvanceFromStep(index){
  if(index===0||index===1) return selectedSize!==null;
  if(index===3) return spoonYesInput.checked||spoonNoInput.checked;
  if(index===4) return isFulfillmentComplete();
  if(index===5) return isPaymentComplete();
  return index<workflowSteps.length-1;
}
function updateFloatingNextButton(){
  const currentIndex=getCurrentWorkflowStepIndex();
  const cartExpanded=document.querySelector('.summary').classList.contains('expanded');
  nextStepButton.hidden=(currentIndex>=workflowSteps.length-1&&isCheckoutComplete())||cartExpanded;
  nextStepButton.disabled=!canAdvanceFromStep(currentIndex);
}
function createMenuImage(source,className){
  const image=document.createElement('img');
  image.className=className;
  image.alt='';
  image.src=source||DEFAULT_MENU_IMAGE;
  image.onerror=()=>{image.onerror=null;image.src=DEFAULT_MENU_IMAGE};
  return image;
}
function updateFulfillmentFields(){
  if(deliveryOptionInput.disabled&&deliveryOptionInput.checked){
    deliveryOptionInput.checked=false;
  }
  const isDelivery=deliveryOptionInput.checked;
  deliveryFields.hidden=!isDelivery;
  deliveryAddressInputs.forEach(input=>input.required=isDelivery);
  document.querySelector('#cartTotalLabel').textContent=isDelivery?'Subtotal':'Total';
}
function updatePaymentFields(){
  const isCash=paymentMethodInput.value==='cash';
  const needsChange=cashChangeChoiceInput.value==='yes';
  cashChangeFields.hidden=!isCash;
  cashChangeChoiceInput.required=isCash;
  cashChangeAmountField.hidden=!isCash||!needsChange;
  cashChangeAmountInput.required=isCash&&needsChange;
}
function scrollToNotesIfCheckoutComplete(){
  if(isCheckoutComplete()) scrollToStep('#notesStep');
}
document.querySelectorAll('input[name="fulfillment"]').forEach(input=>input.addEventListener('change',()=>{
  updateFulfillmentFields();
  scrollToNotesIfCheckoutComplete();
  updateFloatingNextButton();
}));
paymentMethodInput.addEventListener('change',()=>{
  updatePaymentFields();
  scrollToNotesIfCheckoutComplete();
  updateFloatingNextButton();
});
cashChangeChoiceInput.addEventListener('change',()=>{
  updatePaymentFields();
  scrollToNotesIfCheckoutComplete();
  updateFloatingNextButton();
});
deliveryAddressInputs.forEach(input=>input.addEventListener('change',()=>{
  scrollToNotesIfCheckoutComplete();
  updateFloatingNextButton();
}));
cashChangeAmountInput.addEventListener('change',()=>{
  scrollToNotesIfCheckoutComplete();
  updateFloatingNextButton();
});
function syncIncludedOptions(){
  [...includedRoot.children].forEach(button=>{
    const name=button.dataset.name;
    button.classList.toggle('active',selectedIncluded.includes(name));
  });
}
function getIncludedLimit(){
  if(selectedSize===null) return 3;
  return sizes[selectedSize].includedLimit ?? (sizes[selectedSize].name === 'Pequeno' ? 2 : 3);
}

sizes.forEach((size,i)=>{
  const button=document.createElement('button');
  button.type='button';
  button.className='size-card';
  button.append(createMenuImage(size.image,'menu-illustration size-illustration'));
  const name=document.createElement('strong');
  name.textContent=size.name;
  const price=document.createElement('b');
  price.textContent=money(size.price);
  button.append(name,price);
  button.onclick=()=>{
    selectedSize=i;
    const limit=getIncludedLimit();
    if(selectedIncluded.length>limit){
      selectedIncluded=selectedIncluded.slice(0,limit);
      syncIncludedOptions();
    }
    [...sizeRoot.children].forEach(x=>x.classList.remove('active'));
    button.classList.add('active');
    updateSelectionInfo();
    scrollToStep('#includedStep');
  };
  sizeRoot.append(button);
});
function calculateCurrentTotal(){
  if(selectedSize===null) return 0;
  const size=sizes[selectedSize];
  const selectedExtraData=extras.filter(item=>selectedExtras.includes(item.name));
  return size.price + selectedExtraData.reduce((sum,item)=>sum+item.price,0) + (extraCutleryInput.checked?EXTRA_CUTLERY_PRICE:0);
}
function updateSelectionInfo(){
  const includedLimit=getIncludedLimit();
  document.querySelector('#includedCount').textContent=`${selectedIncluded.length}/${includedLimit}`;
  document.querySelector('#extrasCount').textContent=`${selectedExtras.length}`;
  document.querySelector('#currentTotal').textContent=money(calculateCurrentTotal());
  document.querySelector('#addToCart').disabled=selectedSize===null||(!spoonYesInput.checked&&!spoonNoInput.checked);
  updateFloatingNextButton();
}
function syncCutleryChoices(){
  document.querySelectorAll('.cutlery-option').forEach(option=>{
    const input=option.querySelector('input[type="radio"]');
    option.classList.toggle('active',input.checked);
  });
}
spoonYesInput.addEventListener('change',()=>{
  syncCutleryChoices();
  updateSelectionInfo();
});
spoonNoInput.addEventListener('change',()=>{
  syncCutleryChoices();
  updateSelectionInfo();
});
extraCutleryInput.addEventListener('change',updateSelectionInfo);
function addOption(root,item,type){
  const name=item.name,
        price=item.price;
  const button=document.createElement('button');
  button.type='button';
  button.className='option';
  button.dataset.name=name;
  if(item.unavailable){
    button.disabled=true;
    button.classList.add('option-unavailable');
  }
  const main=document.createElement('span');
  main.className='option-main';
  main.append(createMenuImage(item.image,'menu-illustration option-illustration'));
  const label=document.createElement('span');
  label.className='option-name';
  label.textContent=item.unavailable?`${name} — indisponível`:name;
  main.append(label);
  button.append(main);
  if(price){
    const priceLabel=document.createElement('small');
    priceLabel.textContent=`+ ${money(price)}`;
    button.append(priceLabel);
  }
  const check=document.createElement('i');
  check.className='check';
  check.textContent='✓';
  button.append(check);

  button.onclick=()=>{
    const array=type==='included'?selectedIncluded:selectedExtras;
    const pos=array.indexOf(name);

    if(type==='included'){
      if(pos>=0){
        array.splice(pos,1);
        button.classList.remove('active');
      }else{
        const limit=getIncludedLimit();
        if(array.length>=limit){
          showToast(`Você pode escolher até ${limit} complementos grátis neste tamanho.`,'error');
          return;
        }
        array.push(name);
        button.classList.add('active');
      }
    }else{
      if(pos>=0){
        array.splice(pos,1);
        button.classList.remove('active');
      }else{
        array.push(name);
        button.classList.add('active');
      }
    }

    updateSelectionInfo();
    if(type==='included'&&selectedIncluded.length===getIncludedLimit()) scrollToStep('#extrasStep');
  };

  root.append(button);
}

included.forEach(item=>addOption(includedRoot,item,'included'));
extras.forEach(item=>addOption(extrasRoot,item,'extra'));
nextStepButton.addEventListener('click',()=>{
  const nextIndex=getCurrentWorkflowStepIndex()+1;
  if(nextIndex<workflowSteps.length&&canAdvanceFromStep(nextIndex-1)) scrollToStep(workflowSteps[nextIndex]);
});
window.addEventListener('wheel',cancelScrollAnimation,{passive:true});
window.addEventListener('touchstart',cancelScrollAnimation,{passive:true});
window.addEventListener('scroll',updateFloatingNextButton,{passive:true});
window.addEventListener('resize',updateFloatingNextButton);
updateFloatingNextButton();
function currentOrder(){
  if(selectedSize===null) return null;
  const size=sizes[selectedSize],selectedExtraData=extras.filter(item=>selectedExtras.includes(item.name));
  return {
    id: crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(),
    name: `Açaí ${size.name}`,
    detail: size.detail,
    included: [...selectedIncluded],
    extras: selectedExtraData,
    spoon: spoonYesInput.checked,
    extraCutlery: extraCutleryInput.checked,
    note: document.querySelector('#notes').value.trim(),
    qty: 1,
    price: calculateCurrentTotal()
  };
}
function persistCart(){try{localStorage.setItem(CART_STORAGE_KEY,JSON.stringify(cart))}catch{}}
function renderCart(){
  persistCart();
  const root=document.querySelector('#cartItems');
  const count=cart.reduce((sum,item)=>sum+item.qty,0);
  const totals=calculateCartTotals();
  const quickButton=document.querySelector('#sendOrderQuick');
  const expandedButton=document.querySelector('#sendOrder');
  document.querySelector('#cartCount').textContent=count;
  document.querySelector('#cartTotal').textContent=money(totals.total);
  document.querySelector('#cartSubtotal').textContent=money(totals.subtotal);
  document.querySelector('#cartDiscount').textContent=`- ${money(totals.discount)}`;
  document.querySelector('#cartFinalTotal').textContent=money(totals.total);
  document.querySelector('#discountLabel').textContent=appliedCoupon ? `Desconto (${appliedCoupon})` : 'Desconto';
  document.querySelector('#cartTotals').hidden=!appliedCoupon||!cart.length;
  const disabled=!cart.length;
  quickButton.disabled=disabled;
  expandedButton.disabled=disabled;
  if(!cart.length){
    root.innerHTML='<p class="empty">Sua sacola está vazia.<br>Monte um açaí e adicione aqui.</p>';
    return;
  }
  root.innerHTML=cart.map(item=>`<article class="cart-item"><div class="cart-item-head"><div><strong>${item.name}</strong><small>${item.detail}</small></div><button class="remove" data-id="${item.id}" aria-label="Remover">×</button></div><p>${item.included.length?item.included.join(', '):'Sem complementos'}${item.extras.length?`<br><b>Extras:</b> ${item.extras.map(extra=>extra.name).join(', ')}`:''}${typeof item.spoon==='boolean'?`<br><b>Colher:</b> ${item.spoon?'Sim':'Não'}`:''}${item.extraCutlery?`<br><b>Extra:</b> Colher + guardanapo (${money(EXTRA_CUTLERY_PRICE)})`:''}${item.note?`<br><b>Obs.:</b> ${item.note}`:''}</p><div class="cart-bottom"><div class="quantity"><button data-action="minus" data-id="${item.id}" aria-label="Diminuir">−</button><span>${item.qty}</span><button data-action="plus" data-id="${item.id}" aria-label="Aumentar">+</button></div><strong>${money(item.price*item.qty)}</strong></div></article>`).join('');
}
function resetBuilder(){
  selectedSize=null;
  selectedIncluded=[];
  selectedExtras=[];
  spoonYesInput.checked=false;
  spoonNoInput.checked=false;
  extraCutleryInput.checked=false;
  syncCutleryChoices();
  [...sizeRoot.children,...includedRoot.children,...extrasRoot.children].forEach(button=>button.classList.remove('active'));
  document.querySelector('#notes').value='';
  updateSelectionInfo();
}
function validateFulfillment(){
  if(deliveryOptionInput.checked&&deliveryOptionInput.disabled){
    deliveryOptionInput.checked=false;
  }
  if(!pickupStoreInput.checked&&!deliveryOptionInput.checked){
    showToast('Escolha entre entrega e retirada na loja.','error');
    return false;
  }
  if(deliveryOptionInput.checked){
    const missingAddress=deliveryAddressInputs.find(input=>!input.value.trim());
    if(missingAddress){
      showToast('Informe a rua, o número e o bairro para a entrega.','error');
      missingAddress.focus();
      return false;
    }
  }
  return true;
}
function validatePayment(){
  if(!paymentMethodInput.value){
    showToast('Selecione uma forma de pagamento.','error');
    paymentMethodInput.focus();
    return false;
  }
  if(paymentMethodInput.value==='cash'){
    if(!cashChangeChoiceInput.value){
      showToast('Informe se vai precisar de troco.','error');
      cashChangeChoiceInput.focus();
      return false;
    }
    if(cashChangeChoiceInput.value==='yes'&&!(Number(cashChangeAmountInput.value)>0)){
      showToast('Informe o valor para o qual precisa de troco.','error');
      cashChangeAmountInput.focus();
      return false;
    }
  }
  return true;
}
document.querySelector('#addToCart').onclick=event=>{
  event.stopPropagation();
  const order=currentOrder();
  if(!order){showToast('Escolha o tamanho do seu açaí primeiro.','error');return}
  if(!validateFulfillment())return;
  cart.push(order);
  renderCart();
  resetBuilder();
  toggleCart(false);
  scrollToStep(workflowSteps[0]);
  showToast('Açaí adicionado à sua sacola!','success');
};
document.querySelector('#cartItems').onclick=event=>{const button=event.target.closest('button[data-id]');if(!button)return;event.stopPropagation();const item=cart.find(x=>x.id===button.dataset.id);if(!item)return;if(button.classList.contains('remove'))cart=cart.filter(x=>x.id!==item.id);else if(button.dataset.action==='plus')item.qty++;else if(button.dataset.action==='minus')item.qty>1?item.qty--:cart=cart.filter(x=>x.id!==item.id);renderCart()};
function applyCoupon(){
  const input=document.querySelector('#couponCode');
  const message=document.querySelector('#couponMessage');
  const code=input.value.trim().toUpperCase();
  if(!code){
    appliedCoupon=null;
    message.textContent='Digite um cupom para aplicar.';
    message.classList.remove('success');
  }else if(VALID_COUPONS[code]){
    appliedCoupon=code;
    message.textContent=`Cupom ${code} aplicado: ${VALID_COUPONS[code]}% de desconto!`;
    message.classList.add('success');
  }else{
    appliedCoupon=null;
    message.textContent='Cupom inválido. Confira o código digitado.';
    message.classList.remove('success');
  }
  input.value=code;
  renderCart();
}
document.querySelector('#applyCoupon').onclick=applyCoupon;
document.querySelector('#couponCode').onkeydown=event=>{
  if(event.key==='Enter'){
    event.preventDefault();
    applyCoupon();
  }
};
function showToast(message,type='error'){
  const toast=document.querySelector('#toast');
  const toastText=toast.querySelector('span');
  toastText.textContent=message;
  toast.classList.remove('success','error');
  toast.classList.add('show',type);

  clearTimeout(toast._timer);
  toast._timer=setTimeout(()=>{
    toast.classList.remove('show');
  },6000);
}
function toggleCart(force){const summary=document.querySelector('.summary'),open=typeof force==='boolean'?force:!summary.classList.contains('expanded');summary.classList.toggle('expanded',open);const toggle=document.querySelector('#cartToggle');toggle.setAttribute('aria-expanded',open);toggle.setAttribute('aria-label',open?'Fechar sacola':'Abrir sacola');updateFloatingNextButton()}
document.querySelector('#cartToggle').onclick=()=>toggleCart();
document.querySelector('#closeCart').onclick=()=>toggleCart(false);
document.addEventListener('click',event=>{const summary=document.querySelector('.summary');if(summary.classList.contains('expanded')&&!summary.contains(event.target))toggleCart(false)});
function handleSendOrder(){
  if(!cart.length){showToast('Sua sacola está vazia.','error');return}
  if(!validateFulfillment()||!validatePayment())return;

  const now=new Date();
  const cartTotals=calculateCartTotals();
  const total=cartTotals.subtotal;
  const finalTotal=cartTotals.total;
  const discount=cartTotals.discount;
  const quantity=cart.reduce((sum,item)=>sum+item.qty,0);
  const orderCode=`${String(now.getDate()).padStart(2,'0')}${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getTime()).slice(-4)}`;
  const date=now.toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'});
  const divider='────────────────────────';
  const lines=cart.map((item,index)=>{
    const details=[
      `${index+1}. ${item.qty}x ${item.name.toUpperCase()} — ${money(item.price*item.qty)}`,
      `   ${item.detail}`,
      item.included.length?`   GRÁTIS: ${item.included.join(', ')}`:'',
      item.extras.length?`   EXTRAS: ${item.extras.map(x=>x.name).join(', ')}`:'',
      typeof item.spoon==='boolean'?`   COLHER: ${item.spoon?'SIM':'NÃO'}`:'',
      item.extraCutlery?`   EXTRA: COLHER + GUARDANAPO (${money(EXTRA_CUTLERY_PRICE)})`:'',
      item.note?`   OBS: ${item.note}`:''
    ].filter(Boolean);
    return details.join('\n');
  }).join(`\n${divider}\n`);
  const isDelivery=deliveryOptionInput.checked;
  const paymentLabels={pix:'PIX',cash:'Dinheiro',credit:'Cartão de crédito',debit:'Cartão de débito'};
  const address=deliveryAddressInputs.map(input=>input.value.trim()).join(', ');
  const paymentDetails=paymentMethodInput.value==='cash'&&cashChangeChoiceInput.value==='yes'
    ? `DINHEIRO — TROCO PARA: ${money(Number(cashChangeAmountInput.value))}`
    : paymentLabels[paymentMethodInput.value];
  const destination=isDelivery
    ? `ENDEREÇO DE ENTREGA: ${address}`
    : 'RETIRADA NO LOCAL: Clóvis Beviláqua, 451 - Simões Lopes, Pelotas/RS';
  const discountLine=appliedCoupon
    ? `DESCONTO (${appliedCoupon} — ${VALID_COUPONS[appliedCoupon]}%): - ${money(discount)}\n`
    : '';
  const totals=isDelivery
    ? `SUBTOTAL DOS PRODUTOS: ${money(total)}\n${discountLine}${appliedCoupon?'SUBTOTAL COM DESCONTO: '+money(finalTotal)+'\n':''}TAXA DE ENTREGA: A CONSULTAR\nTOTAL FINAL: A CONFIRMAR PELO WHATSAPP`
    : `SUBTOTAL DOS PRODUTOS: ${money(total)}\n${discountLine}TOTAL: ${money(finalTotal)}`;
  const paymentFollowUp=paymentMethodInput.value==='pix'
    ? 'Após confirmar o total, enviar a chave PIX pelo WhatsApp.'
    : 'A loja confirmará o pedido pelo WhatsApp.';
  const deliveryFollowUp=isDelivery
    ? 'Aguardamos a consulta da taxa de entrega e a confirmação do total final.'
    : '';
  const message=`*AÇAÍ URBANO — NOVO PEDIDO*\n\n\`\`\`\nPEDIDO #${orderCode}\n${date}\n${divider}\nTIPO: ${isDelivery?'ENTREGA':'RETIRADA NO LOCAL'}\n${destination}\nPAGAMENTO: ${paymentDetails}\n${divider}\n${lines}\n${divider}\nITENS: ${quantity}\n${totals}\n${divider}\n\`\`\`\n${deliveryFollowUp?`*${deliveryFollowUp}*\n`:''}*${paymentFollowUp}*`;

  cart=[];
  localStorage.removeItem(CART_STORAGE_KEY);
  document.querySelectorAll('input[name="fulfillment"]').forEach(input=>input.checked=false);
  deliveryAddressInputs.forEach(input=>input.value='');
  paymentMethodInput.value='';
  cashChangeChoiceInput.value='';
  cashChangeAmountInput.value='';
  appliedCoupon=null;
  document.querySelector('#couponCode').value='';
  const couponMessage=document.querySelector('#couponMessage');
  couponMessage.textContent='';
  couponMessage.classList.remove('success');
  updateFulfillmentFields();
  updatePaymentFields();
  renderCart();
  toggleCart(false);
  window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`,'_blank');
}

function openInfoModal(){
  const modal=document.querySelector('#infoModal');
  if(!modal) return;
  modal.classList.add('active');
  modal.setAttribute('aria-hidden','false');
  document.body.style.overflow='hidden';
}

function closeInfoModal(){
  const modal=document.querySelector('#infoModal');
  if(!modal) return;
  modal.classList.remove('active');
  modal.setAttribute('aria-hidden','true');
  document.body.style.overflow='';
}

const infoIcon=document.querySelector('[data-open-modal]');
if(infoIcon){
  infoIcon.addEventListener('click',event=>{
    event.preventDefault();
    openInfoModal();
  });
}

document.querySelector('#closeInfoModal')?.addEventListener('click',closeInfoModal);
document.querySelector('#infoModal')?.addEventListener('click',event=>{
  if(event.target===event.currentTarget) closeInfoModal();
});
document.addEventListener('keydown',event=>{
  if(event.key==='Escape') closeInfoModal();
});

['#sendOrder', '#sendOrderQuick'].forEach(selector => {
  const button=document.querySelector(selector);
  if(button) button.onclick=event=>{
    event.stopPropagation();
    handleSendOrder();
  };
});
updateFulfillmentFields();
updatePaymentFields();
updateSelectionInfo();renderCart();
