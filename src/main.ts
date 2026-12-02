import "./style.css";
import {Game,COLORS,W,H} from "./game";
import {createClient, type SupabaseClient} from "@supabase/supabase-js";

const $=<T extends HTMLElement>(id:string)=>document.getElementById(id) as T;
const show=(id:string)=>$(id).classList.remove("hidden");
const hide=(id:string)=>$(id).classList.add("hidden");
const canvas=$<HTMLCanvasElement>("board"),ctx=canvas.getContext("2d")!;
const nextCanvas=$<HTMLCanvasElement>("next"),nctx=nextCanvas.getContext("2d")!;
const game=new Game();let running=false,raf=0,player={name:"",city:""},best=Number(localStorage.getItem("neon-best")||0);
$("best").textContent=String(best);
const supabaseUrl=import.meta.env.VITE_SUPABASE_URL as string|undefined;
const supabaseKey=import.meta.env.VITE_SUPABASE_ANON_KEY as string|undefined;
let db:SupabaseClient|null=null;
if(supabaseUrl&&supabaseKey)db=createClient(supabaseUrl,supabaseKey);

function fit(){const maxH=Math.min(window.innerHeight-250,650),cell=Math.max(12,Math.floor(maxH/H));canvas.width=cell*W;canvas.height=cell*H;canvas.style.width=`${cell*W}px`;canvas.style.height=`${cell*H}px`;draw()}
function block(c:CanvasRenderingContext2D,x:number,y:number,size:number,color:string){c.save();c.shadowColor=color;c.shadowBlur=size*.42;c.fillStyle=color;c.fillRect(x+1,y+1,size-2,size-2);c.shadowBlur=0;c.strokeStyle="#ffffffaa";c.lineWidth=1;c.strokeRect(x+2,y+2,size-4,size-4);c.fillStyle="#ffffff22";c.fillRect(x+3,y+3,size-6,Math.max(2,size*.13));c.restore()}
function draw(){const s=canvas.width/W;ctx.clearRect(0,0,canvas.width,canvas.height);ctx.strokeStyle="#122c43";ctx.lineWidth=1;for(let x=0;x<=W;x++){ctx.beginPath();ctx.moveTo(x*s,0);ctx.lineTo(x*s,canvas.height);ctx.stroke()}for(let y=0;y<=H;y++){ctx.beginPath();ctx.moveTo(0,y*s);ctx.lineTo(canvas.width,y*s);ctx.stroke()}
 game.board.forEach((row,y)=>row.forEach((v,x)=>{if(v)block(ctx,x*s,y*s,s,COLORS[v])}));
 if(game.active)game.active.cells.forEach(([x,y])=>block(ctx,(game.active!.x+x)*s,(game.active!.y+y)*s,s,COLORS[game.active!.type]));
 $("score").textContent=String(game.score);$("level").textContent=String(game.level);$("lines").textContent=String(game.lines);
 drawNext()}
