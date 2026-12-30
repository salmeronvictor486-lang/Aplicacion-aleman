"""Graba las voces del curso con Supertonic 3 (Supertone; código MIT, modelo OpenRAIL-M) y revisa cada audio
   con Whisper: si no se entiende bien, lo repite y se queda con la mejor toma. Uso:
     pip install sherpa-onnx lameenc soxr numpy
     node herramientas/textos.js > textos.json
     python herramientas/grabar.py textos.json CARPETA_SUPERTONIC CARPETA_WHISPER CARPETA_TOMAS audio
   Los modelos se descargan de https://github.com/k2-fsa/sherpa-onnx/releases (tts-models y asr-models).
   Las tomas se guardan en CARPETA_TOMAS: si se corta, sigue donde iba, y al cambiar una frase solo graba esa.
   Crea un MP3 por unidad y audio/indice.js, que dice en qué byte empieza cada frase."""
import difflib, hashlib, json, os, re, sys
from concurrent.futures import ProcessPoolExecutor

# Personaje: voz del modelo (0-4 mujeres, 5-9 hombres) y tono (>1, más agudo).
VOCES = {"Anna": (3, 1), "Sara": (1, 1), "Frau Keller": (2, 1), "Luis": (5, 1), "Lukas": (8, 1), "Herr Meier": (9, 1), "Murmel": (4, 1), "Marmota": (4, 1.2)}
SR, KBPS = 24000, 48
m = {}

UNI = "null eins zwei drei vier fünf sechs sieben acht neun zehn elf zwölf dreizehn vierzehn fünfzehn sechzehn siebzehn achtzehn neunzehn".split()
DEC = "x x zwanzig dreißig vierzig fünfzig sechzig siebzig achtzig neunzig".split()
def letra(n):
    if n < 20: return UNI[n]
    if n < 100: return ((UNI[n % 10].replace("eins", "ein") + "und") if n % 10 else "") + DEC[n // 10]
    if n < 1000: return UNI[n // 100].replace("eins", "ein") + "hundert" + (letra(n % 100) if n % 100 else "")
    if n < 10000: return UNI[n // 1000].replace("eins", "ein") + "tausend" + (letra(n % 1000) if n % 1000 else "")
    return str(n)
def norma(s):
    s = re.sub(r"\d+", lambda x: " " + letra(int(x[0])) + " ", s.lower()).replace("ß", "ss")
    return re.sub(r"[^a-zäöü]", "", s)

def prepara(tts, asr):
    import sherpa_onnx as so
    a = lambda n: os.path.join(tts, n)
    m["t"] = so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(num_threads=1, supertonic=so.OfflineTtsSupertonicModelConfig(
        duration_predictor=a("duration_predictor.int8.onnx"), text_encoder=a("text_encoder.int8.onnx"), vector_estimator=a("vector_estimator.int8.onnx"),
        vocoder=a("vocoder.int8.onnx"), tts_json=a("tts.json"), unicode_indexer=a("unicode_indexer.bin"), voice_style=a("voice.bin")))))
    w = lambda n: os.path.join(asr, "small-" + n)
    m["r"] = so.OfflineRecognizer.from_whisper(encoder=w("encoder.int8.onnx"), decoder=w("decoder.int8.onnx"), tokens=w("tokens.txt"), language="de", num_threads=1)

def nombre(texto, quien, ritmo): return hashlib.sha1(f"{texto}|{VOCES[quien]}|{ritmo}|{SR}|{KBPS}".encode()).hexdigest()[:20]

def graba(tarea):
    import numpy as np, lameenc, soxr, sherpa_onnx as so
    texto, quien, ritmo, tomas = tarea
    f = os.path.join(tomas, nombre(texto, quien, ritmo))
    if os.path.exists(f + ".mp3"): return
    sid, tono = VOCES[quien]
    dice = re.sub(r"\s*…\s*", ", ", texto).replace("B1-", "B eins ").strip(" ,")
    if dice[-1] not in ".!?": dice += "."
    mejor, sr = None, m["t"].sample_rate
    for i in range(4):
        g = so.GenerationConfig(); g.sid = sid; g.num_steps = 8 + 2 * i; g.speed = (ritmo - .04 * i) / tono; g.extra = {"lang": "de"}
        x = np.array(m["t"].generate(dice, g).samples, dtype=np.float32)
        if tono != 1: x = soxr.resample(x, sr * tono, sr)
        x = soxr.resample(x, sr, SR); x = x / max(1e-3, float(np.abs(x).max())) * .9
        voz = np.where(np.abs(x) > .02)[0]
        if not len(voz): continue
        x = x[max(0, voz[0] - int(SR * .04)):voz[-1] + int(SR * .1)]
        s = m["r"].create_stream(); s.accept_waveform(16000, soxr.resample(np.concatenate([np.zeros(SR // 5, np.float32), x, np.zeros(SR // 3, np.float32)]), SR, 16000)); m["r"].decode_stream(s)
        nota = difflib.SequenceMatcher(None, norma(texto), norma(s.result.text)).ratio()
        if len(x) / SR > .9 + len(dice) * .12: nota -= .3            # demasiado larga: ha añadido ruido o palabras
        if mejor is None or nota > mejor[0]: mejor = (nota, x, s.result.text)
        if nota > .93: break
    x = np.concatenate([np.zeros(int(SR * .05), np.float32), mejor[1], np.zeros(int(SR * .08), np.float32)])
    e = lameenc.Encoder(); e.set_bit_rate(KBPS); e.set_in_sample_rate(SR); e.set_channels(1); e.set_quality(2); e.silence()
    mp3 = bytes(e.encode((x * 32767).astype("<i2").tobytes()) + e.flush())
    with open(f + ".txt", "w", encoding="utf-8") as h: h.write(f"{mejor[0]:.2f}\t{quien}\t{texto}\t{mejor[2].strip()}")
    with open(f + ".tmp", "wb") as h: h.write(mp3)
    os.replace(f + ".tmp", f + ".mp3")

if __name__ == "__main__":
    textos, tts, asr, tomas, salida = json.load(open(sys.argv[1], encoding="utf-8")), *sys.argv[2:6]
    os.makedirs(tomas, exist_ok=True)
    ritmo = lambda n: .9 if n < 12 else .96 if n < 24 else 1.0
    t = [(texto, quien, ritmo(n), tomas) for n, l in enumerate(textos) for _, texto, quien in l]
    with ProcessPoolExecutor(int(os.environ.get("PROCESOS", 4)), initializer=prepara, initargs=(tts, asr)) as p:
        for i, _ in enumerate(p.map(graba, t, chunksize=4)):
            if i % 200 == 0: print(i, "de", len(t), flush=True)
    ind = []
    for n, l in enumerate(textos):
        todo = bytearray()
        for clave, texto, quien in l:
            with open(os.path.join(tomas, nombre(texto, quien, ritmo(n)) + ".mp3"), "rb") as f: b = f.read()
            ind.append(json.dumps(clave, ensure_ascii=False) + ":" + json.dumps([n + 1, len(todo), len(b)], separators=(",", ":"))); todo += b
        with open(os.path.join(salida, "u%02d.mp3" % (n + 1)), "wb") as f: f.write(todo)
    with open(os.path.join(salida, "indice.js"), "w", encoding="utf-8") as f:
        f.write("/* Generado por herramientas/grabar.py: texto: [archivo, byte inicial, bytes] */\nwindow.AUDIO = {\n" + ",\n".join(ind) + "\n};\n")
    print(len(ind), "audios")
