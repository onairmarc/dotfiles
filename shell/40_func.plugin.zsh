source "$DF_ROOT_DIRECTORY/framework/logging_functions.sh"

art() {
    if [ -f "artisan" ]; then
        php artisan "$@"
    elif [ -f "application/artisan" ]; then
        php application/artisan "$@"
    else
        php vendor/bin/testbench "$@"
    fi
}

agent_symlink () {
  ai_sync "$@"
}

ai_setup () {
  bun "$DF_ROOT_DIRECTORY/tools/ai_setup/command.ts" "$@"
}

ai_skills () {
  ai_setup skills "$@" && ai_sync
}

ai_ide () {
  ai_setup mcp ide "$1"
}

ai_sync () {
  bun "$DF_ROOT_DIRECTORY/tools/ai_setup/command.ts" sync "$@"
}

battery () {
  bun "$DF_ROOT_DIRECTORY/tools/battery.ts" "$@"
}

analize() {
    if [ -f "vendor/bin/phpstan" ]; then
        XDEBUG_MODE=off vendor/bin/phpstan "$@"
    elif [ -f "application/vendor/bin/phpstan" ]; then
        current_dir=$(pwd)
        cd application
        XDEBUG_MODE=off vendor/bin/phpstan "$@"
        cd "$current_dir"
    else
        log_error "Error: Unable to locate PHPStan"
    fi
}

autoboot_disable() {
  sudo nvram AutoBoot=%00
}

autoboot_enable() {
  sudo nvram AutoBoot=%03
}

brew_uninstall() {
  while [[ $(brew list | wc -l) -ne 0 ]]; do
      for EACH in $(brew list); do
          brew uninstall --force --ignore-dependencies "$EACH"
      done
  done

  echo "Uninstalling Homebrew..."

  bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/uninstall.sh)"
}

# shellcheck disable=SC2120
# shellcheck disable=SC2035
build() {
    if [ -f "build.sh" ]; then
        bash build.sh "$@"
    elif [ -f "composer.json" ] && jq -e '.scripts.build' composer.json > /dev/null 2>&1; then
        composer run-script build "$@"
    elif [ -f "package.json" ] && [ -f "bun.lock" ]; then
        bun run build
    elif [ -f "package.json" ] && [ -f "package-lock.json" ]; then
        npm run build
    elif [ -f "main.go" ]; then
        go build "$@"
    elif ls *.sln > /dev/null 2>&1; then
        dotnet build "$@"
    else
        echo -e "${COL_RED}No build conditions have been met.${COL_RESET}"
    fi
}

clear_dns_cache() {
  sudo dscacheutil -flushcache; sudo killall -HUP mDNSResponder
}

ci() {
    if [ -f "composer.json" ]; then
        composer install --ignore-platform-reqs "$@"
    elif [ -f "application/composer.json" ]; then
        current_dir=$(pwd)
        cd application
        composer install --ignore-platform-reqs "$@"
        cd "$current_dir"
    else
        log_error "Error: Unable to locate composer.json"
    fi
}

cu() {
    if [ -f "composer.json" ]; then
        composer update --ignore-platform-reqs "$@"
    elif [ -f "application/composer.json" ]; then
        current_dir=$(pwd)
        cd application
        composer update --ignore-platform-reqs "$@"
        cd "$current_dir"
    else
        log_error "Error: Unable to locate composer.json"
    fi
}

copy_claude_plan () {
  if [ -z "$1" ]; then
    echo -e "${COL_RED}Error: Source plan name is required.${COL_RESET}"
    return 1
  fi

  local sourcePlanName=$1
  local destinationPlanName=${2:-$sourcePlanName}

  cp ~/.claude/plans/"$sourcePlanName".md ./"$destinationPlanName".md
}

claude_cleanup() {
  find . -type f -name "tmpclaude*" -delete
}

