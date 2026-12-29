const STORAGE_KEY = "unimanage_records_v1";
const defaults = {
  students: [{id:"STU-001",name:"Sara Ahmed",email:"sara@example.com",department:"Computer Science"},{id:"STU-002",name:"Bilal Khan",email:"bilal@example.com",department:"Business Administration"}],
  teachers: [{id:"TCH-001",name:"Dr. Ayesha Malik",email:"ayesha@example.com",department:"Computer Science"}],
  courses: [{id:"CS101",name:"Introduction to Programming",credits:"3",department:"Computer Science"},{id:"MGT201",name:"Principles of Management",credits:"3",department:"Management"}],
  departments: [{id:"DEP-01",name:"Computer Science",head:"Dr. Ayesha Malik"},{id:"DEP-02",name:"Business Administration",head:"Dr. Kamran Ali"}]
};
let data = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null") || defaults;
let currentType = "";
let editingId = null;
const config = {
 students:{title:"Student",fields:[["id","Student ID"],["name","Full Name"],["email","Email"],["department","Department"]]},
 teachers:{title:"Teacher",fields:[["id","Teacher ID"],["name","Full Name"],["email","Email"],["department","Department"]]},
 courses:{title:"Course",fields:[["id","Course Code"],["name","Course Name"],["credits","Credit Hours"],["department","Department"]]},
 departments:{title:"Department",fields:[["id","Department ID"],["name","Department Name"],["head","Head of Department"]]}
};
function save(){localStorage.setItem(STORAGE_KEY,JSON.stringify(data));renderAll();}
function esc(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function renderTable(type,query=""){
 const body=document.getElementById(type+"-table");
 const q=query.toLowerCase();
 const rows=data[type].filter(r=>Object.values(r).some(v=>String(v).toLowerCase().includes(q)));
 if(!rows.length){body.innerHTML=`<tr><td class="empty" colspan="5">No records found. Add a new record to get started.</td></tr>`;return;}
 body.innerHTML=rows.map(r=>`<tr>${config[type].fields.map(([key])=>`<td>${esc(r[key])}</td>`).join("")}<td><button class="action-btn" data-edit="${esc(r.id)}" data-type="${type}">Edit</button><button class="action-btn delete-btn" data-delete="${esc(r.id)}" data-type="${type}">Delete</button></td></tr>`).join("");
}
function renderAll(){
 Object.keys(config).forEach(type=>renderTable(type,document.getElementById(type.slice(0,-1)+"-search")?.value||""));
 document.getElementById("student-count").textContent=data.students.length;
 document.getElementById("teacher-count").textContent=data.teachers.length;
 document.getElementById("course-count").textContent=data.courses.length;
 document.getElementById("department-count").textContent=data.departments.length;
}
function showPage(page){
 document.querySelectorAll(".page").forEach(p=>p.classList.remove("active"));
 document.getElementById(page+"-page").classList.add("active");
 document.querySelectorAll(".nav-link").forEach(b=>b.classList.toggle("active",b.dataset.page===page));
 document.getElementById("page-title").textContent=page[0].toUpperCase()+page.slice(1);
}
document.querySelectorAll(".nav-link").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.page)));
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.go)));
Object.keys(config).forEach(type=>{
 const singular=type.slice(0,-1);
 document.getElementById("add-"+singular).addEventListener("click",()=>openDialog(type));
 document.getElementById(singular+"-search").addEventListener("input",e=>renderTable(type,e.target.value));
});
function openDialog(type,record=null){
 currentType=type;editingId=record?.id||null;
 document.getElementById("dialog-title").textContent=(record?"Edit ":"Add ")+config[type].title;
 document.getElementById("form-fields").innerHTML=config[type].fields.map(([key,label])=>`<div class="field"><label for="f-${key}">${label}</label><input id="f-${key}" name="${key}" required value="${esc(record?.[key]||"")}" placeholder="Enter ${label.toLowerCase()}"></div>`).join("");
 document.getElementById("record-dialog").showModal();
}
document.getElementById("record-form").addEventListener("submit",e=>{
 if(e.submitter?.value==="cancel")return;
 e.preventDefault();
 const record=Object.fromEntries(new FormData(e.currentTarget).entries());
 if(editingId){data[currentType]=data[currentType].map(r=>r.id===editingId?record:r);}
 else if(data[currentType].some(r=>r.id.toLowerCase()===record.id.toLowerCase())){alert("This ID/code already exists. Please use a unique one.");return;}
 else data[currentType].push(record);
 document.getElementById("record-dialog").close();save();
});
document.addEventListener("click",e=>{
 const edit=e.target.closest("[data-edit]"),del=e.target.closest("[data-delete]");
 if(edit){const type=edit.dataset.type;const record=data[type].find(r=>r.id===edit.dataset.edit);openDialog(type,record);}
 if(del){const type=del.dataset.type;const id=del.dataset.delete;if(confirm("Delete this record?")){data[type]=data[type].filter(r=>r.id!==id);save();}}
});
renderAll();
