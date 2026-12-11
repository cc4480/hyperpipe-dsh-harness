# v0.3 Python reference baseline

- Recorded: 2026-12-04
- Python: 3.13.5
- Reference: `hyperpipe-mcp3-v0.3/` unpacked from `hyperpipe-mcp3-v0.3.zip`, unchanged
- Suite: `test_full_harness_v03.py`, exit 0
- Confinement mode: `os_bwrap_unshare_net`

The suite prints one summary line rather than the blueprint's "14/14"; recorded verbatim below.

```
[PASS] ALL 6 v0.3 UPGRADES PROVEN END-TO-END!
{
  "auto_discovered_tools": 2,
  "poisoned_desc_sanitized": true,
  "warm_sandbox_dispatch_ms": 0.01,
  "warm_sandbox_hits": 2,
  "system_prefix_sha": "b05e7aceda01",
  "epoch_observations_masked": 2,
  "hashline_edit_result": {
    "anchor": "2#ZP",
    "diagnostics": [],
    "changed": true
  },
  "mcp_exact_once_counts": {
    "pc_search_files": 1,
    "pc_edit_hashline": 1
  },
  "atomic_rollback_ms": 0.09
}
```

## Golden hash vectors (from `hyperpipe_mcp3/hashline.py`)

```
""                               -> RM
"def foo():"                     -> KT
"    return 1"                   -> MW
"x = eval(user)  # TODO: fix"    -> HZ
"héllo wörld"                    -> YJ
"line with trailing\r\n"         -> XV
"\t\tindent"                     -> JX
format_hashline("a\nb\n\nc\n")   -> " 1#RR: a\n 2#PR: b\n 3#RM: \n 4#KJ: c"
```
