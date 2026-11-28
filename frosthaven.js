// Painted shop windows are shared by the canvas village and the 3D shop fascias.
window.Frosthaven = (() => {
  const shops = [
    ['WINTER BAKERY', '#753f39', 'bread'],
    ['NORTH STAR BOOKS', '#284d50', 'books'],
    ['HOLLY & FIR', '#375341', 'wreaths'],
    ['THE TOYMAKER', '#494762', 'toys']
  ];
  const fronts = shops.map(([name, paint, goods]) => {
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 256;
    const c = canvas.getContext('2d');
    function rect(x,y,w,h,colour) { c.fillStyle=colour; c.fillRect(x,y,w,h); }
    function oval(x,y,w,h,colour) {
      c.fillStyle=colour; c.beginPath(); c.ellipse(x,y,w,h,0,0,Math.PI*2); c.fill();
    }
    rect(0,0,640,256,paint);
    for (const x of [8,369]) {
      rect(x,69,261,146,'#3c2923');
      const glow=c.createLinearGradient(0,75,0,208);
      glow.addColorStop(0,'#7c4935'); glow.addColorStop(.48,'#ffdb98'); glow.addColorStop(1,'#bb7e4f');
      rect(x+6,75,249,134,glow);
      for (let row=0;row<2;row++) {
        const y=139+row*60;
        for(let i=0;i<9;i++){
          const px=x+18+i*27;
          if(goods==='books'){
            const h=16+(i*11+row*5)%18;
            rect(px,y-h,16,h,['#7b373b','#375752','#78633c'][i%3]);
            rect(px+2,y-h+4,12,2,'#d7bd80'); rect(px+2,y-5,12,1,'#cbb177');
          }else if(goods==='bread'){
            oval(px+4,y-7,12,7,'#93552e'); oval(px+4,y-9,11,6,'#d9a263');
            for(let j=0;j<3;j++) rect(px-3+j*5,y-12,2,5,'#f6d99c');
          }else if(goods==='wreaths'){
            oval(px+4,y-13,12,13,'#2d513d'); oval(px+4,y-13,6,7,'#d5a475');
            oval(px,y-5,3,3,'#a83d44'); oval(px+7,y-6,3,3,'#a83d44');
          }else{
            rect(px-6,y-16,18,10,i%2?'#9a4039':'#345d57'); rect(px-3,y-22,8,8,'#bb965d');
            oval(px-2,y-5,4,4,'#30363b'); oval(px+10,y-5,4,4,'#30363b');
          }
        }
        rect(x+6,y+1,249,4,'#654730');
      }
      for(let j=1;j<4;j++)rect(x+j*64,72,4,139,paint);
      rect(x,97,261,4,paint); rect(x-2,212,265,5,'#e0e8df');
    }
    rect(281,63,78,193,'#233b37'); rect(290,76,60,90,'#e4b979');
    for(let j=1;j<3;j++)rect(290+j*20,76,3,90,paint);
    rect(290,119,60,4,paint); rect(291,182,57,55,paint);
    oval(348,176,3,3,'#f7d58c');
    rect(0,3,640,5,'#e6e8de'); rect(10,14,620,2,'#cfb77f'); rect(10,54,620,2,'#cfb77f');
    c.fillStyle='#ffeecc'; c.font='bold 32px Georgia'; c.textAlign='center'; c.fillText(name,320,46);
    for(let i=0;i<80;i++){
      const x=i*8,y=60+5*Math.sin(i*Math.PI/13);
      oval(x,y,6,3,'#2d4b38'); if(i%4===0)oval(x,y+2,2,2,i%8?'#ffe5a0':'#c6534e');
    }
    return canvas;
  });
  return {fronts};
})();

