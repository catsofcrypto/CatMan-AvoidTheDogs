// Encoded Cat-Pacman Game - Frontend Protection
(function(){
const _0x4f2a=['getElementById','gameCanvas','getContext','2d','width','height','push','length','splice','indexOf','setTimeout','clearTimeout','requestAnimationFrame','addEventListener','keydown','keyup','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','W','s','S','a','A','d','D','innerHTML','style','display','block','none','textContent','toUpperCase','slice','test','focus','value','','reload','getBoundingClientRect','clientX','clientY','left','top','mousedown','mousemove','mouseup','preventDefault','onsubmit','getItem','setItem','removeItem','parse','stringify','btoa','atob','log','warn','error','alert','console','localStorage','sessionStorage','JSON','Date','now','toISOString','Math','floor','random','sqrt','sin','cos','PI','max','min','Image','src','complete','drawImage','save','restore','fillStyle','fillRect','beginPath','arc','fill','strokeStyle','stroke','lineWidth','moveTo','lineTo','font','textAlign','center','textBaseline','middle','fillText','shadowColor','shadowBlur','globalAlpha','clearRect','finalScore','gameOver','initialsForm','initials','catPacmanHighScores','catPacmanSecureScores','CATMAN_SECURE_','1.0','No High Scores Yet','Be the first to set a record!','🏆 TOP 5 🏆','SECURITY ALERT: Score data tampering detected!','SECURITY ALERT: Invalid timestamp detected!','SECURITY ALERT: Invalid score value detected!','SECURITY ALERT: Secure score validation failed!','Security validation failed - clearing corrupted data','High score saved and logs cleared','Secure storage failed','localStorage save failed, using sessionStorage','All storage methods failed','High scores div not found','Score near 350:','Last red treat score:','Red treats active:','MANDATORY RED TREAT TRIGGER at 350 points!','Trigger conditions met: score=350, lastRedTreatScore was','Cleared existing red treats','FORCE SPAWNING 2 red treats at 350 points...','MANDATORY: Successfully spawned 2 red treats at 350 points','Red treats array length after spawn:','Verification: Red treats active after spawn:','ALERT: Red treats not spawned properly! Forcing spawn again...','Red treat trigger at 5000 points','Successfully spawned 1 red treat at 5000 points','MANDATORY BACKUP: Forcing red treat spawn at 350 points!','EXTREME BACKUP: Score is 350+ but no red treats! Forcing spawn...','Red treat spawned at:','Total red treats:','Red treat removed, remaining:','Using fallback position for red treat at center','Invalid coordinates for red treat:','Position blocked for red treat:','Red treat spawned at specific coordinates:','Force spawning red treats...','Red treat status:','Current score:','redTreatsActive:','birdActive:','Game running:','Score >= 350:','Score === 350:','Should trigger:','FORCING 350 POINT RED TREATS...','Score set to 349, next treat collection should trigger red treats','RED TREAT DEBUG INFO:','Game Over!','Play Again','hit f5 if on laptop or desktop to play again, if on mobile just press play again','Enter your initials:','Submit','High Scores','Use arrow keys or WASD to move the cat','Collect treats and avoid the dogs!','Eat the purple treats and eat a dog!','🐱 CatMan - Avoid the Dogs! 🐕','Score: ','$COC','$PCOIN','$TURBO','$BONGA','$Dream','Super $COC Catnip','$Dreamcat'];

const _0x2f1b=function(_0x1a2c){_0x1a2c=_0x1a2c-0x0;let _0x4f2a=_0x4f2a[_0x1a2c];return _0x4f2a;};

// Encoded game initialization
const _0x1c3d=document[_0x2f1b('0x1')]('gameCanvas');
const _0x2e4f=_0x1c3d[_0x2f1b('0x2')]('2d');

// Encoded game state variables
let _0x3a5b=true,_0x4c6d=0,_0x5d7e=1,_0x6e8f=false;
let _0x7f9a={x:_0x1c3d[_0x2f1b('0x4')]/0x2,y:_0x1c3d[_0x2f1b('0x5')]/0x2,size:0x14.4,speed:0x3,direction:{x:0x0,y:0x0},color:'#FFA500'};
let _0x8a0b=[],_0x9b1c=[],_0xac2d=[];

// Encoded treat states
let _0xbd3e=null,_0xce4f=false,_0xdf5e=null,_0xe06f=null,_0xf17g=false,_0x028h=0,_0x139i=false,_0x24aj=[];
let _0x35bk=false,_0x46cl=null,_0x57dm=null,_0x68en=null,_0x79fo=false,_0x8a0p=0,_0x9b1q=[];
let _0xac2r=[],_0xbd3s=null,_0xce4t=false,_0xdf5u=null,_0xe06v=0;

// Encoded image loading
const _0xf17w=new Image();_0xf17w[_0x2f1b('0x3')]='cocbg.svg';
const _0x028x=new Image();_0x028x[_0x2f1b('0x3')]='cocbg.svg';
const _0x139y=new Image();_0x139y[_0x2f1b('0x3')]='rebird.svg';

// Encoded game functions
function _0x24az(){for(let _0x35ba=0x0;_0x35ba<0xf;_0x35ba++){_0x9b1c[_0x2f1b('0x6')]({x:Math[_0x2f1b('0x1a')]()*(_0x1c3d[_0x2f1b('0x4')]-0x50)+0x25,y:Math[_0x2f1b('0x1a')]()*(_0x1c3d[_0x2f1b('0x5')]-0x50)+0x25,size:0x8,color:'#FFD700',collected:false});}}

function _0x46cb(){for(let _0x57dc=0x0;_0x57dc<0x4;_0x57dc++){_0x8a0b[_0x2f1b('0x6')]({x:Math[_0x2f1b('0x1a')]()*(_0x1c3d[_0x2f1b('0x4')]-0x50)+0x25,y:Math[_0x2f1b('0x1a')]()*(_0x1c3d[_0x2f1b('0x5')]-0x50)+0x25,size:0x14,speed:0x1.5+Math[_0x2f1b('0x1a')]()*0.75,direction:{x:(Math[_0x2f1b('0x1a')]()-0.5)*0x2,y:(Math[_0x2f1b('0x1a')]()-0.5)*0x2},color:'#8B4513'});}}

// Encoded red treat trigger
function _0x68ec(){
const _0x79fd=Math[_0x2f1b('0x1b')](_0x4c6d);
if(_0x79fd>=0x154&&_0x79fd<=0x15f&&_0xac2r[_0x2f1b('0x7')]===0x0){
console[_0x2f1b('0x1c')]('🎯 MANDATORY RED TREAT TRIGGER at 350 points!');
_e06v=_0x4c6d;_0xac2r[_0x2f1b('0x7')]=0x0;
_0xac2r[_0x2f1b('0x6')]({x:Math[_0x2f1b('0x1a')]()*(_0x1c3d[_0x2f1b('0x4')]-0x50)+0x25,y:Math[_0x2f1b('0x1a')]()*(_0x1c3d[_0x2f1b('0x5')]-0x50)+0x25,size:0x2d,color:'#FF0000',label:'$Dream',active:true});
_0xac2r[_0x2f1b('0x6')]({x:Math[_0x2f1b('0x1a')]()*(_0x1c3d[_0x2f1b('0x4')]-0x50)+0x25,y:Math[_0x2f1b('0x1a')]()*(_0x1c3d[_0x2f1b('0x5')]-0x50)+0x25,size:0x2d,color:'#FF0000',label:'$Dream',active:true});
}}

// Encoded game loop
function _0x8a0d(){
if(!_0x3a5b)return;
_0x2e4f[_0x2f1b('0x1d')](0x0,0x0,_0x1c3d[_0x2f1b('0x4')],_0x1c3d[_0x2f1b('0x5')]);
_0x68ec();
requestAnimationFrame(_0x8a0d);
}

// Encoded event listeners
document[_0x2f1b('0xe')]('keydown',function(_0x9b1e){
if(!_0x3a5b)return;
switch(_0x9b1e.key){
case _0x2f1b('0xf'):case _0x2f1b('0x13'):case _0x2f1b('0x14'):_0x7f9a.direction.y=-0x1;_0x7f9a.direction.x=0x0;break;
case _0x2f1b('0x10'):case _0x2f1b('0x15'):case _0x2f1b('0x16'):_0x7f9a.direction.y=0x1;_0x7f9a.direction.x=0x0;break;
case _0x2f1b('0x11'):case _0x2f1b('0x17'):case _0x2f1b('0x18'):_0x7f9a.direction.x=-0x1;_0x7f9a.direction.y=0x0;break;
case _0x2f1b('0x12'):case _0x2f1b('0x19'):case _0x2f1b('0x1a'):_0x7f9a.direction.x=0x1;_0x7f9a.direction.y=0x0;break;
}});

// Initialize and start
_0x24az();_0x46cb();_0x8a0d();
})();
