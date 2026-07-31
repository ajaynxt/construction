const themes = [
  {name:"Copper",accent:"#B36A3F",soft:"#DCC3B3"},
  {name:"Terracotta",accent:"#A9543F",soft:"#D9B8AF"},
  {name:"Olive",accent:"#74825B",soft:"#C8CFB8"},
  {name:"Slate Blue",accent:"#5A6E86",soft:"#BEC9D5"},
  {name:"Graphite Gold",accent:"#9B7B3C",soft:"#D7C6A0"},
  {name:"Forest",accent:"#4E745C",soft:"#BFD0C4"},
  {name:"Stone",accent:"#7D7064",soft:"#CFC6BE"},
  {name:"Plum",accent:"#785D72",soft:"#CBBECB"}
];

const fonts = [
  "Manrope",
  "Cormorant Garamond",
  "Playfair Display",
  "Bodoni Moda",
  "DM Serif Display",
  "Prata"
];

const root = document.documentElement;
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const systemDark = window.matchMedia("(prefers-color-scheme: dark)");

let themeIndex = 0;
let fontIndex = 0;
let colourLocked = false;
let fontLocked = false;
let selectedMode = "light";

const themeSwatches = document.getElementById("themeSwatches");
const customColour = document.getElementById("customColour");
const customHex = document.getElementById("customHex");
const fontSelect = document.getElementById("fontSelect");
const colourStatus = document.getElementById("colourStatus");
const fontStatus = document.getElementById("fontStatus");
const modeStatus = document.getElementById("modeStatus");
const lockColour = document.getElementById("lockColour");
const lockFont = document.getElementById("lockFont");
const lockBoth = document.getElementById("lockBoth");
const resetCustomizer = document.getElementById("resetCustomizer");

