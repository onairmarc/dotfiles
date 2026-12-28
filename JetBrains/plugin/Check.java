import com.intellij.psi.search.scope.packageSet.CustomScopesProvider;
import java.nio.file.Path;
import java.util.Map;
import java.util.jar.JarFile;
import java.util.stream.Collectors;
import javax.xml.parsers.DocumentBuilderFactory;

class Check {
    public static void main(String[] args) throws Exception {
        try (var jar = new JarFile(args[0]);
             var descriptor = jar.getInputStream(jar.getJarEntry("META-INF/plugin.xml"))) {
            var xml = DocumentBuilderFactory.newInstance().newDocumentBuilder().parse(descriptor);
            var extension = xml.getElementsByTagName("customScopesProvider").item(0);
            String name = extension.getAttributes().getNamedItem("implementation").getNodeValue();
            var provider = Class.forName(name).asSubclass(CustomScopesProvider.class).getConstructor().newInstance();
            var scopes = provider.getCustomScopes().stream().collect(Collectors.toMap(
                scope -> scope.getScopeId(), scope -> scope.getValue().getText()
            ));
            if (!scopes.equals(Map.of("Markdown", "file:*.md", "Markdown Files", "file:*.md"))) {
                throw new AssertionError(scopes);
            }
            System.out.println(Path.of(System.getProperty("java.home")) + ": " + scopes);
        }
    }
}
