#!/bin/bash
# sheet.sh DIR OUT [cols] : tile all tNNN.png in DIR into a contact sheet with time labels
DIR=$1; OUT=$2; COLS=${3:-3}
files=($(ls $DIR/t*.png | sort))
n=${#files[@]}; inputs=""; filters=""; layout=""
for i in "${!files[@]}"; do
  f=${files[$i]}; t=$(basename $f .png); t=${t#t}
  inputs="$inputs -i $f"
  filters="$filters[$i:v]scale=640:360[v$i];"
  c=$((i % COLS)); r=$((i / COLS)); layout="$layout$((c*640))_$((r*360))|"
done
stack=""; for i in "${!files[@]}"; do stack="$stack[v$i]"; done
ffmpeg -v error -y $inputs -filter_complex "${filters}${stack}xstack=inputs=$n:layout=${layout%|}:fill=black" $OUT
