#!/usr/bin/env bash
# Sobe server (3000) + client (5173). Mata as portas antes pra evitar conflito.
set -e

echo "[dev] matando portas 3000 e 5173..."
for port in 3000 5173; do
  pid=$(lsof -ti :$port 2>/dev/null || true)
  [ -n "$pid" ] && kill -9 $pid 2>/dev/null || true
done

trap 'kill 0' EXIT

echo "[dev] subindo server..."
npm run dev -w apps/server &

echo "[dev] subindo client..."
npm run dev -w apps/client &

wait
