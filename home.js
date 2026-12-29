const rabbit=document.querySelector('#rabbit')
let count=0
rabbit.onclick=()=>{
 count=(count+1)%3
 rabbit.textContent=['(\\_/)','( •.• )','( •ω• ) ♡'][count]
 if(!count)location.href='apps/burrow-quest/'
}
