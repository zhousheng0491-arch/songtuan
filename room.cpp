#include "life.hpp"
using namespace life;
namespace {
enum Scene : U {Home,Rest,Food,Groom,FreePlay,Layout,Window,Toys,Chest,Garden,Trail,Creek,Rain};
struct Room {
    U version=5, mat=0, supplies=3, toy=0, catalogue=3, shelf=0;
    U homeMemory=0, response=0, lastBrush=0, taste[2]{}, weather[2]{}, rest[2]{};
    U familiar=0, lastGarden=0, lastTrip=0, stone=0, homePose=0;
    U lastTaste=0,lastWeather=0,lastRest=0;
    U treasure=0,built=0,hides=0;
};
Room r;
struct Save { Pet pet; Room room; };
Save scratch;
bool likesPlay(){return favorite()==4 || favorite()==3 || (!favorite() && trait(3)>50);}
bool record(U now,U& last,U& count){
    if(!now || now<address()->high || (last && (now<=last || now-last<600)))return false;
    last=now;if(count<255)++count;return true;
}
}
extern "C" {
U roomSize(){return sizeof scratch;}
void* roomSave(){scratch={*address(),r};return &scratch;}
U roomLoad(){
    const Room& s=scratch.room;
    if(s.version!=5 || s.treasure>1 || s.built>1 || s.hides>1 || s.familiar>255 || s.lastGarden>scratch.pet.high || s.lastTrip>2 || s.stone>1 || (s.lastTrip==1 && (!(s.homeMemory&1) || (s.homePose!=17 && s.homePose!=25))) || (s.lastTrip==2 && (!(s.homeMemory&2) || (s.homePose!=26 && s.homePose!=27))) || (!s.lastTrip && s.homePose) || s.mat>1 || s.supplies>3 || s.toy>1 || s.catalogue!=(3u|(s.toy<<2)) ||
       (s.toy && s.supplies) || s.shelf>1 || s.homeMemory>3 || s.response>27 ||
       s.lastBrush>scratch.pet.high || s.lastRest>scratch.pet.high || s.lastTaste>scratch.pet.high || s.lastWeather>scratch.pet.high)return 0;
    Pet old=*address();*address()=scratch.pet;
    if(!validPet()){*address()=old;return 0;}
    r=s;return 1;
}
U roomField(U i){
    switch(i){case 0:return r.mat;case 1:return r.supplies;case 2:return r.toy;case 3:return r.shelf;
        case 4:return r.homeMemory;case 5:return r.response;case 6:return r.catalogue;case 7:return r.stone;case 8:return r.familiar;case 9:return r.treasure;case 10:return r.built;case 11:return r.hides;default:return 0;}
}
}
#include "games.inc"
extern "C" {
// Stable integration point for later homecomings. No route or reward is exposed by G3.
U rememberHome(U key){if(key<1 || key>2 || (r.homeMemory&key))return 0;r.homeMemory|=key;return 1;}
U idleChoice(){
    if(r.lastTrip)return r.homePose;
    if(r.homeMemory&2)return 2;
    if(r.homeMemory&1)return 17;
    if(likesPlay())return r.toy?14:8;
    return r.mat?2:1;
}
U roomAction(U scene,U option,U now,U session){
    if(scene<Rest || scene>Rain || option>1 || address()->sealed || !address()->stage)return 0;
    U event=Care, reply=0;
    switch(scene){
        case Rest: reply=r.mat?2:1; record(now,r.lastRest,r.rest[r.mat]);break;
        case Food:{
            bool willing=r.taste[option]>=r.taste[1-option] || trait(2)>45;
            reply=willing?3+option:5;if(willing)record(now,r.lastTaste,r.taste[option]);break;
        }
        case Groom:
            if(r.lastBrush && (now<=r.lastBrush || now-r.lastBrush<4)){reply=7;event=Watch;}
            else{reply=6;if(now>=address()->high)r.lastBrush=now;}break;
        case FreePlay:event=Play;reply=likesPlay()?8:9;break;
        case Layout:event=Arrange;r.mat=option;reply=option?2:1;break;
        case Window:{
            event=Explore;const U weather=(address()->seed+(now/86400))%2;
            const bool approach=option && (r.weather[weather]>0 || favorite()==3 || trait(weather)>35);
            reply=approach?10+weather:12;if(approach)record(now,r.lastWeather,r.weather[weather]);break;
        }
        case Toys:event=Play;reply=(likesPlay()==(option==1))?14:(trait(1)>40?13:15);break;
        case Chest:
            if(option){if(r.toy || r.supplies!=3)return 0;r.supplies=0;r.toy=1;r.catalogue|=4;reply=16;}
            else{r.shelf^=1;reply=18;}event=Arrange;break;
        case Garden:
            // Familiarity is timed, bounded, and never pays out an item.
            record(now,r.lastGarden,r.familiar);
            reply=option && (r.familiar>=2 || trait(2)>55)?20:19;
            event=Explore;break;
        case Trail:
            rememberHome(1);r.lastTrip=1;
            r.homePose=option?17:25;
            reply=option?22:21;event=Explore;break;
        case Creek:
            // The stones are visible on the shallow bank, not among the reeds.
            if(option){r.stone=1;reply=24;}else reply=23;
            event=Explore;break;
        case Rain:{
            rememberHome(2);r.lastTrip=2;
            const bool curious=r.familiar>=2 || favorite()==3;
            r.homePose=(option || curious)?27:26;
            reply=r.homePose;event=Explore;break;
        }
        default:return 0;
    }
    act(event,now,session);r.response=reply;return reply;
}
}