# Load dotfile functions for noninteractive shells.
case $- in
  *i*) ;;
  *)
    : "${DF_ROOT_DIRECTORY:=$HOME/Documents/GitHub/dotfiles}"
    export DF_ROOT_DIRECTORY
    if [ -n "${ZSH_VERSION:-}" ]; then
      source "$DF_ROOT_DIRECTORY/shell/shell.plugin.zsh"
    elif [ -n "${BASH_VERSION:-}" ]; then
      source "$DF_ROOT_DIRECTORY/framework/bash_loader.sh"
    fi
    ;;
esac
