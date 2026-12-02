export type Cell = string | null;
export const W=10,H=20;
const SHAPES:Record<string,number[][]> = {
 I:[[0,1],[1,1],[2,1],[3,1]], O:[[1,0],[2,0],[1,1],[2,1]],
 T:[[1,0],[0,1],[1,1],[2,1]], L:[[2,0],[0,1],[1,1],[2,1]],
 J:[[0,0],[0,1],[1,1],[2,1]], S:[[1,0],[2,0],[0,1],[1,1]],
 Z:[[0,0],[1,0],[1,1],[2,1]]
};
export const COLORS:Record<string,string>={I:"#38f4ff",O:"#ffe84a",T:"#c66aff",L:"#ff963b",J:"#4387ff",S:"#53ff91",Z:"#ff496e"};
const TYPES=Object.keys(SHAPES);
export class Game {
 board:Cell[][]=Array.from({length:H},()=>Array(W).fill(null));
 active:{type:string;x:number;y:number;cells:number[][]}|null=null;
 nextType="T";score=0;lines=0;level=1;over=false;lastDrop=0;dropInterval=850;
 constructor(){this.nextType=this.random();this.spawn()}
 random(){return TYPES[Math.floor(Math.random()*TYPES.length)]}
 spawn(){const type=this.nextType;this.nextType=this.random();this.active={type,x:3,y:0,cells:SHAPES[type].map(p=>[...p])};if(this.collides(0,0,this.active.cells))this.over=true}
 collides(dx:number,dy:number,cells=this.active!.cells){return cells.some(([cx,cy])=>{const x=this.active!.x+cx+dx,y=this.active!.y+cy+dy;return x<0||x>=W||y>=H||(y>=0&&this.board[y][x]!==null)})}
 move(dx:number){if(!this.over&&!this.collides(dx,0))this.active!.x+=dx}
 rotate(){if(this.over||!this.active)return;const old=this.active.cells;const rotated=old.map(([x,y])=>[-y,x]);const minX=Math.min(...rotated.map(p=>p[0])),minY=Math.min(...rotated.map(p=>p[1]));const normalized=rotated.map(([x,y])=>[x-minX,y-minY]);for(const kick of [0,-1,1,-2,2]){if(!this.collides(kick,0,normalized)){this.active.x+=kick;this.active.cells=normalized;return}}}
 hardDrop(){if(this.over)return;while(!this.collides(0,1))this.active!.y++;this.lock()}
 tick(now:number){if(this.over)return;if(!this.lastDrop)this.lastDrop=now;if(now-this.lastDrop>=this.dropInterval){this.lastDrop=now;if(this.collides(0,1))this.lock();else this.active!.y++}}
 lock(){if(!this.active)return;for(const [cx,cy] of this.active.cells){const x=this.active.x+cx,y=this.active.y+cy;if(y>=0&&y<H&&x>=0&&x<W)this.board[y][x]=this.active.type}
 let cleared=0;this.board=this.board.filter(row=>{if(row.every(Boolean)){cleared++;return false}return true});while(this.board.length<H)this.board.unshift(Array(W).fill(null));
 if(cleared){this.lines+=cleared;this.score+=([0,100,300,500,800][cleared]||800)*this.level;this.level=1+Math.floor(this.lines/10);this.dropInterval=Math.max(100,850-(this.level-1)*55)}
 this.spawn()}
}
