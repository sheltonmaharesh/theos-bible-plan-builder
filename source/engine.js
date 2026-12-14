// ===== Plan engine: needs BOOKS, VW, HD, PR =====
let ID, NCH, NV, VP, WDS, HM, PS, MAJ, PSA, PRO, CHRONO, MSS, FIXS, WEAK;
function initEngine(){
  ID = {}; BOOKS.forEach((b,i)=>ID[b[0]]=i);
  NCH = b => VW[b].length;
  NV = (b,c) => VW[b][c-1].length;
  VP = VW.map(bk=>bk.map(ch=>{const p=[0];for(const w of ch)p.push(p[p.length-1]+w);return p}));
  WDS = (b,c,a,z)=>VP[b][c-1][z]-VP[b][c-1][a-1];
  HM = HD.map(bk=>bk.map(ch=>{const m={};for(const h of ch)m[h[0]]=h;return m}));
  PS = PR.map(bk=>bk.map(ch=>new Set(ch)));
  const MAJOR={GEN:[12,25,37],EXO:[15,19,25,32,35],LEV:[8,11,16,17,23],NUM:[10,20,26],DEU:[5,12,27,31],JOS:[13,23],JDG:[3,13,17],'1SA':[8,16,31],'2SA':[11],'1KI':[12,17],'2KI':[2,18],'1CH':[10],'2CH':[10,29],NEH:[8],JOB:[3,38],ISA:[13,24,36,40,56],JER:[26,46],EZK:[25,33,40],DAN:[7],MAT:[5,8,13,26],MRK:[11,14],LUK:[9,19,22],JHN:[13,18],ACT:[13,21],ROM:[9,12],'1CO':[7,12,15],HEB:[11],REV:[4,12,21]};
  MAJ = BOOKS.map(b=>new Set(MAJOR[b[0]]||[]));
  PSA=ID.PSA; PRO=ID.PRO;
  MSS = MS.map(bk=>bk.map(ch=>new Set(ch)));
  // Chapter divisions that cut a passage in two: the real break is after the verse given, not at the chapter end
  FIXS=new Map();WEAK=new Set();
  for(const [bk,c,v,wc] of [['GEN',2,3,1],['ISA',52,12,52],['MRK',9,1,8],['1CO',11,1,10],['2CO',7,1,6],['EPH',5,2,4],['PHP',4,1,3],['COL',4,1,3]]){FIXS.set(ID[bk]+':'+c+':'+v,1);WEAK.add(ID[bk]+':'+wc)}
  // a chapter that ends mid-sentence (e.g. Deut 31:30 introduces the song in ch. 32): offer the last clean break before it
  BOOKS.forEach((_,b)=>{for(let c=1;c<NCH(b);c++){const n=NV(b,c);if(!MSS[b][c-1].has(n))continue;WEAK.add(b+':'+c);
    for(let v=n-1;v>=1;v--)if(!MSS[b][c-1].has(v)&&(PS[b][c-1].has(v+1)||HM[b][c-1][v+1])){FIXS.set(b+':'+c+':'+v,1);break}}});
  CHRONO = parseChrono(CHRONO_SRC);
  parseStories();
}


