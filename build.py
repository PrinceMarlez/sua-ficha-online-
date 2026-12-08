"""Gera Sua_Ficha_Online.apk sem Gradle. Uso: python app/build.py"""
import os
import secrets
import shutil
import subprocess
import zipfile
from pathlib import Path

APP = Path(__file__).resolve().parent
OUT = APP.parent / "Sua_Ficha_Online.apk"
BUILD = APP / "build"
KEYS = APP / "keystore"

LOCAL = Path(os.environ["LOCALAPPDATA"])
SDK = LOCAL / "Android" / "Sdk"
TOOLS = SDK / "build-tools" / "35.0.0"
ANDROID_JAR = SDK / "platforms" / "android-35" / "android.jar"
JDK = next((LOCAL / "Programs" / "treino-jdk17").glob("*/bin"), None)


def run(*args):
    subprocess.run([str(a) for a in args], check=True)


def signing_key():
    """Cria a chave na primeira vez. Atualizar o app exige sempre a mesma chave."""
    store, password = KEYS / "treino.jks", KEYS / "senha.txt"
    if store.exists() != password.exists():
        raise SystemExit(f"Chave incompleta em {KEYS}. Recupere os dois arquivos.")
    if not store.exists():
        KEYS.mkdir(exist_ok=True)
        password.write_text(secrets.token_urlsafe(24), encoding="ascii")
        run(JDK / "keytool.exe", "-genkeypair", "-keystore", store, "-alias", "treino",
            "-keyalg", "RSA", "-keysize", "2048", "-validity", "10000",
            "-dname", "CN=Treino", "-storepass:file", password)
    return store, password


def main():
    if JDK is None or not ANDROID_JAR.exists() or not TOOLS.exists():
        raise SystemExit("Faltam o JDK 17 ou o Android SDK (platform 35, build-tools 35.0.0).")
    shutil.rmtree(BUILD, ignore_errors=True)
    (BUILD / "assets").mkdir(parents=True)
    # npm gera dist/ (index.html, app.js, app.css). No Windows o npm é um .cmd, por isso shell=True.
    subprocess.run("npm run build", cwd=APP, shell=True, check=True)
    for page in (APP / "dist").iterdir():
        shutil.copy(page, BUILD / "assets" / page.name)
    for folder in ("fonts", "vendor"):
        shutil.copytree(APP / folder, BUILD / "assets" / folder)

    java = JDK / "java.exe"
    aapt2 = TOOLS / "aapt2.exe"
    unsigned, aligned = BUILD / "unsigned.apk", BUILD / "aligned.apk"

    run(aapt2, "compile", "--dir", APP / "res", "-o", BUILD / "res.zip")
    run(aapt2, "link", "-I", ANDROID_JAR, "--manifest", APP / "AndroidManifest.xml",
        "-A", BUILD / "assets", "-o", unsigned, BUILD / "res.zip")

    run(JDK / "javac.exe", "--release", "11", "-encoding", "utf-8", "-classpath", ANDROID_JAR,
        "-d", BUILD / "classes", *(APP / "src").rglob("*.java"))
    (BUILD / "dex").mkdir()
    run(java, "-cp", TOOLS / "lib" / "d8.jar", "com.android.tools.r8.D8", "--release",
        "--min-api", "29", "--lib", ANDROID_JAR, "--output", BUILD / "dex",
        *(BUILD / "classes").rglob("*.class"))
    with zipfile.ZipFile(unsigned, "a", zipfile.ZIP_DEFLATED) as apk:
        apk.write(BUILD / "dex" / "classes.dex", "classes.dex")

    run(TOOLS / "zipalign.exe", "-f", "-p", "4", unsigned, aligned)
    store, password = signing_key()
    signer = (java, "-jar", TOOLS / "lib" / "apksigner.jar")
    run(*signer, "sign", "--ks", store, "--ks-key-alias", "treino",
        "--ks-pass", f"file:{password}", "--v4-signing-enabled", "false",
        "--out", OUT, aligned)
    run(*signer, "verify", "--verbose", OUT)
    print(f"APK pronto: {OUT} ({OUT.stat().st_size / 1024:.0f} KB)")


if __name__ == "__main__":
    main()
