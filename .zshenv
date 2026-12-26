# Load dotfile functions for noninteractive shells.
case $- in
  *i*) ;;
  *)
    : "${DF_ROOT_DIRECTORY:=$HOME/Documents/GitHub/dotfiles}"
    export DF_ROOT_DIRECTORY
    if [ -n "${ZSH_VERSION:-}" ]; then
      source "$DF_ROOT_DIRECTORY/shell/10_env.plugin.zsh"
      source "$DF_ROOT_DIRECTORY/shell/30_alias.plugin.zsh"
      source "$DF_ROOT_DIRECTORY/shell/40_func.plugin.zsh"
    fi
    ;;
esac