// Story plans for children: each line is "BOOK chapter:verse-chapter:verse|title". A story is never split.
const STORY_SRC={
kids:`GEN 1:1-2:3|God makes the world
GEN 2:4-25|Adam and Eve in the garden
GEN 3:1-24|The first sin
GEN 4:1-16|Cain and Abel
GEN 6:9-7:24|Noah builds the ark
GEN 8:1-9:17|The rainbow promise
GEN 11:1-9|The tower of Babel
GEN 12:1-9|God calls Abram
GEN 18:1-15|A promise to Abraham and Sarah
GEN 21:1-7|Baby Isaac is born
GEN 22:1-19|Abraham trusts God
GEN 25:19-34|Jacob and Esau
GEN 28:10-22|Jacob’s dream of a stairway
GEN 37:1-36|Joseph’s special coat
GEN 39:1-23|Joseph stays faithful
GEN 41:1-40|Joseph explains Pharaoh’s dreams
GEN 45:1-15|Joseph forgives his brothers
EXO 2:1-10|Baby Moses in a basket
EXO 3:1-15|The burning bush
EXO 12:29-42|God sets His people free
EXO 14:10-31|Walking through the sea
EXO 16:11-31|Bread from heaven
EXO 17:1-7|Water from the rock
EXO 20:1-17|The Ten Commandments
NUM 13:25-14:9|The twelve spies
NUM 22:21-35|Balaam’s talking donkey
JOS 2:1-24|Rahab helps the spies
JOS 6:1-27|The walls of Jericho
JDG 6:11-24|God calls Gideon
JDG 7:1-22|Gideon’s small army
JDG 16:15-30|Samson’s strength
RUT 1:6-22|Ruth stays with Naomi
1SA 1:9-28|Hannah prays for a baby
1SA 3:1-21|God calls Samuel
1SA 16:1-13|David is chosen
1SA 17:32-50|David and Goliath
1SA 18:1-16|David and Jonathan
1SA 24:1-22|David spares King Saul
2SA 9:1-13|David’s kindness
1KI 3:5-28|Solomon asks for wisdom
1KI 17:1-16|Elijah is fed by ravens
1KI 18:20-39|Fire from heaven
2KI 2:1-12|Elijah goes up to heaven
2KI 4:8-37|Elisha and the boy who lived again
2KI 5:1-14|Naaman is healed
2KI 22:1-13|King Josiah finds God’s Book
NEH 2:11-20|Nehemiah rebuilds the wall
EST 2:5-18|Esther becomes queen
EST 4:1-17|Brave Queen Esther
DAN 1:1-21|Daniel and his friends
DAN 3:13-30|The fiery furnace
DAN 6:1-23|Daniel in the lions’ den
JON 1:1-2:10|Jonah and the big fish
JON 3:1-10|God shows mercy to Nineveh
PSA 23|The Lord is my shepherd
LUK 1:26-38|An angel visits Mary
LUK 2:1-20|Jesus is born
MAT 2:1-12|Wise men visit Jesus
LUK 2:41-52|Boy Jesus in the temple
MAT 3:13-17|Jesus is baptized
MAT 4:1-11|Jesus says no to the devil
LUK 5:1-11|Jesus calls fishermen
JHN 2:1-11|Water into wine
MRK 2:1-12|Friends who would not give up
MAT 5:1-16|Happy are those who follow Jesus
MAT 6:5-15|Jesus teaches us to pray
MAT 7:24-29|The wise and foolish builders
MRK 4:35-41|Jesus calms the storm
MRK 5:21-43|Jesus heals Jairus’s daughter
JHN 6:1-15|Lunch for five thousand
MAT 14:22-33|Jesus walks on water
LUK 10:25-37|The good Samaritan
LUK 10:38-42|Mary and Martha
LUK 15:1-10|The lost sheep and the lost coin
LUK 15:11-32|The lost son comes home
MRK 10:13-16|Jesus welcomes children
LUK 17:11-19|Ten men healed, one says thank you
LUK 19:1-10|Zacchaeus climbs a tree
JHN 11:17-44|Lazarus lives again
MRK 10:46-52|Blind Bartimaeus sees
LUK 19:28-40|Jesus rides into Jerusalem
JHN 13:1-17|Jesus washes His friends’ feet
LUK 22:7-20|The Last Supper
LUK 23:33-49|Jesus dies on the cross
LUK 24:1-12|Jesus is alive!
JHN 20:24-29|Thomas believes
JHN 21:1-14|Breakfast by the sea
ACT 1:1-11|Jesus goes up to heaven
ACT 2:1-13|The Holy Spirit comes
ACT 3:1-10|A man walks and leaps
ACT 9:1-19|Saul meets Jesus
ACT 12:1-17|Peter escapes from prison
ACT 16:16-34|Singing in prison
ACT 27:27-44|Shipwrecked but safe
REV 21:1-7|God makes everything new`,
kidjesus:`LUK 1:26-38|An angel visits Mary
MAT 1:18-25|Joseph’s dream
LUK 2:1-7|Jesus is born
LUK 2:8-20|Shepherds hear the good news
MAT 2:1-12|Wise men follow the star
LUK 2:41-52|Boy Jesus in the temple
MAT 3:13-17|Jesus is baptized
MAT 4:1-11|Jesus says no to the devil
LUK 5:1-11|Jesus calls fishermen
JHN 2:1-11|Water into wine
MRK 2:1-12|Friends who would not give up
LUK 6:27-36|Love even your enemies
MAT 6:5-15|Jesus teaches us to pray
MAT 6:25-34|Don’t worry, God cares for you
MAT 7:24-29|The wise and foolish builders
MRK 4:35-41|Jesus calms the storm
MRK 5:21-43|Jesus heals Jairus’s daughter
JHN 6:1-15|Lunch for five thousand
MAT 14:22-33|Jesus walks on water
LUK 10:25-37|The good Samaritan
LUK 10:38-42|Mary and Martha
LUK 15:1-7|The lost sheep
LUK 15:11-32|The lost son comes home
MRK 10:13-16|Jesus welcomes children
LUK 17:11-19|Ten men healed, one says thank you
MRK 10:46-52|Blind Bartimaeus sees
LUK 19:1-10|Zacchaeus climbs a tree
JHN 10:11-18|Jesus the Good Shepherd
JHN 11:17-44|Lazarus lives again
LUK 19:28-40|Jesus rides into Jerusalem
MRK 12:41-44|A poor widow’s big gift
JHN 13:1-17|Jesus washes His friends’ feet
LUK 22:7-20|The Last Supper
MAT 26:36-46|Jesus prays in the garden
LUK 23:33-49|Jesus dies on the cross
LUK 24:1-12|Jesus is alive!
LUK 24:13-35|Walking to Emmaus
JHN 21:1-14|Breakfast by the sea
MAT 28:16-20|Go and tell everyone
ACT 1:1-11|Jesus goes up to heaven`,
preteen:`GEN 1|In the beginning
GEN 2|Made for God and each other
GEN 3|Sin enters the world
GEN 4:1-16|The first brothers
GEN 6:9-22|Noah walks with God
GEN 7|The flood
GEN 8:1-9:17|A new start and a rainbow
GEN 11:1-9|Babel’s tower
GEN 12:1-9|Abram’s big step of faith
GEN 15|God’s covenant with Abram
GEN 18:1-15|Is anything too hard for the Lord?
GEN 21:1-21|Isaac and Ishmael
GEN 22:1-19|The test on the mountain
GEN 25:19-34|Twins and a bowl of stew
GEN 27:1-40|The stolen blessing
GEN 28:10-22|Jacob’s ladder
GEN 32:22-32|Jacob wrestles with God
GEN 37|Joseph sold by his brothers
GEN 39|Faithful in Potiphar’s house
GEN 40|Dreams in prison
GEN 41:1-40|From prison to palace
GEN 45:1-15|“God sent me ahead of you”
GEN 50:15-21|God meant it for good
EXO 1:6-22|Slaves in Egypt
EXO 2:1-10|Saved from the river
EXO 2:11-25|Moses runs away
EXO 3|I AM WHO I AM
EXO 4:1-17|“Who am I?”
EXO 7:14-25|The first plague
EXO 12:1-14|The Passover lamb
EXO 12:29-42|Out of Egypt
EXO 14|The sea opens
EXO 15:1-21|A song of victory
EXO 16:11-31|Manna in the desert
EXO 17:8-16|Hands held up
EXO 20:1-21|Ten Commandments
EXO 32:1-20|The golden calf
NUM 13:17-33|Giants in the land
NUM 14:1-25|Forty years of wandering
NUM 21:4-9|The bronze snake
DEU 6:1-9|Love God with all your heart
DEU 30:11-20|Choose life
JOS 1|Be strong and courageous
JOS 3|Crossing the Jordan
JOS 6|Jericho falls
JOS 24:14-28|As for me and my house
JDG 2:6-19|A cycle of forgetting
JDG 4|Deborah leads Israel
JDG 6:11-40|Gideon and the fleece
JDG 7|Three hundred with trumpets
JDG 16:4-31|Samson’s last victory
RUT 1|Where you go, I will go
RUT 2|Kindness in the fields
RUT 4:13-22|A family line to David
1SA 3|“Speak, for your servant is listening”
1SA 8|Israel asks for a king
1SA 16|God looks at the heart
1SA 17:1-25|A giant’s challenge
1SA 17:26-58|The battle is the Lord’s
1SA 20|True friendship
1SA 24|David spares Saul
2SA 5:1-12|David becomes king
2SA 7:1-17|A forever kingdom
2SA 11|David’s great sin
2SA 12:1-14|“You are the man!”
PSA 51|Create in me a clean heart
1KI 3|Solomon’s wisdom
1KI 12:1-20|A kingdom splits in two
1KI 17|Elijah and the widow
1KI 18:16-46|Showdown on Mount Carmel
1KI 19|A gentle whisper
2KI 2:1-18|Elijah’s chariot of fire
2KI 5:1-14|Naaman washes in the Jordan
2KI 22|The lost Book is found
2KI 25:1-21|Jerusalem falls
JER 29:1-14|Plans to give you hope
DAN 1|Daniel’s choice
DAN 3|Not bowing down
DAN 5|Writing on the wall
DAN 6|The lions’ den
EZR 1|Going home
NEH 2|Nehemiah’s prayer and plan
NEH 8:1-12|Reading God’s Law together
EST 4|For such a time as this
EST 7|Haman’s plot fails
JON 1|Running from God
JON 2|Prayer from inside the fish
JON 3|A city turns to God
JON 4|God’s great mercy
PSA 1|Two paths
PSA 8|How majestic is Your name
PSA 19|The heavens declare
PSA 23|My shepherd
PSA 103|Bless the Lord, my soul
PSA 139|You know me completely
PRO 3:1-18|Trust in the Lord
JOB 38:1-21|God answers Job
ECC 3:1-15|A time for everything
ISA 6|Here am I, send me
ISA 9:1-7|A child is born
ISA 40:21-31|Wings like eagles
ISA 53|The suffering servant
MIC 6:1-8|What God asks of you
LUK 1:26-56|Mary’s song
LUK 2:1-21|Good news of great joy
MAT 2|The wise men and the escape
LUK 2:41-52|In My Father’s house
MAT 3|John the Baptist
MAT 4:1-22|Tempted, then calling disciples
JHN 2:1-11|The first sign
JHN 3:1-21|Born again
JHN 4:1-42|The woman at the well
MAT 5:1-20|The Sermon on the Mount
MAT 6:5-34|Prayer and worry
MAT 7:7-29|Ask, seek, knock
MRK 2:1-12|Through the roof
MRK 4:1-20|The sower
MRK 4:35-41|Even the wind obeys Him
MRK 5:21-43|Two healings
JHN 6:1-21|Bread for thousands
MAT 16:13-28|Who do you say I am?
MRK 9:2-13|Shining on the mountain
LUK 10:25-42|Neighbours and friends
LUK 15|Lost and found
LUK 19:1-10|Zacchaeus
JHN 10:1-18|The Good Shepherd
JHN 11:1-44|The resurrection and the life
MAT 21:1-17|The King on a donkey
JHN 13:1-17|The servant King
JHN 14:1-14|The way, the truth and the life
JHN 15:1-17|The vine and the branches
MAT 26:17-46|The Last Supper and Gethsemane
MAT 26:47-75|Arrested and denied
MAT 27:11-31|Before Pilate
MAT 27:32-66|The cross
MAT 28|He has risen!
LUK 24:13-35|The road to Emmaus
JHN 21:1-19|Peter is restored
ACT 1:1-11|Witnesses to the ends of the earth
ACT 2:1-13|The Spirit comes
ACT 2:36-47|The first church
ACT 3|Healing at the gate
ACT 7:54-8:3|Stephen stands firm
ACT 8:26-40|The Ethiopian’s question
ACT 9:1-31|Saul becomes Paul
ACT 10:1-48|Good news for everyone
ACT 12:1-19|Prayer and a prison escape
ACT 16:16-40|Earthquake at midnight
ACT 27:13-44|Storm at sea
ROM 8:28-39|Nothing can separate us
1CO 13|The love chapter
GAL 5:16-26|Fruit of the Spirit
EPH 6:10-20|The armour of God
PHP 4:4-13|Content in all things
COL 3:1-17|New life in Christ
1TH 4:13-18|Hope for the future
HEB 11:1-16|Heroes of faith
HEB 12:1-3|Run the race
JAS 1:2-27|Hearers and doers
JAS 3|Taming the tongue
1PE 5:6-11|Cast your cares on Him
1JN 4:7-21|God is love
REV 21:1-8|All things new
REV 22|Come, Lord Jesus`,
preluke:`LUK 1:1-38|
LUK 1:39-80|
LUK 2|
LUK 3|
LUK 4|
LUK 5|
LUK 6|
LUK 7|
LUK 8|
LUK 9|
LUK 10|
LUK 11|
LUK 12|
LUK 13|
LUK 14|
LUK 15|
LUK 16|
LUK 17|
LUK 18|
LUK 19|
LUK 20|
LUK 21|
LUK 22|
LUK 23|
LUK 24|
ACT 1|
ACT 2|
ACT 3|
ACT 4|
ACT 5|
ACT 6|
ACT 7|
ACT 8|
ACT 9|
ACT 10|
ACT 11|
ACT 12|
ACT 13|
ACT 14|
ACT 15|
ACT 16|
ACT 17|
ACT 18|
ACT 19|
ACT 20|
ACT 21:1-26|
ACT 21:27-22:30|
ACT 23|
ACT 24|
ACT 25|
ACT 26|
ACT 27|
ACT 28|`,
preprov:`PRO 1|
PRO 2|
PRO 3|
PRO 4|
PRO 5|
PRO 6|
PRO 7|
PRO 8|
PRO 9|
PRO 10|
PRO 11|
PRO 12|
PRO 13|
PRO 14|
PRO 15|
PRO 16|
PRO 17|
PRO 18|
PRO 19|
PRO 20|
PRO 21|
PRO 22|
PRO 23|
PRO 24|
PRO 25|
PRO 26|
PRO 27|
PRO 28|
PRO 29|
PRO 30|
PRO 31|`};
let STORY={}, STORYN={};
function parseStories(){
  for(const k in STORY_SRC){
    STORY[k]=STORY_SRC[k].split('\n').map(l=>{const [ref,t]=l.split('|');const m=ref.match(/^(\w+) (\d+)(?::(\d+))?(?:-(\d+)(?::(\d+))?)?$/);
      const b=ID[m[1]],c1=+m[2];let v1,c2,v2;
      if(m[3]===undefined){v1=1;c2=m[4]?+m[4]:c1;v2=NV(b,c2)}else{v1=+m[3];if(m[5]){c2=+m[4];v2=+m[5]}else{c2=c1;v2=+m[4]}}
      return {p:[b,c1,v1,c2,v2],t}});
    STORYN[k]=STORY[k].length;
  }
}
const isStory=s=>!!(s&&STORY_SRC[s.style]);
const cmpV=(c1,v1,c2,v2)=>c1-c2||v1-v2;
// cut passages into whole stories (used when building and re-planning a story plan)
function storyUnits(ps,style){
  const out=[];
  for(const [b,c1,v1,c2,v2] of ps){
    const inside=STORY[style].filter(x=>x.p[0]===b&&cmpV(x.p[1],x.p[2],c1,v1)>=0&&cmpV(x.p[3],x.p[4],c2,v2)<=0);
    if(!inside.length){out.push({b,c:c1,a:v1,z:v2,w:passageWords([[b,c1,v1,c2,v2]]),k:1,seg:[b,c1,v1,c2,v2]});continue}
    for(const x of inside){const [B,C1,V1,C2,V2]=x.p;out.push({b:B,c:C1,a:V1,z:V2,w:passageWords([x.p]),k:1,seg:x.p})}
  }
  return out;
}
function storyTitles(r,style){
  const L=STORY[style];if(!L)return [];const out=[];
  for(const [b,c1,v1,c2,v2] of segsOf(r))for(const x of L){const p=x.p;if(p[0]===b&&cmpV(p[1],p[2],c1,v1)>=0&&cmpV(p[3],p[4],c2,v2)<=0&&!out.includes(x.t))out.push(x.t)}
  return out;
}

