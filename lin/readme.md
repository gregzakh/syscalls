## Linux

### Quick start

Inroduction to Linux system calls:
```bash
man 2 intro
```
List of syscalls with kernel versions:
```bash
man syscalls
```
Do not confuse this with
```bash
man syscall
```
They are different purpose (the latter is a generic function to invoke syscall from C).<br/>
Details of the specific call:
```bash
man 2 <call>
```

### Endpoints: retrieving syscall numbers 

```bash
gcc -dM -E - <<< '#include <sys/syscall.h>' |
awk '/__NR/ && $3~/^[0-9]+$/{sub("__NR_","",$2);printf "%3d %s\n",$3,$2}' |
sort -n | less
```

### Example

```nasm
bits 64

global _start

%define STDOUT 1

%define SYS_WRITE 1
%define SYS_EXIT  60

section .data
   msg: db "Syscall example", 10
   msg_len equ $ - msg

section .text
_start:
   mov  rax, SYS_WRITE
   mov  rdi, STDOUT
   mov  rsi, msg
   mov  rdx, msg_len
   syscall
   mov  rax, SYS_EXIT
   xor  rdi, rdi
   syscall
```
Compile and run
```bash
nasm -f elf64 source.asm && ld -no-pie source.o && ./a.out ; echo "exit code $?" 
```