docker_config_auth() {
  (
    set -euo pipefail

    # Prompt for credentials
    printf "GHCR username: " >&2
    read -r GHCR_USERNAME
    if [ -z "$GHCR_USERNAME" ]; then
      echo "Error: Username cannot be empty" >&2
      exit 1
    fi

    printf "GHCR token (personal access token): " >&2
    read -r -s GHCR_TOKEN
    echo
    if [ -z "$GHCR_TOKEN" ]; then
      echo "Error: Token cannot be empty" >&2
      exit 1
    fi

    # Generate base64 auth string
    local AUTH
    AUTH=$(printf "%s:%s" "$GHCR_USERNAME" "$GHCR_TOKEN" | base64 | tr -d '\n')
    if [ -z "$AUTH" ]; then
      echo "Error: Failed to generate auth string" >&2
      exit 1
    fi

    # Set up config file paths
    local CONFIG_DIR="${HOME}/.docker"
    local CONFIG_FILE="${CONFIG_DIR}/config.json"

    # Create directory with proper permissions
    if ! mkdir -p "$CONFIG_DIR" 2>/dev/null; then
      echo "Error: Failed to create directory $CONFIG_DIR" >&2
      exit 1
    fi
    if ! chmod 700 "$CONFIG_DIR" 2>/dev/null; then
      echo "Error: Failed to set permissions on $CONFIG_DIR" >&2
      exit 1
    fi

    # Create or update config file
    if ! cat > "$CONFIG_FILE" <<EOF
{
  "auths": {
    "ghcr.io": {
      "auth": "${AUTH}"
    }
  }
}
EOF
    then
      echo "Error: Failed to write config file $CONFIG_FILE" >&2
      exit 1
    fi

    # Set proper permissions
    if ! chmod 600 "$CONFIG_FILE" 2>/dev/null; then
      echo "Error: Failed to set permissions on config file $CONFIG_FILE" >&2
      exit 1
    fi

    echo "Successfully wrote ${CONFIG_FILE}"
  )
  local exit_status=$?
  if [ $exit_status -ne 0 ]; then
    echo "Function failed with status $exit_status" >&2
    return $exit_status
  fi
}

dotfiles_update() {
  local current_dir=$(pwd)
  dotfiles
  echo -e "${COL_GREEN}Updating dotfiles...${COL_RESET}"
  gpo
  cd "${DF_PRIVATE_DIRECTORY:-$HOME/Documents/GitHub/dotfiles-private}"
  echo -e "${COL_GREEN}Updating dotfiles-private${COL_RESET}"
  gpo
  cd "$current_dir"
  echo -e "${COL_YELLOW}Restart your terminal to apply the updates${COL_RESET}"
}

dotnet_clear_nuget_cache() {
  dotnet nuget locals all --clear
}

git_assume_unchanged() {
  if [ -z "$1" ]; then
    echo -e "${COL_RED}Error: Filepath is required.${COL_RESET}"
    return 1
  fi

  git update-index --assume-unchanged "$1"
}

git_assume_changed() {
  if [ -z "$1" ]; then
    echo -e "${COL_RED}Error: Filepath is required.${COL_RESET}"
    return 1
  fi

  git update-index --no-assume-unchanged "$1"
}

is_windows() {
  [[ "$OSTYPE" == "msys" ]]
}

is_mac() {
  [[ "$OSTYPE" == darwin* ]]
}

is_linux() {
  [[ "$OSTYPE" == "linux-gnu" ]]
}

install() {
    local fresh_flag=false

    # Check for --clean flag
    for arg in "$@"; do
        if [ "$arg" = "--fresh" ]; then
            fresh_flag=true
            break
        fi
    done

    if [ "$fresh_flag" = true ]; then
        echo -e "${COL_GREEN}Cleaning before install...${COL_RESET}"
        rmd
      fi

    if [ -f "package.json" ]; then
        bun install --frozen-lockfile || bun install
    fi

    if [ -f "composer.json" ]; then
        composer install --ignore-platform-reqs
    fi
}

loc() {
  phploc . --exclude=vendor
}

mac_cleanup () {
  bash "$DF_ROOT_DIRECTORY/tools/mac_cleanup.sh" "$@"
}

mdfmt() {
  if command -v mdreflow >/dev/null 2>&1; then
    mdreflow --mode wrap --max-width 160 "$@"
    return $?
  fi

  if ! command -v go >/dev/null 2>&1; then
    echo "Error: Go is required to install mdreflow." >&2
    return 1
  fi

  local go_bin go_path executable
  go_bin=$(go env GOBIN) || return $?
  if [ -z "$go_bin" ]; then
    go_path=$(go env GOPATH) || return $?
    case "$(uname -s)" in
      CYGWIN*|MINGW*|MSYS*) go_path=${go_path%%;*} ;;
      *) go_path=${go_path%%:*} ;;
    esac
    go_bin="$go_path/bin"
  fi

  case "$(uname -s)" in
    CYGWIN*|MINGW*|MSYS*) go_bin=$(cygpath -u "$go_bin") || return $? ;;
  esac

  executable="$go_bin/mdreflow"
  if [ -f "$executable.exe" ]; then
    executable="$executable.exe"
  fi
  if [ ! -x "$executable" ]; then
    go install github.com/jbeda/mdreflow/cmd/mdreflow@v0.3.0 || return $?
    if [ -f "$executable.exe" ]; then
      executable="$executable.exe"
    fi
  fi

  "$executable" --mode wrap --max-width 180 "$@"
}

