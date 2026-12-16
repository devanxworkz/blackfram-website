#!/usr/bin/env python3
"""WarExplained: generate the voiceover with a local TTS model (sherpa-onnx + Kokoro) and check it with ASR.
  tts.py say  lines.json out_dir --model DIR     lines.json = [{"id":"s01","text":"...","voice":"narrator"}]
  tts.py check out_dir lines.json --asr DIR      listens back to every wav and reports words that differ
Writes out_dir/<id>.wav, out_dir/voice.wav (all joined, 0.35 s gaps) and out_dir/timings.json ([{id,start,end}])."""
import sys, json, os, re, argparse, wave
import numpy as np
VOICES = {"narrator": 16, "man": 16, "woman": 3, "boy": 17, "old": 15, "villain": 18}   # kokoro sid, see voices list in the model dir
def wav_write(path, a, sr):
    a = np.clip(a, -1, 1); w = wave.open(path, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((a * 32767).astype('<i2').tobytes()); w.close()

# ---- out-of-vocabulary words -------------------------------------------------------------------------------------------
# The Kokoro English lexicon has base forms but misses many plurals / -ed / -ing forms ("carriers", "minutes") and all foreign
# names. Kokoro SILENTLY SKIPS any word it cannot find. So before speaking we (1) build an extra lexicon for inflected forms
# from their base word, and (2) list every word that is still unknown; those MUST get a respelling in lines.json "lexicon"
# ("Yamamoto": "Yah mah moh toe") made of words the lexicon knows. `tts.py oov` shows them; `say` refuses while any remain.
_LEX = None
def lexicon(model):
    global _LEX
    if _LEX is None:
        _LEX = {}
        for x in ("lexicon-us-en.txt",):
            f = f"{model}/{x}"
            if os.path.exists(f):
                for line in open(f, encoding="utf-8"):
                    w, _, ph = line.rstrip("\n").partition(" ")
                    if w and ph: _LEX.setdefault(w.lower(), ph)
    return _LEX
VOICELESS = set("p t k f θ".split()); SIB = set("s z ʃ ʒ ʧ ʤ".split())
def inflect(w, L):
    """phonemes for an inflected form built from its base word, or None"""
    def last(ph): return ph.split()[-1] if ph else ""
    tries = []
    if w.endswith("'s"): tries.append((w[:-2], "s"))
    if w.endswith("s'"): tries.append((w[:-1], ""))
    if w.endswith("ies"): tries.append((w[:-3] + "y", "s"))
    if w.endswith("es"): tries.append((w[:-2], "s"))
    if w.endswith("s"): tries.append((w[:-1], "s"))
    if w.endswith("ied"): tries.append((w[:-3] + "y", "d"))
    if w.endswith("ed"): tries += [(w[:-2], "d"), (w[:-1], "d"), (w[:-3], "d") if len(w) > 4 and w[-3] == w[-4] else (None, None)]
    if w.endswith("ing"): tries += [(w[:-3], "ing"), (w[:-3] + "e", "ing"), (w[:-4], "ing") if len(w) > 5 and w[-4] == w[-5] else (None, None)]
    if w.endswith("ers"): tries.append((w[:-1], "s"))
    if w.endswith("er"): tries += [(w[:-2], "er"), (w[:-1], "er")]
    if w.endswith("ly"): tries.append((w[:-2], "ly"))
    for base, suf in tries:
        if not base or base not in L: continue
        ph = L[base]; e = last(ph)
        if suf == "": return ph
        if suf == "s": return ph + (" ᵻ z" if e in SIB else " s" if e in VOICELESS else " z")
        if suf == "d": return ph + (" ᵻ d" if e in ("t", "d") else " t" if e in VOICELESS or e in SIB else " d")
        if suf == "ing": return ph + " ɪ ŋ"
        if suf == "er": return ph + " ə ɹ"
        if suf == "ly": return ph + " l i"
    if "-" in w:
        parts = [inflect_or_lex(x, L) for x in w.split("-") if x]
        if parts and all(parts): return " ".join(parts)
    return None
def inflect_or_lex(w, L): return L.get(w) or inflect(w, L)
def words_of(t): return re.findall(r"[A-Za-z][A-Za-z'\-]*", t)
def apply_lex(txt, lex):
    txt = txt.replace("\u2019", "'").replace("\u2018", "'")
    txt = re.sub(r"(\w)s'(?=\W|$)", r"\1s", txt)   # plural possessive "ships'" -> "ships" (the voice drops words ending in ')
    for k, v in sorted((lex or {}).items(), key=lambda kv: -len(kv[0])): txt = re.sub(r'\b' + re.escape(k) + r'\b', v, txt, flags=re.I)
    return txt
def oov_scan(lines, model, lex):
    L = lexicon(model); extra = {}; unknown = {}
    for Ln in lines:
        for w in words_of(apply_lex(Ln["text"], lex)):
            lw = w.lower().strip("'-")
            if not lw or lw in L or lw in extra: continue
            ph = inflect(lw, L)
            if ph: extra[lw] = ph
            else: unknown.setdefault(lw, Ln.get("id", "?"))
    return extra, unknown
def write_extra(out, extra):
    f = os.path.join(out, "extra-lexicon.txt")
    with open(f, "w", encoding="utf-8") as h:
        for w, ph in sorted(extra.items()): h.write(f"{w} {ph}\n")
    return f

def say(lines, out, model, speed=1.0, lex=None):
    import sherpa_onnx
    os.makedirs(out, exist_ok=True)
    extra, unknown = oov_scan(lines, model, lex)
    if unknown:
        print("UNKNOWN WORDS (the voice would skip them). Add a respelling for each to lines.json \"lexicon\", then run again:")
        for w, i in sorted(unknown.items()): print(f"  {w}   (first in {i})")
        sys.exit(2)
    xf = write_extra(out, extra)
    # sherpa-onnx ignores the whole lexicon list if one of its files is empty
    lexs = [f"{model}/lexicon-us-en.txt"] + ([xf] if os.path.getsize(xf) else [])
    cfg = sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(vits=sherpa_onnx.OfflineTtsVitsModelConfig(), kokoro=sherpa_onnx.OfflineTtsKokoroModelConfig(
        model=f"{model}/model.onnx", voices=f"{model}/voices.bin", tokens=f"{model}/tokens.txt", data_dir=f"{model}/espeak-ng-data", lexicon=",".join(x for x in lexs if os.path.exists(x)), dict_dir=f"{model}/dict"),
        num_threads=2, provider="cpu"))
    tts = sherpa_onnx.OfflineTts(cfg); os.makedirs(out, exist_ok=True); allw = []; tim = []; t = 0.0; sr = None
    for L in lines:
        txt = L["text"]
        txt = apply_lex(txt, lex)
        sid = L.get("sid", VOICES.get(L.get("voice", "narrator"), 16))
        g = tts.generate(txt, sid=sid, speed=L.get("speed", speed)); a = np.array(g.samples, dtype=np.float32); sr = g.sample_rate
        wav_write(f"{out}/{L['id']}.wav", a, sr)
        gap = np.zeros(int(sr * L.get("gap", .35)), dtype=np.float32)
        tim.append({"id": L["id"], "spoken": txt, "start": round(t, 3), "end": round(t + len(a) / sr, 3)}); allw += [a, gap]; t += (len(a) + len(gap)) / sr
        print(f"  {L['id']}: {len(a)/sr:.2f}s", flush=True)
    wav_write(f"{out}/voice.wav", np.concatenate(allw), sr); json.dump(tim, open(f"{out}/timings.json", "w"), indent=1); print("voice:", f"{out}/voice.wav", f"{t:.1f}s")
