#!/usr/bin/env bash
# Creates a virtual "Movie" output (PipeWire / PulseAudio) so Watch Together can share only your
# player's sound, without your friend's voice coming back to them.
#
#   scripts/movie-audio.sh        set it up (lasts until you log out / reboot)
#   scripts/movie-audio.sh off    remove it
#
# Afterwards: play your video in VLC/mpv/etc. and pick "Movie" as that app's output
# (pavucontrol -> Playback tab). You still hear it too, through the loopback to your speakers.
set -euo pipefail

if [[ "${1:-}" == "off" ]]; then
  for m in $(pactl list short modules | awk '/sink_name=movie|source=movie.monitor/ {print $1}'); do pactl unload-module "$m"; done
  echo "Movie output removed."
  exit 0
fi

if pactl list short sinks | grep -q $'\tmovie\t'; then echo "Movie output already exists."; exit 0; fi
pactl load-module module-null-sink sink_name=movie sink_properties=device.description=Movie >/dev/null
pactl load-module module-loopback source=movie.monitor latency_msec=40 >/dev/null
echo 'Done. Pick "Movie" as your video player'"'"'s output, then share your screen in Watch Together.'