nah() {
    git reset --hard;
}

npmcc() {
    npm cache clean --force;
}

pest() {
    if [ -f "vendor/bin/pest" ]; then
        vendor/bin/pest "$@"
    elif [ -f "application/vendor/bin/pest" ]; then
        current_dir=$(pwd)
        cd application
        vendor/bin/pest "$@"
        cd "$current_dir"
    else
        log_error "Error: Unable to locate Pest"
    fi
}

rebuild() {
  local clean_flag=false

  # Check for --clean flag
  for arg in "$@"; do
    if [ "$arg" = "--clean" ]; then
      clean_flag=true
      break
    fi
  done

  echo -e "${COL_GREEN}Cleaning...${COL_RESET}"
  rmd

  if [ "$clean_flag" = true ]; then
    echo -e "${COL_GREEN}Deep cleaning...${COL_RESET}"
    ccc
  fi

  echo -e "${COL_GREEN}Installing...${COL_RESET}"
  install

  echo -e "${COL_GREEN}Building...${COL_RESET}"
  build

  echo -e "${COL_GREEN}Done${COL_RESET}"
}

remap_caps() {
  bun "$DF_ROOT_DIRECTORY/provision/configurators/capslock.ts" "$@"
}

rmd() {
    rm -rf node_modules && rm -rf vendor;
}

rollback() {
    art migrate:rollback;
}

rt () {
  rector && phpunit
}

openvpn_fix () {
  sudo launchctl bootstrap system /Library/LaunchDaemons/org.openvpn.client.plist
#  sudo launchctl unload -w /Library/LaunchDaemons/org.openvpn.client.plist
#  ps auxww | grep ovpnagent
#  sudo launchctl load -w /Library/LaunchDaemons/org.openvpn.client.plist
#  ps auxww | grep ovpnagent
}

sys_env_clean() {
  rm -f .env.testing
  rm -f .env.production
}

sys_env_decrypt() {
    if [ -z "$1" ]; then
      echo -e "${COL_RED}Error: Environment is required.${COL_RESET}"
      return 1
    fi

  local environment=$1

  rm -f ./.env."$environment"

  php artisan env:decrypt --env="$environment" --key="$ENCORE_DIGITAL_ENV_ENCRYPTION_KEY"

  #special local environment handling
  if [ "$environment" = "local" ]; then
      # if .env exists, delete it.
      if [ -f ./.env ]; then
        rm ./.env
      fi

      #rename .env.local to .env
      mv ./.env.local ./.env
    fi
}

sys_env_encrypt() {
    if [ -z "$1" ]; then
      echo -e "${COL_RED}Error: Environment is required.${COL_RESET}"
      return 1
    fi

  local environment=$1

  # Special local environment handling
  if [ "$environment" = "local" ]; then
    # If .env.local exists, delete it
    if [ -f ./.env.local ]; then
      rm ./.env.local
    fi

    # Rename .env to .env.local
    mv ./.env ./.env.local
  fi

  # Run the encryption command
  rm -f ./.env."$environment".encrypted
  php artisan env:encrypt --env="$environment" --key="$ENCORE_DIGITAL_ENV_ENCRYPTION_KEY"

  # Rename .env.local back to .env for local environment
  if [ "$environment" = "local" ]; then
    mv ./.env.local ./.env
  fi
}

tf_import_repo () {
  local repo_name=$1
  local repo_id=${2:-$1}
  local tf_mode=$(tf_get_mode)

  # Decide what to do based on the returned value
  if [ "$tf_mode" = "phpgenesis" ]; then
    # Action A: Do something if mode is phpgenesis
    tf import module."$repo_name".module.repo.github_repository.repo "$repo_id"
    # Add your code for Action A here
  elif [ "$tf_mode" = "encore" ]; then
    # Action B: Do something if mode is encore
    tf import module.githubRepos.module."$repo_name".github_repository.repo "$repo_id"
    # Add your code for Action B here
  else
    echo -e "${COL_RED}Unknown Terraform Mode: $tf_mode${COL_RESET}"
  fi
}

