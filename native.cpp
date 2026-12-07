#include "life.hpp"
#include <cassert>
#include <cstdio>
using namespace life;
extern "C" {void* roomSave(); U roomSize();U roomField(U);U gameBegin(U);U gameInput(U,U);U gameField(U);U gameCommit(U,U);void gameLeave();U newLife(U); }
int main(){
 constexpr U t=1600000000;
 createPet(77,1);assert(roomSize()==1072 && !gameBegin(13));act(Hatch,t,1);
 for(U scene=13;scene<=18;++scene){
  assert(gameBegin(scene));gameLeave();assert(!gameCommit(t,1));
  assert(gameBegin(scene));const U side=gameField(1);
  switch(scene){
  case 13:{const U dir=gameField(3)>3?0:1;assert(gameInput(dir,1)==1);assert(gameInput(dir,2)==2);break;}
  case 14:case 17:assert(gameInput(1-side,10)==1);assert(gameInput(side,20)==2);break;
  case 15:assert(gameInput(side,400)==1);assert(gameInput(side,1200)==2);break;
  case 16:assert(gameInput(2,0)==1 && gameField(2)==0);gameInput(0,100);if(gameInput(1,200)!=2)assert(gameInput(2,300)==2);break;
  case 18:assert(gameInput(0,400)==1 && gameField(2)==0);gameInput(0,800);gameInput(0,840);assert(gameField(2)==1);gameInput(0,1600);assert(gameInput(0,2400)==2);break;
  }
  assert(gameCommit(t+scene,1) && !gameCommit(t+scene,1));
 }
 U digest=2166136261u;
 const auto* saved=static_cast<const unsigned char*>(roomSave());
 for(U i=0;i<roomSize();++i)digest=(digest^saved[i])*16777619u;
 std::printf("G5 vector %08x\n",digest);
 assert(roomField(9)==1 && roomField(10)==1 && roomField(11)==1);
 assert(gameBegin(17));const U spot=gameField(1);gameInput(spot,0);
 U count=address()->recentCount;assert(gameCommit(t-100,1));assert(address()->recentCount==count);
 gameBegin(17);assert(gameField(1)!=spot);gameLeave();
 for(U i=1;i<=42;++i)act(Watch,t+i*86400,2);
 assert(address()->stage==Adult && act(Seal,t+42*86400,2) && !gameBegin(15));
 assert(newLife(99) && !roomField(9) && address()->generation==2);
 puts("PASS G5 native: six distinct rounds, cancelled rounds, wrong placement/timing, uniqueness, rollback without timed experience, adult/seal/new egg");
}
