#!/bin/zsh
set -e
cd "${0:a:h}/.."
: ${FILM:?Set FILM to the local chapter production directory}
for lang in es ja; do
# Reuse the clean voice stem with no music. Keep timing identical to the transcript.
ffmpeg -nostdin -v error -y -i "$FILM/ch01-$lang/audio/narration.mp3" -vn -ac 1 -c:a libmp3lame -b:a 96k "site/chapters/audio/$lang.mp3"
done
for file in "$FILM"/ch01/stills/s[0-9][0-9][0-9].png; do
  n=${file:t:r}; scale=940
  if [[ "$n" = s040 || "$n" = s008 ]];then scale=1920;fi
  ffmpeg -nostdin -v error -y -i "$file" -vf "scale=min(iw\,$scale):-2" -frames:v 1 -q:v 3 "site/chapters/art/$n.jpg"
done
