"""Record the Sanskrit names of the texts and chapters in the same chant voice as the verses.
Writes public/audio/names/<key>.m4a (texts by slug, chapters as ch-<n>). Skips existing files."""
import os, re, subprocess, sys, tempfile
import torch, soundfile as sf
from parler_tts import ParlerTTSForConditionalGeneration
from transformers import AutoTokenizer

root = sys.argv[1]
items = []
j = open(os.path.join(root, 'src/content/journey.ts')).read()
for slug, sa in re.findall(r"slug: '([^']+)'.*?sa: '([^']+)'", j, re.S):
    items.append((slug, sa))
c = open(os.path.join(root, 'src/content/chapters.ts')).read()
for n, sa in re.findall(r"\n\s*(\d+): \{[^}]*?sa: '([^']+)'", c, re.S):
    items.append((f'ch-{n}', sa))
print(len(items), 'names', flush=True)

DESC = "A male speaker with a deep resonant voice chants slowly and steadily in a monotone, with very clear audio and no background noise."
name = 'ai4bharat/indic-parler-tts'
model = ParlerTTSForConditionalGeneration.from_pretrained(name).to('cpu')
tok = AutoTokenizer.from_pretrained(name)
dtok = AutoTokenizer.from_pretrained(model.config.text_encoder._name_or_path)
desc = dtok(DESC, return_tensors='pt')
d = os.path.join(root, 'public/audio/names'); os.makedirs(d, exist_ok=True)
for key, sa in items:
    out = os.path.join(d, key + '.m4a')
    if os.path.exists(out): continue
    torch.manual_seed(7)
    p = tok(sa + '।', return_tensors='pt')
    a = model.generate(input_ids=desc.input_ids, attention_mask=desc.attention_mask, prompt_input_ids=p.input_ids, prompt_attention_mask=p.attention_mask)
    with tempfile.NamedTemporaryFile(suffix='.wav') as f:
        sf.write(f.name, a.cpu().numpy().squeeze(), model.config.sampling_rate)
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', f.name, '-af',
                        'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-18:TP=-1.5',
                        '-ac', '1', '-ar', '44100', '-c:a', 'aac', '-b:a', '64k', out + '.tmp.m4a'], check=True)
    os.replace(out + '.tmp.m4a', out)
    print(key, sa, flush=True)
print('finished', flush=True)