// Approximate chronological order (chapter level). Psalms placed with the events they are linked to.
const CHRONO_SRC = `GEN 1-11|JOB 1-42|GEN 12-50|EXO 1-40|LEV 1-27|NUM 1-36|DEU 1-34|PSA 90|JOS 1-24|JDG 1-21|RUT 1-4|1SA 1-20|PSA 11,59|1SA 21-24|PSA 7,27,31,34,52,56,120,140,141,142|1SA 25-27|PSA 17,35,54,63|1SA 28-31|PSA 18|1CH 1-10|2SA 1-4|PSA 6,8,9,10,14,16,19,21|1CH 11-12|PSA 43,44,45,49,84,85,87|2SA 5|1CH 13-16|PSA 1,2,15,22,23,24,47,68,89,96,100,101,105,132|2SA 6-7|1CH 17|PSA 25,29,33,36,39|2SA 8-9|1CH 18|PSA 50,53,60,75|2SA 10|1CH 19|PSA 20,65,66,67,69,70|2SA 11-12|1CH 20|PSA 32,51,86,122|2SA 13-15|PSA 3,4,12,13,28,55|2SA 16-18|PSA 26,40,58,61,62,64|2SA 19-21|PSA 5,38,41,42|2SA 22-23|PSA 57|2SA 24|1CH 21-22|PSA 30|PSA 108,109,110|1CH 23-27|PSA 131,138,139,143,144,145|1CH 28-29|PSA 127|1KI 1-2|PSA 37,71,94|1KI 3-4|2CH 1|PSA 72|SNG 1-8|PRO 1-24|1KI 5-8|2CH 2-7|PSA 134,136,146,147,148,149,150|1KI 9-11|2CH 8-9|PRO 25-31|ECC 1-12|1KI 12-14|2CH 10-12|1KI 15|2CH 13-16|1KI 16-22|2CH 17-20|2KI 1-8|2CH 21-22|OBA 1|PSA 82,83|2KI 9-12|2CH 23-24|JOL 1-3|2KI 13-14|2CH 25|JON 1-4|2CH 26|AMO 1-9|2KI 15|ISA 1-6|HOS 1-14|2CH 27|ISA 7-12|MIC 1-7|2CH 28|2KI 16-17|ISA 13-27|2KI 18|2CH 29-31|PSA 48|2KI 19|PSA 46,80,135|ISA 28-39|2KI 20|2CH 32|ISA 40-66|2KI 21|2CH 33|NAM 1-3|2KI 22-23|2CH 34-35|ZEP 1-3|JER 1-23|HAB 1-3|JER 24-39|2KI 24-25|2CH 36|JER 40-52|LAM 1-5|PSA 74,79,137|EZK 1-48|DAN 1-12|EZR 1-6|PSA 126|HAG 1-2|ZEC 1-14|PSA 113,114,115,116,117,118,119|EST 1-10|EZR 7-10|NEH 1-13|PSA 1-150|MAL 1-4|LUK 1-2|MAT 1-2|MRK 1|MAT 3-4|LUK 3-4|JHN 1-4|MRK 2-3|MAT 5-7|LUK 5-6|MAT 8-13|LUK 7-8|MRK 4-6|JHN 5-6|MAT 14-18|MRK 7-9|LUK 9-18|JHN 7-11|MAT 19-20|MRK 10|LUK 19|MAT 21-25|MRK 11-13|LUK 20-21|JHN 12-17|MAT 26-28|MRK 14-16|LUK 22-24|JHN 18-21|ACT 1-14|JAS 1-5|ACT 15|GAL 1-6|ACT 16-18|1TH 1-5|2TH 1-3|ACT 19|1CO 1-16|2CO 1-13|ACT 20|ROM 1-16|ACT 21-28|EPH 1-6|PHP 1-4|COL 1-4|PHM 1|1TI 1-6|TIT 1-3|1PE 1-5|2TI 1-4|2PE 1-3|HEB 1-13|JUD 1|1JN 1-5|2JN 1|3JN 1|REV 1-22`;
// "PSA 1-150" near the end is a catch-all: chapters already placed are skipped, the rest land there.
function parseChrono(src){
  const seen=new Set(), out=[];
  for(const part of src.split('|')){
    const [bk,rest]=part.trim().split(' '); const b=ID[bk];
    for(const r of rest.split(',')){
      const [a,z]=r.split('-').map(Number);
      for(let c=a;c<=(z||a);c++){const k=b*1000+c; if(seen.has(k))continue; seen.add(k); out.push([b,c]);}
    }
  }
  // anything missed goes at the end in canonical order
  for(let b=0;b<66;b++)for(let c=1;c<=NCH(b);c++)if(!seen.has(b*1000+c))out.push([b,c]);
  return out;
}

