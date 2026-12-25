# Load dotfile functions for noninteractive shells.
case $- in
  *i*) ;;
  *)
    : "${DF_ROOT_DIRECTORY:=$HOME/Documents/GitHub/dotfiles}"
    export DF_ROOT_DIRECTORY
    source "$DF_ROOT_DIRECTORY/shell/shell.plugin.zsh"
    ;;
esac
