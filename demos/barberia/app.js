const form=document.querySelector('#booking-form');
const menuButton=document.querySelector('.menu-toggle');
const links=document.querySelector('.links');
menuButton?.addEventListener('click',()=>{const open=menuButton.getAttribute('aria-expanded')==='true';menuButton.setAttribute('aria-expanded',String(!open));links.style.display=open?'none':'flex';if(!open){links.style.position='absolute';links.style.top='76px';links.style.right='16px';links.style.flexDirection='column';links.style.background='#242421';links.style.padding='20px';links.style.zIndex='10'}});
form?.addEventListener('submit',event=>{
event.preventDefault();
if(!form.reportValidity())return;
const data=new FormData(form);
const text=`Hola, quiero consultar disponibilidad para: ${data.get('servicio')}. Nombre: ${data.get('nombre')}. Día preferido: ${data.get('fecha')}. Horario: ${data.get('hora')}.`;
window.open(`https://wa.me/5492617197579?text=${encodeURIComponent(text)}`,'_blank','noopener');
});
