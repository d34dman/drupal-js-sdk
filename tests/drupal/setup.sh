#!/bin/sh
# Installs a small Drupal with SQLite for the tests.
# Usage: tests/drupal/setup.sh <folder> [major version of Drupal]
# Then:  php -S localhost:8888 -t <folder>/web <folder>/web/.ht.router.php
set -eu
source=$(cd "$(dirname "$0")" && pwd)
target=$1
version=${2:-11}

[ -d "$target" ] || composer create-project --no-interaction --no-progress --quiet \
  "drupal/recommended-project:^$version" "$target"
cd "$target/web"
mkdir -p modules/custom
cp -R "$source/sdk_test" modules/custom/
php core/scripts/drupal install minimal --password=admin --no-interaction
php "$source/content.php"
