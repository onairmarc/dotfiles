# Relevance to a planned change

A proved failure is eligible for remediation only if the planned or implemented change introduces or worsens it, it blocks an acceptance criterion, or fixing it is
necessary to implement the requested change safely. Record the specific causal link for each accepted finding.

Reading a caller, dependency, or neighboring code to prove a chain does not make its unrelated failures eligible. Exclude proved pre-existing failures that do not meet
this test from the plan and its verification gate; surface one separately only when it needs an immediate user decision.
