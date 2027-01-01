# 🏔️ Jailoo

**A browser multiplayer farm game about life on a Kyrgyz mountain pasture, playable inside Telegram.**

[▶️ Play in Telegram](https://t.me/jailoo_ferma_bot) · [🎮 Features](#-game-features) · [🌐 Multiplayer](#-multiplayer-and-online-play) · [🚀 Run locally](#-installation-and-running) · [🤝 Contribute](#-contributing)

> **Status:** in active development. The code in this repository is version 198. The interface is available in Russian and Kyrgyz.

## 📖 What is Jailoo?

A _jailoo_ (жайлоо) is a summer mountain pasture where Kyrgyz herders live with their animals. In the game, titled **«Жайлоо фермасы»** ("Jailoo Farm"), you start with a tent, two chickens and 500 som, and grow them into an _ayil_ (village): raise livestock, build, trade, look after a family and defend the herd.

Jailoo is an independently developed project. It runs as a static web page, needs no installation for players, and opens as a Telegram Mini App. Around the 2D farm there are three 3D games: fishing, hunting and sword duels.

## 📸 Screenshots

Captured from version 198 running locally in a browser.

|                                                      Farm                                                      |                                                Fishing                                                 |                                                    Hunting                                                    |                                              Forest campaign                                              |
| :------------------------------------------------------------------------------------------------------------: | :----------------------------------------------------------------------------------------------------: | :-----------------------------------------------------------------------------------------------------------: | :-------------------------------------------------------------------------------------------------------: |
| <img src="docs/screenshots/farm.jpg" width="200" alt="Pixel-art farm with a log barn, chickens and mountains"> | <img src="docs/screenshots/fishing.jpg" width="200" alt="Fishing rod selection screen with rod stats"> | <img src="docs/screenshots/hunting.jpg" width="200" alt="3D meadow with pheasants and the hunting area menu"> | <img src="docs/screenshots/forest-campaign.jpg" width="200" alt="3D warrior and the forest campaign map"> |

## ✨ Game features

- 🐑 **Livestock:** chickens, goats, sheep, cows, horses, yaks and camels, with breeds, offspring, illness and thirst.
- 🏕️ **Building:** six home levels, from a tent to a yurt with solar power, plus barns, pens, fences, wells and storage.
- 👨‍👩‍👧 **Family:** relatives work on the farm, children grow up and go to school, and the family needs food and warm clothes.
- 🌦️ **Living world:** day and night, four seasons, rain, storms and snow.
- 🐺 **Threats:** foxes, jackals, wolves, bears and bandit raids.
- 📜 **Story and goals:** a ten-chapter story, a chain of goals, quests and achievements.
- 🗺️ **Seven regions of Kyrgyzstan**, each with its own bonus and look.
- 🎣 **3D fishing**, 🏹 **3D hunting** and ⚔️ **3D duels**, each with its own progression.
- 🔊 **Sound:** animal and work sounds, ambience that follows the season and time of day, and komuz music.

## 🌐 Multiplayer and online play

Online features need the game to be opened through Telegram, because requests to the game server carry Telegram's `initData`.

| Feature                      | How it works                                                                                                                                                                                                                           |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ⚔️ **Duels** («Жекеме-жеке») | Turn-based 1v1. Each round you choose where to strike and what to block: head, body or legs. The game looks for a live opponent for about 10 seconds, then offers a fight against another player's "double", controlled by the server. |
| 🏹 **Co-op hunting**         | Two players share the same mountains and animals. One creates a four-digit code or invite link, the other joins. The server exchanges the connection details, then the two devices talk directly over WebRTC data channels.            |
| 🏆 **Leaderboards**          | Farm rating, weekly duel table, and fishing tables for the week, all time and biggest fish.                                                                                                                                            |
| 🏡 **Farm visits**           | View other players' farms, send preset greetings and small gifts. There is no free-text chat.                                                                                                                                          |
| 👥 **Invites**               | Invite links reward both the new player and the friend who invited them.                                                                                                                                                               |

Two limits to know about: co-op hunting can fail on networks that block a direct connection, and the farm itself is a personal world, not a shared real-time one.

## ✈️ Telegram integration

- Opens as a **Telegram Mini App** through [@jailoo_ferma_bot](https://t.me/jailoo_ferma_bot).
- Uses the Telegram profile for online play, so there is no separate sign-up.
- Saves to `localStorage` and backs the save up to **Telegram CloudStorage**.
- Supports deep links for friend invites and co-op hunts.
- Asks for permission to send messages and passes reminder texts (full storage, daily gift) to the server.

## ⚙️ Game mechanics

**Core loop:** animals produce goods → collect them → sell to a neighbour or send them to the bazaar → buy animals, buildings and tools → unlock the next home level.

- **Economy.** Goods include eggs, wool, goat down, milk, kymyz and shubat. The family also makes shyrdak (felt rugs), kurut and kaymak. Prices change daily, and the bazaar pays much less once demand for a product is met, so variety pays off.
- **Herd care.** Animals need water, and hay in winter. Pens and fences protect them, but predators can break pens, which then need repair.
- **Time away.** The farm keeps producing at a reduced rate for up to four hours while you are offline.
- **Fishing.** Cast, hook and reel in the fish. Location, depth, bait, weather and time of day matter. There are four upgradable rods and 18 kinds of fish.
- **Hunting.** Follow tracks, stay downwind, keep low and aim. There are four areas, seven kinds of animals and four upgradable weapons.
- **Duels and forest campaign.** Equipment is cosmetic in player duels, so everyone has equal strength. The single-player campaign has 30 warriors in five locations, with levels, stats, gear and quests.

Fishing and duels use their own currencies and do not affect farm money. Rewarded video ads (AdsGram) are optional and give bonuses.

## 🛠️ Technologies used

| Area     | Technology                                                                    |
| -------- | ----------------------------------------------------------------------------- |
| Client   | HTML, CSS and plain JavaScript, with no framework and no install step         |
| 2D farm  | Canvas 2D, with most sprites drawn in code                                    |
| 3D games | [Three.js](https://threejs.org/) r188 on WebGL, bundled into the game scripts |
| Audio    | Web Audio API, MP3 files and encoded clips                                    |
| Co-op    | WebRTC data channels                                                          |
| Platform | Telegram Mini Apps SDK                                                        |
| Backend  | HTTP API on Cloudflare Workers (source not in this repository)                |
| Ads      | AdsGram SDK                                                                   |

## 📁 Project structure

```text
jailoo/
├── index.html         # The farm: markup, styles and game logic
├── rybalka.js         # 3D fishing (bundled, loaded on demand)
├── ohota.js           # 3D hunting, solo and co-op (bundled, loaded on demand)
├── boi4/              # 3D duel engine, models and textures in use
├── boi3d/             # Earlier version of the duel engine and assets
├── yazyk/             # Interface dictionaries: ky.json, ru.json
├── zvuk/              # Ambience, music loops and sound clips
├── kuu.mp3            # Komuz music
├── beshik.json        # Images for the newborn scene
└── docs/screenshots/  # Images used in this README
```

Many names are transliterated Russian or Kyrgyz: _rybalka_ is fishing, _ohota_ is hunting, _boi_ is a fight, _yazyk_ is language and _zvuk_ is sound.

## 🚀 Installation and running

You need Git, a modern browser with WebGL, and any static file server. This example uses Python 3:

```bash
git clone https://github.com/abdimalickaman-rgb/jailoo.git
cd jailoo
python3 -m http.server 8000
```

Open <http://localhost:8000>. Use a server rather than opening `index.html` directly, because the game loads dictionaries, sounds and models with `fetch`.

**What works outside Telegram:** the farm, fishing, solo hunting and the forest campaign. Progress is kept in the browser's `localStorage`.

**What needs Telegram:** player duels, co-op hunting, leaderboards, farm visits, invites and cloud saves. Open [the bot](https://t.me/jailoo_ferma_bot) to try them.

There is no automated test suite or build script in this repository.

## 🚧 Development status

Jailoo is playable and still changing. The in-game «Что нового в игре» ("What's new") screen lists the changes in each version.

Known limits:

- Most of the game logic is in one large `index.html`, and the 3D scripts are published as minified bundles.
- The backend source is not published here, so online features cannot be self-hosted from this repository alone.
- There is no English interface.
- **Kok-boru**, a mini-game based on the traditional horseback sport, exists in the code but is switched off and is not available to players.

## 🔮 Future improvements

These are directions, not promises or dates:

- [ ] Bring kok-boru back after a rework
- [ ] Add an English translation
- [ ] Publish readable source for the bundled 3D modules
- [ ] Split `index.html` into smaller modules
- [ ] Add basic automated checks
- [ ] Document the server API

## 🤝 Contributing

Bug reports, translations, ideas and small fixes are welcome.

1. **Open an [issue](https://github.com/abdimalickaman-rgb/jailoo/issues) first** for anything larger than a small fix.
2. Fork the repository and create a branch.
3. Keep the change focused, and match the surrounding code.
4. Run the game locally. Check the browser console and a phone-sized screen.
5. Open a pull request that says what changed and how you tested it. Add a screenshot for visual changes.

For a bug report, include the game version (shown at the bottom of Settings), your device, whether you were in Telegram or a browser, and the steps to reproduce it.

**Good places to start:** wording in `yazyk/ky.json`, layout problems on small screens, and accessibility. The dictionaries map the original interface text to its translation, so change the values and leave the keys as they are.

Please do not commit tokens, keys or player data.

## 📄 License

No license has been chosen yet. Until a `LICENSE` file is added, the code is public to read, but no general permission to reuse or redistribute it is granted. Third-party components keep their own licenses; Three.js is MIT-licensed.
