# .zshenv handles non-interactive shells.
case $- in
  *i*) ;;
  *) return 0 ;;
esac

# DF_ROOT_DIRECTORY: env-var-with-fallback (matches install.sh / install.ps1)
: "${DF_ROOT_DIRECTORY:=$HOME/Documents/GitHub/dotfiles}"
export DF_ROOT_DIRECTORY
export DF_DATA_DIR="${DF_DATA_DIR:-$HOME/.df_data}"
# DF_PRIVATE_DIRECTORY: env-var-with-fallback (matches agent_symlink.ts)
export DF_PRIVATE_DIRECTORY="${DF_PRIVATE_DIRECTORY:-$HOME/Documents/GitHub/dotfiles-private}"

if [ -n "$ZSH_VERSION" ]; then
  # OMZ prelude — must run *before* antidote loads ohmyzsh/ohmyzsh because OMZ reads these
  # variables when oh-my-zsh.sh is sourced.
  export ZSH="$HOME/.oh-my-zsh"
  export ZSH_THEME="robbyrussell"
  export ZSH_CUSTOM="$DF_ROOT_DIRECTORY/ohmyzsh/custom"
  COMPLETION_WAITING_DOTS="true"
  zstyle ':omz:update' mode auto

  # antidote bootstrap (installed by provisioner as `brew install antidote`)
  source "$(brew --prefix)/opt/antidote/share/antidote/antidote.zsh"
  antidote load "$DF_ROOT_DIRECTORY/zsh_plugins.cfg"

  # OMZ postlude — runs *after* antidote has loaded OMZ + autosuggestions + syntax-highlighting,
  # so the keybinding can attach to the autosuggest widget.
  bindkey '^I' autosuggest-accept
  ZSH_COLORIZE_TOOL=chroma
  ZSH_COLORIZE_STYLE="colorful"
else
  export BASH_ENV="$HOME/.bash_env"
  source "$DF_ROOT_DIRECTORY/framework/bash_loader.sh"
fi

# Conditionally load private dotfiles
[ -f "$DF_PRIVATE_DIRECTORY/entrypoint.sh" ] && \
  source "$DF_PRIVATE_DIRECTORY/entrypoint.sh"

# Added by CodeRabbit CLI installer
export PATH="/Users/marcbeinder/.local/bin:$PATH"

# opencode
export PATH=~/.opencode/bin:$PATH

# bun completions
[ -s "/Users/marcbeinder/.oh-my-zsh/completions/_bun" ] && source "/Users/marcbeinder/.oh-my-zsh/completions/_bun"

# bun
export BUN_INSTALL="$HOME/.bun"
export PATH="$BUN_INSTALL/bin:$PATH"

if is_mac && [ -f "$HOME/.config/laravel-cli/env.sh" ]; then
    . "$HOME/.config/laravel-cli/env.sh"
fi
