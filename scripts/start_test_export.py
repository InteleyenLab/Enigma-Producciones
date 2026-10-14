#!/usr/bin/env python3
"""Arranca el build de producción de la EXPORTACIÓN (puerto 3001) como demonio
de doble fork para probar que la exportación es 100% funcional por sí sola."""
import os, time, signal

CWD = "/tmp/enigma-test"

def daemonize_and_exec():
    try:
        for pid in os.popen("pgrep -f 'next start -p 3001'").read().split():
            try: os.kill(int(pid), signal.SIGTERM)
            except Exception: pass
        time.sleep(1)
    except Exception:
        pass
    pid = os.fork()
    if pid == 0:
        os.setsid()
        pid2 = os.fork()
        if pid2 == 0:
            devnull = os.open(os.devnull, os.O_RDWR)
            for fd in (0, 1, 2):
                os.dup2(devnull, fd)
            os.chdir(CWD)
            os.execvp("bun", ["bun", "run", "start"])  # next start -p ${PORT:-3000}
        os._exit(0)
    os.waitpid(pid, 0)

if __name__ == "__main__":
    daemonize_and_exec()
    print("servidor de prueba en :3001 relanzado (doble fork)")
