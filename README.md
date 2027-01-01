<img src="images/icon.png" width="96" alt="HealthBar icon">

# HealthBar

See what takes up your Mac. HealthBar shows free disk space, memory, CPU, temperature and more, in a window, in the menu bar, and in a HUD over any app. It names what took the disk space, and shows the servers that your agents left running.

**[Download HealthBar](https://github.com/gethealthbar/HealthBar-app/releases/latest)**

Needs a Mac with macOS 15 or later, Apple silicon or Intel. The app is signed and notarized by Apple.

<img src="images/hud.png" width="600" alt="The HealthBar HUD in dark and light, with free disk space, CPU, memory, chip temperature, GPU, network and battery">

<img src="images/window.png" width="720" alt="The HealthBar window, with storage, CPU and memory split by app, chip temperature, GPU, network and battery, and other Macs in the sidebar">

## What it does

- **A HUD** while you hold a shortcut. It appears over full-screen apps, and clicks go through it.
- **The menu bar** shows the readings you pick. It starts with free disk space, which turns orange below 50 GB and red below 25 GB.
- **The window** splits CPU and memory by app and storage by what took it lately, for this Mac and your other Macs. Closing it leaves the menu bar item running.
- **Disk Detective** lists the folders that grew when free space drops, and a notification comes when the disk is low or filling fast.
- **Open Ports** lists the servers running on your Mac, who started them, and whether other devices can reach them.
- **Firewall** (Preview) asks you before a device outside your network reaches one of your servers.
- **History** keeps the last seven days of CPU, memory and temperature, and a notification names an app that keeps your Mac busy.
- **Agents** such as Claude, Codex and Antigravity can answer questions about your disk, memory and CPU.
- **Diagnostics** checks that everything you turned on is set up and allowed by macOS.

## What took the disk space

Claude Code, Codex and other agents copy projects, install packages, run builds and download models while you do something else. When free space drops, HealthBar looks for the folders that grew and lists them by names you know. It tells you which folder grew, not which program wrote to it.

It also lists folders that your tools can rebuild, such as Xcode DerivedData, Unity Library folders and the uv cache. You choose which to clear, and HealthBar asks before it moves them to the Trash. The space is free once you empty the Trash.

<img src="images/disk-detective.png" width="720" alt="The Disk Detective page, showing what took disk space and what is safe to clear">

## Servers that stay open

Agents start servers to try what they build, and some stay open after the work is done. Open Ports shows what each server is and which app or agent started it, and lets you stop it. A notification comes when a new one is open to your network. HealthBar never stops apps or parts of macOS.

### Firewall (Preview)

With the firewall on, a connection from outside your network waits until you answer: Block, Allow for Now or Always Allow. Without an answer it is blocked. Allow for Now ends after 10 quiet minutes, and after an hour at most.

The firewall is off until you turn it on, and macOS asks you to approve it. It checks TCP connections only, which is what websites and most servers use. Connections through a tunnel such as ngrok look local, so it does not ask about them.

Free during the preview.

## Ask your agent

Connect Claude, ChatGPT and Codex, or Antigravity in Settings, and ask about your disk, memory or CPU. Claude, Codex and Antigravity show HealthBar's own card in the conversation. Agents in a terminal and the regular ChatGPT chat get the answer as text.

An agent gets the figures and the names of apps and folders, and sends them to the company that runs it.

### Clear from a conversation (Preview)

You can pick folders to clear in the conversation too. Nothing moves until you agree in HealthBar's own window, and the folders go to the Trash. An agent cannot agree for you.

Free during the preview.

## Install

1. Open the `.dmg` file and drag HealthBar to Applications.
2. Open HealthBar. macOS may ask once whether to open an app from the internet.
3. Hold the shortcut to see the HUD. The HealthBar menu in the menu bar shows which one it is.

Or with [Homebrew](https://brew.sh):

```
brew install --cask gethealthbar/tap/healthbar
```

HealthBar keeps itself up to date. You can turn that off in Settings, or run `brew upgrade --cask healthbar` yourself.

HealthBar opens at login by default. You can turn that off in Settings.

## On your iPhone and other Macs

HealthBar for iPhone shows your Mac's readings live, in widgets and in disk alerts. It is coming soon to the App Store. It needs HealthBar on your Mac.

To see a Mac on your iPhone or on another Mac, turn on "Show on my iPhone and other Macs" in its Settings, and use the same Apple Account on both.

## Privacy

HealthBar has no account and no analytics. What it reads stays on your Mac, with two exceptions that are off until you turn them on:

- **Show on my iPhone and other Macs.** The readings, with the names of the apps that use the most, go encrypted to your own iPhone, your other Macs and your private iCloud.
- **A connected agent.** What it asks for goes to the company that runs it.

Once a day HealthBar asks gethealthbar.app, which GitHub hosts, whether there is a new version. You can turn that off in Settings. See the [privacy policy](https://gethealthbar.app/privacy.html).

The numbers and folder names in these pictures are made up. App names and icons belong to their owners, who are not connected to HealthBar.
