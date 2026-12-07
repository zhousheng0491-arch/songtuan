#include "life.hpp"
namespace life {
static Pet p{};
constexpr U day=86400;
static U mix(U x) { x^=x>>16; x*=0x7feb352du; x^=x>>15; x*=0x846ca68bu; return x^(x>>16); }
void createPet(U seed,U generation) {
    p=Pet{}; p.schema=2; p.content=2; p.generation=generation?generation:1; p.seed=seed?seed:1;
}
U trait(U index){return mix(p.seed+index*2654435761u)%101;}
U favorite(){
    U best=0;
    for(U i=0;i<4;i++) if(p.scores[i] && (!best || p.scores[i]>p.scores[best-1])) best=i+1;
    return best;
}
static void advance(){
    if(!p.birth || p.stage<Young || p.stage>=Adult)return;
    const U ages[]={3,10,28}, fallback[]={7,21,42};
    U types=0;
    for(U i=0;i<4;i++)types+=(p.kinds>>i)&1;
    const U days=(p.high-p.birth)/day;
    while(p.stage<Adult){
    const U i=p.stage-Young;
    if((days>=ages[i] && types>=i+2) || (days>=fallback[i] && types)){
        ++p.stage;p.entered[p.stage]=p.high;
    }else break;
    }
}
static void append(Memory* ring,U capacity,U& count,U& head,Memory m){
    ring[head]=m;head=(head+1)%capacity;if(count<capacity)++count;
}
static void experience(U action,U now,U session){
    const U i=action-Care;

    p.mood=i+1;p.moodAt=p.high;
    if(!session || (p.high && (!now || now<p.high)))return;
    p.kinds|=1u<<i;
    if(!now)return; // Before the first clock, play counts once, without timed memory.
    if(p.lastAt[i] && now-p.lastAt[i]<600){
        for(U n=0;n<p.recentCount;n++){
            auto& m=p.recent[(p.recentNext+31-n)%32];
            if(m.action==action){if(m.count<65535)++m.count;break;}
        }
        return;
    }
    const Memory record{action,now,session,1};
    append(p.recent,32,p.recentCount,p.recentNext,record);
    if(!p.firstSession[i])p.firstSession[i]=session;
    if(p.firstSession[i]!=session)p.multiSession[i]=1;
    p.lastAt[i]=now;if(p.distinct[i]<65535)++p.distinct[i];
    if(p.distinct[i]==1 || (p.distinct[i]>=3 && p.multiSession[i])){
        append(p.remembered,16,p.keeps,p.keepNext,record);
    }
    if(p.distinct[i]>=3 && p.multiSession[i]){
        if(p.scores[i]<255)++p.scores[i];
        const U opposite=(i+2)%4;
        if(p.scores[opposite])--p.scores[opposite];
    }
}
U act(U action,U now,U session){
    if(p.sealed || action>Seal || (action==Seal && p.stage!=Adult))return 0;
    if(action==Hatch && p.stage!=Egg)return 0;
    if(action!=Hatch && action!=Watch && p.stage==Egg)return 0;
    // Natural age uses the full high-water clock. Only simulate transient mood
    // decay during the first day away; subsequent time is peaceful rest.
    if(now>p.high){
        const U gap=now-p.high;
        const U simulatedEnd=p.high+(gap>day?day:gap);
        if(p.mood && simulatedEnd-p.moodAt>=600)p.mood=0;
        p.high=now;
    }
    if(p.stage && !p.birth && now){p.birth=p.high;p.entered[Young]=p.high;}

    if(action==Hatch){p.stage=Young;p.birth=p.high;p.entered[Young]=p.high;}
    if(action>=Care && action<=Play)experience(action,now,session);
    if(action==Seal)p.sealed=1;
    if(now && now>=p.high)advance();
    return 1;
}
U nextEgg(U seed){
    if(!p.sealed || p.generation==0xffffffffu)return 0;
    createPet(seed,p.generation+1);return 1;
}
U sizePet(){return sizeof p;}
Pet* address(){return &p;}
U validPet(){
    if(p.schema!=2||p.content!=2||!p.seed||!p.generation||p.stage>Adult||
       p.sealed>1||(p.sealed&&p.stage!=Adult)||p.birth>p.high||p.mood>4||
       p.moodAt>p.high||p.kinds>15||p.recentCount>32||p.recentNext>=32||
       p.keeps>16||p.keepNext>=16)return 0;
    for(U i=0;i<4;i++)if(p.scores[i]>255||p.multiSession[i]>1||p.lastAt[i]>p.high||p.distinct[i]>65535)return 0;
    for(U i=0;i<5;i++)if(p.entered[i]>p.high||(i>p.stage&&p.entered[i]))return 0;
    for(U n=0;n<p.recentCount+p.keeps;n++){
        auto m=n<p.recentCount?p.recent[n]:p.remembered[n-p.recentCount];
        if(m.action<Care||m.action>Play||!m.session||!m.count||m.time>p.high)return 0;
    }
    return 1;
}
U digestPet(){
    const auto* bytes=reinterpret_cast<const unsigned char*>(&p);
    U h=2166136261u;for(U i=0;i<sizeof p;i++)h=(h^bytes[i])*16777619u;return h;
}
U migrateLegacy(const U* v,U now){
    // Ten G1 snapshot fields. The JS adapter keeps the complete source envelope.
    if(!v[0]||v[4]>v[1]||v[5]>v[3]||v[6]>2||v[7]>3||v[8]>1||
       (v[8]!=0)!=(v[7]!=0)||(v[8]&&!v[6])||v[9]!=(v[6]&&!v[8]?10u:5u))return 0;
    createPet(v[0],1);act(Hatch,now,1);
    for(U i=0;i<10;i++)p.legacy[i]=v[i];
    if(v[6])p.kinds|=4;
    return 1;
}
}extern "C" life::U* legacyBuffer(){static life::U words[10]{};return words;}