const aphor=(b,c)=> b===PRO && c>=10 && c<=29;
function brkAfter(b,c,v){
  if(FIXS.has(b+':'+c+':'+v)) return 0.85;
  if(v>=NV(b,c)){
    if(c>=NCH(b)) return 1;
    if(MSS[b][c-1].has(v)) return -0.6;
    if(WEAK.has(b+':'+c)) return 0.2;
    if(b===PSA) return 0.8;
    return MAJ[b].has(c+1)?0.85:0.6;
  }
  if(MSS[b][c-1].has(v)) return -1;
  const h=HM[b][c-1][v+1];
  if(h) return h[1]===1?0.38:0.3;
  if(PS[b][c-1].has(v+1)) return aphor(b,c)?0.24:0.14;
  return aphor(b,c)?0.12:0;
}
function mkUnit(b,c,a,z){return {b,c,a,z,w:WDS(b,c,a,z),k:brkAfter(b,c,z)}}
function splitPiece(b,c,a,z,thr,out,lvl){
  if(WDS(b,c,a,z)<=thr||a===z){out.push(mkUnit(b,c,a,z));return}
  // Psalm 119: its 22 eight-verse stanzas are the smallest piece, never cut further
  if(b===PSA&&c===119&&lvl>0){out.push(mkUnit(b,c,a,z));return}
  for(let L=lvl;L<3;L++){
    const pts=[];
    for(let s=a+1;s<=z;s++) if(!MSS[b][c-1].has(s-1)&&(L===0?HM[b][c-1][s]:L===1?(PS[b][c-1].has(s)||HM[b][c-1][s]):true)) pts.push(s);
    if(pts.length){let st=a;for(const s of pts){splitPiece(b,c,st,s-1,thr,out,L+1);st=s}splitPiece(b,c,st,z,thr,out,L+1);return}
  }
  out.push(mkUnit(b,c,a,z));
}
// passages: [b,c1,v1,c2,v2]
function mergePassages(ps){
  const out=[];
  for(const p of ps){
    const q=out[out.length-1];
    if(q&&q[0]===p[0]){
      const nextC = q[4]>=NV(q[0],q[3]) ? q[3]+1 : q[3], nextV = q[4]>=NV(q[0],q[3]) ? 1 : q[4]+1;
      if(p[1]===nextC&&p[2]===nextV){q[3]=p[3];q[4]=p[4];continue}
    }
    out.push(p.slice());
  }
  return out;
}
function buildUnits(passages,thr){
  const units=[];
  for(const [b,c1,v1,c2,v2] of mergePassages(passages)){
    for(let c=c1;c<=c2;c++){
      let a=c===c1?v1:1; const z=c===c2?v2:NV(b,c);
      for(let v=a;v<z;v++)if(FIXS.has(b+':'+c+':'+v)){splitPiece(b,c,a,v,thr,units,0);a=v+1}
      splitPiece(b,c,a,z,thr,units,0);
    }
    const u=units[units.length-1]; if(u) u.k=Math.max(u.k,0.75);
  }
  return units;
}
function passageWords(ps){let w=0;for(const [b,c1,v1,c2,v2] of ps)for(let c=c1;c<=c2;c++)w+=WDS(b,c,c===c1?v1:1,c===c2?v2:NV(b,c));return w}

