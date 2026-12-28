---
sidebar_position: 1
sidebar_label: Overview
---

# RuyiSDK IDE Overview

RuyiSDK IDE is a RISC-V development environment based on [VSCodium](https://vscodium.com/). You can write and compile a program on your PC, run it on a board, and use the local editor to set breakpoints, step through the code, and inspect variables.

[![CoreMark source code in RuyiSDK IDE with an active Ruyi virtual environment and Banana Pi BPI-SM10 highlighted in the board picker](@site/docs/VSCodium-IDE/image/overview-en.webp)](@site/docs/VSCodium-IDE/image/overview-en.webp)

## Key Features

- **Toolchain management:** Use Ruyi to install a cross-toolchain and create a separate virtual environment for each project.
- **Board selection:** Select a board in the status bar. The IDE remembers your choice for each workspace and enables the corresponding extensions. For example, selecting Banana Pi BPI-SM10 enables SFTPresso for file transfers and CDT GDB Debug Adapter for remote debugging.
- **C/C++ editing:** Configure clangd to get code completions, jump to a function definition, and find all references.

## Where the Code Runs

This guide uses [CoreMark](https://github.com/eembc/coremark) as an example. Only the PC needs the cross-toolchain. You can compile the program without connecting the board.

| Device | What runs here |
| --- | --- |
| Ubuntu PC (`x86_64`) | You edit the source in the IDE. Cross-GCC builds `coremark.exe`, and cross-GDB reads its debug symbols. |
| SpacemiT K3 board (`riscv64`) | The board receives the executable over SSH and runs it. During debugging, `gdbserver` controls the program on the board. |

Once you configure the build and debug tasks, press `F5` in the local window. The IDE builds the program, uploads it to the board, and starts remote debugging. When you stop at a breakpoint in `core_main.c`, the value of `results[0].iterations` in your editor is the iteration count the program is using on the board.

If your source files already live on the board, use [Remote SSH](/docs/VSCodium-IDE/remote-ssh) to open the directory directly. In the remote window, files are saved and terminal commands run on the board. To check which machine your terminal is using, run `uname -m`. In this example, the PC reports `x86_64` and the board reports `riscv64`.

## Resources and Feedback

Browse the [RuyiSDK IDE source code](https://github.com/ruyisdk/ruyisdk-ide) or [report an issue](https://github.com/ruyisdk/ruyisdk-ide/issues). Include the IDE version, the OS and architecture of both machines, the steps you took, and the relevant output. Remove keys, usernames, and private addresses before posting.
