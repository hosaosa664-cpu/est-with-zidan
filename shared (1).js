var sb=supabase.createClient("https://hwhwgwdgdfuxfmapjrfz.supabase.co","sb_publishable_PAkQLGRLgqjPqSQeMrFj8g_-xKqRuoH");
function $(i){return document.getElementById(i)}
async function need(adminOnly){
var u=(await sb.auth.getUser()).data.user;
if(!u){location.href="account.html";return null}
var p=(await sb.from("profiles").select("full_name,email,role").eq("id",u.id).single()).data||{};
if(adminOnly&&p.role!=="admin"){location.href="account.html";return null}
return{user:u,p:p}}
function mk(tag,text,cls){var e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e}
