'use strict';

class SysCall {
    constructor(ssn, address, name) {
        this.SSN = ssn;
        this.Address = address;
        this.Name = name;
    }
}

/*
> dq nt!KeServiceDescriptorTable L1
points to the beginning of KiServiceTable
*/
function *DbgSysCalls() {
    const log = x => host.diagnostics.debugLog(`${x}\n`);
    const exe = x => host.namespace.Debugger.Utility.Control.ExecuteCommand(x);

    if (!host.currentSession.Attributes.Target.IsKernelTarget) {
        log('Incorrect debugger environment.');
        return;
    }

    let serviceTableAddr = host.getModuleSymbolAddress('nt', 'KiServiceTable');
    let serviceLimitAddr = host.getModuleSymbolAddress('nt', 'KiServiceLimit');

    if (!serviceTableAddr || !serviceLimitAddr) {
        log('Cannot find symbols KiServiceTable or KiServiceLimit.');
        return;
    }

    let serviceLimit = host.memory.readMemoryValues(serviceLimitAddr, 1, 4)[0];
    log(`KiServiceTable: 0x${serviceTableAddr.toString(16)}`);
    log(`KiServiceLimit: ${serviceLimit} (0x${serviceLimit.toString(16)})`);

    let entries = host.memory.readMemoryValues(serviceTableAddr, serviceLimit, 4);
    for (let ssn = 0; ssn < serviceLimit; ssn++) {
        let rawEntry = Number(entries[ssn]) | 0;

        let funcAddress = serviceTableAddr.add(rawEntry >> 4);
        let symOutput = exe(`ln 0x${funcAddress.toString(16)}`);
        let symbolName = 'Unknown';

        for (let line of symOutput) {
            let match = line.match(/\)\s+([^\s|]+)/);
            if (match && match[1]) {
                symbolName = match[1];
                break;
            }
        }

        yield new SysCall(ssn, funcAddress, symbolName);
    }
}

/*
> .scriptload dbg_syscalls.js
> !syscalls
or
> dx -g @$syscalls()
[...] <- it's clickable in WinDbg (expands into dx -c N -g @$syscalls())
*/
function initializeScript() {
    return [
        new host.apiVersionSupport(1, 2),
        new host.functionAlias(DbgSysCalls, 'syscalls')
    ];
}