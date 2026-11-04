import React, { useState } from 'react';
import { Terminal, ShieldAlert, Cpu, Lock, CheckCircle2, Award, Zap, HelpCircle, RefreshCw, Send, Play, Server, Key, Flag, ExternalLink } from 'lucide-react';

export const TryHackMeLabTab: React.FC<{ studentId?: string }> = ({ studentId }) => {
  const [terminalInput, setTerminalInput] = useState('');
  const [terminalHistory, setTerminalHistory] = useState<Array<{ cmd: string; output: string; time: string }>>([
    {
      cmd: 'init-lab-connection --target 10.10.14.88',
      output: `[GHOST OFFENSIVE LABS v4.9 - TRYHACKME STYLE SANDBOX]
[+] Target Machine Spawned: 10.10.14.88 (vulnerable-target.ghost.local)
[+] OS Kernel: Linux 6.8.0-ghost (Ubuntu 24.04 LTS x86_64)
[+] Clearance Level required: OSCP / IIT-GRADE EXPLOITATION
[+] Type 'help' or 'nmap -sV 10.10.14.88' to start reconnaissance.`,
      time: new Date().toLocaleTimeString(),
    },
  ]);

  const [userFlagInput, setUserFlagInput] = useState('');
  const [rootFlagInput, setRootFlagInput] = useState('');
  const [userFlagSolved, setUserFlagSolved] = useState(false);
  const [rootFlagSolved, setRootFlagSolved] = useState(false);
  const [points, setPoints] = useState(0);

  const CORRECT_USER_FLAG = 'GHOST{OSCP_KERNEL_EXPLOIT_USER_FLAG_9981}';
  const CORRECT_ROOT_FLAG = 'GHOST{IIT_OFFENSIVE_SECURITY_ROOT_MASTERY_2026}';

  const handleCommandSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!terminalInput.trim()) return;

    const rawCmd = terminalInput.trim();
    const cmdLower = rawCmd.toLowerCase();
    let response = '';

    if (cmdLower === 'help') {
      response = `AVAILABLE TRYHACKME LAB COMMANDS:
- nmap -sV 10.10.14.88              : Port scan target
- gobuster dir -u http://10.10.14.88: Web directory brute force
- curl http://10.10.14.88/api/vault : Inspect REST API endpoint
- python3 exploit.py 10.10.14.88    : Run memory buffer overflow exploit
- cat /user.txt                     : Read user flag (when shell obtained)
- sudo -l                           : Check privilege escalation vectors
- ./ebpf_mon --exploit              : Run root privilege escalation exploit
- cat /root/root.txt                : Read root flag
- clear                             : Clear terminal window`;
    } else if (cmdLower.includes('nmap')) {
      response = `Starting Nmap 7.94 ( https://nmap.org ) at 2026-08-11
Nmap scan report for 10.10.14.88 (vulnerable-target.ghost.local)
Host is up (0.0012s latency).
PORT     STATE SERVICE VERSION
22/tcp   open  ssh     OpenSSH 9.6p1 Ubuntu
80/tcp   open  http    Apache httpd 2.4.58 ((Ubuntu))
8080/tcp open  http-proxy Ghost Academy Java Spring Boot 3.2
9999/tcp open  abacus? Vulnerable eBPF Buffer Probe Service

Service Info: OS: Linux; CPE: cpe:/o:linux:linux_kernel:6.8.0`;
    } else if (cmdLower.includes('gobuster') || cmdLower.includes('dirb')) {
      response = `===============================================================
Gobuster v3.6 - Multi-Threaded Web Directory Scanner
===============================================================
[+] Url:                     http://10.10.14.88/
[+] Threads:                 50
===============================================================
/index.html          (Status: 200) [Size: 4120]
/admin               (Status: 403) [Size: 280]
/api/secret-vault    (Status: 200) [Size: 512] [JSON API]
/kernel-exploit      (Status: 200) [Size: 1024] [C Source]
===============================================================`;
    } else if (cmdLower.includes('curl') && cmdLower.includes('vault')) {
      response = `HTTP/1.1 200 OK
Content-Type: application/json

{
  "service": "Ghost Neural Vault",
  "vulnerability": "eBPF Buffer Overflow on Port 9999",
  "hint": "Run 'python3 exploit.py 10.10.14.88 9999' to trigger stack smash"
}`;
    } else if (cmdLower.includes('exploit.py') || cmdLower.includes('python3 exploit')) {
      response = `[+] Target: 10.10.14.88:9999
[+] Sending NOP Sled (128 bytes) + Shellcode (256 bytes) + ROP Chain
[+] Overwriting Instruction Pointer EIP with 0x7fff5fbff710...
[+] Payload Sent! Spawning reverse shell...
[+] Connected to 10.10.14.88:9999!
www-data@vulnerable-target:/var/www/html$
[HINT: Type 'cat /user.txt' to retrieve the User Flag]`;
    } else if (cmdLower.includes('cat /user.txt') || cmdLower.includes('cat user.txt')) {
      response = `www-data@vulnerable-target:/$ cat /user.txt
${CORRECT_USER_FLAG}`;
    } else if (cmdLower.includes('sudo -l') || cmdLower.includes('priv')) {
      response = `Matching Defaults entries for www-data on vulnerable-target:
    env_reset, mail_badpass, secure_path=/usr/local/sbin\\:/usr/local/bin\\:/usr/sbin\\:/usr/bin

User www-data may run the following commands on vulnerable-target:
    (ALL : ALL) NOPASSWD: /usr/bin/ebpf_mon`;
    } else if (cmdLower.includes('ebpf_mon')) {
      response = `[+] Executing /usr/bin/ebpf_mon with root SUID capabilities...
[+] Bypassing Linux Kernel Address Space Layout Randomization (KASLR)...
[+] Injecting ring buffer root exploit...
[+] Privilege Escalation Successful!
root@vulnerable-target:/#
[HINT: Type 'cat /root/root.txt' to retrieve the Root Flag]`;
    } else if (cmdLower.includes('cat /root/root.txt') || cmdLower.includes('cat root.txt')) {
      response = `root@vulnerable-target:/# cat /root/root.txt
${CORRECT_ROOT_FLAG}`;
    } else if (cmdLower === 'clear') {
      setTerminalHistory([]);
      setTerminalInput('');
      return;
    } else {
      response = `bash: ${rawCmd}: command not found. Type 'help' for available lab commands.`;
    }

    setTerminalHistory((prev) => [
      ...prev,
      { cmd: rawCmd, output: response, time: new Date().toLocaleTimeString() },
    ]);
    setTerminalInput('');
  };

  const handleUserFlagSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (userFlagInput.trim() === CORRECT_USER_FLAG) {
      setUserFlagSolved(true);
      setPoints((p) => p + 250);
    } else {
      alert('Incorrect User Flag! Try searching the system via terminal.');
    }
  };

  const handleRootFlagSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (rootFlagInput.trim() === CORRECT_ROOT_FLAG) {
      setRootFlagSolved(true);
      setPoints((p) => p + 250);
    } else {
      alert('Incorrect Root Flag! Perform privilege escalation in terminal.');
    }
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Target Machine Overview Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-4">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-rose-500/10 border border-rose-500/40 rounded-2xl flex items-center justify-center text-rose-400 shrink-0 shadow-lg shadow-rose-950">
              <ShieldAlert className="w-8 h-8 animate-pulse text-rose-400" />
            </div>
            <div>
              <div className="flex items-center gap-2 font-mono text-xs text-rose-400">
                <span className="w-2 h-2 bg-rose-500 rounded-full animate-ping" />
                <span className="font-bold">TRYHACKME CYBER LAB & PENETRATION SANDBOX</span>
              </div>
              <h2 className="text-xl font-bold text-white tracking-tight mt-0.5">
                Target Machine: <span className="text-cyan-300 font-mono">vulnerable-target.ghost.local</span>
              </h2>
              <p className="text-xs text-slate-400 mt-1 font-mono">
                IP: <strong className="text-white bg-slate-950 px-2 py-0.5 rounded border border-slate-800">10.10.14.88</strong> • Difficulty: <strong className="text-rose-400">INSANE (OSCP / IIT-GRADE)</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 font-mono text-xs">
            <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-left">
              <div className="text-[10px] text-slate-400 uppercase">Lab Reward Score</div>
              <div className="text-emerald-400 font-bold text-sm">{points} / 500 PTS</div>
            </div>

            <button
              onClick={() => {
                setTerminalHistory([
                  {
                    cmd: 'reset-machine --target 10.10.14.88',
                    output: '[+] Virtual Machine reset successfully. IP: 10.10.14.88\n[+] Type "help" to start attack vector.',
                    time: new Date().toLocaleTimeString(),
                  },
                ]);
              }}
              className="px-4 py-3 bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 rounded-xl font-bold flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4 text-cyan-400" /> RESET TARGET VM
            </button>
          </div>
        </div>

        {/* Flag Submission Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          {/* User Flag */}
          <div className={`p-4 rounded-xl border font-mono text-xs transition-all ${userFlagSolved ? 'bg-emerald-950/30 border-emerald-500/50' : 'bg-slate-950 border-slate-800'}`}>
            <div className="flex justify-between items-center mb-2">
              <span className="font-bold text-cyan-400 flex items-center gap-1.5">
                <Flag className="w-4 h-4 text-cyan-400" /> USER FLAG (250 PTS)
              </span>
              {userFlagSolved ? (
                <span className="text-emerald-400 font-bold flex items-center gap-1 text-[11px]">
                  <CheckCircle2 className="w-4 h-4" /> SOLVED
                </span>
              ) : (
                <span className="text-slate-500 text-[10px]">UNSOLVED</span>
              )}
            </div>

            {userFlagSolved ? (
              <div className="p-2.5 bg-slate-900 rounded-lg text-emerald-300 font-bold text-[11px] truncate">
                {CORRECT_USER_FLAG}
              </div>
            ) : (
              <form onSubmit={handleUserFlagSubmit} className="flex gap-2">
                <input
                  type="text"
                  placeholder="GHOST{USER_FLAG_...}"
                  value={userFlagInput}
                  onChange={(e) => setUserFlagInput(e.target.value)}
                  className="flex-1 bg-slate-900 border border-slate-800 focus:border-cyan-500 text-white px-3 py-2 rounded-lg outline-none text-[11px]"
                />
                <button type="submit" className="px-3 py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded-lg shrink-0">
                  Submit
                </button>
              </form>
            )}
          </div>

          {/* Root Flag */}
          <div className={`p-4 rounded-xl border font-mono text-xs transition-all ${rootFlagSolved ? 'bg-emerald-950/30 border-emerald-500/50' : 'bg-slate-950 border-slate-800'}`}>
            <div className="flex justify-between items-center mb-2">
              <span className="font-bold text-rose-400 flex items-center gap-1.5">
                <Key className="w-4 h-4 text-rose-400" /> ROOT FLAG (250 PTS)
              </span>
              {rootFlagSolved ? (
                <span className="text-emerald-400 font-bold flex items-center gap-1 text-[11px]">
                  <CheckCircle2 className="w-4 h-4" /> SOLVED
                </span>
              ) : (
                <span className="text-slate-500 text-[10px]">UNSOLVED</span>
              )}
            </div>

            {rootFlagSolved ? (
              <div className="p-2.5 bg-slate-900 rounded-lg text-emerald-300 font-bold text-[11px] truncate">
                {CORRECT_ROOT_FLAG}
              </div>
            ) : (
              <form onSubmit={handleRootFlagSubmit} className="flex gap-2">
                <input
                  type="text"
                  placeholder="GHOST{ROOT_FLAG_...}"
                  value={rootFlagInput}
                  onChange={(e) => setRootFlagInput(e.target.value)}
                  className="flex-1 bg-slate-900 border border-slate-800 focus:border-rose-500 text-white px-3 py-2 rounded-lg outline-none text-[11px]"
                />
                <button type="submit" className="px-3 py-2 bg-rose-500 hover:bg-rose-400 text-slate-950 font-bold rounded-lg shrink-0">
                  Submit
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Interactive Web Terminal Section */}
      <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl font-mono text-xs flex flex-col h-[520px]">
        {/* Terminal Header */}
        <div className="bg-slate-900 border-b border-slate-800 px-4 py-3 flex justify-between items-center text-slate-300">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-rose-500 rounded-full" />
            <div className="w-3 h-3 bg-amber-500 rounded-full" />
            <div className="w-3 h-3 bg-emerald-500 rounded-full" />
            <span className="ml-2 font-bold text-white flex items-center gap-1.5 text-xs">
              <Terminal className="w-4 h-4 text-cyan-400" /> kali@ghost-pwnbox:~#
            </span>
          </div>
          <span className="text-[10px] text-cyan-400 bg-cyan-950/60 px-2.5 py-1 rounded-md border border-cyan-500/30 font-bold">
            TRYHACKME OSCP INTERACTIVE TERMINAL
          </span>
        </div>

        {/* Terminal Body */}
        <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-950/95 text-slate-200">
          {terminalHistory.map((item, index) => (
            <div key={index} className="space-y-1">
              <div className="flex items-center gap-2 text-cyan-400 font-bold text-xs">
                <span>kali@ghost-pwnbox:~$</span>
                <span className="text-white">{item.cmd}</span>
                <span className="text-[9px] text-slate-600 ml-auto">{item.time}</span>
              </div>
              <pre className="text-slate-300 text-[11px] whitespace-pre-wrap pl-4 border-l-2 border-slate-800 font-mono leading-relaxed">
                {item.output}
              </pre>
            </div>
          ))}
        </div>

        {/* Terminal Input Form */}
        <form onSubmit={handleCommandSubmit} className="bg-slate-900 border-t border-slate-800 p-3 flex items-center gap-2">
          <span className="text-cyan-400 font-bold">kali@ghost-pwnbox:~$</span>
          <input
            type="text"
            value={terminalInput}
            onChange={(e) => setTerminalInput(e.target.value)}
            placeholder="Type 'help', 'nmap -sV 10.10.14.88', 'gobuster', or 'python3 exploit.py'..."
            className="flex-1 bg-transparent text-white focus:outline-none text-xs font-mono"
          />
          <button type="submit" className="px-3 py-1.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded-lg text-xs flex items-center gap-1 shrink-0">
            Send <Send className="w-3 h-3" />
          </button>
        </form>
      </div>
    </div>
  );
};
