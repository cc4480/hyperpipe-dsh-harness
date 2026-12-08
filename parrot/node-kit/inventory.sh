#!/usr/bin/env bash
# node-kit tool inventory — run ON the target Linux box (any distro:
# Parrot, Kali, Ubuntu, Debian, Arch...). Emits catalog.json next to this
# script (or into $1 if a directory is given).
# Read-only: it only asks the box what it has. Safe to re-run any time.
set -u
OUT_DIR="${1:-$(cd "$(dirname "$0")" && pwd)}"
OUT="$OUT_DIR/catalog.json"
TMP="$(mktemp)"

# Well-known security tools shipped by pentest distros; the scan below also
# catches everything else executable in the standard PATH dirs, so a plain
# Ubuntu/Debian/Arch box is inventoried just as completely.
KNOWN="nmap masscan unicornscan hping3 nuclei subfinder httpx naabu dnsx nikto whatweb
wappalyzer wafw00f sqlmap commix xsser gobuster ffuf feroxbuster dirsearch wfuzz hydra
medusa ncrack john hashcat ophcrack metasploit-framework msfconsole msfvenom searchsploit
exploitdb setoolkit beef-xss burpsuite zaproxy wireshark tshark tcpdump aircrack-ng reaver
wash bully pixiewps kismet bettercap ettercap mitmproxy responder netexec crackmapexec
evil-winrm bloodhound neo4j impacket-scripts secretsdump mimikatz powersploit empire starkiller
volatility3 volatility rekall foremost binwalk exiftool steghide outguess radare2 r2 ghidra
gdb ltrace strace objdump strings xxd socat netcat ncat cryptcat proxychains tor openvas
gvm-feed-update lynis chkrootkit rkhunter clamav yara routersploit sherlock
theharvester recon-ng maltego spiderfoot osrframework maigret phoneinfoga"

emit() { # name path version
  printf '{"name": %s, "path": %s, "version": %s}\n' \
    "$(python3 -c 'import json,sys; print(json.dumps(sys.argv[1]))' "$1")" \
    "$(python3 -c 'import json,sys; print(json.dumps(sys.argv[1]))' "$2")" \
    "$(python3 -c 'import json,sys; print(json.dumps(sys.argv[1]))' "$3")" >> "$TMP"
}

echo "== node-kit inventory ==" >&2
echo "host: $(hostname)   date: $(date -Is)" >&2

# 1) Known tools: present in PATH?
#    The `timeout 3 ... </dev/null` guard is load-bearing: GUI tools (e.g.
#    starkiller) never exit on --version and hung the first inventory runs.
for t in $KNOWN; do
  p="$(command -v "$t" 2>/dev/null || true)"
  [ -n "$p" ] && emit "$t" "$p" "$(timeout 3 "$t" --version </dev/null 2>&1 | head -1 | tr -d '"' | cut -c1-80)"
done

# 2) Everything else executable in the standard dirs (name + path only).
#    Symlinks count: most distro aliases (python, cc, awk) are symlinks, and
#    skipping them is what made the old catalog a 3,221-tool subset of a
#    5,000+ binary box. NODE_KIT_EXTRA_DIRS adds site-specific dirs.
DIRS="/usr/bin /usr/sbin /usr/local/bin /usr/local/sbin /usr/games /opt"
for extra in "$HOME/.local/bin" "$HOME/go/bin" "$HOME/.foundry/bin" \
             "$HOME/opt/pentools/root/usr/bin" "$HOME/opt/pentools/root/usr/sbin"; do
  DIRS="$DIRS $extra"
done
for extra in ${NODE_KIT_EXTRA_DIRS:-}; do DIRS="$DIRS $extra"; done
for d in $DIRS; do
  [ -d "$d" ] || continue
  find "$d" -maxdepth 1 \( -type f -o -type l \) 2>/dev/null | while read -r f; do
    [ -x "$f" ] || continue
    emit "$(basename "$f")" "$f" ""
  done
done

# 3) Dedupe by name (first wins), wrap as JSON
python3 - "$TMP" "$OUT" <<'PY'
import json, sys
seen = {}
for line in open(sys.argv[1]):
    line = line.strip()
    if not line:
        continue
    try:
        e = json.loads(line)
    except Exception:
        continue
    seen.setdefault(e["name"], e)
tools = sorted(seen.values(), key=lambda e: e["name"])
with open(sys.argv[2], "w") as f:
    json.dump({"host_tools": tools, "count": len(tools)}, f, indent=1)
print(f"catalog: {len(tools)} tools -> {sys.argv[2]}")
PY
rm -f "$TMP"
echo "done." >&2
