"""Offline only. Pass a local typangaa/canto-tts-nano snapshot, then optional clip names.
Tested with fe17418a293d9be85685ddf750b0cfef9c88abb4, Python 3.12,
canto-tts==0.1.4, canto-hk-g2p==2.6.1, onnxruntime==1.32.0 and imageio-ffmpeg==0.8.2.
The ONNX backend internals used for voice design depend on these versions.
"""
import json
from pathlib import Path
import subprocess
import sys
import tempfile

from canto_tts import CantoTTS
from canto_tts.core.cantophon import text_to_string
import imageio_ffmpeg
import numpy as np
import onnxruntime as ort
import soundfile as sf

HERE = Path(__file__).resolve().parent
OUT = HERE.parents[1] / 'public' / 'voice'
LINES = json.loads((HERE / 'lines.json').read_text(encoding='utf-8'))
TAKES = {'lesson-2': 172, 'lesson-4': 281, 'lesson-6': 1042, 'lesson-7': 324,
         'lesson-11': 288, 'lesson-13': 198}
FFMPEG = [imageio_ffmpeg.get_ffmpeg_exe(), '-loglevel', 'error', '-y']


def sunny_voice(backend, model, temp):
    # No recorded speaker. Sample a short text-only voice, brighten its timbre
    # and encode the resulting synthetic audio as a common prompt for all lines.
    rt = backend._runtime
    templates = rt.manifest['prompt_templates']
    tokens = backend._encoder.encode(text_to_string('你好呀！我係小晴！今日我哋一齊學打字，好唔好呀？'))
    rows = rt.build_text_rows([*templates['user_prompt_prefix_token_ids'], 505, 587,
                               *templates['user_prompt_after_reference_token_ids'], *tokens,
                               *templates['assistant_prompt_prefix_token_ids'], 6])
    rt.rng = np.random.default_rng(4528)
    defaults = rt.manifest['generation_defaults']
    limit = defaults['max_new_frames']
    defaults['max_new_frames'] = 94
    frames = rt.generate_audio_frames({'inputIds': rows, 'attentionMask': [[1] * len(rows)]})
    defaults['max_new_frames'] = limit
    pcm, _ = rt.decode_full_audio(frames)
    sf.write(temp, np.mean(np.stack(pcm), axis=0).reshape(-1), 48000)
    raw = subprocess.check_output([*FFMPEG, '-i', temp, '-af',
          'asetrate=65500,aresample=48000,atempo=0.696,highpass=f=110',
          '-ac', '2', '-ar', '48000', '-f', 'f32le', '-'])
    samples = np.frombuffer(raw, np.float32).reshape(-1, 2).T
    encoder = ort.InferenceSession(str(next(model.glob('MOSS-Audio*/moss_audio_tokenizer_encode.onnx'))),
                                   providers=['CPUExecutionProvider'])
    codes, length = encoder.run(None, {'waveform': samples[None],
                                      'input_lengths': np.array([samples.shape[1]], dtype=np.int32)})
    return codes[0][:length[0]].tolist()


def mix(wav, name):
    filters = ('asetrate=53760,aresample=24000,atempo=0.86,highpass=f=105,'
               'loudnorm=I=-17:TP=-1.5:LRA=9,adelay=55:all=1,apad=pad_dur=0.14')
    subprocess.run([*FFMPEG, '-i', wav, '-af', filters, '-ac', '1', '-ar', '24000',
                    '-c:a', 'aac', '-b:a', '48k', '-movflags', '+faststart',
                    '-metadata', 'title=小晴 ' + name, '-metadata', 'comment=AI-generated Cantonese',
                    OUT / (name + '.m4a')], check=True)


if __name__ == '__main__':
    model_path = Path(sys.argv[1]).resolve()
    tts = CantoTTS(backend='onnx', checkpoint=str(model_path), thread_count=4)
    OUT.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory() as folder:
        wav = Path(folder) / 'take.wav'
        tts._backend._default_voice_codes = sunny_voice(tts._backend, model_path, wav)
        for clip in sys.argv[2:] or LINES:
            tts._backend._runtime.rng = np.random.default_rng(TAKES.get(clip, 1717))
            tts.synthesize(LINES[clip], str(wav), audio_temperature=.79,
                           audio_top_p=.91, text_temperature=.78)
            mix(wav, clip)
            print(clip, flush=True)