function hexToRgb(hex){
  const clean = String(hex).replace("#","");
  if(!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
  return [
    parseInt(clean.slice(0,2),16),
    parseInt(clean.slice(2,4),16),
    parseInt(clean.slice(4,6),16)
  ];
}

function mixWithWhite(hex,amount=.6){
  const rgb = hexToRgb(hex);
  if(!rgb) return "#DCC3B3";
  const mixed = rgb.map(v=>Math.round(v+(255-v)*amount));
  return `#${mixed.map(v=>v.toString(16).padStart(2,"0")).join("")}`;
}

function applyTheme(theme,index=-1){
  const rgb = hexToRgb(theme.accent);
  if(!rgb) return;
  root.style.setProperty("--accent",theme.accent);
  root.style.setProperty("--accent-rgb",rgb.join(","));
  root.style.setProperty("--accent-soft",theme.soft || mixWithWhite(theme.accent,.62));
  customColour.value = theme.accent;
  customHex.value = theme.accent.toUpperCase();
  document.querySelector('meta[name="theme-color"]').setAttribute("content",theme.accent);
  [...themeSwatches.children].forEach((button,i)=>button.classList.toggle("active",i===index));
}

function applyFont(font){
  root.style.setProperty("--display",`"${font}", Georgia, serif`);
  fontSelect.value = font;
}

function resolveMode(mode){
  if(mode === "system"){
    root.dataset.mode = systemDark.matches ? "dark" : "light";
  }else{
    root.dataset.mode = mode;
  }
  modeStatus.textContent = mode.charAt(0).toUpperCase()+mode.slice(1);
  document.querySelectorAll("[data-mode-value]").forEach(button=>{
    button.classList.toggle("active",button.dataset.modeValue===mode);
  });
}

function updateLockUI(){
  lockColour.classList.toggle("locked",colourLocked);
  lockFont.classList.toggle("locked",fontLocked);
  lockBoth.classList.toggle("locked",colourLocked && fontLocked);
  lockColour.querySelector("b").textContent = colourLocked ? "Locked" : "Unlocked";
  lockFont.querySelector("b").textContent = fontLocked ? "Locked" : "Unlocked";
  colourStatus.textContent = colourLocked ? "Locked" : reducedMotion ? "Manual" : "Auto · 3 sec";
  fontStatus.textContent = fontLocked ? "Locked" : reducedMotion ? "Manual" : "Auto · 3 sec";
  lockBoth.textContent = colourLocked && fontLocked ? "Unlock Both" : "Lock Both";
}

themes.forEach((theme,index)=>{
  const button = document.createElement("button");
  button.type = "button";
  button.style.setProperty("--swatch",theme.accent);
  button.title = theme.name;
  button.setAttribute("aria-label",`Use ${theme.name} theme`);
  button.addEventListener("click",()=>{
    themeIndex = index;
    applyTheme(theme,index);
  });
  themeSwatches.appendChild(button);
});

applyTheme(themes[0],0);
applyFont(fonts[0]);
resolveMode("light");
updateLockUI();

if(!reducedMotion){
  setInterval(()=>{
    if(colourLocked) return;
    themeIndex=(themeIndex+1)%themes.length;
    applyTheme(themes[themeIndex],themeIndex);
  },3000);

  setInterval(()=>{
    if(fontLocked) return;
    fontIndex=(fontIndex+1)%fonts.length;
    applyFont(fonts[fontIndex]);
  },3000);
}

customColour.addEventListener("input",event=>{
  const value=event.target.value.toUpperCase();
  applyTheme({accent:value,soft:mixWithWhite(value,.62)});
});

customHex.addEventListener("change",event=>{
  let value=event.target.value.trim();
  if(!value.startsWith("#")) value=`#${value}`;
  if(hexToRgb(value)){
    value=value.toUpperCase();
    applyTheme({accent:value,soft:mixWithWhite(value,.62)});
  }else{
    event.target.value=getComputedStyle(root).getPropertyValue("--accent").trim().toUpperCase();
  }
});

fontSelect.addEventListener("change",event=>{
  fontIndex=Math.max(0,fonts.indexOf(event.target.value));
  applyFont(event.target.value);
});

lockColour.addEventListener("click",()=>{
  colourLocked=!colourLocked;
  updateLockUI();
});
lockFont.addEventListener("click",()=>{
  fontLocked=!fontLocked;
  updateLockUI();
});
lockBoth.addEventListener("click",()=>{
  const shouldLock=!(colourLocked && fontLocked);
  colourLocked=shouldLock;
  fontLocked=shouldLock;
  updateLockUI();
});

document.querySelectorAll("[data-mode-value]").forEach(button=>{
  button.addEventListener("click",()=>{
    selectedMode=button.dataset.modeValue;
    resolveMode(selectedMode);
  });
});

systemDark.addEventListener("change",()=>{
  if(selectedMode==="system") resolveMode("system");
});

resetCustomizer.addEventListener("click",()=>{
  themeIndex=0;
  fontIndex=0;
  colourLocked=false;
  fontLocked=false;
  selectedMode="light";
  applyTheme(themes[0],0);
  applyFont(fonts[0]);
  resolveMode("light");
  updateLockUI();
});

const customizer=document.querySelector(".customizer");
const customizerToggle=document.getElementById("customizerToggle");
const customizerClose=document.getElementById("customizerClose");
function setCustomizer(open){
  customizer.classList.toggle("open",open);
  customizerToggle.setAttribute("aria-expanded",String(open));
}
customizerToggle.addEventListener("click",()=>setCustomizer(!customizer.classList.contains("open")));
customizerClose.addEventListener("click",()=>setCustomizer(false));

const body=document.body;
const menuButton=document.getElementById("menuButton");
const mainNav=document.getElementById("mainNav");
menuButton.addEventListener("click",()=>{
  const open=mainNav.classList.toggle("open");
  body.classList.toggle("locked",open);
  menuButton.setAttribute("aria-expanded",String(open));
});
mainNav.querySelectorAll("a").forEach(link=>link.addEventListener("click",()=>{
  mainNav.classList.remove("open");
  body.classList.remove("locked");
  menuButton.setAttribute("aria-expanded","false");
}));

const revealItems=document.querySelectorAll(".reveal");
if("IntersectionObserver" in window && !reducedMotion){
  const observer=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  },{threshold:.1});
  revealItems.forEach(item=>observer.observe(item));
}else{
  revealItems.forEach(item=>item.classList.add("visible"));
}

