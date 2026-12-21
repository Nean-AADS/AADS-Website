(()=>{

const form=document.querySelector('#order-form'), service=document.querySelector('#service'), review=document.querySelector('#request-review'), list=document.querySelector('#summary-list');
const panels=['entity','filing','ucc','corporate','property','title','municipal','international','ofac','court','other'];
const groups={'ucc-lien-monitoring':['entity','other'],'ucc-filing-continuations':['entity','filing'],'due-diligence-package':['entity','ucc'],'real-estate-package':['property','title','municipal'],'ucc-lien-research':['entity','ucc'],'corporate-documents-filings':['entity','corporate'],'title-municipal-research':['property','title','municipal'],'title-research':['property','title'],'municipal-lien-search':['property','municipal'],'apostille-legalization':['international'],'ofac-sanctions-searches':['ofac'],'registered-agent-services':['entity','corporate'],'court-litigation-bankruptcy':['court'],'civil-litigation':['court'],'bankruptcy-research':['court'],'criminal-research':['court'],'other':['other']};
const dueDefaults=['State UCC search','State tax lien search','State judgment lien search','County UCC / fixture filing search','County tax lien search','County judgment lien search','Federal district court civil litigation','County civil litigation','Bankruptcy search','Certificate of good standing'];
const propertyDefaults=['Current owner title search (ownership & encumbrance)','Recording of documents','Municipal lien search'];
// Individual identifiers apply only when criminal research for people is included.
const criminalIntake=document.querySelector('#criminal-individual-intake');
const criminalInclude=document.querySelector('#court-criminal-individuals');
const criminalSubjects=document.querySelector('#criminal-subjects');
const criminalList=document.querySelector('#criminal-subject-list');
const criminalTemplate=document.querySelector('#criminal-subject-template');
function updateCriminalRows(){
 const rows=[...criminalList.querySelectorAll('.criminal-subject')];
 const today=new Date();
 const latestDob=[today.getFullYear(),String(today.getMonth()+1).padStart(2,'0'),String(today.getDate()).padStart(2,'0')].join('-');
 rows.forEach((row,index)=>{
  const number=index+1;row.querySelector('legend').textContent='Individual '+number;
  for(const key of ['name','dob','aliases']){
   const input=row.querySelector('[data-criminal-'+key+']');
   input.id=input.name='criminal-subject-'+number+'-'+key;
   row.querySelector('[data-criminal-'+key+'-label]').htmlFor=input.id;
   if(key==='dob')input.max=latestDob;
  }
  const remove=row.querySelector('[data-remove-criminal]');
  remove.hidden=rows.length===1;remove.setAttribute('aria-label','Remove individual '+number);
 });
}
function syncCriminalSubjects(){
 const uccCriminal=(groups[service.value]||[]).includes('ucc')&&!!form.querySelector('#ucc-panel input[value="Federal district court criminal search"]:checked');
 const available=['court-litigation-bankruptcy','criminal-research'].includes(service.value)||uccCriminal;
 criminalIntake.hidden=!available;criminalInclude.disabled=!available;
 const active=available&&criminalInclude.checked;
 criminalSubjects.hidden=!active;criminalSubjects.disabled=!active;
}
criminalInclude.addEventListener('change',()=>{syncCriminalSubjects();review.hidden=true});
form.querySelector('#ucc-panel input[value="Federal district court criminal search"]').addEventListener('change',()=>{syncCriminalSubjects();review.hidden=true});
document.querySelector('#add-criminal-subject').addEventListener('click',()=>{
 criminalList.append(criminalTemplate.content.cloneNode(true));updateCriminalRows();review.hidden=true;
 criminalList.lastElementChild.querySelector('[data-criminal-name]').focus();
});
criminalList.addEventListener('click',event=>{
 const remove=event.target.closest('[data-remove-criminal]');
 if(!remove||criminalList.children.length===1)return;
 remove.closest('.criminal-subject').remove();updateCriminalRows();review.hidden=true;
 criminalList.lastElementChild.querySelector('[data-criminal-name]').focus();
});
criminalList.addEventListener('input',event=>{
 if(event.target.matches('[data-criminal-name]'))event.target.setCustomValidity(event.target.value.trim()?'':'Enter the full legal name.');
});
updateCriminalRows();
function syncService(){const active=groups[service.value]||[];panels.forEach(key=>{const panel=document.querySelector('#'+key+'-panel');panel.hidden=!active.includes(key);panel.disabled=panel.hidden});if(service.value==='due-diligence-package')document.querySelectorAll('[name="research-components"]').forEach(c=>{c.checked=dueDefaults.includes(c.value)});if(service.value==='registered-agent-services')document.querySelectorAll('[name="corporate-components"]').forEach(c=>{c.checked=c.value==='Registered agent appointment / change coordination'});if(service.value==='real-estate-package')document.querySelectorAll('[name="property-components"]').forEach(c=>{c.checked=propertyDefaults.includes(c.value)});if(['real-estate-package','title-municipal-research','municipal-lien-search'].includes(service.value))document.querySelector('[name="municipal-items"][value="Municipal lien search"]').checked=true;document.querySelector('#ucc-hint').textContent=service.value==='due-diligence-package'?'The package components are selected below. Adjust them to match your matter; the final scope will be confirmed.':'Select the research, filings or supporting records needed.';syncCriminalSubjects();review.hidden=true;}
const params=new URLSearchParams(window.location.search);const requested=params.get('service');if(requested&&[...service.options].some(o=>o.value===requested))service.value=requested;if(params.get('request')==='quote')document.querySelector('#request-type').value='Request a quote';
service.addEventListener('change',syncService);syncService();
// Carry the requested property record from a service-specific order link.
const linkedPropertyRequest=new Map([['open-mortgage','Open-mortgage search'],['legal-vesting','Legal and vesting deed report']]).get(params.get('property_request'));
if(service.value==='title-research'&&linkedPropertyRequest)form.querySelectorAll('#title-panel input[name="property-components"]').forEach(input=>{input.checked=input.value===linkedPropertyRequest;});
if(service.value==='municipal-lien-search'&&params.get('municipal_request')==='zoning')form.querySelectorAll('#municipal-panel input[name="municipal-items"]').forEach(input=>{input.checked=input.value==='Zoning verification letter';});
if(service.value==='corporate-documents-filings'&&params.get('corporate_request')==='publication')document.querySelector('#corporate-publication').checked=true;
// Corporate order links select the requested work without adding another service.
const linkedCorporateRequest=new Map([['formation','Formation filing'],['qualification','Foreign qualification'],['good-standing','Certificate of good standing'],['document-retrieval','Document retrieval'],['ein','EIN / Tax ID application assistance']]).get(params.get('corporate_request'));
if(service.value==='corporate-documents-filings'&&linkedCorporateRequest)form.querySelectorAll('#corporate-panel input[name="corporate-components"]').forEach(input=>{input.checked=input.value===linkedCorporateRequest;});
// Delaware links identify the filing/search office, not the entity's formation state.
if(params.get('jurisdiction')==='Delaware'&&['ucc-lien-research','ucc-filing-continuations'].includes(service.value)){
 form.querySelector('#jurisdictions').value='Delaware';
 form.querySelector('#filing-office').value='Delaware Division of Corporations — state UCC filing office';
 if(service.value==='ucc-lien-research')form.querySelectorAll('#ucc-panel input[name="research-components"]').forEach(input=>{input.checked=['State UCC search','Official UCC search certificate'].includes(input.value);});
}
const formServiceHints={'civil-litigation':'Civil litigation only: list the courts, search period, parties and copies needed.','bankruptcy-research':'Bankruptcy only: list the jurisdictions, names, search period and bankruptcy documents needed.','criminal-research':'Criminal research only: specify courts, misdemeanor or criminal traffic categories and documents. Include DOB and aliases for each individual.'};
const courtPanel=document.querySelector('#court-panel');const courtHint=document.createElement('p');courtHint.id='court-selection-help';courtPanel.prepend(courtHint);function showCourtHint(){courtHint.textContent=formServiceHints[service.value]||'List the civil, criminal or bankruptcy categories you need.';}service.addEventListener('change',showCourtHint);showCourtHint();
const uploads=document.querySelector('#attachments'),error=document.querySelector('#file-error');
function checkFiles(){const files=[...uploads.files],bad=files.length>5||files.some(f=>f.size>5*1024*1024)||files.reduce((sum,f)=>sum+f.size,0)>15*1024*1024||files.some(f=>!/\.(pdf|docx?|xlsx?|csv|jpe?g|png)$/i.test(f.name));error.hidden=!bad;error.textContent=bad?'Choose up to 5 supported files, no more than 5 MB each and 15 MB total.':'';uploads.setCustomValidity(bad?error.textContent:'');document.querySelector('#file-list').replaceChildren();files.forEach(f=>{const li=document.createElement('li');li.textContent=f.name+' ('+(f.size/1024/1024).toFixed(2)+' MB)';document.querySelector('#file-list').append(li)});return !bad;}
uploads.addEventListener('change',()=>{checkFiles();review.hidden=true});
form.addEventListener('input',()=>{review.hidden=true});
document.querySelector('#review-button').addEventListener('click',()=>{checkFiles();if(!form.reportValidity())return;list.replaceChildren();const data=new FormData(form);for(const name of new Set(data.keys())){if(['source_page','source_content_id','form_started_at','bot-field','privacy-consent','cf-turnstile-response'].includes(name))continue;let values=data.getAll(name);if(name==='attachments'){values=[...uploads.files].map(f=>f.name)}else{values=values.filter(v=>typeof v==='string'&&v.trim())}if(!values.length)continue;const el=form.elements.namedItem(name);let label=name;if(name==='confirmed'){label='Authorization';values=['Instructions and documents authorized']}else if(name==='municipal-items')label='Municipal records requested';else if(name==='service'){values=[service.options[service.selectedIndex].text];label='Service or package'}else if(name==='research-components')label='Research components';else if(name==='corporate-components')label='Corporate requests';else if(name==='property-components')label='Property components';else if(name==='attachments')label='Attachments';else if(name==='rush')label='Rush handling';else if(el&&el.id){const l=document.querySelector('label[for="'+el.id+'"]');if(l)label=l.textContent.replace('*','').trim();const individual=el.closest('.criminal-subject');if(individual)label=individual.querySelector('legend').textContent+' — '+label}const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=label;dd.textContent=values.join('\n');list.append(dt,dd)}review.hidden=false;review.scrollIntoView({block:'start'});});
document.querySelector('#edit-button').addEventListener('click',()=>{review.hidden=true;service.focus();service.scrollIntoView({block:'center'})});
const orderConfig=window.AADS_CONFIG?.order||{mode:'disabled',endpoint:''};
const privateReview=false;
const sendingEnabled=privateReview||orderConfig.mode==='endpoint'&&/^https:\/\//i.test(orderConfig.endpoint)&&!!window.AADS_INTAKE;
const submitButton=document.querySelector('#submit-button'),orderStatus=document.querySelector('#order-status');
let sending=false;
let requestToken=crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
if(privateReview){const notice=document.createElement('p');notice.className='review-notice';notice.textContent='Private review intake: orders and attachments are stored here for review. This is not the AADS production order queue. Staff email notifications are not connected.';form.prepend(notice);}
if(sendingEnabled){submitButton.disabled=false;submitButton.textContent=privateReview?'Submit Review Order':'Submit Your Order';document.querySelector('#order-setup').hidden=true;document.querySelector('#order-setup-note').hidden=true;document.querySelector('.review-note').textContent='Review the details before submitting.';document.querySelector('#attachments').nextElementSibling.textContent='Up to 5 files. Maximum 5 MB per file and 15 MB total.';}
form.addEventListener('submit',async e=>{
 e.preventDefault();if(sending)return;orderStatus.hidden=false;
 if(!sendingEnabled){orderStatus.textContent='Order submissions are not connected. No order has been sent.';return;}
 if(!checkFiles()||!form.reportValidity())return;
 sending=true;submitButton.disabled=true;submitButton.textContent='Sending…';orderStatus.textContent='';
 try{const payload=new FormData(form);payload.set('request_kind','order');payload.set('client_request_id',requestToken);const receipt=await window.AADS_INTAKE.submit(orderConfig.endpoint,payload);orderStatus.textContent='Your request has been received. Reference: '+receipt.reference+'. AADS will confirm scope, fees and anticipated timing before work begins.';form.reset();syncService();requestToken=crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);document.querySelector('#file-list').replaceChildren();review.hidden=true;orderStatus.scrollIntoView({block:'center'});}
 catch(problem){orderStatus.textContent=problem.message||'Receipt could not be confirmed. Your request details remain in this form.';if(problem&&problem.field)form.dispatchEvent(new CustomEvent('aads:server-field-error',{detail:{field:problem.field,message:problem.message}}));}
 finally{sending=false;submitButton.disabled=false;submitButton.textContent='Submit Your Order';}
});

})();
