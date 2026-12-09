## Linux

```bash
gcc -dM -E - <<< '#include <sys/syscall.h>' |
awk '/__NR/ && $3~/^[0-9]+$/{sub("__NR_","",$2);printf "%3d %s\n",$3,$2}' |
sort -n | less
```