function drawNext(){nctx.clearRect(0,0,112,84);const cells=({I:[[0,1],[1,1],[2,1],[3,1]],O:[[1,0],[2,0],[1,1],[2,1]],T:[[1,0],[0,1],[1,1],[2,1]],L:[[2,0],[0,1],[1,1],[2,1]],J:[[0,0],[0,1],[1,1],[2,1]],S:[[1,0],[2,0],[0,1],[1,1]],Z:[[0,0],[1,0],[1,1],[2,1]]} as Record<string,number[][]>)[game.nextType];cells.forEach(([x,y])=>block(nctx,22+x*17,14+y*17,17,COLORS[game.nextType]))}
function loop(t:number){if(!running)return;game.tick(t);draw();if(game.over){running=false;finish()}else raf=requestAnimationFrame(loop)}
function start(){cancelAnimationFrame(raf);running=true;game.lastDrop=0;raf=requestAnimationFrame(loop);hide("identity");hide("profile");hide("ranking");show("game");fit()}
function finish(){best=Math.max(best,game.score);localStorage.setItem("neon-best",String(best));$("best").textContent=String(best);$("message").textContent=`FIM DE JOGO · ${game.score} PONTOS`;$("message").classList.remove("hidden");void submitScore()}
async function submitScore(){if(!db||!player.name||!player.city||game.score<=0)return;const {error}=await db.from("scores").insert({player_name:player.name,city:player.city,score:game.score,level:game.level,lines:game.lines});if(error)console.error("Falha ao enviar recorde:",error.message)}
$("startBtn").onclick=()=>{const n=localStorage.getItem("neon-name"),c=localStorage.getItem("neon-city");if(n&&c){player={name:n,city:c};start()}else{hide("identity");show("profile")}};
$("saveProfile").onclick=()=>{const name=$<HTMLInputElement>("playerName").value.trim(),city=$<HTMLInputElement>("playerCity").value.trim();if(!name||!city){alert("Informe seu nome e sua cidade.");return}player={name,city};localStorage.setItem("neon-name",name);localStorage.setItem("neon-city",city);start()};
$("restartBtn").onclick=()=>{Object.assign(game,new Game());$("message").classList.add("hidden");start()};
$("pauseBtn").onclick=()=>{if(running){running=false;cancelAnimationFrame(raf);$("pauseBtn").textContent="▶"}else if(!game.over){$("pauseBtn").textContent="Ⅱ";running=true;raf=requestAnimationFrame(loop)}};
$("copyPix").onclick=copyPix;$("pixKey").onclick=copyPix;
async function copyPix(){const value="05186138525";try{if(navigator.clipboard&&window.isSecureContext)await navigator.clipboard.writeText(value);else{const el=document.createElement("textarea");el.value=value;document.body.append(el);el.select();document.execCommand("copy");el.remove()}$("copyStatus").textContent="PIX COPIADO COM SUCESSO!"}catch{$("copyStatus").textContent="Não foi possível copiar automaticamente. Selecione o número."}}
$("rankingBtn").onclick=()=>{running=false;hide("game");show("ranking");loadRanking()};
$("backBtn").onclick=()=>{hide("ranking");show("game");if(!game.over){running=true;raf=requestAnimationFrame(loop)}};
async function loadRanking(){const list=$("rankingList");list.innerHTML="";if(!db){list.innerHTML="<li>Ranking online ainda não configurado.</li>";return}const {data,error}=await db.from("scores").select("player_name,city,score,level").order("score",{ascending:false}).limit(50);if(error){list.innerHTML="<li>Não foi possível carregar o ranking.</li>";return}for(const [i,r] of (data||[]).entries()){const li=document.createElement("li");li.textContent=`${i+1}º · ${r.player_name} — ${r.city} · ${r.score} pts · nível ${r.level}`;list.append(li)}}
let pointer:{id:number;x:number;y:number;startX:number;startY:number;lastStep:number}|null=null;
canvas.addEventListener("pointerdown",e=>{if(!running)return;e.preventDefault();canvas.setPointerCapture(e.pointerId);pointer={id:e.pointerId,x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,lastStep:0}});
canvas.addEventListener("pointerup",e=>{if(!pointer||pointer.id!==e.pointerId)return;e.preventDefault();const dx=e.clientX-pointer.startX,dy=e.clientY-pointer.startY;if(Math.abs(dx)<12&&Math.abs(dy)<12)game.rotate();else if(Math.abs(dy)>Math.abs(dx)&&dy>25)game.hardDrop();draw();pointer=null});
canvas.addEventListener("pointercancel",()=>pointer=null);
canvas.addEventListener("pointermove",e=>{if(!pointer||pointer.id!==e.pointerId||!running)return;e.preventDefault();const dx=e.clientX-pointer.x;if(Math.abs(dx)>=canvas.clientWidth/W*.75){const steps=Math.trunc(dx/(canvas.clientWidth/W*.75));game.move(Math.sign(steps));pointer.x+=Math.sign(steps)*(canvas.clientWidth/W*.75);draw()}},{passive:false});
window.addEventListener("keydown",e=>{if(!running)return;const keys=["ArrowLeft","ArrowRight","ArrowDown","ArrowUp"," "];if(keys.includes(e.key))e.preventDefault();if(e.key==="ArrowLeft")game.move(-1);if(e.key==="ArrowRight")game.move(1);if(e.key==="ArrowUp")game.rotate();if(e.key===" " )game.hardDrop();if(e.key==="ArrowDown")game.tick(performance.now()+game.dropInterval);draw()});
window.addEventListener("resize",fit);fit();
