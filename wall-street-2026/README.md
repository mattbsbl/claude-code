# One Candle, 2026

A 33.75-second animated film about Wall Street in 2026. The hero is a candlestick with a lit wick. The ground he walks on is the S&P 500's own line for the year, and his wax melts as the months pass.

Watch `wall-street-2026.mp4` (1920 x 1080, 60 frames a second, stereo).

## Narration

> This is a candle. It has one job: stay lit all year. In March, oil hits a hundred and fifteen dollars. Then a truce, a rocket, and a record. In November, the AI stocks crack. In December, rates go up. After all that, stocks are up six point nine percent. Then it snows.

The truce is the [two-week US-Iran ceasefire](https://www.axios.com/2026/04/08/iran-trump-stocks-oil) behind the April 8 rally. The 6.9% runs through December 22.

## What each scene shows

| Seconds | Scene | Fact |
|---|---|---|
| 0.0 to 3.8 | He rings the opening bell | The year starts from a close of 6,845.50 |
| 3.8 to 9.4 | Oil barrels chase him downhill | [Brent crude touched $115 on March 30](https://www.cbsnews.com/news/oil-prices-brent-crude-stock-market-today-march-30/), the day of the index's lowest close of the year, 6,343.72 |
| 9.4 to 15.0 | He rides a rocket up | [SpaceX raised $75 billion in June](https://www.cnbc.com/2026/06/11/spacex-raises-75-billion-in-record-setting-ipo-ahead-of-nasdaq-debut.html), the largest IPO on record |
| 15.0 to 18.8 | The record | Highest close: 7,818.93 on October 6 |
| 18.8 to 26.3 | The chip cracks, then a weight lands | [The S&P 500 fell 4.4% on November 5](https://www.commbank.com.au/articles/newsroom/2026/11/ai-stock-wipeout-sends-wall-street-reeling.html); [the Fed raised rates 0.25 points on December 9](https://www.usbank.com/investing/financial-perspectives/market-news/federal-reserve-interest-rate.html) |
| 26.3 to 33.8 | He looks back at the year | [Close of 7,318.07 on December 22, up 6.9%](https://wtop.com/national/2026/12/how-major-us-stock-indexes-fared-tuesday-12-22-2026/) |

The walking scenes smooth the line and widen the valley floors so he has somewhere to stand. The last scene draws every daily close, rounded to 0.1%.

## Run it

- **Preview:** run `python3 -m http.server` in this folder and open the address it prints. Space plays. Arrow keys step one frame.
- **Sound:** `python3 tools/sound.py` (needs numpy and ffmpeg) places the narrator's lines, mixes the music and effects, and writes `out/sound.wav`.
- **Film:** `node tools/render.cjs --audio out/sound.wav` (needs Playwright with Chromium, and ffmpeg).
- **Stills:** `node tools/render.cjs --stills 540,960`

## Files

| File | What it holds |
|---|---|
| `src/film.js` | Timing table and circle changes |
| `src/scenes.js` | The six scenes |
| `src/cast.js` | The characters |
| `src/world.js` | The chart as terrain, sky and skyline |
| `src/kit.js` | Movement curves, light, labels |
| `src/year.js` | The index as percent change per trading day |
| `tools/` | Sound and render scripts |

## Credits

- Drawn, animated and scored in code with AI (Claude). All characters are original.
- Font: Montserrat, SIL Open Font License 1.1 (`assets/OFL.txt`).
- Narrator: an AI voice, Eleven v4 by ElevenLabs, preset "Arthur" (`assets/narration.mp3`).
- Music and effects are synthesized by `tools/sound.py`. No samples.
- This is a story about the year, not investment advice.
