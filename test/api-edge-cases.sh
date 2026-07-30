#!/usr/bin/env bash
# API edge-case tests for ML-calc (/api/v1/evaluate and /api/v1/calculate).
# Usage: ./test/api-edge-cases.sh
#        BASE_URL=http://localhost:8088 ./test/api-edge-cases.sh

set -u
BASE_URL="${BASE_URL:-${ML_CALC_API:-http://localhost:8081}}"
PASS=0
FAIL=0

green() { printf '\033[0;32m%s\033[0m\n' "$*"; }
red() { printf '\033[0;31m%s\033[0m\n' "$*"; }

pass() { PASS=$((PASS + 1)); green "PASS  $*"; }
fail() { FAIL=$((FAIL + 1)); red "FAIL  $*"; }

# post PATH JSON_BODY -> sets STATUS and BODY
post() {
  local path="$1"
  local json="$2"
  local tmp
  tmp="$(mktemp)"
  STATUS="$(curl -sS -o "$tmp" -w '%{http_code}' -X POST "${BASE_URL}${path}" \
    -H 'Content-Type: application/json' \
    -d "$json" || echo "000")"
  BODY="$(cat "$tmp")"
  rm -f "$tmp"
}

expect_result() {
  local name="$1"
  local expr="$2"
  local want="$3"
  post /api/v1/evaluate "$(jq -nc --arg e "$expr" '{expression:$e}')"
  local got
  got="$(printf '%s' "$BODY" | jq -r '.result // empty')"
  if [[ "$STATUS" == "200" && -n "$got" ]]; then
    awk -v g="$got" -v w="$want" 'BEGIN { exit ( (g-w)*(g-w) < 1e-18 ) ? 0 : 1 }' \
      && pass "$name" \
      || fail "$name status=$STATUS body=$BODY want=$want"
  else
    fail "$name status=$STATUS body=$BODY want=$want"
  fi
}

expect_error() {
  local name="$1"
  local expr="$2"
  local needle="$3"
  local want_status="${4:-400}"
  post /api/v1/evaluate "$(jq -nc --arg e "$expr" '{expression:$e}')"
  local err
  err="$(printf '%s' "$BODY" | jq -r '.error // empty')"
  if [[ "$STATUS" == "$want_status" && "$err" == *"$needle"* ]]; then
    pass "$name"
  else
    fail "$name status=$STATUS body=$BODY want~=$needle"
  fi
}

echo "ML-calc API edge cases"
echo "BaseUrl: $BASE_URL"
echo

if ! command -v jq >/dev/null 2>&1; then
  red "jq is required for api-edge-cases.sh"
  exit 1
fi
if ! command -v curl >/dev/null 2>&1; then
  red "curl is required for api-edge-cases.sh"
  exit 1
fi

HEALTH="$(curl -sS -o /tmp/ml-calc-health.json -w '%{http_code}' "${BASE_URL}/health" || echo 000)"
if [[ "$HEALTH" == "200" ]] && grep -q ok /tmp/ml-calc-health.json 2>/dev/null; then
  pass "GET /health"
else
  fail "GET /health status=$HEALTH"
  echo "Aborting: API not reachable. Start docker compose first."
  exit 1
fi

echo
echo "-- evaluate happy / edge --"
expect_result "precedence 2+3*4" "2+3*4" 14
expect_result "parens (2+3)*4" "(2+3)*4" 20
expect_result "power 2^8" "2^8" 256
expect_result "power right-assoc 2^3^2" "2^3^2" 512
expect_result "unary 2*-3" "2*-3" -6
expect_result "nested unary -(1+2)" "-(1+2)" -3
expect_result "sqrt(16)" "sqrt(16)" 4
expect_result "percent 200*50%" "200*50%" 100
expect_result "whitespace" " 1 + 2 " 3
expect_result "decimal 0.5*4" "0.5*4" 2
expect_result "complex (2+3)*4^2" "(2+3)*4^2" 80
expect_result "deep parens" "(((1+2)*3)-4)" 5
expect_result "unary after paren" "(-2)+5" 3

echo
echo "-- evaluate errors --"
expect_error "empty expression" "" "expression is required"
expect_error "division by zero" "1/0" "division by zero"
expect_error "negative sqrt" "sqrt(-1)" "square root of negative number"
expect_error "open parens" "(((1+2)" "unexpected"
expect_error "extra close paren" "1+2)" "mismatched"
expect_error "invalid token" "2&3" "invalid token"

echo
echo "-- evaluate validation --"
post /api/v1/evaluate '{"expression":"   "}'
err="$(printf '%s' "$BODY" | jq -r '.error // empty')"
if [[ "$STATUS" == "400" && "$err" == *"expression is required"* ]]; then
  pass "evaluate blank expression"
else
  fail "evaluate blank expression status=$STATUS body=$BODY"
fi

echo
echo "-- legacy calculate --"
post /api/v1/calculate '{"operation":"add","a":2,"b":3}'
got="$(printf '%s' "$BODY" | jq -r '.result // empty')"
if [[ "$STATUS" == "200" && "$got" == "5" ]]; then pass "calculate add"; else fail "calculate add status=$STATUS body=$BODY"; fi

post /api/v1/calculate '{"operation":"divide","a":1,"b":0}'
err="$(printf '%s' "$BODY" | jq -r '.error // empty')"
if [[ "$STATUS" == "400" && "$err" == *"division by zero"* ]]; then pass "calculate div0"; else fail "calculate div0 status=$STATUS body=$BODY"; fi

post /api/v1/calculate '{"operation":"sqrt","a":-4}'
err="$(printf '%s' "$BODY" | jq -r '.error // empty')"
if [[ "$STATUS" == "400" && "$err" == *"square root"* ]]; then pass "calculate sqrt neg"; else fail "calculate sqrt neg status=$STATUS body=$BODY"; fi

post /api/v1/calculate '{"operation":"add","a":1}'
err="$(printf '%s' "$BODY" | jq -r '.error // empty')"
if [[ "$STATUS" == "400" && "$err" == *"b is required"* ]]; then pass "calculate missing b"; else fail "calculate missing b status=$STATUS body=$BODY"; fi

echo
echo "Passed: $PASS  Failed: $FAIL"
if [[ "$FAIL" -gt 0 ]]; then exit 1; fi
exit 0
