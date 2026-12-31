# Bo Kaata: audit aur upgrade plan

28 December 2026. Audit commit `4f83e1d` par hua.

## Seedha jawab

- Game ko GTA 6 jaisa browser me nahi banaya ja sakta. Wo hazaaron logon ki team, saalon ka kaam aur 100 GB se bade assets hain. Ye game phone par 1 second me khulta hai aur 1 MB se chhota hai.
- Jo ho sakta hai: bahut sundar, realistic lighting wala patangbaazi game, jisme asli hawa, mausam, chhaton par ghoomna, profile, public rooms aur leaderboard ho.
- Brief kuch cheezein maujood maan kar chalta hai jo abhi hain nahi: **real-time 3D engine, login (authentication), server aur database**.

## 1. Abhi kya hai

| Hissa | Haalat |
|---|---|
| Engine | Koi engine nahi. Ek `index.html` me plain JavaScript aur 2D canvas |
| 3D look | Three.js se pehle se bani photo (`tall.webp`, `wide.webp`). Isi wajah se camera hil nahi sakta aur sheher me ghooma nahi ja sakta |
| Physics | 2D, screen ke hisaab se. Dor ki lambai 30 se 400 m. Hawa sirf halka sa dhakka thi |
| Multiplayer | 1v1 room code. Pehle public MQTT relay (EMQX, HiveMQ), phir ho sake to seedha WebRTC |
| Faisla kaun karta hai | Room banane wale ka phone (host). Server nahi hai |
| Login | Nahi hai. Naam khiladi khud likhta hai |
| Player data | Sirf phone me: `bk-name`, `bk-skin`, `bk-voice`, `bk-learnt` |
| Awaaz | Game me banayi gayi bheed, dhol, seeti, aur Hindi engine `voice.js` |
| Hosting | GitHub Pages, sirf static files |
| Automatic tests | Ek bhi nahi tha |

## 2. Khatre

1. **Cheating:** host apna phone badal kar score badal sakta hai. Asli anti-cheat server ke bina namumkin hai.
2. **Public relay:** free hai, par guarantee nahi. Naam aur game data wahan se guzarta hai.
3. **Purana version:** host naya aur dost purana version khole to match bigad sakta hai. Har naya network field optional hona chahiye.
4. **Real-time 3D:** purane phone par 3D sheher banne me 5 se 27 second lage the. Khula sheher sirf kam detail aur LOD ke saath chalega.
5. **voice.js:** GPL v3 license me hai. Game bechna ho to pehle ise badalna hoga.

## 3. Brief ka har hissa

| Maang | Browser me? | Phase |
|---|---|---|
| Hawa, tension, wajan, size, mausam | Haan | 1 |
| Din, raat, baarish, toofan | Haan | 1 |
| Global illumination, ambient occlusion | Haan, pehle se bana kar | 1 |
| Coins, missions, inaam, profile, dukaan | Haan, pehle phone me, baad me server par | 2 |
| Bheed ka reaction, NPC patangbaaz | Haan | 2 |
| Public rooms, live count, leaderboard, spectator, anti-cheat | Sirf server ke saath | 3 |
| Voice chat | Haan, WebRTC. Kuch network par TURN server chahiye | 4 |
| Chalne wale 3D log, chhat se chhat jaana | Haan, stylised-realistic quality me | 5 |
| Gaadiyan, bazaar, sadak | Chhota mohalla haan, poora sheher nahi | 6 |
| Kapdon aur baalon ki asli physics, chehre ki baareeki | Nahi, phone browser me nahi | - |
| GTA 6 jaisi photorealism | Nahi | - |

## 4. Phases

**Phase 1: Asli hawa aur mausam** (poora, 28 December 2026)
- Disha, raftaar aur jhonke wali hawa, screen par indicator
- Dor ka tension: dheeli dor jhoolti hai, zyada tight dor ghisti hai
- Patang ke 3 size aur 2 material, sabke apne fayde-nuksaan
- Subah, dopahar, shaam, raat, badal, baarish, toofan. Har round me badalta hai
- Asli aasmaan ki roshni wale shadows, balcony, taar, raat me jalti khidkiyan
- Pehla automatic test

**Phase 2: Tarakki aur inaam** (poora, 28 December 2026)
- Level aur title, coins, roz ka inaam, roz ke 3 mission, 13 medal
- Coins se 10 nayi patangein aur 5 manjhe ke rang. Purani 40 patangein sabke liye khuli hain
- Sab `bk-p` me isi browser me save hota hai. Phase 3 me ise server par le jana hai, tab tak coins badle ja sakte hain, isliye coins se sirf dikhne wali cheezein milti hain
- Bheed ka reaction aur chhaton par NPC patangbaaz: Phase 5 me 3D mode ke andar ban gaye

**Phase 3: Server.** Public aur private rooms, live count, leaderboard, spectator, server par faisla. Purana room code chalta rahega. *Iske liye tumhara hosting account chahiye.*

