// Platform provides elapsed monotonic milliseconds and normalized touch/tilt inputs.
// Only a completed round enters persistent memory. Leaving clears all in-flight input.
struct Round {
    U scene=0, target=0, progress=0, lastPulse=0, status=0;
    int lean=0;
    bool willing=false;
};
static Round roundState;
extern "C" {
U gameBegin(U scene){
    roundState={};
    if(scene<13 || scene>18 || !address()->stage || address()->sealed)return 0;
    auto& g=roundState;
    g.scene=scene;
    g.target=(trait(scene)+(scene==17?r.hides:0))%2;
    g.lean=g.target?2:-2;
    g.willing=likesPlay() || trait(scene)>40;
    return 1;
}
void gameLeave(){roundState={};}
U gameField(U i){
    const auto& g=roundState;
    switch(i){case 0:return g.scene;case 1:return g.target;case 2:return g.progress;
    case 3:return U(g.lean+3);case 4:return g.status;case 5:return g.willing;default:return 0;}
}
// result 1: feedback only; 2: completed. p is side/placement or a normalized lean.
U gameInput(U p,U elapsed){
    auto& g=roundState;
    if(!g.scene || g.status==2 || p>2)return 0;
    g.status=1;
    switch(g.scene){
    case 13:
        g.lean+=p?1:-1;
        if(g.lean>2 || g.lean< -2){g.lean=g.willing?(g.lean>0?1:-1):(g.lean>0?2:-2);break;}
        if(!g.lean)g.status=2;
        break;
    case 14:
        if(p==g.target || (g.willing && g.progress>0))g.status=2;
        else g.progress=1;
        break;
    case 15:
        if(p==g.target && elapsed%1800>=900 && elapsed%1800<=1640)g.status=2;
        break;
    case 16:
        if(p==g.progress){++g.progress;if(g.progress==3 || (g.progress==2 && g.willing))g.status=2;}
        break;
    case 17:
        if(p==g.target)g.status=2;else g.progress=1;
        break;
    case 18:{
        U beat=elapsed/800+1, phase=elapsed%800;
        if(phase<=280 && g.lastPulse!=beat){g.lastPulse=beat;if(++g.progress==3)g.status=2;}
        break;
    }}
    return g.status;
}
U gameCommit(U now,U session){
    auto& g=roundState;
    if(g.status!=2 || !act(g.scene==14?Explore:Play,now,session))return 0;
    if(g.scene==14)r.treasure=1;
    if(g.scene==16)r.built=1;
    if(g.scene==17)r.hides^=1;
    gameLeave();return 1;
}
U lifeField(U i){return i==0?address()->stage:i==1?address()->sealed:address()->generation;}
U newLife(U seed){if(!nextEgg(seed))return 0;r={};gameLeave();return 1;}
}
