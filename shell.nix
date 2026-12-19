{
  system ? builtins.currentSystem,
  inputs ? import ./.tack,
  pkgs ? import inputs.nixpkgs {
    inherit system;
  },
}:
let
  node = pkgs.nodejs_26;
in
pkgs.mkShell {
  packages = [
    node
  ];
  shellHook = ''
    mkdir -p "$PWD/.nix-tools"
    ln -sfn ${node} "$PWD/.nix-tools/node"
  '';
}
