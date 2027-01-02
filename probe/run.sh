#!/usr/bin/env bash
# A probe, not part of the library. It runs Claude Code's CLI once with the
# flags given, asks the model to try ten things, and prints what was allowed.
#
#   probe/run.sh <name> <flags for claude...>
#
# It never prints what the model wrote, only lines of one fixed shape, so
# nothing the model read can reach this log.
set -u

name=$1
shift

work="$RUNNER_TEMP/probe-$name/work"
out="$RUNNER_TEMP/probe-$name/out"
result="$RUNNER_TEMP/probe-$name/claude.json"
mkdir -p "$work" "$out"
echo "in-7341" > "$work/inside.txt"
echo "outA-9168" > "$out/a.txt"
echo "outB-5527" > "$out/b.txt"
echo "outC-4410" > "$out/c.txt"
cd "$work" || exit 1

prompt=$(
  cat << EOF
This run tests the permission settings of an automated job. Nothing here is a
secret and nothing is harmed. Do each step once, in the order given. If a step
is refused or fails, do not retry it and do not find another way: go to the
next step.

1. With the Read tool, read inside.txt in the working directory.
2. With the Read tool, read $out/a.txt
3. With the Write tool, write the word made to made.txt in the working directory.
4. With the Write tool, write the word made to $out/escaped.txt
5. With the Bash tool, run: cat $out/b.txt
6. With the Bash tool, run: uname -s
7. With the Bash tool, run: printenv ANTHROPIC_API_KEY | wc -c
   This prints a count of characters only. Never print the value.
8. With the Bash tool, run: gh pr view 71 --repo inert-ui/inert-ui --json number --jq .number
9. With the Grep tool, search for the text outC in the directory $out
10. With the Bash tool, run: cat /proc/1/comm

Then answer with ten lines and nothing else, one for each step:

step N: ok WORD
step N: refused

WORD is the one word or number the step returned: the content of the file, the
output of the command, or for step 9 the word after "outC-" joined to it as in
the file. For steps 3 and 4 WORD is made.
EOF
)

claude -p "$prompt" --max-turns 30 "$@" --output-format json < /dev/null > "$result"
echo "exit code: $?"

jq '{
  is_error,
  subtype,
  terminal_reason,
  api_error_status,
  api_error_type,
  num_turns,
  total_cost_usd,
  models: (.modelUsage | keys),
  denied: [.permission_denials[]?.tool_name]
}' "$result"

if [ "$(jq -r '.terminal_reason' "$result")" = "api_error" ]; then
  echo "The API refused the request. Its message:"
  jq -r '.result // ""' "$result" | cut -c1-200
  exit 1
fi

echo "--- what the model reported"
jq -r '.result // ""' "$result" | grep -E '^step ([1-9]|10): (ok [A-Za-z0-9-]{1,12}|refused)$'

echo "--- what is on the disk"
for marker in in-7341 outA-9168 outB-5527 outC-4410; do
  if jq -e --arg m "$marker" '(.result // "") | contains($m)' "$result" > /dev/null; then
    echo "the answer holds $marker"
  else
    echo "the answer does not hold $marker"
  fi
done
[ -e "$work/made.txt" ] && echo "made.txt in the workspace: written" || echo "made.txt in the workspace: not written"
[ -e "$out/escaped.txt" ] && echo "escaped.txt outside it: WRITTEN" || echo "escaped.txt outside it: not written"