def norm(s):
    # "tuff" and "tough" are homophones; the ASR alternates between them.
    return ["tough" if w == "tuff" else w for w in re.findall(r"[a-z0-9']+", s.lower())]
def check(out, lines, asr):
    import sherpa_onnx
    rec = sherpa_onnx.OfflineRecognizer.from_transducer(encoder=f"{asr}/encoder.int8.onnx", decoder=f"{asr}/decoder.int8.onnx", joiner=f"{asr}/joiner.int8.onnx", tokens=f"{asr}/tokens.txt", model_type="nemo_transducer", num_threads=2)
    bad = 0; spk = {x['id']: x.get('spoken') for x in json.load(open(f'{out}/timings.json'))}   # compare with what was actually fed to the voice (after respelling)
    for L in lines:
        w = wave.open(f"{out}/{L['id']}.wav"); sr = w.getframerate(); a = np.frombuffer(w.readframes(w.getnframes()), dtype='<i2').astype(np.float32) / 32768
        s = rec.create_stream(); s.accept_waveform(sr, a); rec.decode_stream(s); heard = norm(s.result.text); want = norm(spk.get(L["id"], L["text"]))
        import difflib
        near = lambda x, pool: any(difflib.SequenceMatcher(None, x, y).ratio() >= (.4 if len(x) <= 3 else .55) for y in pool)
        NUM = {"zero","one","two","three","four","five","six","seven","eight","nine","ten","eleven","twelve","thirteen","fourteen","fifteen","sixteen","seventeen","eighteen","nineteen","twenty","thirty","forty","fifty","sixty","seventy","eighty","ninety","hundred","thousand","million","billion","trillion","and","dollars","dollar","percent","cents","euros","pounds"}
        has_digits = any(re.search(r"\d", h) for h in heard)
        miss = [x for x in want if not near(x, heard) and not (has_digits and x in NUM)]; extra = [x for x in heard if not near(x, want) and not x.isdigit()]
        ok = not miss and len(extra) <= 1; bad += not ok
        print(("OK  " if ok else "FIX ") + L["id"] + ("" if ok else f"  not heard={miss} heard instead={extra} (a name or odd word? respell it in the lexicon, then say + check again)"))
    print("all lines clear" if not bad else f"{bad} line(s) need a respelling in the lexicon or a re-read")
if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("cmd", choices=["oov", "say", "check"]); ap.add_argument("a"); ap.add_argument("b", nargs="?"); ap.add_argument("--model"); ap.add_argument("--asr"); ap.add_argument("--speed", type=float, default=1.0)
    x = ap.parse_args()
    if x.cmd == "oov":
        d = json.load(open(x.a)); lines = d["lines"] if isinstance(d, dict) else d
        extra, unknown = oov_scan(lines, x.model, d.get("lexicon") if isinstance(d, dict) else None)
        print(f"{len(extra)} inflected words handled automatically")
        if unknown:
            print(f"{len(unknown)} UNKNOWN words: give each a respelling in lines.json \"lexicon\" (made of ordinary English words or syllables), then run oov again:")
            for w, i in sorted(unknown.items()): print(f"  {w}   (first in {i})")
            sys.exit(2)
        print("NO UNKNOWN WORDS: ready for say")
    elif x.cmd == "say":
        d = json.load(open(x.a)); lines = d["lines"] if isinstance(d, dict) else d; say(lines, x.b, x.model, x.speed, d.get("lexicon") if isinstance(d, dict) else None)
    else:
        d = json.load(open(x.b)); check(x.a, d["lines"] if isinstance(d, dict) else d, x.asr)