tf_set_mode() {
  local tf_mode=$1
  echo "$tf_mode" > ~/.tfmode
}

tf_get_mode() {
  # Check if the file exists and is not empty
  if [ -s "$HOME/.tfmode" ]; then
    # Print the contents of ~/.tfmode
    cat "$HOME/.tfmode"
  else
    # Print error message in bright red text if file doesn't exist or is empty
    echo -e "${COL_RED}Void${COL_RESET}"
  fi
}

tf_mode() {
  if [ "$1" = "set" ]; then
    tf_set_mode "$2"
  elif [ "$1" = "unset" ]; then
    rm ~/.tfmode
  elif [ -z "$1" ]; then
    tf_get_mode
  fi
}


tf_plan() {
  tf plan -out plan
}

tf_apply() {
  tf apply plan
}

tfplan_prod () {
  terraform workspace select production
  terraform init --reconfigure
  terraform plan -out plan -var-file=environments/production.tfvars
}

tfplan_staging () {
  terraform workspace select staging
  terraform init --reconfigure
  terraform plan -out plan -var-file=environments/staging.tfvars
}

trivy_cleanup() {
  local current_dir="$PWD"
  local result

  cd "$HOME" || return 1
  if find ./Documents -type f -name "trivy.db" -delete; then
    result=0
  else
    result=$?
  fi
  cd "$current_dir" || return 1
  return "$result"
}

xdb() {
  if [ "$XDEBUG_MODE" = "coverage,debug,develop" ]; then
      export XDEBUG_MODE="coverage"
  else
    export XDEBUG_MODE="coverage,debug,develop"
  fi
}

zp() {
  nano "$DF_CONFIG_DIRECTORY/config.sh";
}

zpew() {
  zp
}

zpw-refresh() {
  source "$HOME/.bash_profile";
}

zpm-refresh() {
  source "$HOME/.zshrc" && mac_cleanup_check;
}

zpw() {
    rm "$HOME/.bash_profile" && cp "$DF_ROOT_DIRECTORY/.zshrc" "$HOME/.bash_profile" && zpw-refresh;
}

zpwi() {
    cp "$DF_ROOT_DIRECTORY/.zshrc" "$HOME/.bash_profile" && zpw-refresh;
}

zpm() {
	rm "$HOME/.zshrc" && ln -s "$DF_ROOT_DIRECTORY/.zshrc" "$HOME/.zshrc" && zpm-refresh;
}

zpi() {
    rm "$HOME/.zshrc" && ln -s "$HOME/dotfiles/.zshrc" "$HOME/.zshrc" && zpm-refresh;
}

jb_cleanup_code() {
    local repo_root sdk_version profile arg cleanup_path
    local -a include_args
    profile="Built-in: Reformat Code"
    include_args=()
    for arg in "$@"; do
        case "$arg" in
            --full) profile="Built-in: Full Cleanup" ;;
            --path=*)
                cleanup_path=${arg#--path=}
                if [ -z "$cleanup_path" ] || ! cleanup_path=$(cd "$cleanup_path" 2>/dev/null && pwd -P); then
                    echo "Error: Cleanup path must be an existing directory." >&2
                    return 1
                fi
                include_args=("--include=${cleanup_path%/}/**")
                ;;
        esac
    done
    if ! repo_root=$(git rev-parse --show-toplevel 2>/dev/null); then
        echo "Error: Not inside a Git repository." >&2
        return 1
    fi

    if [ -n "${ZSH_VERSION:-}" ]; then
        setopt local_options null_glob
    fi
    local -a solutions
    local solution
    solutions=()
    for solution in "$repo_root"/*.sln; do
        [ -f "$solution" ] && solutions+=("$solution")
    done
    if (( ${#solutions[@]} != 1 )); then
        echo "Error: Expected exactly one .sln file in the repository root; found ${#solutions[@]}." >&2
        return 1
    fi

    if ! command -v jb >/dev/null 2>&1; then
        dotnet tool install --global JetBrains.ReSharper.GlobalTools || return $?
    fi

    if ! sdk_version=$(cd "$repo_root" && dotnet --version); then
        echo "Error: Unable to resolve the .NET SDK for $repo_root." >&2
        return 1
    fi

    jb cleanupcode "${solutions[@]}" --profile="$profile" --dotnetcoresdk="$sdk_version" --no-build "${include_args[@]}"
}

jb_configure() {
    bun "$DF_ROOT_DIRECTORY/tools/copy_jetbrains_keymaps.ts" "$@"
}
