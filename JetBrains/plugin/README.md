# MB IDE Tools

Install this plugin once per JetBrains IDE (2026.3 or later). It supplies two predefined inspection scopes in every project:
`Markdown` and `Markdown Files`. Both use `file:*.md`. Use `Markdown` for new rules. The second name keeps older PhpStorm profiles working.

The plugin leaves `.idea`, inspection profiles, and severity settings alone. A project scope with the same ID takes precedence, so check its pattern if a project
behaves differently.

## Build

From `JetBrains/plugin`, run `Build.java` with the Java runtime bundled with a 2026.3 IDE. Adjust the path for your installation.

macOS:

```sh
~/Applications/PhpStorm.app/Contents/jbr/Contents/Home/bin/java Build.java
```

Windows (PowerShell):

```powershell
& 'C:\Program Files\JetBrains\PhpStorm 2026.3\jbr\bin\java.exe' Build.java
```

The build compiles against that IDE's libraries, packages `build/mb-ide-tools-<version>.jar`, and runs `Check.java`. The check loads the provider named in the
packaged descriptor and verifies the scope IDs and patterns. Use the same JAR on macOS and Windows.

## Install or update manually

1. Open **Settings → Plugins** and select **⚙ → Install Plugin from Disk**.
2. Choose the versioned JAR. Restart the IDE if prompted.
3. Open a project without a Markdown scope. In **Settings → Editor → Inspections**, select an inspection and check its scope list for both names.
4. To verify the override, select a profile with a Markdown rule and compare highlighting in a Markdown file and a source file. Repeat in an existing project.

## Release updates

Keep `com.marcbeinder.idetools` as the permanent plugin ID. Increase `<version>` in [plugin.xml](resources/META-INF/plugin.xml) for each release, then build
and install the new JAR. Register additional features under `<extensions>` in the same descriptor.

For automatic updates later, publish versioned JARs and an `updatePlugins.xml` feed on an HTTPS server. Use the same plugin ID, version, and compatible build
range in the feed and descriptor. Add the feed URL under **Settings → Plugins → ⚙ → Manage Plugin Repositories** in each IDE. JetBrains can then check for
updates through its [custom plugin repository support](https://plugins.jetbrains.com/docs/intellij/custom-plugin-repository.html).
