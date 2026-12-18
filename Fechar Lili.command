#!/bin/zsh
if curl -fsS --max-time 2 -X POST -H 'X-Lili: fechar' http://127.0.0.1:8733/fechar; then
  echo 'Sala desligada. Feche a aba da Lili no Mac.'
else
  echo 'Nenhuma sala da Lili respondeu no Mac.'
fi
