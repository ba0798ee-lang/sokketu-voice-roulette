# 効果音（drumroll.wav / finish.wav）を作るスクリプト。外部素材なしの自作音源
# 使い方: python3 scripts/generate_sounds.py assets/sounds
import numpy as np, wave, sys
out = sys.argv[1]
rng = np.random.default_rng(7)

def save(path, x, sr):
    x = x / (np.max(np.abs(x)) + 1e-9) * 0.92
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
save(f'{out}/drumroll.wav', roll*fade, sr)

# ---- 決定：高めのシンバル「パーン」 ----
sr = 44100; dur = 1.8; n = int(sr*dur); t = np.arange(n)/sr
# 金属の響き：高い周波数の矩形波を重ねる（電子ハットの作り方）
freqs = np.array([205.3, 304.4, 369.6, 522.7, 540.0, 800.0]) * 2.2
metal = sum(np.sign(np.sin(2*np.pi*f*t + rng.random()*6.28)) for f in freqs)
noise = rng.standard_normal(n)
raw = 0.6*metal/len(freqs) + noise
# 高い音だけ残す（ゆるいハイパス2回 ＝ 約6kHz より下を削る）
hp = raw - lowpass(raw, sr, 6000); hp = hp - lowpass(hp, sr, 5000)
env = np.exp(-t*2.6) * (1 - np.exp(-t*900))
shimmer = 1 + 0.08*np.sin(2*np.pi*7*t)
stick = rng.standard_normal(n)*np.exp(-t*120)
stick = stick - lowpass(stick, sr, 3000)
cym = hp*env*shimmer + 0.5*stick
cym *= np.minimum(1, (dur - t)/0.15)
save(f'{out}/finish.wav', cym, sr)
