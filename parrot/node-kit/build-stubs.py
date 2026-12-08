#!/usr/bin/env python3
"""node-kit (mechanical pass): enrich catalog.json with category + risk
classification and Code Mode stub signatures. Heuristic first pass — categories
are for search ranking; every tool stays callable. The scope gate is the brake.
Distro-agnostic: categories/risk are name heuristics, valid on any host.

Usage: build-stubs.py [catalog.json] [catalog-enriched.json]
"""
import json, re, collections, socket, sys

SRC = sys.argv[1] if len(sys.argv) > 1 else "catalog.json"
OUT = sys.argv[2] if len(sys.argv) > 2 else "catalog-enriched.json"

# name-substring -> category (first match wins; order matters)
CATEGORIES = [
    ("active-directory", ["netexec", "bloodhound", "responder", "evil-winrm",
        "enum4linux", "smbmap", "kerbrute", "impacket", "getnpusers",
        "getuserspns", "psexec", "wmiexec", "smbexec", "secretsdump",
        "ntlmrelayx", "mimikatz", "certipy", "ldapdomaindump", "adexplorer"]),
    ("wireless", ["aircrack", "airmon", "airodump", "aireplay", "airbase",
        "wifite", "kismet", "reaver", "bully", "pixiewps", "wash",
        "mdk4", "mdk3", "hostapd", "eaphammer", "fluxion", "fern"]),
    ("web", ["sqlmap", "nikto", "gobuster", "ffuf", "dirb", "dirbuster",
        "burpsuite", "zaproxy", "zaproxy", "mitmproxy", "httpx", "wafw00f",
        "whatweb", "wpscan", "joomscan", "skipfish", "xsser", "commix",
        "tplmap", "arachni", "wapiti", "davtest", "cadaver", "droopescan",
        "gobuster", "feroxbuster", "dirsearch", "wfuzz", "hydra"]),
    ("password", ["hashcat", "john", "medusa", "ncrack", "cewl", "crunch",
        "ophcrack", "hashid", "hash-identifier", "cupp", "mentalist",
        "rsmangler", "pipal", "samdump", "chntpw", "mimikatz"]),
    ("exploit", ["msfconsole", "msfvenom", "msfrpcd", "msfdb", "setoolkit",
        "routersploit", "exploit", "shellnoob", "beef", "gophish",
        "king-phisher", "socialfish", "shellter", "unicorn"]),
    ("forensics-reversing", ["ghidra", "gdb", "binwalk", "volatility",
        "autopsy", "exiftool", "foremost", "radare2", "r2", "cutter",
        "scalpel", "bulk-extractor", "sleuthkit", "fls", "icat", "tsk",
        "steghide", "stegseek", "outguess", "pngcheck", "xxd", "objdump",
        "readelf", "ltrace", "strace", "apktool", "jadx", "dex2jar",
        "yara", "chkrootkit", "rkhunter", "lynis"]),
    ("recon-osint", ["nmap", "masscan", "sherlock", "recon-ng", "amass",
        "dnsrecon", "dnsenum", "fierce", "netdiscover", "arp-scan",
        "unicornscan", "zmap", "hping", "nping", "theharvester",
        "spiderfoot", "maltego", "shodan", "censys", "sublist3r",
        "dnsmap", "dmitry", "whois", "dig", "host", "nslookup",
        "traceroute", "tracepath", "metagoofil", "osrframework"]),
    ("network", ["wireshark", "tshark", "tcpdump", "ettercap", "bettercap",
        "socat", "netcat", "ncat", "nc", "proxychains", "tor", "chisel",
        "ligolo", "iodine", "dns2tcp", "ptunnel", "squid", "openvpn",
        "wireguard", "wg", "iptables", "nft", "ss", "ip", "ethtool",
        "iperf", "mtr", "fping", "2ping", "0trace"]),
]

# destructive-hint: name patterns for tools whose primary purpose is
# destruction, flooding/DoS, disk wiping/formatting, or stress overload.
DESTRUCTIVE = re.compile(
    r"(wipe|shred|mkfs|fdisk|parted|cfdisk|sfdisk|flood|slowloris|hulk|"
    r"goldeneye|xerxes|dos-|-dos|stress|f3write|badblocks|ddrescue|"
    r"format|eraser|bleachbit|deauth|jammer)", re.I)

def classify(name):
    low = name.lower()
    for cat, keys in CATEGORIES:
        for k in keys:
            if k in low:
                return cat
    return "general"

def main():
    d = json.load(open(SRC))
    tools = d.get("host_tools") or d.get("tools") or []
    out, cats, risks = [], collections.Counter(), collections.Counter()
    for t in tools:
        name = t["name"]
        cat = classify(name)
        risk = "destructive-hint" if DESTRUCTIVE.search(name) else "standard"
        cats[cat] += 1
        risks[risk] += 1
        out.append({
            "name": name,
            "path": t["path"],
            "version": t.get("version", ""),
            "category": cat,
            "risk": risk,
            "stub": f"{name}(args: string[]) -> {{ stdout, stderr, exit_code }}",
        })
    json.dump({"host": socket.gethostname(), "count": len(out), "tools": out},
              open(OUT, "w"), indent=1)
    print("total:", len(out))
    print("by category:")
    for c, n in cats.most_common():
        print(f"  {c}: {n}")
    print("by risk:", dict(risks))

if __name__ == "__main__":
    main()
