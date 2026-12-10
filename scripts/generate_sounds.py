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

# ---- ドラムロール：低いタム／ティンパニ風、重低音が響く ----
sr = 22050; dur = 6.2; n = int(sr*dur); t = np.arange(n)/sr
roll = np.zeros(n)
# 打つ間隔：はじめ ゆっくり → 細かく
time = 0.0; k = 0
while time < dur - 0.05:
    prog = time/dur
    rate = 9 + 9*prog            # 1秒に9→18打
    amp = (0.35 + 0.65*prog**1.3) * (0.85 + 0.3*rng.random())
    L = int(0.45*sr); s = int(time*sr); e = min(n, s+L); tt = np.arange(e-s)/sr
    f0 = 58 + 6*rng.random()     # 低い音程（約60Hz）
    f = f0*(1 + 0.6*np.exp(-tt*40))   # 打った瞬間だけ少し高く、すぐ沈む
    ph = 2*np.pi*np.cumsum(f)/sr
    body = np.sin(ph)*np.exp(-tt*6) + 0.7*np.sin(2*ph*1.01)*np.exp(-tt*9) + 0.3*np.sin(3*ph*1.02)*np.exp(-tt*14)
    skin = rng.standard_normal(e-s)*np.exp(-tt*60)*0.25
    roll[s:e] += amp*(body + skin)
    time += 1.0/rate; k += 1
# 床が鳴るような重低音のうなり（35〜45Hz）
sub = np.sin(2*np.pi*(38*t + 2*t**2/dur)) * (0.25 + 0.75*(t/dur)**1.5) * 0.6
rumble = lowpass(rng.standard_normal(n), sr, 120) * 4 * (0.3 + 0.7*t/dur)
roll = roll + sub + rumble
roll = np.tanh(roll*1.3)          # 少し歪ませて厚みを出す
fade = np.minimum(1, t/0.15) * np.minimum(1, (dur - t)/0.1)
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
