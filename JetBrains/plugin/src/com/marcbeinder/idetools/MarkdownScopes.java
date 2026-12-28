package com.marcbeinder.idetools;

import com.intellij.psi.search.scope.packageSet.CustomScopesProvider;
import com.intellij.psi.search.scope.packageSet.FilePatternPackageSet;
import com.intellij.psi.search.scope.packageSet.NamedScope;
import java.util.List;

public final class MarkdownScopes implements CustomScopesProvider {
    private final FilePatternPackageSet markdown = new FilePatternPackageSet(null, "*.md");
    private final List<NamedScope> scopes = List.of(
        new NamedScope("Markdown", markdown),
        // Older PhpStorm inspection profiles reference this exact ID.
        new NamedScope("Markdown Files", markdown)
    );

    @Override
    public List<NamedScope> getCustomScopes() {
        return scopes;
    }
}