// DP partition of units into D consecutive groups, matching per-day targets, preferring good stopping points
function partition(units,T,lam){
  const U=units.length,D=T.length,S=U+1;
  const P=new Float64Array(S);for(let i=0;i<U;i++)P[i+1]=P[i]+(units[i].pw||units[i].w);
  let prev=new Float64Array(S).fill(Infinity),cur=new Float64Array(S);prev[0]=0;
  const back=new Uint16Array(D*S);
  for(let d=1;d<=D;d++){
    cur.fill(Infinity);const t=Math.max(T[d-1],1),maxW=2.6*t+1,lo=d,hi=U-(D-d),base=(d-1)*S;
    for(let i=lo;i<=hi;i++){
      const kp=lam*(1-units[i-1].k);let best=Infinity,bj=-1;
      for(let j=i-1;j>=d-1;j--){
        const W=P[i]-P[j]; if(j<i-1&&(W>maxW||units[j].force))break;
        const pv=prev[j]; if(pv===Infinity)continue;
        const dv=(W-t)/t, c=pv+dv*dv+kp;
        if(c<best){best=c;bj=j}
      }
      cur[i]=best;back[base+i]=bj<0?0:i-bj;
    }
    const tmp=prev;prev=cur;cur=tmp;
  }
  const g=new Array(D);let i=U;
  for(let d=D;d>=1;d--){const L=back[(d-1)*S+i]||1;g[d-1]=[i-L,i];i-=L}
  return g;
}
// units fewer than days: spread them out, leaving some days empty
function spread(U,D){const g=[];let k=0;for(let d=0;d<D;d++){const e=Math.round((d+1)*U/D);g.push([k,e]);k=e}return g}

