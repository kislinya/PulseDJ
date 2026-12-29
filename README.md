# Пульс DJ 2.7

DJ-микшер для Windows и macOS с русским и английским интерфейсом. Загрузите два трека, совместите удары на дорожках и сделайте первый переход кроссфейдером. В проект включены два учебных аудиофрагмента.

[Скачать для Windows и Mac · Downloads](https://github.com/kislinya/PulseDJ/releases/latest)

**English** — Open **Настройки → Язык / Language**, choose **English** and confirm the restart. Connect your DJ controller over USB. Use the headphone button under a channel fader or **Cue next** in Automix. Separate monitoring requires four output channels or two separate audio outputs.

[Руководство пользователя](GUIDE.md) · [Пример плейлиста](docs/playlists.png)

![Медиатека и очередь автомикса](docs/queue.png)

## Возможности

- Деки и микшер всегда на экране. Медиатека и очередь прокручиваются независимо друг от друга.
- Две деки, дорожки с сеткой ударов, синхронизация темпа и управление с MIDI-контроллера.
- Импорт папок, анализ BPM и тональности, сортировка, история воспроизведения.
- Автоматическое подключение DDJ-FLX2 по USB. [Индикатор подключения на главном экране](docs/midi.png) показан на примере имитации пульта.
- Плейлисты автомикса с настройкой длительности перехода и подбором порядка треков.
- Зелёная галочка отмечает совместимые темп и тональность. Красный восклицательный знак указывает на расхождение с предыдущим треком. Наведите мышь на строку, чтобы увидеть причину.
- Караоке с локальными файлами LRC и поиском текста в LRCLIB.

## Настройки и звук

Настройки → Язык / Language → Русский или English. Смена языка перезапускает интерфейс и останавливает воспроизведение. Медиатека и плейлисты сохраняются.

При подключении по USB программа ищет одноимённый аудиовыход. Микс идёт на каналы 1–2, предпрослушивание на 3–4 или на отдельный выход наушников. При наличии только стереопары программа не добавляет предпрослушивание в общий микс. Автовыбор отключается в настройках.

![English interface](docs/english.png)

## Сборка и запуск

Для Windows 10 или 11 x64 нужны .NET Framework 4.8 и Microsoft Edge WebView2 Runtime. В PowerShell откройте каталог проекта и выполните команды

```powershell
./build.ps1
./PulseDJ.exe
```

Для проверки сборки закройте приложение и выполните `./PulseDJ.exe --self-test`. Тест использует отдельный профиль в каталоге `selftest` и записывает результат в `selftest.log`.

Для macOS 13 и новее выберите архив arm64 для Apple Silicon или x64 для Intel. Распакуйте его и перенесите PulseDJ.app в «Программы». Тестовые сборки для Mac не имеют сертификата Apple Developer ID и нотариального заверения Apple. Система может заблокировать запуск. Проверка на реальном пульте необходима перед выступлением.

Для сборки на macOS с Node.js 24 выполните `bash mac/build.sh`. Архивы появятся в `dist`. Этот же сценарий запускается вручную в GitHub Actions через Build macOS.

## Тесты

В среде с Playwright и Chromium выполните `node tests/audio-language.cjs`. Скрипт проверяет разделение каналов MASTER и CUE на имитации пульта, прослушивание очереди без сдвига позиции и переключение языка в обе стороны. Для системного браузера укажите путь к исполняемому файлу в `CHROMIUM_PATH`.

Для проверки буфера WASAPI без вывода звука в Windows запустите в PowerShell

```powershell
& "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /out:audio27/AudioChannels.exe /reference:netstandard.dll /reference:audio27/NAudio.Core.dll /reference:audio27/NAudio.Wasapi.dll ControllerAudio.cs tests\AudioChannels.cs
./audio27/AudioChannels.exe
```

## Музыка и данные

Медиатека и плейлисты хранятся на компьютере. Ссылки на музыкальные сервисы служат закладками. Для сведения используются локальные аудиофайлы. По умолчанию поиск текста отправляет в LRCLIB название и исполнителя, иногда полученные из имени файла. Автопоиск можно отключить.

## Компоненты

Приложение использует Web Audio API, [Electron](https://github.com/electron/electron) на macOS, C# WinForms, WebView2 и [NAudio 2.2.1](audio27/NAudio-LICENSE.txt) на Windows. Условия распространения сторонних компонентов приведены в [лицензии WebView2](wv/LICENSE.txt), [уведомлениях WebView2](wv/NOTICE.txt) и [лицензии YAML](yaml-LICENSE.txt).
