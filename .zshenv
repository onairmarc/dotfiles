# Load dotfile functions for noninteractive zsh commands.
if [[ ! -o interactive ]]; then
  : "${DF_ROOT_DIRECTORY:=$HOME/Documents/GitHub/dotfiles}"
  export DF_ROOT_DIRECTORY
  source "$DF_ROOT_DIRECTORY/shell/40_func.plugin.zsh"
fi
