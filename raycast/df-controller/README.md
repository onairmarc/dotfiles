# DF Controller for Raycast

DF Controller brings dotfiles controls into Raycast. This local macOS extension has wallpaper commands and function key controls.
Assign hotkeys to change wallpaper without opening a picker.

## Install locally

Running `bash install.sh` from the repository root registers the extension from this source directory during the macOS scripts phase. Setup installs Node.js and
Raycast through Homebrew on Apple Silicon, installs the extension's locked dependencies, starts Raycast development mode until the first build succeeds, then
stops it. On Intel Macs, install Node.js and Raycast first, following the repository's existing policy of skipping Homebrew there.

To install or update only this extension, run from the repository root:

```sh
bun provision/scripts/raycast_backgrounds.ts
```

The installer honors `DF_ROOT_DIRECTORY`. Sign in to Raycast and finish its first-launch setup if needed, then assign hotkeys as described below.

For manual installation:

1. Install Raycast, Node.js 22.14 or later, and Bun. Sign in to Raycast for local extension development.
2. From this directory, run:

   ```sh
   bun install
   bun run local:install
   ```

3. Wait for the initial development build and Raycast settings setup to finish. The commands remain available after the process exits.
   On first setup, enter your existing Raycast export passphrase when prompted and grant macOS Accessibility access if requested.
4. Open **Raycast Settings → Extensions → DF Controller** and assign wallpaper hotkeys, for example:
   - **Next Background:** ⌃⌥⌘→
   - **Previous Background:** ⌃⌥⌘←
5. Run either command. If macOS asks, allow Raycast to control **System Events**. This permission is under
   **System Settings → Privacy & Security → Automation**.
6. Setup assigns ⌘⇧Space to **Toggle Function Keys** and enables **Function Key Status** with background refresh. If another command owns
   ⌘⇧Space, resolve the conflict in Raycast and run setup again.

The setup exports current Raycast settings, prepares a modified encrypted copy, and imports only **Settings, Aliases & Hotkeys** through Raycast's UI.
It exports again to verify the shortcut and indicator settings, then deletes the temporary files. If setup fails, it reports the temporary backup
location. Raycast must be allowed in **System Settings → Menu Bar → Allow in the Menu Bar** for the indicator to appear.

### Prepare a settings import

As an alternative to assigning the shortcut manually, export your current Raycast settings to `~/Documents` and run:

```sh
bun run settings:prepare
```

The script selects the most recently modified `.rayconfig` in `~/Documents`, excluding its own prepared imports. On the first run, it prompts for the
existing export passphrase, verifies it, and saves it in macOS Keychain as `com.dotfiles.raycast-export`. Later runs read it from Keychain. The script
preserves the original file and creates a new encrypted export beside it with ⌘⇧Space assigned to
**Toggle Function Keys** and **Function Key Status** activated with background refresh. It stops if another command owns the shortcut or the toggle
already has a different shortcut. Import the new file through Raycast, selecting only **Settings, Aliases & Hotkeys**. Raycast's export and import
screens are automated by `bun run local:install` and `bun run settings:configure`; this separate command only prepares the file. To use other paths,
pass the input and output paths as two arguments. Exports contain private data; keep both files outside the repository.

This is a local, unpublished extension. No Raycast team subscription or Store publication is needed. `private: true` prevents npm publication;
local installation is what keeps it out of the Raycast Store.

## Images and behavior

- Defaults to `~/Documents/GitHub/dotfiles/backgrounds`. For another checkout location, set **Backgrounds directory** in the extension's preferences.
  Raycast doesn't depend on your shell's `DF_ROOT_DIRECTORY` setting.
- Reads the directory on every invocation, so adding or removing images doesn't require a rebuild.
- Uses filename order and wraps around at either end. The bundled order is `LaravelLambo.jpeg` → `LaravelLego.png` → `LaravelThreeDee.png`.
- Reads the first desktop's current wallpaper to choose the next image. If it isn't in the directory, Next starts at the first image and Previous at the last.
- Applies the image to each connected screen's current desktop and stretches it to fill, using the same commands as the provisioner.
- Supports the same file extensions as provisioning: AVIF, BMP, GIF, JPEG, PNG, TIFF, and WebP. macOS must be able to decode the chosen image.
- Shows a short confirmation or error message. No browser, image picker, or background timer is involved.

The image and stretch setting are applied together through Apple's `NSWorkspace` API, then read back to verify the change.

## Function key status

On macOS 26 or later, **Toggle Function Keys** switches between standard function keys and special keys and requests an immediate indicator refresh.
The menu bar shows **F1** when standard function keys are enabled, **Media** when special keys are enabled, and **?** if the setting can't be read.
Click the indicator to refresh it and see the full status. Raycast also refreshes it in the background at a 10-second interval, though macOS may delay
scheduled refreshes. The indicator reads the macOS setting without changing it.

## Development

Raycast requires command entry points at the root of `src/`. The installer, `bun run dev`, and `bun run build` generate these Git-ignored files from
the command names in `package.json`. Keep each command implementation in a concern directory such as `src/backgrounds/` or `src/function_keys/`,
with a filename matching its command name. Generation fails if an implementation is missing or duplicated, or if it would overwrite a hand-written entry point.

Keep this extension inside the dotfiles checkout: it imports `provision/lib/mac_background.ts`. Raycast bundles that shared module during the build.
Run `bun run local:install` after source changes to refresh the local extension. It starts development mode only until Raycast imports the initial build. Use
`bun run dev` to keep the watcher running while editing. `bun run build` writes a validation build to `dist/` without updating the local extension.

```sh
bun run build
bun run typecheck
bun run test
```

To check the installed integration, invoke Next through all three images, then Previous. Confirm wraparound, stretch-to-fill, and each connected display.

For a live regression check, run `bun run test:wallpaper`. It applies each bundled image, waits two seconds, and checks that the image and stretch setting persist
on every connected screen. It restores the original images and scaling afterward. This changes your desktop during the check, so it's separate from `bun run test`.
