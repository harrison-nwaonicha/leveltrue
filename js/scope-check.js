(function(){
  "use strict";
  var form=document.getElementById("scopeCheck");
  if(!form)return;
  form.addEventListener("submit",function(event){
    event.preventDefault();
    var website=document.getElementById("scopeWebsite");
    var journey=document.getElementById("scopeJourney");
    var concern=document.getElementById("scopeConcern");
    var status=document.getElementById("scopeStatus");
    var raw=(website.value||"").trim();
    var parsed;
    try{parsed=new URL(raw);}catch(_){status.textContent="Enter a complete website address, including https://, before continuing.";website.focus();return;}
    if(parsed.protocol!=="https:"&&parsed.protocol!=="http:"){status.textContent="Please use a website address beginning with http:// or https://.";website.focus();return;}
    if(!journey.value){status.textContent="Choose the main customer journey before continuing.";journey.focus();return;}
    var message="I would like to discuss the £99 Website Quality Check.\nMain customer journey: "+journey.value+".\nMain concern: "+concern.value+".\nPlease confirm whether the website and requested scope are suitable.";
    var params=new URLSearchParams({website:parsed.href,service:"£99 Website Quality Check",message:message});
    window.location.href="contact.html?"+params.toString();
  });
})();
