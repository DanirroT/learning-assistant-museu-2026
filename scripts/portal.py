"""Manage the local portal process started by Make."""

import argparse
import fcntl
import json
import os
from pathlib import Path
import signal
import subprocess
import sys
import time

ROOT = Path(__file__).resolve().parents[1]
RUNTIME = ROOT / ".local-portal"
STATE = RUNTIME / "server.json"
LOG = RUNTIME / "server.log"


def process_start(pid):
    try:
        fields = Path(f"/proc/{pid}/stat").read_text().rsplit(")", 1)[1].split()
        if fields[0] != "Z":
            return fields[19]
    except FileNotFoundError:
        pass
    return None


def running():
    if not STATE.exists():
        return None
    info = json.loads(STATE.read_text())
    if info["start"] and process_start(info["pid"]) == info["start"]:
        return info
    STATE.unlink()
    return None


def up(port):
    info = running()
    if info:
        print(f"O portal já está ativo em {info['url']}.")
        return

    url = f"http://127.0.0.1:{port}"
    with LOG.open("ab") as log, LOG.open("rb") as output:
        output.seek(0, os.SEEK_END)
        child = subprocess.Popen(
            [sys.executable, "server.py", "--port", str(port)],
            cwd=ROOT,
            stdin=subprocess.DEVNULL,
            stdout=log,
            stderr=subprocess.STDOUT,
            start_new_session=True,
        )
        started = False
        try:
            start = process_start(child.pid)
            deadline = time.monotonic() + 10
            while child.poll() is None and time.monotonic() < deadline:
                if f"Portal disponível em {url}".encode() in output.read():
                    STATE.write_text(json.dumps({"pid": child.pid, "start": start, "url": url}))
                    started = True
                    print(f"Portal disponível em {url}")
                    return
                time.sleep(0.05)
            raise RuntimeError("O portal não arrancou. Consulte make logs.")
        finally:
            if not started and child.poll() is None:
                child.terminate()
                child.wait(timeout=5)


def down():
    info = running()
    if not info:
        print("O portal está parado.")
        return

    try:
        os.killpg(info["pid"], signal.SIGTERM)
    except ProcessLookupError:
        pass
    deadline = time.monotonic() + 10
    while running():
        if time.monotonic() >= deadline:
            raise RuntimeError("O portal ainda está a terminar. Consulte make status.")
        time.sleep(0.05)
    print("Portal parado.")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("action", choices=("up", "down", "restart", "status"))
    parser.add_argument("--port", type=int, default=8000)
    args = parser.parse_args()
    if not 1 <= args.port <= 65535:
        parser.error("A porta tem de estar entre 1 e 65535.")
    RUNTIME.mkdir(exist_ok=True)
    with (RUNTIME / "lock").open("a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        try:
            if args.action in ("down", "restart"):
                down()
            if args.action in ("up", "restart"):
                up(args.port)
            if args.action == "status":
                info = running()
                print(f"Portal ativo em {info['url']}." if info else "Portal parado.")
        except RuntimeError as error:
            raise SystemExit(str(error))


if __name__ == "__main__":
    main()
