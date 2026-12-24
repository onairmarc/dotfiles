# React audit without a rules skill

Use this fallback only after both configured rules skills are unavailable. Continue the requested read-only audit; do not install a skill.

1. Classify the host using the detected project type. Set `RULES_TRACK` to `inertia` for an Inertia application and `vercel` for other React hosts so the
   existing host-specific discovery and scope rules still apply. Set `REACT_RULES_SKILL` and its path to `unavailable`; this track selects tables, not a claim
   that the named rules catalog was loaded.
2. Use the applicable tables and page/layout walk as leads, not established findings. Read the actual code and trace the affected behavior and consumers.
   Verify framework and library claims against installed source or official documentation matching the installed version. Honor host-specific exclusions.
3. Run the Inertia inventory and user-decision procedure when the Inertia track applies, including in `--audit-only` mode.
4. Report each supported finding with its source location, observed behavior, impact, and version-matched source. Label it `fallback` instead of citing a rule
   slug. State that the external catalog was unavailable and list any categories or claims that could not be verified; do not claim catalog coverage.
5. Preserve audit-only behavior and the full findings handoff. Pass the fallback label, sources, and coverage limits through any merged report and planning
   handoff. Apply the planning constraints only to findings supported by the fallback evidence. Do not prescribe APIs or fixes that the available evidence does
   not support, including suggestions in the existing tables.
