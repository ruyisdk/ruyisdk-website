---
sidebar_position: 1
sidebar_label: Übersicht
---

# RuyiSDK IDE im Überblick

Die RuyiSDK IDE ist eine Entwicklungsumgebung für RISC-V auf Basis von [VSCodium](https://vscodium.com/). Sie schreiben und kompilieren Ihr Programm auf dem PC und führen es auf dem Board aus. Im Editor auf dem PC können Sie Haltepunkte setzen, den Code schrittweise ausführen und Variablen untersuchen.

[![CoreMark-Quellcode in der RuyiSDK IDE mit aktiver virtueller Ruyi-Umgebung und markiertem Banana Pi BPI-SM10 in der Boardauswahl](@site/docs/VSCodium-IDE/image/overview-en.webp)](@site/docs/VSCodium-IDE/image/overview-en.webp)

## Funktionen

- **Toolchains verwalten:** Mit Ruyi installieren Sie eine Cross-Toolchain und richten für jedes Projekt eine eigene virtuelle Umgebung ein.
- **Board auswählen:** Die IDE merkt sich die Auswahl in der Statusleiste für jeden Arbeitsbereich und aktiviert die passenden Erweiterungen. Für das Banana Pi BPI-SM10 sind das SFTPresso für den Dateitransfer und CDT GDB Debug Adapter für das Remote-Debugging.
- **C und C++ bearbeiten:** Mit clangd können Sie Code vervollständigen, zu einer Funktionsdefinition springen und alle Verweise auf eine Funktion finden.

## Was läuft wo?

Die Anleitung verwendet [CoreMark](https://github.com/eembc/coremark) als Beispiel. Die Cross-Toolchain benötigen Sie nur auf dem PC. Zum Kompilieren muss das Board noch nicht angeschlossen sein.

| Gerät | Aufgaben |
| --- | --- |
| Ubuntu-PC (`x86_64`) | Sie bearbeiten den Quellcode in der IDE. Der Cross-Compiler GCC erzeugt `coremark.exe`. GDB liest die Debug-Symbole aus dieser Datei. |
| Board mit SpacemiT K3 (`riscv64`) | Das Board empfängt die ausführbare Datei über SSH und führt sie aus. Beim Debuggen steuert `gdbserver` das Programm auf dem Board. |

Sobald Sie die Build- und Debug-Konfiguration eingerichtet haben, drücken Sie im lokalen Fenster `F5`. Die IDE kompiliert das Programm, überträgt es auf das Board und startet den Debugger. Halten Sie die Ausführung in `core_main.c` an, zeigt `results[0].iterations` im Editor die Anzahl der Durchläufe an, mit der das Programm auf dem Board arbeitet.

Liegen die Quelldateien bereits auf dem Board, können Sie das Verzeichnis direkt über [Remote SSH](/docs/VSCodium-IDE/remote-ssh) öffnen. In diesem Fenster speichern Sie Dateien auf dem Board und führen dort auch die Terminalbefehle aus. Mit `uname -m` prüfen Sie, wo das Terminal läuft: In diesem Beispiel meldet der PC `x86_64` und das Board `riscv64`.

## Quellcode und Feedback

Auf GitHub finden Sie den [Quellcode der RuyiSDK IDE](https://github.com/ruyisdk/ruyisdk-ide) und den [Issue-Tracker](https://github.com/ruyisdk/ruyisdk-ide/issues). Geben Sie bei einer Fehlermeldung die IDE-Version, Betriebssystem und Architektur beider Geräte, die Schritte zum Reproduzieren und die relevanten Ausgaben an. Entfernen Sie vor dem Veröffentlichen Schlüssel, Benutzernamen und interne Netzwerkadressen.