const projectCards=[...document.querySelectorAll(".project-card")];
const filterButtons=[...document.querySelectorAll("[data-project-filter]")];
const projectSearch=document.getElementById("projectSearch");
const projectEmpty=document.getElementById("projectEmpty");
let activeFilter="All";
let heroType="All";
let heroLocation="All";

function filterProjects(){
  const term=projectSearch.value.trim().toLowerCase();
  let visible=0;
  projectCards.forEach(card=>{
    const category=card.dataset.projectCategory;
    const location=card.dataset.projectLocation;
    const filterMatch=(activeFilter==="All"||category===activeFilter) &&
      (heroType==="All"||category===heroType) &&
      (heroLocation==="All"||location===heroLocation);
    const textMatch=!term || card.dataset.keywords.includes(term) || card.textContent.toLowerCase().includes(term);
    const show=filterMatch&&textMatch;
    card.hidden=!show;
    if(show) visible++;
  });
  projectEmpty.hidden=visible!==0;
}

filterButtons.forEach(button=>button.addEventListener("click",()=>{
  activeFilter=button.dataset.projectFilter;
  filterButtons.forEach(item=>item.classList.toggle("active",item===button));
  filterProjects();
}));
projectSearch.addEventListener("input",filterProjects);

document.getElementById("heroSearch").addEventListener("submit",event=>{
  event.preventDefault();
  heroType=document.getElementById("heroType").value;
  heroLocation=document.getElementById("heroLocation").value;
  filterProjects();
  document.getElementById("projects").scrollIntoView({behavior:reducedMotion?"auto":"smooth"});
});

const progressData={
  aranya:{value:68,image:"https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1600&q=88",date:"Illustrative progress · July 2026"},
  vertex:{value:42,image:"https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1600&q=88",date:"Illustrative progress · June 2026"},
  corridor:{value:81,image:"https://images.unsplash.com/photo-1494526585095-c41746248156?auto=format&fit=crop&w=1600&q=88",date:"Illustrative progress · July 2026"}
};
document.getElementById("progressProject").addEventListener("change",event=>{
  const data=progressData[event.target.value];
  document.getElementById("progressValue").textContent=`${data.value}%`;
  document.getElementById("progressBar").style.width=`${data.value}%`;
  document.getElementById("progressImage").src=data.image;
  document.getElementById("progressDate").textContent=data.date;
});

const projectModal=document.getElementById("projectModal");
const projectClose=document.getElementById("projectClose");
const projectVisit=document.getElementById("projectVisit");
const projectModalMedia=document.getElementById("projectModalMedia");
const projectModalTitle=document.getElementById("projectModalTitle");
const projectModalType=document.getElementById("projectModalType");
const projectModalLocation=document.getElementById("projectModalLocation");
const projectModalStatus=document.getElementById("projectModalStatus");
let selectedProject="Aranya Residences";

function openDialog(dialog){
  dialog.showModal();
  body.classList.add("locked");
}
function closeDialog(dialog){
  dialog.close();
  body.classList.remove("locked");
}

document.querySelectorAll("[data-project]").forEach(button=>button.addEventListener("click",()=>{
  selectedProject=button.dataset.project;
  projectModalTitle.textContent=selectedProject;
  projectModalType.textContent=button.dataset.projectType;
  projectModalLocation.textContent=button.dataset.projectLocation;
  projectModalStatus.textContent=button.dataset.projectStatus;
  projectModalMedia.style.backgroundImage=`url("${button.dataset.projectImage}")`;
  openDialog(projectModal);
}));
projectClose.addEventListener("click",()=>closeDialog(projectModal));
projectModal.addEventListener("click",event=>{if(event.target===projectModal) closeDialog(projectModal)});

const visitModal=document.getElementById("visitModal");
const visitClose=document.getElementById("visitClose");
const visitForm=document.getElementById("visitForm");
const tomorrow=new Date();
tomorrow.setDate(tomorrow.getDate()+1);
visitForm.elements.date.min=tomorrow.toISOString().split("T")[0];
visitForm.elements.date.value=visitForm.elements.date.min;

