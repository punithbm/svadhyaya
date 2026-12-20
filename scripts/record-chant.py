"""Record every Gita half-verse in one generic deep chanting voice (AI4Bharat Indic Parler-TTS).

Writes public/audio/<ch>/<n>-<line>.m4a. Skips files that already exist, so it can be stopped
and restarted. Essential verses first, then chapter order.
Usage: python scripts/record-chant.py <repo-root>
"""
import json, os, re, subprocess, sys, tempfile, time
import torch, soundfile as sf
from parler_tts import ParlerTTSForConditionalGeneration
from transformers import AutoTokenizer

root = sys.argv[1]
verses = json.load(open(os.path.join(root, 'src/data/verses.json')))
essential = re.findall(r"'(\d+\.\d+)'", re.search(r"essential = \[(.*?)\]", open(os.path.join(root, 'src/content/start.ts')).read()).group(1))
order = {r: i for i, r in enumerate(essential)}
verses.sort(key=lambda v: (order.get(v['ref'], 999), v['ch'], v['n']))

DESC = "A male speaker with a deep resonant voice chants slowly and steadily in a monotone, with very clear audio and no background noise."
name = 'ai4bharat/indic-parler-tts'
model = ParlerTTSForConditionalGeneration.from_pretrained(name).to('cpu')
tok = AutoTokenizer.from_pretrained(name)
dtok = AutoTokenizer.from_pretrained(model.config.text_encoder._name_or_path)
desc = dtok(DESC, return_tensors='pt')
sr = model.config.sampling_rate

done = 0
for v in verses:
    d = os.path.join(root, 'public/audio', str(v['ch']))
    os.makedirs(d, exist_ok=True)
    for i, line in enumerate(v['dev']):
        out = os.path.join(d, f"{v['n']}-{i}.m4a")
        if os.path.exists(out):
            continue
        text = re.sub(r'[।॥|]+', ' ', line)
        text = re.sub(r'[\d०-९]+', '', text).strip()
        t = time.time()
        torch.manual_seed(7)
        p = tok(text, return_tensors='pt')
        a = model.generate(input_ids=desc.input_ids, attention_mask=desc.attention_mask,
                           prompt_input_ids=p.input_ids, prompt_attention_mask=p.attention_mask)
        wav = a.cpu().numpy().squeeze()
        with tempfile.NamedTemporaryFile(suffix='.wav') as f:
            sf.write(f.name, wav, sr)
            # trim silence at both ends, normalise loudness, AAC mono
            subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', f.name, '-af',
                            'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-18:TP=-1.5',
                            '-ac', '1', '-ar', '44100', '-c:a', 'aac', '-b:a', '64k', out + '.tmp.m4a'], check=True)
        os.replace(out + '.tmp.m4a', out)
        done += 1
        print(v['ref'], i, round(time.time() - t, 1), 's', flush=True)
print('finished', done, flush=True)
