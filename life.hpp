#pragma once
#if defined(__wasm__)
namespace life { using U=__UINT32_TYPE__; }
#else
#include <cstdint>
namespace life { using U=std::uint32_t; }
#endif
namespace life {
enum Stage : U { Egg, Young, Child, Teen, Adult };
enum Action : U { Watch, Hatch, Care, Arrange, Explore, Play, Seal };
struct Memory { U action, time, session, count; };
struct Pet {
    U schema, content, generation, seed, birth, high, stage, sealed, mood, moodAt, kinds;
    U entered[5], scores[4], distinct[4], firstSession[4], multiSession[4], lastAt[4];
    U recentCount, recentNext, keeps, keepNext;
    Memory recent[32], remembered[16];
    U legacy[10];
};
extern "C" {
void createPet(U seed,U generation);
U act(U action,U now,U session);
U trait(U index);
U favorite();
U sizePet();
Pet* address();
U validPet();
U digestPet();
U migrateLegacy(const U* old,U now);
U nextEgg(U seed);
}
}