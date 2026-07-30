# Test suite (edge cases + manual QA)

Automated scripts hit the running API. Manual checklist covers UI/input rules in the browser.

## Prerequisites

Start the stack first:

```bash
# Dev
docker compose up -d

# Or production-like (API via nginx on 8088)
docker compose -f compose.prod.yaml up -d
```

Default API base for scripts: `http://localhost:8081`  
Override: `$env:ML_CALC_API = "http://localhost:8088"` (prod nginx) or `--BaseUrl` / `BASE_URL`.

## Automated scripts

| Script | Platform | What it covers |
|--------|----------|----------------|
| [api-edge-cases.ps1](api-edge-cases.ps1) | PowerShell | Evaluate + calculate edge cases |
| [api-edge-cases.sh](api-edge-cases.sh) | Bash / Git Bash / WSL | Same cases via `curl` |

```powershell
# From repo root
.\test\api-edge-cases.ps1
.\test\api-edge-cases.ps1 -BaseUrl http://localhost:8088
```

```bash
chmod +x test/api-edge-cases.sh
./test/api-edge-cases.sh
BASE_URL=http://localhost:8088 ./test/api-edge-cases.sh
```

Exit code `0` = all cases passed; non-zero = failures printed.

## Manual checklist

Follow [MANUAL-CHECKLIST.md](MANUAL-CHECKLIST.md) in the browser (dev UI: http://localhost:5173 or prod: http://localhost:8088).
