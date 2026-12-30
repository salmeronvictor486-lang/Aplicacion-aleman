"""Graba las voces del curso con Piper (voz Thorsten, licencia CC0). Uso:
     pip install piper-tts lameenc soxr numpy
     node herramientas/textos.js > textos.json
     python herramientas/grabar.py textos.json de_DE-thorsten-medium.onnx audio
   Crea un MP3 por unidad y audio/indice.js, que dice en qué byte empieza cada frase."""
import json, sys, os, re
from concurrent.futures import ProcessPoolExecutor

# Cada personaje suena distinto: >1 más aguda, <1 más grave.
TONO = {"Anna": 1.17, "Sara": 1.22, "Frau Keller": 1.13, "Lukas": 1.04, "Herr Meier": 0.94, "Luis": 1.0}
voz = None

def graba(tarea):
    global voz
    import numpy as np, lameenc, soxr
    from piper import PiperVoice, SynthesisConfig
    n, textos, modelo, salida = tarea
    if voz is None:
        import onnxruntime as ort
        o = ort.SessionOptions(); o.intra_op_num_threads = 1
        voz = PiperVoice.load(modelo); voz.session = ort.InferenceSession(modelo, o, providers=["CPUExecutionProvider"])
    sr, lento = voz.config.sample_rate, 1.14 if n < 12 else 1.07 if n < 24 else 1.0
    todo, indice = bytearray(), []
    for clave, texto, quien in textos:
        t = re.sub(r"\s*…\s*", ", ", texto).replace("B1-", "B eins ")
        k = TONO.get(quien, 1.0)
        a = np.concatenate([c.audio_float_array for c in voz.synthesize(t, SynthesisConfig(length_scale=lento * k))])
        if k != 1.0: a = soxr.resample(a, sr * k, sr)
        a = a / max(1e-3, float(np.abs(a).max())) * 0.89
        a = np.concatenate([np.zeros(int(sr * .06), a.dtype), a, np.zeros(int(sr * .12), a.dtype)])
        e = lameenc.Encoder(); e.set_bit_rate(40); e.set_in_sample_rate(sr); e.set_channels(1); e.set_quality(2); e.silence()
        mp3 = bytes(e.encode((a * 32767).astype("<i2").tobytes()) + e.flush())
        indice.append((clave, len(todo), len(mp3))); todo += mp3
    with open(os.path.join(salida, "u%02d.mp3" % (n + 1)), "wb") as f: f.write(todo)
    return n, indice

if __name__ == "__main__":
    textos, modelo, salida = json.load(open(sys.argv[1], encoding="utf-8")), sys.argv[2], sys.argv[3]
    with ProcessPoolExecutor(4) as p:
        r = sorted(p.map(graba, [(n, t, modelo, salida) for n, t in enumerate(textos)]))
    ind = {c: [n + 1, a, l] for n, i in r for c, a, l in i}
    with open(os.path.join(salida, "indice.js"), "w", encoding="utf-8") as f:
        f.write("/* Generado por herramientas/grabar.py: texto: [unidad, byte inicial, bytes] */\nwindow.AUDIO = {\n")
        f.write(",\n".join(json.dumps(c, ensure_ascii=False) + ":" + json.dumps(v, separators=(",", ":")) for c, v in ind.items()))
        f.write("\n};\n")
    print(len(ind), "audios")
