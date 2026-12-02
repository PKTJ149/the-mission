"use client";
/* eslint-disable @next/next/no-img-element -- plain <img> for the brand logo, like the rest of the app */

import { MotionConfig } from "motion/react";
import { useRouter } from "next/navigation";
import { useState, type CSSProperties, type FormEvent } from "react";
import { BANNERS, BannerStrip } from "./banner-strip";
import { GlassWave } from "./glass-wave";
import { LangSelect } from "./lang-select";
import styles from "./login.module.css";

// Mockup login. Our own layout (PK, 02-12-2026): two panels, the 1:1 banner slider on the left and the
// sign-in card on the right (stacked on phones, card first); the background and glass wave take the
// colour of the banner on show.
// The card asks for the same things as the original LSM login (lsm-bo-reference/source/_nuxt/a3012f3.js):
// username, password, language, a "not a robot" check, then a 2FA code. Nothing is checked or saved.
export function LoginPage({ fontClassName }: { fontClassName: string }) {
  const router = useRouter();
  const [step, setStep] = useState<"credentials" | "twofa">("credentials");
  const [showPassword, setShowPassword] = useState(false);
  const [human, setHuman] = useState(false);
  const [loading, setLoading] = useState(false);
  const [bannerIndex, setBannerIndex] = useState(0);
  const tone = BANNERS[bannerIndex].tone;

  // a short pause so the button's loading state is visible, like a real sign-in
  const afterPause = (next: () => void) => {
    setLoading(true);
    window.setTimeout(() => {
      setLoading(false);
      next();
    }, 700);
  };

  const onSignIn = (e: FormEvent) => {
    e.preventDefault();
    if (loading || !human) return;
    afterPause(() => setStep("twofa"));
  };

  const onVerify = (e: FormEvent) => {
    e.preventDefault();
    if (loading) return;
    afterPause(() => router.push("/dashboard"));
  };

  const spinner = (text: string) => (
    <>
      <i className="pi pi-spin pi-spinner" aria-hidden="true" />
      {text}
    </>
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className={`${styles.page} ${fontClassName}`} style={{ "--tone-a": tone.a, "--tone-b": tone.b } as CSSProperties}>
        <header className={styles.header}>
          <img className={styles.logo} src="/icon/AUTO-FAST-TRACK.png" width={1200} height={596} alt="AUTO FAST TRACK" />
          <p className={styles.kicker}>
            <span className={styles.kickerDot} aria-hidden="true" />
            ใหม่! Mini Games &amp; Missions
          </p>
        </header>

        <main className={styles.main}>
          <GlassWave />

          {/* first in the DOM so keyboard and phone users reach the form first; CSS puts it on the right */}
          <div className={styles.signIn}>
            {/* heading sits above the glass card, centred (PK, 22-11-2026) */}
            <div className={styles.heading}>
              <h1 className={styles.title}>{step === "credentials" ? "เข้าสู่ระบบ" : "ยืนยันตัวตน"}</h1>
              <span className={styles.demo}>
                <i className="pi pi-info-circle" aria-hidden="true" />
                โหมดตัวอย่าง
              </span>
            </div>

            {step === "credentials" ? (
              <form className={styles.card} onSubmit={onSignIn}>
                <label className={styles.label} htmlFor="login-username">
                  ชื่อผู้ใช้
                </label>
                <div className={styles.field}>
                  <i className="pi pi-user" aria-hidden="true" />
                  <input id="login-username" name="username" type="text" autoComplete="username" placeholder="ชื่อผู้ใช้" />
                </div>

                <label className={styles.label} htmlFor="login-password">
                  รหัสผ่าน
                </label>
                <div className={styles.field}>
                  <i className="pi pi-unlock" aria-hidden="true" />
                  <input
                    id="login-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="รหัสผ่าน"
                  />
                  <button
                    type="button"
                    className={styles.eye}
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"}
                    aria-pressed={showPassword}
                  >
                    <i className={showPassword ? "pi pi-eye-slash" : "pi pi-eye"} aria-hidden="true" />
                  </button>
                </div>

                <span className={styles.label} id="login-lang-label">
                  ภาษา
                </span>
                <LangSelect labelId="login-lang-label" />

                {/* ORIGINAL: a Google reCAPTCHA v2 box; "เข้าสู่ระบบ" stays disabled until it is ticked. */}
                <label className={`${styles.robot}${human ? ` ${styles.robotDone}` : ""}`}>
                  <input type="checkbox" checked={human} onChange={(e) => setHuman(e.target.checked)} />
                  <span className={styles.robotBox} aria-hidden="true">
                    <i className="pi pi-check" />
                  </span>
                  ฉันไม่ใช่โปรแกรมอัตโนมัติ
                  <i className={`pi pi-shield ${styles.robotIcon}`} aria-hidden="true" />
                </label>

                <button type="submit" className={styles.submit} disabled={loading || !human} aria-busy={loading}>
                  {loading ? (
                    spinner("กำลังเข้าสู่ระบบ…")
                  ) : (
                    <>
                      เข้าสู่ระบบ
                      <i className="pi pi-arrow-right" aria-hidden="true" />
                    </>
                  )}
                </button>
              </form>
            ) : (
              // Second step, as in the original when the account has 2FA turned on.
              // ORIGINAL: a first sign-in shows a QR code to scan instead ("กรุณาอย่าปิดหน้าจอจนกว่าจะสแกน QR Code เสร็จ").
              <form className={styles.card} onSubmit={onVerify}>
                <p className={styles.sub}>กรอกรหัส 2FA จากแอปยืนยันตัวตนของคุณ</p>

                <label className={styles.label} htmlFor="login-code">
                  2FA
                </label>
                <div className={styles.field}>
                  <i className="pi pi-key" aria-hidden="true" />
                  <input
                    id="login-code"
                    name="code"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    placeholder="2FA"
                    required
                    autoFocus
                  />
                </div>

                <button type="submit" className={styles.submit} disabled={loading} aria-busy={loading}>
                  {loading ? (
                    spinner("กำลังตรวจสอบ…")
                  ) : (
                    <>
                      <i className="pi pi-user" aria-hidden="true" />
                      Submit
                    </>
                  )}
                </button>

                <button type="button" className={styles.back} onClick={() => setStep("credentials")}>
                  <i className="pi pi-arrow-left" aria-hidden="true" />
                  กลับไปหน้าเข้าสู่ระบบ
                </button>
              </form>
            )}
          </div>

          <div className={styles.banner}>
            <BannerStrip onOpen={() => router.push("/minigames-preview")} onIndexChange={setBannerIndex} />
          </div>

          <p className={styles.footnote}>V 1.0.0 · © LSM-SYSTEM</p>
        </main>
      </div>
    </MotionConfig>
  );
}
