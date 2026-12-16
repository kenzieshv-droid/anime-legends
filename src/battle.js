import Phaser from 'phaser';

export class BattleScene extends Phaser.Scene {
  constructor() { super('BattleScene'); this.running = false; this.enemyHp = 600; this.playerGuard = false; }
  create() {
    const w = this.scale.width, h = this.scale.height;
    const g = this.add.graphics();
    g.fillGradientStyle(0x243d70,0x243d70,0x17264d,0x17264d,1); g.fillRect(0,0,w,h);
    // Pixel-art sky, distant islands and sea
    for(let i=0;i<42;i++){g.fillStyle(i%3===0?0xffdf83:0xffffff,0.55);g.fillRect((i*73)%w,(i*31)%Math.floor(h*.55),2,2)}
    g.fillStyle(0x455e91); g.fillRect(0,h*.57,w,h*.12);
    g.fillStyle(0x294b7a); g.fillRect(0,h*.69,w,h*.31);
    for(let i=0;i<22;i++){g.fillStyle(0x5b8eb2,0.35);g.fillRect((i*61)%w,h*.73+(i%4)*9,20,2)}
    // island silhouettes
    g.fillStyle(0x253e55);g.fillTriangle(0,h*.62,w*.2,h*.28,w*.4,h*.62);
    g.fillStyle(0x315b57);g.fillTriangle(w*.55,h*.62,w*.76,h*.34,w,h*.62);
    this.add.text(14,12,'PIRATE FRONTIER  •  COASTAL OUTPOST',{fontFamily:'monospace',fontSize:'10px',color:'#dff7ff'}).setResolution(2);
    this.player = this.makeHero(w*.25,h*.67,0x54d7d2);
    this.enemy = this.makeEnemy(w*.76,h*.66);
    this.add.text(w*.16,h*.83,'KAI',{fontFamily:'monospace',fontSize:'10px',color:'#ffffff'});
    this.add.text(w*.68,h*.83,'ROGUE PIRATE',{fontFamily:'monospace',fontSize:'9px',color:'#ffd5df'});
    this.playerAura = this.add.circle(w*.25,h*.65,25,0x5be8e2,0.13);
    this.tweens.add({targets:this.playerAura,scale:1.25,alpha:.04,duration:1000,yoyo:true,repeat:-1});
    this.events.on('resize', this.handleResize, this);
  }
  makeHero(x,y,color){
    const c=this.add.container(x,y);
    const sh=this.add.graphics();
    sh.fillStyle(0x10182c,1);sh.fillRect(-12,22,24,5);
    sh.fillStyle(color,1);sh.fillRect(-10,-5,20,25);sh.fillRect(-14,0,5,16);sh.fillRect(9,0,5,16);
    sh.fillStyle(0xffd2a8,1);sh.fillRect(-8,-22,16,16);
    sh.fillStyle(0x26334f,1);sh.fillRect(-10,-26,20,7);sh.fillRect(-10,-20,5,8);
    sh.fillStyle(0x18243c,1);sh.fillRect(-5,-16,3,3);sh.fillRect(4,-16,3,3);
    sh.fillStyle(0xf4f5ff,1);sh.fillRect(-9,20,7,5);sh.fillRect(3,20,7,5);
    c.add(sh); return c;
  }
  makeEnemy(x,y){
    const c=this.add.container(x,y), sh=this.add.graphics();
    sh.fillStyle(0x10182c,1);sh.fillRect(-14,22,28,5);
    sh.fillStyle(0xb94f73,1);sh.fillRect(-12,-5,24,27);
    sh.fillStyle(0xf0b98d,1);sh.fillRect(-9,-22,18,17);
    sh.fillStyle(0x30213e,1);sh.fillRect(-12,-27,24,9);sh.fillRect(-10,-19,4,7);
    sh.fillStyle(0x351b36,1);sh.fillRect(-5,-15,3,3);sh.fillRect(4,-15,3,3);
    sh.fillStyle(0x6b416b,1);sh.fillRect(-17,0,5,15);sh.fillRect(12,0,5,15);
    c.add(sh);return c;
  }
  handleResize(gameSize){ if(this.playerAura){this.playerAura.setPosition(gameSize.width*.25,gameSize.height*.65)} }
  start(){this.running=true;this.enemyHp=600;this.enemy.setAlpha(1);this.enemy.setPosition(this.scale.width*.76,this.scale.height*.66);this.player.setPosition(this.scale.width*.25,this.scale.height*.67);this.emit('enemy',this.enemyHp);this.emit('log','Battle started! Kai moves in.');this.autoLoop();}
  autoLoop(){
    if(!this.running)return;
    this.time.delayedCall(1350,()=>{
      if(!this.running)return;
      this.playerAttack(38,'Auto attack');
      if(this.enemyHp>0)this.time.delayedCall(650,()=>{if(!this.running)return;this.enemyAttack();this.autoLoop()});
    });
  }
  playerAttack(dmg,label){
    if(!this.running)return;
    this.enemyHp=Math.max(0,this.enemyHp-dmg);
    this.tweens.add({targets:this.player,x:this.player.x+9,duration:100,yoyo:true});
    this.flashEnemy();
    this.emit('enemy',this.enemyHp);this.emit('log',`${label}: ${dmg} damage!`);
    if(this.enemyHp<=0)this.win();
  }
  enemyAttack(){
    if(!this.running)return;
    this.tweens.add({targets:this.enemy,x:this.enemy.x-8,duration:100,yoyo:true});
    this.emit('log',this.playerGuard?'Prism Guard absorbs part of the hit!':'Rogue Pirate attacks your team!');
  }
  flashEnemy(){
    this.enemy.setAlpha(.35);this.time.delayedCall(110,()=>this.enemy.setAlpha(1));
    for(let i=0;i<7;i++){
      const bit=this.add.rectangle(this.enemy.x+Phaser.Math.Between(-12,12),this.enemy.y+Phaser.Math.Between(-18,12),4,4, i%2?0xffd66e:0xff72bd);
      this.tweens.add({targets:bit,x:bit.x+Phaser.Math.Between(-30,30),y:bit.y-Phaser.Math.Between(12,35),alpha:0,duration:260,onComplete:()=>bit.destroy()});
    }
  }
  cast(skill){
    if(!this.running){this.emit('log','Start the battle before using a skill.');return}
    const map={slash:[115,'Blazing Slash'],burst:[155,'Nova Burst'],ultimate:[300,'CELESTIAL BREAK']};
    if(skill==='guard'){this.playerGuard=true;this.emit('log','Prism Guard activated! Incoming damage reduced.');this.time.delayedCall(4500,()=>this.playerGuard=false);this.add.circle(this.player.x,this.player.y-5,34,0x65e9e2,.25);return}
    const [dmg,name]=map[skill];this.playerAttack(dmg,name);
    const ring=this.add.circle(this.enemy.x,this.enemy.y-5,18,skill==='ultimate'?0xc18aff:0x7cecff,.5);
    this.tweens.add({targets:ring,scale:4,alpha:0,duration:450,onComplete:()=>ring.destroy()});
  }
  win(){this.running=false;this.enemy.setAlpha(.25);this.emit('log','VICTORY! First encounter cleared. Claiming starter rewards…');this.emit('win');}
  onEvent(fn){this.events.on('ui-event',fn)}
  emit(type,payload){this.game.events.emit('battle-ui',{type,payload})}
}
