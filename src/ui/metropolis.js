// The elevated line, light-box signs and office blocks are built once per stretch.
function tokyo({i,group,box,lit,sign,rand,low}){
 const pink=0xff398b,ice=0x40dced,amber=0xff9754;
 const accents=[pink,ice,amber,0x9283ff,0xff5057,0x6edd9a];
 const shops=[['音楽','MUSIC'],['寿司','SUSHI'],['喫茶','CAFE'],['写真','PHOTO'],['夜空','SKY'],['映画','CINEMA']];
 const glow=['#ff418a','#5af0fc','#ffad57','#ac98fc','#ff6d6a','#70ffbd'];
 for(const side of [-1,1]){
  box(side*9.75,0,0,6.5,.16,60,0x34354c);
  box(side*6.75,.42,0,.42,.95,60,0x27273e);
  lit(side*6.74,.91,0,.38,.06,60,side===1?pink:ice);
  lit(side*6.19,-.043,0,.135,.018,60,0xffbf5a);
  for(let j=0;j<3;j++){
   const z=j*20-20,k=(i*3+j+(side===1?2:0))%6,h=18+rand()*29;
   const col=accents[k],stone=[0x26273f,0x221831,0x26304d][j];
   box(side*20,h/2,z,15,h,19.4,stone);
   box(side*35,h*.54,z,12,h*1.23,16,0x15192b);
   for(let y=6;y<h-1;y+=low?4.8:3.1){
    box(side*12.46,y,z,.15,1.92,18,0x080d18);
    for(let v=-8;v<=8;v+=3.2)if(rand()<.65)
     lit(side*12.36,y,z+v,.09,1.28,2.2,rand()<.45?0x325985:0x896a6a);
   }
   box(side*12,2,z,1.1,4,17,0x070f25);
   lit(side*11.36,3.96,z,.35,.39,17,col);
   for(const v of [-6,-2,2,6])lit(side*11.41,1.98,z+v,.14,2.71,3.15,0x3c385d);
   const [jp,en]=shops[k];
   box(side*11.25,9.45,z+8,2.8,11.6,.64,0x201933);
   for(const dx of [-1.35,1.35])lit(side*11.25+dx,9.45,z+8.36,.092,11.45,.11,col);
   sign(group,side*11.25,9.45,z+8.39,10.8,2.52,en,g=>{
    g.fillStyle='#170f28';g.fillRect(0,0,768,192);
    g.fillStyle=glow[k];g.shadowColor=glow[k];g.shadowBlur=14;g.textAlign='center';
    for(let u=0;u<2;u++){
     g.save();g.translate(641-u*171,96);g.rotate(Math.PI/2);
     g.font='bold 136px sans-serif';g.fillText(jp[u],0,49);g.restore();
    }
    g.font='bold 78px sans-serif';g.fillText(en,185,124);
   }).rotation.z=Math.PI/2;
   for(const s of [-1,1])lit(side*11.21,4.01+s*.14,z-2,.07,.07,9,0xfac193);
  }
  for(const z of [-17,13]){
   box(side*8,4,z,.21,8,.21,0x545277);
   box(side*6.94,7.8,z,2.33,.21,.33,0x40405e);
   lit(side*6.33,7.68,z,1.33,.13,.46,0xe7d7ff);
   for(let v=0;v<3;v++)lit(side*8,4+v*.55,z,.34,.33,.34,0xff5132);
  }
 }
 if(i===1||i===4){
  for(const x of [-8.1,8.1])box(x,4,0,1.1,8,3.2,0x23273c);
  box(0,8.7,0,36,2.7,4.2,0x272845);
  for(const y of [7.47,9.97])lit(0,y,2.12,36,.09,.1,ice);
  for(const x of [-4.3,0,4.3])lit(x,7.28,0,1.82,.14,1.82,0xffcd8e);
  sign(group,0,8.73,2.19,9.7,2.36,'tokyo',g=>{
   g.fillStyle='#080e2e';g.fillRect(0,0,768,192);
   g.fillStyle='#ff456f';g.beginPath();g.arc(109,96,67,0,Math.PI*2);g.fill();
   g.font='bold 95px sans-serif';g.fillStyle='#fff2ed';g.fillText('T O K Y O',211,128);
  });
 }
}
