#!/usr/bin/env python3
"""Build a compact code-mode catalog for the node-kit gateway.

The gateway shows the model two tools (search, execute). It does not need one
typed stub per binary: a single `run(name, argv)` entry reaches every catalog
entry. This builder therefore stores the catalog as a directory table plus
array rows, which cuts the enriched catalog by ~87% while covering every
binary the box has.

Input (v1):  {host_tools|tools: [{name, path, version}]}   from inventory.sh
Output (v2): {v:2, host, count, dirs, categories, tools: [[name, dir, cat, risk]]}

  risk: 0 = standard, 1 = destructive-hint

Usage:
  python3 build-catalog.py [catalog.json] [catalog-compact.json]
  python3 build-catalog.py --legacy ...   # old enriched shape, with stubs
"""
import json, os, re, sys, collections

SRC = 'catalog.json'
OUT = 'catalog-compact.json'

# name-substring -> category (first match wins; order matters)
CATEGORIES = [
    ('active-directory', ['netexec', 'bloodhound', 'responder', 'evil-winrm',
        'enum4linux', 'smbmap', 'kerbrute', 'impacket', 'getnpusers',
        'getuserspns', 'psexec', 'wmiexec', 'smbexec', 'secretsdump',
        'ntlmrelayx', 'mimikatz', 'certipy', 'ldapdomaindump', 'adexplorer']),
    ('wireless', ['aircrack', 'airmon', 'airodump', 'aireplay', 'airbase',
        'wifite', 'kismet', 'reaver', 'bully', 'pixiewps', 'wash',
        'mdk4', 'mdk3', 'hostapd', 'eaphammer', 'fluxion', 'fern']),
    ('web', ['sqlmap', 'nikto', 'gobuster', 'ffuf', 'dirb', 'dirbuster',
        'burpsuite', 'zaproxy', 'mitmproxy', 'httpx', 'wafw00f',
        'whatweb', 'wpscan', 'joomscan', 'skipfish', 'xsser', 'commix',
        'tplmap', 'arachni', 'wapiti', 'davtest', 'cadaver', 'droopescan',
        'feroxbuster', 'dirsearch', 'wfuzz', 'hydra']),
    ('password', ['hashcat', 'john', 'medusa', 'ncrack', 'cewl', 'crunch',
        'ophcrack', 'hashid', 'hash-identifier', 'cupp', 'mentalist',
        'rsmangler', 'pipal', 'samdump', 'chntpw', 'mimikatz']),
    ('exploit', ['msfconsole', 'msfvenom', 'msfrpcd', 'msfdb', 'setoolkit',
        'routersploit', 'exploit', 'shellnoob', 'beef', 'gophish',
        'king-phisher', 'socialfish', 'shellter', 'unicorn']),
    ('forensics-reversing', ['ghidra', 'gdb', 'binwalk', 'volatility',
        'autopsy', 'exiftool', 'foremost', 'radare2', 'r2', 'cutter',
        'scalpel', 'bulk-extractor', 'sleuthkit', 'fls', 'icat', 'tsk',
        'steghide', 'stegseek', 'outguess', 'pngcheck', 'xxd', 'objdump',
        'readelf', 'ltrace', 'strace', 'apktool', 'jadx', 'dex2jar',
        'yara', 'chkrootkit', 'rkhunter', 'lynis']),
    ('recon-osint', ['nmap', 'masscan', 'sherlock', 'recon-ng', 'amass',
        'dnsrecon', 'dnsenum', 'fierce', 'netdiscover', 'arp-scan',
        'unicornscan', 'zmap', 'hping', 'nping', 'theharvester',
        'spiderfoot', 'maltego', 'shodan', 'censys', 'sublist3r',
        'dnsmap', 'dmitry', 'whois', 'dig', 'host', 'nslookup',
        'traceroute', 'tracepath', 'metagoofil', 'osrframework']),
    ('network', ['wireshark', 'tshark', 'tcpdump', 'ettercap', 'bettercap',
        'socat', 'netcat', 'ncat', 'nc', 'proxychains', 'tor', 'chisel',
        'ligolo', 'iodine', 'dns2tcp', 'ptunnel', 'squid', 'openvpn',
        'wireguard', 'wg', 'iptables', 'nft', 'ss', 'ip', 'ethtool',
        'iperf', 'mtr', 'fping', '2ping', '0trace']),
]