function splitTrack(passages,T,lam=0.35){
  const total=passageWords(passages),D=T.length; if(!total||!D) return {units:[],groups:T.map(()=>[0,0])};
  if(splitTrack.story){const units=storyUnits(passages,splitTrack.story),avg=units.reduce((a,u)=>a+u.w,0)/(units.length||1);for(const u of units)u.pw=0.35*u.w+0.65*avg;return {units,groups:units.length>=D?partition(units,T,0.35):spread(units.length,D)}}

  let thr=0.7*Math.min(...T.filter(x=>x>0)), units;
  for(let n=0;n<12;n++){units=buildUnits(passages,thr); if(units.length>=D*1.15||thr<5)break; thr/=2}
  if(total/D<5000){
    // Psalm 119 never fills one day: cut it at its midpoint (v. 88 | 89) and forbid joining the halves
    const i=units.findIndex(u=>u.b===PSA&&u.c===119&&u.a===1&&u.z===176);
    if(i>=0)units.splice(i,1,mkUnit(PSA,119,1,88),mkUnit(PSA,119,89,176));
    for(const u of units)if(u.b===PSA&&u.c===119&&u.z===88){u.force=true;u.k=Math.max(u.k,0.7)}
  }
  // small daily streams (a Psalm, a few Proverbs): a complete unit matters more than equal length
  if(total/D<400) lam=Math.max(lam,0.9);
  const groups = units.length>=D ? partition(units,T,lam) : spread(units.length,D);
  return {units,groups};
}
function unitsToReading(t,us){
  const segs=[];let w=0;
  for(const u of us){
    w+=u.w;
    if(u.seg){const s=segs[segs.length-1],[b,c1,v1,c2,v2]=u.seg;
      if(s&&s[0]===b&&((c1===s[3]&&v1===s[4]+1)||(c1===s[3]+1&&v1===1&&s[4]>=NV(b,s[3])))){s[3]=c2;s[4]=v2}else segs.push([b,c1,v1,c2,v2]);continue}const s=segs[segs.length-1];
    if(s&&s[0]===u.b){
      const endC=s[3],endV=s[4],contig=(u.c===endC&&u.a===endV+1)||(u.c===endC+1&&u.a===1&&endV>=NV(s[0],endC));
      if(contig){s[3]=u.c;s[4]=u.z;continue}
    }
    segs.push([u.b,u.c,u.a,u.c,u.z]);
  }
  return [t,w].concat(...segs);
}

// ---- books, orders, tracks ----
const range=(a,z)=>Array.from({length:z-a+1},(_,i)=>a+i);
const whole=b=>[b,1,1,NCH(b),NV(b,NCH(b))];
function canon(list,sel){return list.filter(b=>sel.has(b)).map(whole)}
function chronoPassages(sel){return CHRONO.filter(([b])=>sel.has(b)).map(([b,c])=>[b,c,1,c,NV(b,c)])}
function tracksFor(s){
  if(isStory(s)) return [{n:'Reading',p:STORY[s.style].map(x=>x.p.slice())}];
  const sel=new Set(s.books), all=range(0,65);
  const daily=s.style==='mix'?[s.mixPs,s.mixPr]:s.style==='mcheyne'?[false,false]:[s.dPs,s.dPr];
  const psT=!!daily[0]&&sel.has(PSA), prT=!!daily[1]&&sel.has(PRO);
  // books read in their own daily stream never appear again in the main reading
  const ex=b=>!(psT&&b===PSA)&&!(prT&&b===PRO);
  const extra=[psT&&{n:'Psalms',p:[whole(PSA)]},prT&&{n:'Proverbs',p:[whole(PRO)],cyc:s.prMode==='chapter'}].filter(Boolean);
  const main=n=>extra.length?'Main reading':n;
  if(s.style==='chrono') return [{n:main('Reading'),p:chronoPassages(sel).filter(([b])=>ex(b))},...extra].filter(t=>t.p.length);
  if(s.style==='mix'){
    return [{n:'Old Testament',p:canon(all.filter(b=>b<39&&ex(b)),sel)},{n:'New Testament',p:canon(range(39,65),sel)},...extra].filter(t=>t.p.length);
  }
  if(s.style==='mcheyne'){
    return [{n:'Family · Old Testament',p:canon(range(0,13),sel)},{n:'Family · New Testament',p:canon(range(39,65),sel)},
      {n:'Private · Old Testament',p:canon(range(14,38),sel)},{n:'Private · NT & Psalms',p:canon([...range(43,65),...range(39,42),PSA],sel)}].filter(t=>t.p.length);
  }
  return [{n:main('Reading'),p:canon(all.filter(ex),sel)},...extra].filter(t=>t.p.length);
}
// ---- dates (day numbers, UTC-safe) ----
const DAY=864e5;
const dnOf=(y,m,d)=>Math.round(Date.UTC(y,m,d)/DAY);
const todayDn=()=>{const n=new Date();return dnOf(n.getFullYear(),n.getMonth(),n.getDate())};
const dow=dn=>((dn%7)+11)%7; // 0=Sun
const isoOf=dn=>new Date(dn*DAY).toISOString().slice(0,10);
const dnFromIso=s=>{const [y,m,d]=s.split('-').map(Number);return dnOf(y,m-1,d)};
const isWE=dn=>{const w=dow(dn);return w===0||w===6};

