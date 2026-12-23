"""Translate verified *.panel.json files with an unpacked Argos en_zh model."""
import json, sys, re, time
from pathlib import Path
import ctranslate2, sentencepiece
root=Path(sys.argv[1])
tokenizer=sentencepiece.SentencePieceProcessor(model_file=str(root/'sentencepiece.model'))
model=ctranslate2.Translator(str(root/'model'),device='cpu',compute_type='int8',inter_threads=3,intra_threads=1)
for key in sys.argv[2:]:
    path=Path(key+'.panel.json')
    out=Path(key+'.pairs.json')
    if out.exists(): continue
    for _ in range(55):
        if path.exists(): break
        time.sleep(1)
    if not path.exists(): continue
    data=json.loads(path.read_text())
    groups=[]
    for t,line in data['cues']:
        if groups and t-groups[-1][0]<17 and len(line)+len(groups[-1][1])<215 and not re.search(r'[.?!]["”]?$',groups[-1][1]):
            groups[-1][1]+=' '+line
        else: groups.append([t,line])
    for i in range(0,len(groups),256):
        batch=groups[i:i+256]
        tokens=[tokenizer.encode(re.sub(r'^(?:So|And|OK|Okay|Uh|Um|Yeah)[, ]+','',s,flags=re.I) or s,out_type=str) for _,s in batch]
        results=model.translate_batch(tokens,beam_size=1,max_batch_size=32,max_decoding_length=110,repetition_penalty=1.08,no_repeat_ngram_size=4)
        for row,result in zip(batch,results):
            row.append(''.join(result.hypotheses[0]).replace('▁',' ').strip())
    out.write_text(json.dumps(dict(id=data['id'],groups=groups),ensure_ascii=False))
    print(key,len(groups),time.ctime(),flush=True)
