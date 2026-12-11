# 効果音（drumroll.wav / finish.wav）を作るスクリプト。外部素材なしの自作音源
# 使い方: python3 scripts/generate_sounds.py assets/sounds
import numpy as np, wave, sys
out = sys.argv[1]
rng = np.random.default_rng(7)

def save(path, x, sr, peak=0.92):
    x = x / (np.max(np.abs(x)) + 1e-9) * peak
    with wave.open(path, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
        w.writeframes((x * 32767).astype(np.int16).tobytes())

def lowpass(x, sr, fc):
    a = np.exp(-2*np.pi*fc/sr); y = np.zeros_like(x); p = 0.0
    for i, v in enumerate(x):
        p = (1-a)*v + a*p; y[i] = p
    return y

# ---- ドラムロール：スネアの連打（太めに調律、少し響きを足す） ----
def bandpass(x, sr, lo, hi):
    y = lowpass(x, sr, hi)
    return y - lowpass(y, sr, lo)

sr = 22050; dur = 6.2; n = int(sr*dur); t = np.arange(n)/sr
roll = np.zeros(n)
time = 0.0; hand = 0
while time < dur - 0.03:
    prog = time/dur
    rate = 14 + 12*prog                     # 1秒に14→26打（左右交互）
    accent = 1.0 if hand == 0 else 0.82      # 左右の手の強さの差
    amp = (0.25 + 0.75*prog**1.5) * accent * (0.9 + 0.2*rng.random())
    L = int(0.18*sr); s0 = int(time*sr); e = min(n, s0+L); tt = np.arange(e-s0)/sr
    f = 185*(1 + 0.25*np.exp(-tt*60))       # 胴の音（約185Hz）
    body = np.sin(2*np.pi*np.cumsum(f)/sr)*np.exp(-tt*28)
    wires = rng.standard_normal(e-s0)*np.exp(-tt*22)   # 響き線のザッ
    roll[s0:e] += amp*(0.55*body + wires)
    time += (1.0/rate)*(0.93 + 0.14*rng.random()); hand ^= 1
# 響き線の帯域（約1.2k〜7kHz）を強め、胴の帯域と混ぜる
roll = 1.2*bandpass(roll, sr, 1200, 6000) + 2.2*lowpass(roll, sr, 500)
# 小さな部屋の響き
rev = roll.copy()
for d, g in [(0.023, 0.35), (0.037, 0.28), (0.051, 0.22), (0.079, 0.15)]:
    k = int(d*sr); rev[k:] += g*roll[:-k]
roll = np.tanh(rev*1.2)
fade = np.minimum(1, t/0.08) * np.minimum(1, (dur - t)/0.06)
save(f'{out}/drumroll.wav', roll*fade, sr, peak=0.7)  # シンバルが目立つよう少し小さめ

# ---- 決定：高く大きいシンバル「パーン」 ----
sr = 44100; dur = 2.6; n = int(sr*dur); t = np.arange(n)/sr
freqs = np.array([205.3, 304.4, 369.6, 522.7, 540.0, 800.0]) * 3.2   # 金属の響きをさらに高く
metal = sum(np.sign(np.sin(2*np.pi*f*t + rng.random()*6.28)) for f in freqs)
noise = rng.standard_normal(n)
raw = 0.7*metal/len(freqs) + noise
hp = raw - lowpass(raw, sr, 8000); hp = hp - lowpass(hp, sr, 7000)   # 約8kHzより下を削る
# 明るい芯（9〜14kHz）を少し足す
shine = rng.standard_normal(n); shine = shine - lowpass(shine, sr, 11000)
env = (0.75*np.exp(-t*1.6) + 0.25*np.exp(-t*9)) * (1 - np.exp(-t*1500))
shimmer = 1 + 0.1*np.sin(2*np.pi*6*t)
stick = rng.standard_normal(n)*np.exp(-t*90); stick = stick - lowpass(stick, sr, 4000)
cym = (hp + 0.6*shine)*env*shimmer + 0.6*stick
cym = np.tanh(cym*2.2)   # 圧縮して音を大きく感じさせる
cym *= np.minimum(1, (dur - t)/0.3)
save(f'{out}/finish.wav', cym, sr, peak=0.98)
