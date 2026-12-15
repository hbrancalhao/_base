---
name: mobile-build-smoke
description: Smoke de build mobile na tag beta - instala o build do Mobile release no emulador Android e no simulador iOS, verifica que abre sem crash e dá o veredito antes do envio ao TestFlight e ao teste interno. Use quando o Mobile release mandar "Smoke build <repo> <tag>".
---

# Smoke de build mobile

Este é um portão separado do e2e. O veredito é `QA build ok <repo> <tag>` ou `QA build falhou <repo> <tag>`, nunca `QA ok`. Usabilidade interna do app fica fora deste smoke.

Identificadores, formato de tag, comandos de build e canais vêm do perfil do projeto (`.agent/System/project_profile.md` do repositório atendido, §6). Projeto sem app mobile (`não se aplica`): este smoke não existe. Se o identificador do handoff divergir do perfil, pare e pergunte ao Mobile release.

## Contrato

- **Quem builda:** o bot Mobile release. O QA não builda, não assina e não envia.
- **Entrada:** handoff `Smoke build <repo> <tag>` com:
  - caminho do `.apk` universal (ou do `.aab`) e o package Android;
  - caminho do `.app` Release de simulador e o bundle id;
  - log e tempo de cada etapa do build;
  - tamanho do artefato.
- **Saída:** handoff de volta ao Mobile release.
  - Com `QA build falhou`, ele **não envia** ao TestFlight nem ao teste interno.
  - Também grava a etapa no registro (`stage-registry`) com a chave `<projeto>@<tag>`.
- **Limite a citar no relatório:** o `.app` de simulador não é o `.ipa` da loja. No iOS, o teste cobre o código e a configuração Release, não o binário enviado.

## Pré-checagens

- Espaço livre (`df -h /`) e limites de máquina conforme o perfil §2; sem o campo, confira se cabem os artefatos e a imagem do emulador e declare a suposição. Se não couber, a resposta é `QA build não executado: disco`.
- Uma plataforma por vez: primeiro Android, encerra, depois iOS. Emulador e simulador juntos disputam memória e falseiam o resultado.
- SDK fora do PATH: `SDK=${ANDROID_HOME:-$HOME/Library/Android/sdk}`, `ADB=$SDK/platform-tools/adb`, `EMU=$SDK/emulator/emulator`.
- Os AVDs são do dono: use o que o perfil §6 indicar ou, sem o campo, o que o handoff ou o dono indicar (`$EMU -list-avds` lista os disponíveis). Use sempre `-no-snapshot-save` e desinstale o app no fim.

## Android

```bash
$EMU -avd <avd> -no-snapshot-save -no-audio -no-boot-anim &
$ADB wait-for-device; until [ "$($ADB shell getprop sys.boot_completed | tr -d '\r')" = 1 ]; do sleep 2; done
# .aab: bundletool build-apks --mode=universal --bundle=app.aab --output=app.apks (assina com a debug keystore; não use a keystore de release)
$ADB install -r app.apk
$ADB logcat -c
ACT=$($ADB shell cmd package resolve-activity --brief <pkg> | tail -1 | tr -d '\r')
$ADB shell am start -W -n "$ACT"          # TotalTime = abertura a frio (ms)
sleep 20
$ADB shell pidof <pkg>                     # vazio = morreu
$ADB logcat -d -b crash; $ADB logcat -d | grep -E "FATAL EXCEPTION|AndroidRuntime|ReactNativeJS.*(Fatal|Error)|Invariant Violation"
$ADB exec-out screencap -p > android-20s.png
$ADB uninstall <pkg>; $ADB emu kill
```

## iOS (simulador)

```bash
UDID=<iPhone disponível em xcrun simctl list devices available>
xcrun simctl boot $UDID; xcrun simctl bootstatus $UDID -b
BID=$(/usr/libexec/PlistBuddy -c 'Print CFBundleIdentifier' App.app/Info.plist)
EXE=$(/usr/libexec/PlistBuddy -c 'Print CFBundleExecutable' App.app/Info.plist)
xcrun simctl install $UDID App.app
T0=$(date +%s); xcrun simctl launch $UDID $BID   # imprime o pid
sleep 20
xcrun simctl spawn $UDID launchctl list | grep $BID   # ausente = morreu
ls -t ~/Library/Logs/DiagnosticReports/ | grep -i "$EXE" | head   # .ips novo depois de T0 = crash
xcrun simctl spawn $UDID log show --last 1m --predicate "process == \"$EXE\"" --style compact | grep -iE "fatal|exception|error" | head -40
xcrun simctl io $UDID screenshot ios-20s.png
xcrun simctl uninstall $UDID $BID; xcrun simctl shutdown $UDID
```

## Critério

**Falhou** se acontecer qualquer um destes:
- a instalação falha;
- o processo morre em até 20 s;
- aparece crash (`FATAL EXCEPTION`, `.ips` novo ou erro fatal do RN);
- o screenshot dos 20 s ainda mostra a splash ou a tela vermelha de erro. Olhe a imagem com Read: a splash não prova que o bundle JS carregou.

**Ok** se nada disso acontecer. No relatório também vão:
- a abertura a frio do Android (TotalTime);
- o tempo e os warnings do build;
- o tamanho do app comparado com a beta anterior. Mais de 15% de aumento é só aviso, não reprova;
- os dois screenshots.

**Intermitente:** se falhar e passar na 2ª tentativa limpa (reinstalar e reabrir), vale `instavel` e não segura o envio. Três instáveis seguidos no mesmo app viram `QA build falhou`.

## Nunca

- Usar a keystore, o certificado ou o perfil de release, ou ler a pasta de credenciais.
- Enviar para a loja, o TestFlight ou o teste interno.
- Deixar emulador ou simulador ligado, ou o app instalado, depois do smoke.

## Artefatos que faltam

- Plataforma sem artefato no handoff sai como "não coberto", com o motivo informado pelo Mobile release. Não vira ok nem falha.
- O APK de smoke precisa ser do mesmo commit e ter a mesma assinatura de upload do `.aab` enviado à loja. Divergiu ou não deu para comprovar: registre no relatório como limite da evidência.
