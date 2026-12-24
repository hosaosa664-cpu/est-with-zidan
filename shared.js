var sb=supabase.createClient("https://hwhwgwdgdfuxfmapjrfz.supabase.co","sb_publishable_PAkQLGRLgqjPqSQeMrFj8g_-xKqRuoH");
function $(i){return document.getElementById(i)}
function registeredDeviceToken(){var key="est_zidan_registered_device",token=localStorage.getItem(key);if(!token){var a=new Uint8Array(32);crypto.getRandomValues(a);token=Array.from(a).map(x=>x.toString(16).padStart(2,"0")).join("");localStorage.setItem(key,token)}return token}
async function need(adminOnly){
var u=(await sb.auth.getUser()).data.user;
if(!u){location.href="account.html";return null}
var lock=await sb.rpc("claim_session",{p_device_token:registeredDeviceToken()});
if(lock.error){await sb.auth.signOut();location.href="account.html?deviceblocked=1";return null}
var p=(await sb.from("profiles").select("full_name,email,role").eq("id",u.id).single()).data||{};
if(adminOnly&&p.role!=="admin"){location.href="account.html";return null}
return{user:u,p:p}}
function mk(tag,text,cls){var e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e}

function initStudentNav(active){
if(document.getElementById("studentSide"))return;
var items=[
{label:"MAIN"},
{href:"account.html",icon:"⌂",text:"Dashboard",id:"dashboard"},
{href:"account.html#courses",icon:"▣",text:"My Courses",id:"courses"},
{href:"bank.html",icon:"▤",text:"Question Bank",id:"bank"},
{href:"exam.html",icon:"▣",text:"Practice Exams",id:"exams"},
{href:"planner.html",icon:"▦",text:"Study Planner",id:"planner"},
{label:"IMPROVE"},
{href:"progress.html",icon:"↗",text:"My Progress",id:"progress"},
{href:"mistakes.html",icon:"↶",text:"Mistake Review",id:"mistakes"},
{href:"formulas.html",icon:"∑",text:"Formula Sheet",id:"formulas"},
{label:"ACCOUNT"},
{href:"account.html",icon:"◎",text:"My Profile",id:"profile"}
];
var side=document.createElement("aside");side.id="studentSide";side.setAttribute("aria-label","Student navigation");
var brand=document.createElement("a");brand.className="sn-brand";brand.href="index.html";brand.innerHTML='EST with <span>Zidan</span>';side.appendChild(brand);
items.forEach(function(x){if(x.label){var h=document.createElement("div");h.className="sn-label";h.textContent=x.label;side.appendChild(h);return}
var a=document.createElement("a");a.href=x.href;a.dataset.nav=x.id;a.innerHTML='<span aria-hidden="true" style="width:18px;text-align:center;font-size:17px">'+x.icon+'</span><span>'+x.text+'</span>';if(active===x.id)a.className="active";side.appendChild(a)});
var menu=document.createElement("button");menu.id="studentMenu";menu.type="button";menu.textContent="☰ Menu";menu.setAttribute("aria-expanded","false");
menu.onclick=function(){var on=side.classList.toggle("open");menu.setAttribute("aria-expanded",String(on))};
document.body.appendChild(side);document.body.appendChild(menu);document.body.classList.add("has-student-nav");
document.addEventListener("click",function(e){if(window.innerWidth<=760&&side.classList.contains("open")&&!side.contains(e.target)&&e.target!==menu){side.classList.remove("open");menu.setAttribute("aria-expanded","false")}});
}


function convertSlashFractions(root){
if(!root||!document.createTreeWalker)return;
var walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),nodes=[],node;
while((node=walker.nextNode()))nodes.push(node);
var re=/(\$?\(?[A-Za-z0-9]+(?:\s*[+\-]\s*[A-Za-z0-9]+)*\)?)[ \t]*\/[ \t]*(\(?[A-Za-z0-9]+(?:\s*[+\-]\s*[A-Za-z0-9]+)*\)?)/g;
nodes.forEach(function(n){
var value=n.nodeValue;
if(!value||!value.includes("/"))return;
var next=value.replace(re,function(match,num,den,offset,whole){
var insideMath=whole.charAt(offset-1)==="$"&&whole.charAt(offset+match.length)==="$";
if(num.charAt(0)==="$")num="\\text{\\$}"+num.slice(1);
return insideMath?"\\frac{"+num+"}{"+den+"}":"$\\frac{"+num+"}{"+den+"}$";
});
if(next!==value)n.nodeValue=next;
});
}

// Load the interactive study mascot on every page that uses the shared site script.
(function(){var mascotScript=document.createElement("script");mascotScript.src="/mascot.js";mascotScript.async=true;document.head.appendChild(mascotScript)})();
