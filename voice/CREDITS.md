# Where the voices come from

Nobody in this game is a real person speaking. Every voice is made by a computer.

| What | Where it comes from | Licence |
| --- | --- | --- |
| The Russian voices | [Supertonic 3](https://github.com/supertone-inc/supertonic) by Supertone Inc., run through [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx). Its ten voices were mixed with each other, two or three at a time, and made bigger, smaller, older or rougher, so that everybody has one of their own. | The program is MIT, the voice model is [OpenRAIL-M](https://huggingface.co/Supertone/supertonic-3/blob/main/LICENSE) |
| How the English lines are acted | [Pocket TTS](https://github.com/kyutai-labs/pocket-tts) by Kyutai, run through sherpa-onnx. | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| Who the English voices start from | Most of them: speakers from the [CSTR VCTK Corpus 0.92](https://doi.org/10.7488/ds/2645) by Junichi Yamagishi, Christophe Veaux and Kirsten MacDonald, the Centre for Speech Technology Research, University of Edinburgh, as voiced by [Piper](https://github.com/OHF-Voice/piper1-gpl)'s `en_GB-vctk-medium`. They've been changed: mixed with each other, made bigger, smaller, older or rougher, and acted by Pocket TTS. | CC BY 4.0 |
| | The rest, Kostya with them: British voices from [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) by hexgrad. | Apache 2.0 |
| Checking that the words came out right | [GigaAM v2](https://github.com/salute-developers/GigaAM) for the Russian and NVIDIA's Parakeet TDT 0.6B v2 for the English. Nothing of them is in the game. | MIT, CC BY 4.0 |

The words were written for this game, in English and in Russian. If you use the recordings somewhere else, say that they're computer-made: the voice model's licence asks for that.
