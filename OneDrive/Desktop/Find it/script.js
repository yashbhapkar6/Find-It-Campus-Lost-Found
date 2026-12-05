
const grid=document.getElementById("itemsGrid");
const search=document.getElementById("searchInput");
const modal=document.getElementById("reportModal");
const details=document.getElementById("detailsModal");
const form=document.getElementById("reportForm");
const itemPhoto=document.getElementById("itemPhoto");
const imagePreview=document.getElementById("imagePreview");

let items;
try{
items=JSON.parse(localStorage.getItem("campusItems"));
if(!Array.isArray(items))items=null;
}catch{
items=null;
}
if(!items){
items=[
{id:1,name:"Black Wallet",type:"found",location:"Library",description:"Black leather wallet",contact:"Campus Office",date:"Today",emoji:"👛",image:""},
{id:2,name:"Student ID Card",type:"lost",location:"Canteen",description:"Student ID card",contact:"Campus Office",date:"Yesterday",emoji:"🪪",image:""},
{id:3,name:"Headphone",type:"lost",location:"Computer Lab",description:"Black headphone",contact:"Campus Office",date:"Today",emoji:"🎧",image:""},
{id:4,name:"Bag",type:"found",location:"Canteen",description:"College bag",contact:"Campus Office",date:"Today",emoji:"🎒",image:""},
{id:5,name:"Mobile",type:"found",location:"Computer Lab",description:"Mobile phone",contact:"Campus Office",date:"Today",emoji:"📱",image:""},
{id:6,name:"Bike Key",type:"lost",location:"Parking",description:"Bike key",contact:"Campus Office",date:"Today",emoji:"🔑",image:""}
];
}

let filter="all";

function saveData(){
localStorage.setItem("campusItems",JSON.stringify(items));
}

function updateStats(){
document.getElementById("totalCount").innerText=items.length;
document.getElementById("foundCount").innerText=items.filter(item=>item.type==="found").length;
}

function safe(value){
return String(value).replace(/[&<>"']/g,c=>({
"&":"&amp;",
"<":"&lt;",
">":"&gt;",
'"':"&quot;",
"'":"&#39;"
})[c]);
}

function displayItems(){
let value=search.value.toLowerCase().trim();
let result=items.filter(item=>
(item.name.toLowerCase().includes(value)||item.location.toLowerCase().includes(value))&&
(filter==="all"||item.type===filter)
);
grid.innerHTML="";
result.forEach(item=>{
let card=document.createElement("div");
card.className="item-card";
let photo=item.image?`<img src="${item.image}" alt="Item Photo">`:`<span>${item.emoji||"📦"}</span>`;
card.innerHTML=`
<div class="item-image">${photo}</div>
<div class="item-content">
<span class="item-status ${item.type}">${safe(item.type)} item</span>
<h3>${safe(item.name)}</h3>
<p>📍 ${safe(item.location)}</p>
<p>🗓️ ${safe(item.date)}</p>
<div class="item-footer">
<a href="#" onclick="viewItem(${item.id});return false;">View details →</a>
<button class="delete-btn" onclick="deleteItem(${item.id})">Delete</button>
</div>
</div>`;
grid.appendChild(card);
});
document.getElementById("noItems").style.display=result.length?"none":"block";
updateStats();
}

search.addEventListener("input",displayItems);
document.getElementById("searchBtn").onclick=displayItems;

document.querySelectorAll(".filter-buttons button").forEach(btn=>{
btn.onclick=function(){
document.querySelector(".filter-buttons .active").classList.remove("active");
this.classList.add("active");
filter=this.dataset.filter;
displayItems();
};
});

document.getElementById("reportBtn").onclick=
document.getElementById("reportBtn2").onclick=()=>{
modal.style.display="flex";
};

document.getElementById("closeReport").onclick=()=>{
modal.style.display="none";
};

itemPhoto.addEventListener("change",function(){
let file=this.files[0];
imagePreview.innerHTML="";
if(!file)return;
if(!file.type.startsWith("image/")){
alert("Please select a valid image.");
this.value="";
return;
}
if(file.size>1024*1024){
alert("Image size must be less than 1 MB.");
this.value="";
return;
}
let img=document.createElement("img");
img.src=URL.createObjectURL(file);
imagePreview.appendChild(img);
});

form.onsubmit=function(e){
e.preventDefault();
let file=itemPhoto.files[0];
let item={
id:Date.now(),
name:document.getElementById("itemName").value.trim(),
type:document.getElementById("itemType").value,
location:document.getElementById("itemLocation").value.trim(),
description:document.getElementById("itemDescription").value.trim(),
contact:document.getElementById("itemContact").value.trim(),
date:new Date().toLocaleDateString(),
emoji:"📦",
image:""
};
function finishSubmit(){
items.unshift(item);
try{
saveData();
}catch(error){
items.shift();
alert("Storage is full. Please use a smaller image.");
return;
}
form.reset();
imagePreview.innerHTML="";
modal.style.display="none";
filter="all";
search.value="";
document.querySelectorAll(".filter-buttons button").forEach(btn=>{
btn.classList.toggle("active",btn.dataset.filter==="all");
});
displayItems();
alert("Item reported successfully!");
}
if(file){
let reader=new FileReader();
reader.onload=function(){
item.image=reader.result;
finishSubmit();
};
reader.onerror=function(){
alert("Unable to upload image.");
};
reader.readAsDataURL(file);
}else{
finishSubmit();
}
};

function viewItem(id){
let item=items.find(i=>i.id===id);
if(!item)return;
let photo=item.image?`<img src="${item.image}" alt="Item Photo">`:`<div class="item-image"><span>${item.emoji||"📦"}</span></div>`;
document.getElementById("detailsContent").innerHTML=`
${photo}
<p><b>Name:</b> ${safe(item.name)}</p>
<p><b>Type:</b> ${safe(item.type)}</p>
<p><b>Location:</b> ${safe(item.location)}</p>
<p><b>Description:</b> ${safe(item.description)}</p>
<p><b>Date:</b> ${safe(item.date)}</p>
<p><b>Contact:</b> ${safe(item.contact)}</p>
`;
details.style.display="flex";
}

document.getElementById("closeDetails").onclick=()=>{
details.style.display="none";
};

function deleteItem(id){
if(confirm("Delete this item?")){
items=items.filter(item=>item.id!==id);
saveData();
displayItems();
}
}

window.onclick=function(e){
if(e.target===modal)modal.style.display="none";
if(e.target===details)details.style.display="none";
};

displayItems();
