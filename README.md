<img src="images/icon.png" width="96" alt="HealthBar icon">

# HealthBar

A HUD for your Mac: CPU, memory, GPU, chip temperature, network, battery and disk. It shows over any app while you hold a shortcut, and the readings you pick stay in the menu bar.

**[Download HealthBar](https://github.com/gethealthbar/HealthBar-app/releases/latest)**

Needs a Mac with macOS 15 or later, Apple silicon or Intel. The app is signed and notarized by Apple.

<img src="images/hud.png" width="600" alt="The HealthBar HUD in dark and light, with free disk space, CPU, memory, chip temperature, GPU, network and battery">

<img src="images/window.png" width="720" alt="The HealthBar window, with storage, CPU and memory split by app, chip temperature, GPU, network and battery, and other Macs in the sidebar">

## What it does

- A HUD while you hold a shortcut. It appears over full-screen apps, and clicks go through it.
- The readings you pick in the menu bar. Memory turns orange when macOS runs short, and free disk space when it is below 50 GB.
- A notification when the disk is low or filling fast.
- CPU and memory split by app, with each app's icon and share.
- A window with this Mac, your other Macs, what took disk space, and Settings. Closing it leaves the menu bar item running.
- You choose the shortcut and the readings in Settings.

## What took disk space

When free space drops, HealthBar works out what took it. It also lists folders that developer tools can rebuild, such as Xcode DerivedData, Unity Library folders and the uv cache. You choose which to clear, and nothing is deleted without your confirmation. Clearing is permanent: the files do not go to the Trash.

<img src="images/disk-detective.png" width="720" alt="The Disk Detective page, showing what took disk space and what is safe to clear">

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

HealthBar has no account and no analytics. What it reads stays on your Mac, unless you turn on "Show on my iPhone and other Macs", which is off at first. Then the readings, with the names of the apps that use the most, go encrypted to your own iPhone, your other Macs and your private iCloud. Once a day HealthBar asks GitHub whether there is a new version, and you can turn that off. See the [privacy policy](https://gethealthbar.app/privacy.html).

The numbers and folder names in these pictures are made up. App names and icons belong to their owners, who are not connected to HealthBar.
