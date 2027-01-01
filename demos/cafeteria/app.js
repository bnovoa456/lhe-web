const products={
cafes:[['Flat white','Leche y espresso','3.200','◉','../../img/cafeteria/flatwhite.jpg'],['Filter','Metodo de temporada','2.600','◌'],['Cold brew','Extraccion lenta','3.400','●','../../img/cafeteria/Cold-brew.svg'],['Latte miel','Miel y canela','2.800','◎','../../img/cafeteria/Lattemiel.jpg']],
bebidas:[['Tonica citrica','Citrico y especias','3.800','≈'],['Matcha iced','Matcha y leche','3.600','≋'],['Naranjada','Naranja de estacion','2.800','◒'],['Tizana','Frutos rojos','2.400','◓']],
dulce:[['Croissant','Manteca francesa','2.200','⌒'],['Lemon pie','Limon y merengue','3.000','◡'],['Cookie','Chocolate','1.800','●'],['Budin','Naranja','2.100','▬']],
salado:[['Tostado','Jamón y queso','3.900','▰'],['Avocado toast','Palta y huevo','4.600','▰'],['Focaccia','Tomate y albahaca','3.600','▰'],['Tartín','Verduras asadas','4.200','▰']]
};
const grid=document.querySelector('#products');
function render(category){grid.innerHTML=products[category].map(([name,desc,price,symbol,image])=>`<article class="product">${image?`<img class="product-photo" src="${image}" alt="${name}" loading="lazy">`:`<div class="product-symbol" aria-hidden="true">${symbol}</div>`}<h3>${name}</h3><p>${desc}</p><strong>$${price}</strong></article>`).join('')}
render('cafes');
document.querySelectorAll('.categories button').forEach(button=>button.addEventListener('click',()=>{document.querySelector('.categories .active')?.classList.remove('active');button.classList.add('active');render(button.dataset.category)}));