DESTRUCTIVE = re.compile(
    r'(wipe|shred|mkfs|fdisk|parted|cfdisk|sfdisk|flood|slowloris|hulk|'
    r'goldeneye|xerxes|dos-|-dos|stress|f3write|badblocks|ddrescue|'
    r'format|eraser|bleachbit|deauth|jammer)', re.I)

def classify(name):
    low = name.lower()
    for cat, keys in CATEGORIES:
        if any(k in low for k in keys):
            return cat
    return 'general'

def read_tools(path):
    raw = json.load(open(path))
    tools = raw.get('tools', raw.get('host_tools', []))
    if not isinstance(tools, list):
        raise SystemExit('catalog: no tools array in ' + path)
    if tools and isinstance(tools[0], list):
        dirs = raw.get('dirs', [])
        cats = raw.get('categories', ['general'])
        return raw.get('host', 'host'), [
            {'name': r[0], 'path': dirs[r[1]] + '/' + r[0],
             'category': cats[r[2]] if len(r) > 2 else 'general',
             'risk': 'destructive-hint' if len(r) > 3 and r[3] else 'standard'}
            for r in tools]
    return raw.get('host', 'host'), [
        {'name': t['name'], 'path': t['path'],
         'category': t.get('category') or classify(t['name']),
         'risk': t.get('risk') or ('destructive-hint' if DESTRUCTIVE.search(t['name']) else 'standard')}
        for t in tools]

def compact(host, tools):
    dirs, cats = [], ['general']
    didx, cidx = {}, {'general': 0}
    rows = []
    for t in sorted(tools, key=lambda x: x['name']):
        d = t['path'].rsplit('/', 1)[0] if '/' in t['path'] else ''
        if d not in didx:
            didx[d] = len(dirs); dirs.append(d)
        c = t.get('category', 'general')
        if c not in cidx:
            cidx[c] = len(cats); cats.append(c)
        rows.append([t['name'], didx[d], cidx[c], 1 if t.get('risk') == 'destructive-hint' else 0])
    return {'v': 2, 'host': host, 'count': len(rows), 'dirs': dirs,
            'categories': cats, 'tools': rows}

def legacy(host, tools):
    out = []
    for t in sorted(tools, key=lambda x: x['name']):
        out.append({'name': t['name'], 'path': t['path'], 'version': '',
                    'category': t.get('category', 'general'),
                    'risk': t.get('risk', 'standard'),
                    'stub': f"{t['name']}(args: string[]) -> {{ stdout, stderr, exit_code }}"})
    return {'host': host, 'count': len(out), 'tools': out}

def main(argv):
    legacy_mode = '--legacy' in argv
    args = [a for a in argv if not a.startswith('--')]
    src = args[0] if args else SRC
    out = args[1] if len(args) > 1 else ('catalog-enriched.json' if legacy_mode else OUT)
    if not os.path.exists(src):
        raise SystemExit('catalog: missing input ' + src)
    host, tools = read_tools(src)
    doc = legacy(host, tools) if legacy_mode else compact(host, tools)
    with open(out, 'w') as f:
        json.dump(doc, f, separators=(',', ':') if not legacy_mode else None, indent=None if not legacy_mode else 1)
    size = os.path.getsize(out)
    print(f'catalog: {len(tools)} tools -> {out} ({size} bytes)')
    if not legacy_mode:
        print(f'  dirs: {len(doc["dirs"])}  categories: {len(doc["categories"])}  format: v2')
    return 0

if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