function openVisit(){
  visitForm.elements.project.value=[...visitForm.elements.project.options].some(o=>o.value===selectedProject)?selectedProject:"Aranya Residences";
  openDialog(visitModal);
}
document.querySelectorAll("[data-open-visit]").forEach(button=>button.addEventListener("click",openVisit));
projectVisit.addEventListener("click",()=>{closeDialog(projectModal);openVisit()});
visitClose.addEventListener("click",()=>closeDialog(visitModal));
visitModal.addEventListener("click",event=>{if(event.target===visitModal) closeDialog(visitModal)});

const brochureModal=document.getElementById("brochureModal");
const brochureClose=document.getElementById("brochureClose");
document.querySelectorAll("[data-open-brochure]").forEach(button=>button.addEventListener("click",()=>openDialog(brochureModal)));
brochureClose.addEventListener("click",()=>closeDialog(brochureModal));
brochureModal.addEventListener("click",event=>{if(event.target===brochureModal) closeDialog(brochureModal)});

function setFieldError(input,message){
  input.setAttribute("aria-invalid",String(Boolean(message)));
  const error=input.closest("label")?.querySelector(".field-error");
  if(error) error.textContent=message;
  return !message;
}
function validate(input){
  if(input.required&&!input.value.trim()) return setFieldError(input,"This field is required.");
  if(input.name==="phone"&&input.value.trim()&&!/^[0-9+\s()-]{8,18}$/.test(input.value.trim())){
    return setFieldError(input,"Enter a valid phone number.");
  }
  return setFieldError(input,"");
}
function validateForm(form){
  const fields=[...form.querySelectorAll("[required]")];
  const valid=fields.map(validate).every(Boolean);
  if(!valid) fields.find(i=>i.getAttribute("aria-invalid")==="true")?.focus();
  return valid;
}

visitForm.querySelectorAll("[required]").forEach(input=>input.addEventListener("blur",()=>validate(input)));
visitForm.addEventListener("submit",event=>{
  event.preventDefault();
  if(!validateForm(visitForm)) return;
  const data=new FormData(visitForm);
  const message=[
    "Hello Ajay, I am viewing the Stonecrest Developers demo.",
    "",
    "Demo site-visit enquiry:",
    `Name: ${data.get("name")}`,
    `Phone: ${data.get("phone")}`,
    `Project: ${data.get("project")}`,
    `Preferred Date: ${data.get("date")}`,
    `Preferred Time: ${data.get("time")}`,
    `Visitors: ${data.get("visitors")}`,
    `Notes: ${data.get("notes")||""}`,
    "",
    "I also want information about a construction website."
  ].join("\n");
  window.open(`https://wa.me/919929562585?text=${encodeURIComponent(message)}`,"_blank","noopener");
});

document.querySelectorAll("[data-open-callback],[data-open-corporate]").forEach(button=>button.addEventListener("click",()=>{
  const topic=button.hasAttribute("data-open-corporate")?"Corporate Construction Project":"Construction Website Callback";
  window.open(`https://wa.me/919929562585?text=${encodeURIComponent(`Hello Ajay, I am viewing the Stonecrest Developers demo. I want details about: ${topic}.`)}`,"_blank","noopener");
}));

document.querySelectorAll("[data-career]").forEach(button=>button.addEventListener("click",()=>{
  window.open(`https://wa.me/919929562585?text=${encodeURIComponent(`Hello Ajay, I am viewing the Stonecrest demo career section for ${button.dataset.career}. I want a careers feature for a website.`)}`,"_blank","noopener");
}));

const priceForm=document.getElementById("priceForm");
priceForm.querySelectorAll("[required]").forEach(input=>input.addEventListener("blur",()=>validate(input)));
priceForm.addEventListener("submit",event=>{
  event.preventDefault();
  if(!validateForm(priceForm)) return;
  const data=new FormData(priceForm);
  const message=[
    "Hello Ajay, I want a construction website price.",
    "",
    `Name: ${data.get("name")}`,
    `Phone: ${data.get("phone")}`,
    `Company: ${data.get("company")||""}`,
    `Website Type: ${data.get("type")}`,
    `Project Details: ${data.get("message")||""}`,
    "",
    "Reference: Stonecrest Developers Demo"
  ].join("\n");
  window.open(`https://wa.me/919929562585?text=${encodeURIComponent(message)}`,"_blank","noopener");
});