**Phase 4: Voice chat aur invites.**

**Phase 5: Real-time 3D chhat. (HO GAYA)** Alag file `chhat.js`, sirf button dabane par load hoti hai. Purana game us dauraan ruka rehta hai.
- 20 chhaton ka mohalla, seedhiyon aur lakdi ke phatton se juda. Chalna, daudna, camera ghumana
- 4 tarah ke kapde, 8 rang, 5 tarah ke baal, pagdi, topi. Pasand yaad rehti hai
- 6 padosi patang udate hain aur khud pech ladne aate hain. Kaat par log uchhalte hain
- Kati patang chhat par girti hai, daud kar looto (15 coins kaat par, 10 loot par)
- Subah, din, shaam, raat. Phone dheema ho to picture ki bareeki apne aap kam hoti hai
- Dost ke saath 3D: "Naya 3D room banao". Code L se shuru hota hai, purane code kabhi L use nahi karte. Pech, kaat aur loot ka faisla room banane wale ka phone karta hai. Us waqt computer wale padosi pech nahi ladte

**Phase 6: Mohalla. (HO GAYA)** 3D mode ke andar, `chhat.js` me.
- Har chhat ke kamre ka darwaza neeche gali me khulta hai, aur wapas upar
- 67 dukaanein. Patang Bhandar se patang chuno ya kharido, chai (5 coins) se ek minute tez daud, baaki dukaandaar baat karte hain
- 30 chalte log, 3 scooter, dukaandaar, grahak, khade scooter aur auto, ek gaay. Sab shared ghadi se chalte hain, isliye dost ko bhi wahi bheed wahin dikhti hai
- Kati patang kabhi kabhi gali me girti hai
- Bheed ka control: jo deewar ke peeche ya door hai wo draw nahi hota
- 3D room ka version v2 hua. Dono khiladi naya page kholein

**Bada upgrade: asli roop aur khula mohalla. (HO GAYA, 31 December 2026)** `chhat.js`, `log.js`, `m3/`.
- Asli jaise log (Microsoft Rocketbox, MIT) recorded chaal ke saath, asli tasveeron wali deewarein, sadak aur aasman (Poly Haven, CC0), suraj ki saaya
- 42 chhatein, lohe ke pul, do badi sadkein, 168 dukaanein, 30 scooty
- Dor 320 m tak. Pech haath ke paas ho to Kheench, patang ke paas ho to Dheel zyada kaat-ti hai
- Kati patang hawa ke saath 7 se 58 second behti hai, looto to wahi patang udti hai
- Koodna, girna, mukka, scooty chalana, takkar. Sab dost ke saath bhi
- Kamzor device par resolution apne aap ghat-ti hai

**English aur sab modes me update. (HO GAYA, 31 December 2026)** Game ka saara text English me. 2D game ki tasveerein ab 3D shehar ke andar se (`tools/photo.js`), 2D me bhi pech ki jagah asar karti hai aur kati patang chhoo kar pakdi ja sakti hai. Dost ke saath pehla button ab 3D room hai.

**NPC ki ladai, loot aur asli dor. (HO GAYA, 31 December 2026)** NPC aapas me ladte hain, kaat-te hain aur chhaton par daud kar loot-te hain. Kati patang ki dor 28 hisson wali hai (wazan, hawa, chhat, deewar, atakna). Guzarti dor pakdo to patang wahin se udti hai. Dost ke saath host sab tay karta hai (message `r:6`). Naye test: `DORTEST()`, aur `DUOTEST()` me NPC wale hisse.

**Phase 7: Speed aur tyohaar.** Graphics settings, LOD, Makar Sankranti event.

## 5. Suraksha ke niyam

- Har phase alag commit me, aur `4f83e1d` par kabhi bhi lauta ja sakta hai.
- Purane `bk-` data ki keys nahi badlengi.
- Naye network fields optional rahenge.
- Har phase ke baad: online match, 2 player, computer, lesson, awaaz aur rejoin ka test.

## 6. Tumhare faisle

1. **Web ya Unity/Unreal?** Link bhej kar turant khelna chahiye to web. Sach me console jaisa open world chahiye to alag project, team aur budget lagega.
2. **Server:** Phase 3 se pehle hosting account tumhe banana hoga.

## BUILD 17: the real Ambabari, Jaipur, in 3D
- `jagah.js` holds real houses (outline, height), roads, Ambadi Park, Ambabari Circle and 12 real shop/institution names. See `tools/ambabari/README.md` for sources, licences and what is invented.
- `chhat.js` builds the city from it: links between roofs only where houses stand side by side, doors on the wall nearest a street, market fronts on Ambabari Road, homes in the lanes, walks along every road.
- Collision checks use a grid (`nearTo`). 3D messages are `r:7`; older friends are told to refresh.
- The screen shows the nearest real place and the map credit (required by the licences).
