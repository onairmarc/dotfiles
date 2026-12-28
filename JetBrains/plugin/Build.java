import java.io.File;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.jar.JarEntry;
import java.util.jar.JarOutputStream;
import javax.xml.parsers.DocumentBuilderFactory;

class Build {
    public static void main(String[] args) throws Exception {
        Path runtime = Path.of(System.getProperty("java.home"));
        Path ide = runtime.getParent();
        if (ide.endsWith("Contents") && ide.getParent().endsWith("jbr")) {
            ide = ide.getParent().getParent();
        }
        String libraries = ide.resolve("lib") + File.separator + "*";
        Path descriptor = Path.of("resources/META-INF/plugin.xml");
        var xml = DocumentBuilderFactory.newInstance().newDocumentBuilder().parse(descriptor.toFile());
        String version = xml.getElementsByTagName("version").item(0).getTextContent();
        Path build = Files.createDirectories(Path.of("build"));
        Path classes = Files.createTempDirectory(build, "classes-");
        Path artifact = build.resolve("mb-ide-tools-" + version + ".jar");

        try {
            compile(runtime, libraries, classes);
            pack(classes, artifact);
        } finally {
            try (var generated = Files.walk(classes)) {
                for (Path file : generated.sorted(Comparator.reverseOrder()).toList()) {
                    Files.delete(file);
                }
            }
        }
        var check = new ProcessBuilder(runtime.resolve("bin/java").toString(), "-cp",
            artifact + File.pathSeparator + libraries, "Check.java", artifact.toString());
        if (check.inheritIO().start().waitFor() != 0) {
            throw new IllegalStateException("Plugin check failed");
        }
        System.out.println(artifact);
    }

    private static void compile(Path runtime, String libraries, Path classes) throws Exception {
        var command = new ArrayList<>(List.of(
            runtime.resolve("bin/javac").toString(), "-proc:none", "-cp", libraries, "-d", classes.toString()
        ));
        try (var sources = Files.walk(Path.of("src"))) {
            sources.map(Path::toString).filter(name -> name.endsWith(".java")).forEach(command::add);
        }
        if (new ProcessBuilder(command).inheritIO().start().waitFor() != 0) {
            throw new IllegalStateException("Compilation failed");
        }
    }

    private static void pack(Path classes, Path artifact) throws Exception {
        try (var jar = new JarOutputStream(Files.newOutputStream(artifact))) {
            for (Path root : List.of(classes, Path.of("resources"))) {
                try (var files = Files.walk(root)) {
                    for (Path file : files.filter(Files::isRegularFile).sorted().toList()) {
                        var entry = new JarEntry(root.relativize(file).toString().replace(File.separatorChar, '/'));
                        entry.setTime(0);
                        jar.putNextEntry(entry);
                        Files.copy(file, jar);
                        jar.closeEntry();
                    }
                }
            }
        }
    }
}