function dayWeight(s,dn){
  if(!s.dow[dow(dn)]) return 0;
  if(s.pace==='minutes') return isWE(dn)?s.minWe:s.minWk;
  return isWE(dn)?s.weLoad:1;
}
// Proverbs "a chapter a day": the chapter matches the date (Proverbs 14 on the 14th);
// on the last day of a shorter month the remaining chapters are read too, so all 31 come every month
function proverbsByDate(dn){const d=new Date(dn*DAY),dom=d.getUTCDate(),last=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate();return [dom,dom===last?31:dom]}
function cycReading(ti,dn){const [a,z]=proverbsByDate(dn),n=NV(PRO,z);return [ti,passageWords([[PRO,a,1,z,n]]),PRO,a,1,z,n]}
const isCyc=(s,name)=>name==='Proverbs'&&s.prMode==='chapter'&&(s.style==='mix'?!!s.mixPr:s.style!=='mcheyne'&&!!s.dPr);
function readingDays(s,totalWords,fixedPerDay=0){
  const days=[],wts=[];
  if(s.pace==='minutes'){
    let cap=0;
    for(let dn=s.start;dn<s.start+3653&&cap<totalWords;dn++){const w=dayWeight(s,dn);if(w>0){days.push(dn);wts.push(w);cap+=Math.max(0,w*s.wpm-fixedPerDay)}}
  } else {
    for(let dn=s.start;dn<s.start+s.span;dn++){const w=dayWeight(s,dn);if(w>0){days.push(dn);wts.push(w)}}
  }
  return {days,wts};
}

function buildPortions(tracks,days,wts){
  const sumW=wts.reduce((a,b)=>a+b,0);
  const per=tracks.map((tr,ti)=>{
    if(tr.cyc)return {cyc:true};
    const tot=passageWords(tr.p), T=wts.map(w=>tot*w/sumW);
    return splitTrack(tr.p,T);
  });
  const portions=[];
  days.forEach((d,i)=>{
    const r=[];
    per.forEach((x,ti)=>{if(x.cyc){r.push(cycReading(ti,d));return}const [a,z]=x.groups[i]||[0,0]; if(z>a) r.push(unitsToReading(ti,x.units.slice(a,z)))});
    if(r.length) portions.push({d,r,x:r.map(()=>0)});
  });
  return portions;
}

// remove verses already read (keys "book:chapter:verse") from a passage list, keeping the rest in order
function subtractRead(ps,read){
  if(!read||!read.size)return ps;
  const out=[];
  for(const [b,c1,v1,c2,v2] of ps){
    let run=null;
    for(let c=c1;c<=c2;c++){const a=c===c1?v1:1,z=c===c2?v2:NV(b,c);
      for(let v=a;v<=z;v++){
        if(read.has(b+':'+c+':'+v)){if(run){out.push(run);run=null}}
        else if(run){run[3]=c;run[4]=v}else run=[b,c,v,c,v];
      }}
    if(run)out.push(run);
  }
  return out;
}
function generate(s,read){
  const tracks=tracksFor(s).map(t=>({n:t.n,cyc:!!t.cyc,p:t.cyc?t.p:subtractRead(t.p,read)})).filter(t=>t.p.length);
  if(read&&read.size&&!tracks.some(t=>!t.cyc)) return {error:'You have already read everything in these books.'};
  let total=tracks.reduce((a,t)=>a+(t.cyc?0:passageWords(t.p)),0);
  if(!total&&tracks.some(t=>t.cyc))total=1;
  if(!total) return {error:'Pick at least one book.'};
  if(!s.dow.some(Boolean)) return {error:'Pick at least one reading day.'};
  if(s.pace==='minutes'&&!(s.minWk>0||s.minWe>0)) return {error:'Set how many minutes you can read.'};
  const {days,wts}=readingDays(s,total,tracks.some(t=>t.cyc)?passageWords([whole(PRO)])/31:0);
  if(!days.length) return {error:'No reading days fall in that time span.'};
  splitTrack.story=isStory(s)?s.style:null;
  const portions=buildPortions(tracks,days,wts);
  splitTrack.story=null;
  total=portions.reduce((a,p)=>a+p.r.reduce((b,r)=>b+r[1],0),0);
  return {tracks:tracks.map(t=>t.n),portions,total};
}

