# Where the voices come from

Nobody in this game is a real person speaking. Every voice is made by a computer.

| What | Where it comes from | Licence |
| --- | --- | --- |
| The voices | [Supertonic 3](https://github.com/supertone-inc/supertonic) by Supertone Inc., run through [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx). Its ten voices were mixed with each other, two or three at a time, and made bigger, smaller, older or rougher, so that everybody has one of their own. | The program is MIT, the voice model is [OpenRAIL-M](https://huggingface.co/Supertone/supertonic-3/blob/main/LICENSE) |
| Checking that the words came out right | [GigaAM v2](https://github.com/salute-developers/GigaAM), a Russian speech recogniser. Nothing of it is in the game. | MIT |

The words were written for this game, in English and in Russian. If you use the recordings somewhere else, say that they're computer-made: the voice model's licence asks for that.

## Russian dialogue pilot

The 20 exact-text matching replacement takes in `m-station.bin` are original
computer-generated speech made for Krysha using OpenAI Sound. Four separate
fictional voice profiles were used; no person was impersonated or sampled.
The final dev script is unchanged by this PR; five revised lines use dev recordings. All other recordings retain their original
credits above. See [pilot scope and listening notes](../docs/voice/README.md).
