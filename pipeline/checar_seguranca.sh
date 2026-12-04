#!/usr/bin/env bash
# Checagem de segurança antes de commit/push (repo público).
# Uso: bash pipeline/checar_seguranca.sh   → sai com código 1 se achar algo.
set -uo pipefail
cd "$(git rev-parse --show-toplevel)"

falhas=0
alerta() { echo "❌ $1"; falhas=1; }

arquivos=$(git diff --cached --name-only --diff-filter=ACM)
[ -z "$arquivos" ] && { echo "Nada no stage."; exit 0; }

# 1. Arquivos proibidos
echo "$arquivos" | grep -E '(^|/)\.env|\.pem$|\.key$|credentials|secrets|settings\.local\.json|\.venv/|node_modules/|\.(wav|mp3|m4a|mp4|mov)$' \
  && alerta "arquivo sensível ou de ambiente no stage"

# 2. Arquivos grandes (> 5 MB)
for f in $arquivos; do
  [ -f "$f" ] && [ "$(wc -c < "$f")" -gt 5242880 ] && alerta "arquivo grande: $f"
done

# 3. Conteúdo: tokens, chaves, e-mails pessoais, links de afiliado
padroes='(gh[pousr]_[A-Za-z0-9]{20,}|sk-[A-Za-z0-9_-]{20,}|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{35}|-----BEGIN [A-Z ]*PRIVATE KEY|xox[baprs]-|[A-Za-z0-9._%+-]+@(gmail|hotmail|outlook|yahoo|icloud)\.com|(hotm\.art|go\.hotmart\.com|kiwify\.app|s\.shopee|mercadolivre\.com/sec|amzn\.to)/)'
for f in $arquivos; do
  [ -f "$f" ] || continue
  git show ":$f" | grep -nEI "$padroes" | sed "s|^|$f:|" && alerta "possível segredo/dado pessoal em $f"
done

# 4. Autor do commit não pode ser e-mail pessoal
git config user.email | grep -qE 'users\.noreply\.github\.com$' || alerta "user.email do repo não é o noreply do GitHub"

[ $falhas -eq 0 ] && echo "✅ checagem de segurança ok"
exit $falhas