// rebalance unread readings over reading days from `from` to `end`
function rebalance(plan,from,end){
  const s=plan.s, keep=[], pend=plan.tracks.map(()=>[]);
  for(const p of plan.portions){
    const kr=[],kx=[];
    p.r.forEach((r,i)=>{
      if(p.x[i]){kr.push(r);kx.push(p.x[i])}
      else if(!isCyc(s,plan.tracks[r[0]]))for(let k=2;k<r.length;k+=5)pend[r[0]].push(r.slice(k,k+5));
    });
    if(kr.length)keep.push({d:p.d,r:kr,x:kx});
  }
  const days=[],wts=[],skip=new Set(plan.skipped||[]);
  for(let dn=from;dn<=end;dn++){const w=dayWeight(s,dn);if(w>0&&!skip.has(dn)){days.push(dn);wts.push(w)}}
  if(!days.length) return false;
  const sumW=wts.reduce((a,b)=>a+b,0), nu=[];
  splitTrack.story=isStory(s)?s.style:null;
  const per=pend.map((ps,ti)=>{if(isCyc(s,plan.tracks[ti]))return {cyc:true};const tot=passageWords(ps);return tot?splitTrack(ps,wts.map(w=>tot*w/sumW)):null});
  splitTrack.story=null;
  days.forEach((d,i)=>{
    const r=[];
    per.forEach((x,ti)=>{if(!x)return;if(x.cyc){r.push(cycReading(ti,d));return}const [a,z]=x.groups[i]||[0,0];if(z>a)r.push(unitsToReading(ti,x.units.slice(a,z)))});
    if(r.length)nu.push({d,r,x:r.map(()=>0)});
  });
  plan.portions=keep.concat(nu).sort((a,b)=>a.d-b.d);
  return true;
}

// ---- labels ----
let ELANG='en';
const BOOKS_DE=["1. Mose", "2. Mose", "3. Mose", "4. Mose", "5. Mose", "Josua", "Richter", "Rut", "1. Samuel", "2. Samuel", "1. Könige", "2. Könige", "1. Chronik", "2. Chronik", "Esra", "Nehemia", "Ester", "Hiob", "Psalmen", "Sprüche", "Prediger", "Hoheslied", "Jesaja", "Jeremia", "Klagelieder", "Hesekiel", "Daniel", "Hosea", "Joel", "Amos", "Obadja", "Jona", "Micha", "Nahum", "Habakuk", "Zefanja", "Haggai", "Sacharja", "Maleachi", "Matthäus", "Markus", "Lukas", "Johannes", "Apostelgeschichte", "Römer", "1. Korinther", "2. Korinther", "Galater", "Epheser", "Philipper", "Kolosser", "1. Thessalonicher", "2. Thessalonicher", "1. Timotheus", "2. Timotheus", "Titus", "Philemon", "Hebräer", "Jakobus", "1. Petrus", "2. Petrus", "1. Johannes", "2. Johannes", "3. Johannes", "Judas", "Offenbarung"];
function setEngineLang(l){ELANG=l==='de'?'de':'en'}
function bookName(b,one){const n=ELANG==='de'?BOOKS_DE[b]:BOOKS[b][1];return one&&b===PSA?'Psalm':n}
function segRef(seg,link){
  const [b,c1,v1,c2,v2]=seg, full1=v1===1, full2=v2>=NV(b,c2), single=NCH(b)===1;
  const dash=link?'-':'–',cv=!link&&ELANG==='de'?',':':';
  if(single){ if(full1&&full2) return ''; return v1===v2?`1${cv}${v1}`:`1${cv}${v1}${dash}${v2}` }
  if(full1&&full2) return c1===c2?`${c1}`:`${c1}${dash}${c2}`;
  if(c1===c2) return v1===v2?`${c1}${cv}${v1}`:`${c1}${cv}${v1}${dash}${v2}`;
  if(!link&&full2) return `${c1}${cv}${v1}${dash}${c2}`;
  if(!link&&full1) return `${c1}${dash}${c2}${cv}${v2}`;
  return `${c1}${cv}${v1}${dash}${c2}${cv}${v2}`;
}
function segsOf(r){const s=[];for(let k=2;k<r.length;k+=5)s.push(r.slice(k,k+5));return s}
function readingLabel(r){
  const groups=[];
  for(const s of segsOf(r)){
    const g=groups[groups.length-1];
    if(g&&g.b===s[0])g.refs.push(segRef(s));else groups.push({b:s[0],refs:[segRef(s)],segs:[]});
    groups[groups.length-1].segs.push(s);
  }
  return groups.map(g=>{
    const one=g.segs.length===1&&g.segs[0][1]===g.segs[0][3];
    const refs=g.refs.filter(Boolean);
    return (bookName(g.b,one)+' '+refs.join(', ')).trim();
  }).join('; ');
}
function readingLinkQuery(r){return segsOf(r).map(s=>(BOOKS[s[0]][1]+' '+segRef(s,true)).trim()).join('; ')}
function readingHeads(r,max=3){
  const out=[];
  for(const [b,c1,v1,c2,v2] of segsOf(r))
    for(let c=c1;c<=c2;c++)for(const h of HD[b][c-1]){
      if(h[1]!==1&&b!==PSA)continue;
      const v=h[0]; if((c===c1&&v<v1)||(c===c2&&v>v2))continue;
      if(!out.includes(h[2]))out.push(h[2]);
    }
  return out.slice(0,max).concat(out.length>max?[`+${out.length-max} more`]:[]);
}
if(typeof module!=="undefined")module.exports={initEngine,generate,rebalance,readingLabel,readingHeads,readingLinkQuery,dnOf,isoOf,tracksFor,passageWords,storyTitles,isStory,STORY};
