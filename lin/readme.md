## Linux

### Quick start

Inroduction to Linux system calls
```bash
man 2 intro
```
And then
```bash
man syscalls
```
Do not confuse this with
```bash
man syscall
```
They are different purpose.<br/>
Details of the specific call
```bash
man 2 <call>
```

### Endpoints: retrieving syscall numbers 

```bash
gcc -dM -E - <<< '#include <sys/syscall.h>' |
awk '/__NR/ && $3~/^[0-9]+$/{sub("__NR_","",$2);printf "%3d %s\n",$3,$2}' |
sort -n | less
```
