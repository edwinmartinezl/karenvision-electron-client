# KarenVision Desktop

**Español** · [English](#english) · [Documentación](https://docs.karenvision.com/es/gui/)

**KarenVision** es una plataforma de videovigilancia para Gobiernos e instituciones, seguridad privada, logística, supermercados y empresas. Graba la evidencia, detecta lo importante, y cada acción queda gobernada por políticas y auditada. También funciona para comercios y hogares.

Este repositorio es su **cliente de escritorio** (código abierto, licencia MIT): la interfaz gráfica para ver y manejar tu equipo KarenVision desde un computador. Es opcional; el servidor funciona también por terminal, API y MCP.

![Video en vivo](docs/capturas/es_vista.webp)

*Capturas de la versión 1.2.0 con un equipo de prueba y video simulado.*

| | |
|---|---|
| ![Conexión con el servidor](docs/capturas/es_conexion.webp) | ![Primera configuración](docs/capturas/es_setup1.webp) |
| ![Panel principal](docs/capturas/es_panel.webp) | ![Mis cámaras](docs/capturas/es_cam.webp) |
| ![Comandos](docs/capturas/es_cmd.webp) | ![Clave maestra](docs/capturas/es_clave.webp) |
| ![Licencia](docs/capturas/es_lic.webp) | |

## Requisitos
- Un equipo con el **servidor KarenVision** instalado, accesible en tu red local (puerto 2030).
- Linux de 64 bits basado en Debian o Ubuntu para instalar el `.deb`.

## Instalar (Linux, .deb)
Descarga el instalador y su suma de verificación desde [Releases](https://github.com/edwinmartinezl/karenvision-electron-client/releases/tag/v1.2.0).

```bash
sha256sum -c KarenVision-1.2.0-linux-amd64.deb.sha256
sudo apt install ./KarenVision-1.2.0-linux-amd64.deb
```
Este instalador **no está firmado**: comprueba la suma de verificación antes de instalarlo.

## Conectar
1. Abre **KarenVision** y escribe la dirección de tu equipo (por ejemplo `192.168.1.50:2030`).
2. Si el equipo es nuevo, completa la primera configuración.
3. Entra con tu PIN de 6 dígitos. Las acciones que no se pueden deshacer piden la clave maestra del dueño.

Úsalo solo dentro de tu red local.

## Problemas conocidos (1.2.0 con el servidor 1.15.0)
- **Reproducción** muestra «Sin grabaciones» aunque el equipo sí haya grabado. Mientras se corrige, revisa y exporta por terminal o API.
- **Almacenamiento** puede mostrar que no hay cámaras grabando en un equipo recién configurado.
- En inglés quedan algunos textos sin traducir.

## Desarrollo
Requiere Node 20 o superior.
```bash
npm install
npm start                 # en Linux: npm run start:linux
npm run dist:linux        # genera .deb y AppImage en dist/
npm run dist:win          # instalador de Windows (en Windows o en CI)
```
El flujo `.github/workflows/build.yml` construye instaladores en GitHub Actions.

## Licencia
MIT. Ver [LICENSE](LICENSE).

---

## English

**KarenVision** is a video surveillance platform for governments and institutions, private security, logistics, supermarkets and businesses. It records the evidence, detects what matters, and every action is governed by policies and audited. It also works for shops and homes.

This repository is its **desktop client** (open source, MIT license): the graphical interface to watch and manage your KarenVision system from a computer. It is optional; the server also works through the terminal, the API and MCP.

[Documentation](https://docs.karenvision.com/en/gui/)

![Live video](docs/capturas/en_vista.webp)

*Screenshots of version 1.2.0 with a test system and simulated video.*

| | |
|---|---|
| ![Server connection](docs/capturas/en_conexion.webp) | ![First setup](docs/capturas/en_setup1.webp) |
| ![Main panel](docs/capturas/en_panel.webp) | ![Commands](docs/capturas/en_cmd.webp) |
| ![Master key](docs/capturas/en_clave.webp) | ![License](docs/capturas/en_lic.webp) |

### Requirements
- A machine running the **KarenVision server**, reachable on your local network (port 2030).
- 64-bit Debian or Ubuntu based Linux to install the `.deb`.

### Install (Linux, .deb)
Download the installer and its checksum from [Releases](https://github.com/edwinmartinezl/karenvision-electron-client/releases/tag/v1.2.0).

```bash
sha256sum -c KarenVision-1.2.0-linux-amd64.deb.sha256
sudo apt install ./KarenVision-1.2.0-linux-amd64.deb
```
This installer is **not signed**: check the checksum before installing it.

### Connect
1. Open **KarenVision** and type your system's address (for example `192.168.1.50:2030`).
2. On a new system, complete the first setup.
3. Sign in with your 6-digit PIN. Actions that cannot be undone ask for the owner's master key.

Use it only inside your local network.

### Known issues (1.2.0 with server 1.15.0)
- **Playback** shows no recordings even though the system did record. Until it is fixed, review and export from the terminal or the API.
- **Storage** may show that no cameras are recording on a newly configured system.
- Some texts are not translated in English.

### Development
Requires Node 20 or newer.
```bash
npm install
npm start                 # on Linux: npm run start:linux
npm run dist:linux        # builds .deb and AppImage into dist/
npm run dist:win          # Windows installer (on Windows or in CI)
```
The `.github/workflows/build.yml` workflow builds installers on GitHub Actions.

### License
MIT. See [LICENSE](LICENSE).
